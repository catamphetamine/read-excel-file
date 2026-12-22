import parseCell, { EMPTY_CELL } from './parseSheetDataCell.js'
import parseCellAddress from './parseCellAddress.js'
import unescapeString from './unescapeString.js'

import InvalidSpreadsheetError from '../error/InvalidSpreadsheetError.js'

// An empty cell has `null` value.
const EMPTY_CELL_VALUE = null

/**
 * Parses a `sheet.xml` file.
 * @param {string} content
 * @param {function} parseXml — SAX XML parser.
 * @param {object} options
 * @returns {Promise<{ rows: SheetData, mergedCells: CellRange[] }>}
 */
export default function parseSheet(content, parseXml, { sharedStrings, styles, epoch1904, dateFormatDetectionCache, options }) {
  // One could request a "detailed" version of the sheet in order to get
  // not only the cell values but the additional info such as the format, etc.
  // https://github.com/catamphetamine/read-excel-file/issues/148
  // https://gitlab.com/catamphetamine/read-excel-file/-/work_items/108
  const returnJustCellValues = !options.detailed

  const parseCellParameters = [
    sharedStrings,
    styles,
    epoch1904,
    dateFormatDetectionCache,
    options.dateFormat, // defaultDateFormat
    options.smartDateParser !== false, // dateTemplateParser
    options.parseNumber // parseNumberCustom
  ]

  let rows = []
  let errors = []

  const state = createInitialState()

  return parseXml(
    content,
    state,
    onOpenTag,
    onCloseTag,
    onText,
    onProgress
  ).then(() => {
    const { rowCount, columnCount, dataRowCount, dataColumnCount } = state.sheetData
    // Drop (discard) empty rows at the bottom.
    if (dataRowCount < rowCount) {
      rows = rows.slice(0, dataRowCount)
    }
    // Drop (discard) empty columns at the right side.
    if (dataColumnCount < columnCount) {
      let i = 0
      while (i < rows.length) {
        if (rows[i].length > dataColumnCount) {
          rows[i] = rows[i].slice(0, dataColumnCount)
        }
        i++
      }
    }
    const startedAt = Date.now()
    // Add `null` values where there're "gaps" at the right side of rows.
    for (const row of rows) {
      while (row.length < dataColumnCount) {
        row.push(returnJustCellValues ? EMPTY_CELL_VALUE : { value: EMPTY_CELL_VALUE })
      }
    }
    return {
      rows,
      mergedCells: state.mergedCells
    }
  })

  function createInitialState() {
    return {
      dimension: undefined,
      sheetData: undefined,
      mergedCells: []
    }
  }

  function getRowsFromState(state) {
    return state.sheetData.rows
  }

  function setRowsInState(state, rows) {
    state.sheetData.rowIndexShift += state.sheetData.rows.length - rows.length
    state.sheetData.rows = rows
  }

  function getErrorsFromState(state) {
    return state.sheetData.errors
  }

  function setErrorsInState(state, errors) {
    state.sheetData.errors = errors
  }

  // Throw an error as soon as a non-recoverable error is encountered when parsing a cell.
  const THROW_ON_FIRST_CELL_ERROR = true

  function throwInvalidCellError({ row, column, error }) {
    // The sheet name or index is unknown, so it's not reported here.
    throw new InvalidSpreadsheetError(`<c/> at row ${row}, col ${column}: ${error}`)
  }

  function onProgress(end) {
    // A `sheet{id}.xml` file could contain enough metadata before `<sheetData/>` element
    // to span multiple XML parsing chunks, meaning that `state.sheetData` might be `undefined`
    // until a few leading chunks of `sheet{id}.xml` file have been parsed.
    // https://github.com/catamphetamine/read-excel-file/pull/125
    if (!state.sheetData) {
      return
    }

    // Here, it could look at `state.dimension?` in order to avoid reading unused cells.
    // For example, there could be a sheet with a million rows and a million columns
    // but only the top-left cell in that sheet would be not an empty cell.
    // The rest of the cells could be empty, but it would be valid for such sheet to exist.
    // So there would be empty `<row/>` or `<c/>` elements all around, and those could be skipped
    // if `<dimension/>` element is present in the `sheet.xml` file.
    // The `<dimension/>` element tells which area of the sheet really contains non-empty data.
    // But it's an optional element, and also there's an additional question of:
    // "What should happen if an .xlsx writer sets it erroneously? Should it auto-repair such sheet?".
    // I imagine, such situations aren't really possible in real life but still mathematically it's possible,
    // because the `<dimension/>` element is more of a "supplementary" or "advisory" one
    // and it's not supposed to "break" anything in case its value is incorrect.
    // So that's why `read-excel-file` just simply ignores the `<dimension/>` element
    // even though it can read and "understand" it.
    // console.log(state.dimension)
    const rowsRead = getRowsFromState(state)
    const errorsEncountered = getErrorsFromState(state)
    if (end) {
      rows = rows.concat(rowsRead)
      errors = errors.concat(errorsEncountered)
      if (errors.length > 0) {
        throwInvalidCellError(errors[0])
      }
    } else {
      if (rowsRead.length > 1) {
        // The rows except for the last one have already been "finalized",
        // i.e. it can be said that those rows don't have any more cells yet to be parsed.
        // The last row is still being read so it's not "finalized" yet,
        // i.e. it's unknown at this point whether there will be more cells of it.
        const finalizedRows = rowsRead.slice(0, -1)
        // Move the finalized rows from the "in-progress" rows to the "result" rows.
        rows = rows.concat(finalizedRows)
        // Add any errors that have been encountered while parsing this chunk of rows.
        errors = errors.concat(errorsEncountered)
        // Proceeed with just the last row and the next chunk.
        setRowsInState(state, rowsRead.slice(-1))
        // Proceeed with clean errors list.
        setErrorsInState(state, [])
      }
    }
  }

  function onOpenTag(tagName, attributes, state) {
    if (tagName === 'dimension') {
      state.dimension = parseSheetDimensionRef(attributes.ref)
    } else if (tagName === 'sheetData') {
      state.sheetData = createInitialStateInSheetData()
    } else if (tagName === 'mergeCell') {
      state.mergedCells.push(attributes.ref.split(':').map(parseCellAddress))
    } else if (state.sheetData) {
      onOpenTagInSheetData(tagName, attributes, state.sheetData)
    }
  }

  function onCloseTag(tagName, state) {
    if (state.sheetData) {
      // Strictly speaking, it's not necessarily a tag inside `<sheetData/>` being closed.
      // But because all tag names are unique within a given `.xml` file, it's safe to
      // call it here, and the majority of closed tags will statistically be inside
      // `<sheetData/>` element anyway.
      onCloseTagInSheetData(tagName, state.sheetData)
    }
  }

  function onText(text, state) {
    if (state.sheetData) {
      onTextInSheetData(text, state.sheetData)
    }
  }

  function getPreviousRowNumber(state) {
    return state.rowIndexShift + state.rows.length
  }

  function getCellAddress(attributes, state) {
    // Attempt to extract `row` and `column` numbers from the cell's address (`r` attribute).
    if (attributes.r) {
      return parseCellAddress(attributes.r)
    }
    // If the `<c>` element has no address (`r` attribute) then calculate the address as the "next cell".
    // * If the row number is known then it only has to guess the column number.
    // * If the row number is not known then it will have to guess it first.
    if (!state.rowNumber) {
      // If the row number is still unknown at this point, this means that
      // the `<row>` element doesn't have an `r` attribute with the row number
      // and the first `<c>` element inside it also doesn't have an `r` attribute,
      // so the row number should simply be assumed to be the previous row number + 1.
      state.rowNumber = getPreviousRowNumber(state) + 1
    }
    return [
      state.rowNumber,
      // * If the previously-encountered cell sits in the same row,
      //   then the column number is the previous cell's column number plus `1`.
      // * If the previously-encountered cell sits in a different row,
      //   then it starts a new row and so the column number is `1`.
      state.prevCell[0] === state.rowNumber
        ? state.prevCell[1] + 1
        : 1
    ]
  }

  /**
   * Sheet "dimension" defines the spreadsheet area containing all non-empty cells.
   * Any cells outside the "dimension" are considered empty and should be ignored.
   * https://docs.microsoft.com/en-us/dotnet/api/documentformat.openxml.spreadsheet.sheetdimension?view=openxml-2.8.1
   * @param {string} `ref` — The value of `<dimension ref/>` attribute.
   * @returns {[[number,number],[number,number]]} `undefined` or `[{ row, column }, { row, column }]` — "From row number and column number to row number and column number".
   */
  function parseSheetDimensionRef(ref) {
    let dimensions = ref.split(':').map(parseCellAddress)
    // Sometimes there can be just a single cell as a spreadsheet's "dimensions".
    // For example, the default "dimensions" in Apache POI library is "A1",
    // meaning that only the first cell in the spreadsheet is used.
    //
    // A quote from Apache POI library:
    // "Single cell ranges are formatted like single cell references (e.g. 'A1' instead of 'A1:A1')."
    //
    if (dimensions.length === 1) {
      dimensions = [dimensions[0], dimensions[0]]
    }
    return dimensions
  }

  // Sheet Data

  function createInitialStateInSheetData() {
    return {
      // Current cell.
      c: undefined,
      // Current row.
      row: undefined,
      rowNumber: undefined,
      // Rows that have been read so far.
      rows: [],
      // How many rows have been removed from the start of `state.rows`
      // as part of `onProgress()` handler calls.
      rowIndexShift: 0,
      // Previous cell coordinates — row number and column number.
      // Value `[0, 0]` means a non-existing cell, i.e. there's no previous cell.
      prevCell: [0, 0],
      // Total row count.
      rowCount: 0,
      // Total column count.
      columnCount: 0,
      // Non-empty row count.
      dataRowCount: 0,
      // Non-empty column count.
      dataColumnCount: 0,
      // Cell with errors.
      errors: []
    }
  }

  function onOpenTagInSheetData(tagName, attributes, state) {
    if (tagName === 'row') {
      // Read an optional `r` attribute, which represents a 1-based row number.
      // If the `r` attribute is not present on a `<row>` then the row number is either defined by
      // `<c>` elements in it, or just assumed to be "previous row number + 1".
      if (attributes.r) {
        state.rowNumber = Number(attributes.r)
        if (isNaN(state.rowNumber)) {
          throw new Error(`<row r="${attributes.r}">`)
        }
      }
      state.row = []
    } else if (tagName === 'c') {
      state.c = createInitialStateInCell()
      state.c.attributes = attributes
    } else if (state.c) {
      onOpenTagInCell(tagName, attributes, state.c)
    }
  }

  function onCloseTagInSheetData(tagName, state) {
    if (tagName === 'row') {
      // If the row number is known, check for any inter-row gaps that it might introduce.
      if (state.rowNumber) {
        // Google AI says that `<row>` elements must be ordered by row number ascending,
        // so the code assumes that there can't be an out-of-order `<row>`.
        if (state.rowNumber <= getPreviousRowNumber(state)) {
          throw new InvalidSpreadsheetError(`Out-of-place <row/> number ${state.rowNumber} follows <row/> number ${getPreviousRowNumber(state)}`)
        }
        // Insert empty rows where there're gaps between the rows.
        while (state.rowNumber > getPreviousRowNumber(state) + 1) {
          state.rows.push([])
        }
      } else {
        // If the row number is still unknown at this point, this means that
        // the `<row>` element doesn't have an `r` attribute with the row number
        // and it also doesn't have an `<c>` element inside it,
        // so the row number should simply be assumed to be the previous row number + 1.
        state.rowNumber = getPreviousRowNumber(state) + 1
      }
      // Add the parsed row to the list of rows.
      state.rows.push(state.row)
      // Update the total non-empty row count.
      if (state.row.length > 0) {
        state.dataRowCount = state.rowNumber
      }
      // Update the total row count.
      if (state.rowNumber > state.rowCount) {
        state.rowCount = state.rowNumber
      }
      // Reset row state.
      state.row = undefined
      state.rowNumber = undefined
    } else if (tagName === 'c') {
      const cell = parseCellFromXmlData(state.c, state)
      // Google AI says that the Open XML specification (ISO/IEC 29500) strictly dictates
      // that `<c>` elements within `sheet.xml` (or specifically `<sheetData>`)
      // must be written in ascending order of their `r` attributes (e.g., "A1", "B1", "C1").
      if (cell.row < state.prevCell[0] || (cell.row === state.prevCell[0] && cell.column <= state.prevCell[1])) {
        throw new InvalidSpreadsheetError(`Out-of-place <c/> at row ${cell.row} col ${cell.column} follows <c/> at row ${state.prevCell[0]} col ${state.prevCell[1]}`)
      }
      // Update `prevCell` coordinates.
      state.prevCell[0] = cell.row
      state.prevCell[1] = cell.column
      // If the `r` attribute is not present on a `<row>` then the row number is either defined by
      // `<c>` elements in it, or just assumed to be "previous row number + 1".
      if (!state.rowNumber) {
        state.rowNumber = cell.row
      }
      // If the cell has an error.
      if (cell.error) {
        if (THROW_ON_FIRST_CELL_ERROR) {
          throwInvalidCellError(cell)
        }
        state.errors.push(cell)
      }
      // If the cell is not empty.
      else if (cell.value !== EMPTY_CELL_VALUE) {
        // Insert empty cells where there're gaps between the columns.
        while (cell.column > state.row.length + 1) {
          state.row.push(returnJustCellValues ? EMPTY_CELL_VALUE : { value: EMPTY_CELL_VALUE })
        }
        // Add the parsed cell value to the list of cell values in the current row.
        state.row.push(returnJustCellValues ? cell.value : cell.props)
        // Update the total non-empty column count.
        if (cell.column > state.dataColumnCount) {
          state.dataColumnCount = cell.column
        }
      }
      // Update the total column count.
      if (cell.column > state.columnCount) {
        state.columnCount = cell.column
      }
      // Reset state.
      state.c = undefined
    } else if (state.c) {
      onCloseTagInCell(tagName, state.c)
    }
  }

  function onTextInSheetData(text, state) {
    if (state.c) {
      onTextInCell(text, state.c)
    }
  }

  /**
   * Parses the XML values of a `<c/>` element into an object representing a cell value.
   * @param {object} — `{ attributes: Record<string,string>, inlineString?: string, vText?: string, fText?: string }`. If `<v/>` element is present but is empty, `vText` will be an empty string. If `<v/>` element is absent, `vText` will be `undefined`. Same principles are valid for the `fText` property and the `<f/>` element.
   * @param {object} — `state`
   * @returns {object} Either `{ row: number, column: number, error: string }` or `{ row: number, column: number, value: string|number|boolean|null }`
   */
  function parseCellFromXmlData({
    attributes,
    inlineString,
    vText,
    fText
  }, state) {
    // Get the cell's address.
    const [row, column] = getCellAddress(attributes, state)
    const errorOrTypeAndValue = parseCellAndTrimValue(
      attributes.t,
      attributes.s,
      vText,
      inlineString,
      parseCellParameters,
      options.trim !== false
    )
    if (typeof errorOrTypeAndValue === 'string') {
      return {
        row,
        column,
        error: errorOrTypeAndValue
        // // Report the "raw" unparsed value of the cell for potential debugging.
        // // Also report the cell type and the format in case of a numeric value.
        // //
        // // For "inline string" cells, the value should actually be the `inlineString` argument
        // // rather than `vText` argument, but the only case when it could throw an error
        // // when parsing an "inline string" cell is `VALUE_MISSING` which means that
        // // `inlineString` argument is `undefined`, same as `vText` argument in this case,
        // // so the resulting `value` property is correct anyway.
        // //
        // value: vText,
        // type: attributes.t,
        // formatId: attributes.s
      }
    }
    const cell = {
      row,
      column,
      value: parseCellValue(errorOrTypeAndValue[1], errorOrTypeAndValue[0])
    }
    // If a developer requested to return "detailed" info about the cells,
    // then it should include other cell properties such as: `formatId`, `format`, `formula`.
    if (!returnJustCellValues) {
      // Return the collected cell properties along with the cell value.
      cell.props = getDetailedCellProperties(
        attributes.t,
        attributes.s,
        fText,
        parseCellParameters
      )
      // Include the `value` in cell properties.
      cell.props.value = cell.value
    }
    // Return the parsed cell.
    return cell
  }

  // Here, it could also parse "merged cells" and then return them in some special way.
  // But then it's not clear what should be the way to return such merged cells.
  // I.e. should it just return it as a duplicate value in each one of the merged cells?
  // Or should it keep the current behavior of only returning the value of the top-most left-most cell
  // and then just return `null` for the rest of the cells in a "merged cells" group?
  // Perhaps the latter (current) approach is the most sensible one, so there's no need
  // to change anything.
  //
  // const mergedCells = getMergedCellCoordinates(sheetDocument)
  // for (const mergedCell of mergedCells) {
  //   const [from, to] = mergedCell.split(':').map(parseCellAddress)
  //   console.log('Merged Cell.', 'From:', from, 'To:', to)
  // }

  // Cell

  function getDetailedCellProperties(t, s, fText, parseCellParameters) {
    const cellProperties = {}
    // Include `formatId` or `format` property.
    if (s) {
      const styleId = Number(s)
      // The style ID value could be:
      // * not a number
      // * a number but a fractional one
      // * an integer that is out of bounds of the styles array
      if (!isNaN(styleId)) {
        const [sharedStrings, styles] = parseCellParameters
        if (styles[styleId]) {
          const { numberFormat } = styles[styleId]
          // A style might not have a `numFmtId` attribute because it's optional.
          // In that case, it defaults to `0` which is the "General" number format.
          if (!numberFormat) {
            cellProperties.formatId = 0
          }
          // If this is a built-in number format then output its ID.
          // Some files define custom number formats under IDs below 164
          // (see the comment in `parseStyles.js`). Such formats have a `template`.
          else if (numberFormat.id < 164 && !numberFormat.template) {
            cellProperties.formatId = numberFormat.id
          }
          // Otherwise, if it's a custom number format, then output its code.
          else {
            cellProperties.format = numberFormat.template
          }
        }
      }
    }
    // Include `formula` property.
    if (fText) {
      cellProperties.formula = fText
    }
    // Return the collected cell properties along with the cell value.
    return cellProperties
  }

/**
 * Parses a cell from the info extracted from the cell XML.
 * If the cell is of type string, it trims the value (by default).
 *
 * Receives same arguments as `parseCell()` function, with an additional argument
 * `trimStrings: boolean` which tells if it should trim any string values.
 *
 * Produces same result as `parseCell()` function, except for cells of type "e".
 */
  function parseCellAndTrimValue(
    t,
    s,
    v,
    inlineString,
    parameters,
    trimStrings
  ) {
    // Parse cell value from cell XML.
    const errorOrTypeAndValue = parseCellWithRepairAbility(
      t,
      s,
      v,
      inlineString,
      parameters
    )
    // Trim any text cell values (by default)
    if (Array.isArray(errorOrTypeAndValue) && errorOrTypeAndValue[0] === 's') {
      // A developer could optionally disable the automatic trimming of all strings.
      // For example, leading spaces might express a tree-like hierarchy, in which case they should be preserved.
      // https://github.com/catamphetamine/read-excel-file/pull/106#issuecomment-1136062917
      if (trimStrings) {
        errorOrTypeAndValue[1] = errorOrTypeAndValue[1].trim()
      }
      // Convert empty strings to `null`
      if (errorOrTypeAndValue[1] === '') {
        return EMPTY_CELL
      }
    }
    // Return the cell's type and value.
    return errorOrTypeAndValue
  }

  /**
   * Parses cell value and optionally repairs any repairable errors.
   * Receives same arguments as `parseCell()` function.
   * Produces same result as `parseCell()` function, except for cells of type "e".
   */
  function parseCellWithRepairAbility(t, s, v, inlineString, parameters) {
    // Parse cell value from cell XML.
    const errorOrTypeAndValue = parseCell(
      t,
      s,
      v,
      inlineString,
      parameters
    )
    // If the cell value was expected but is missing,
    // it is considered a repairable situation.
    if (errorOrTypeAndValue === 'VALUE_MISSING') {
      // The default cell type is "n" (numeric), according to XLSX specification.
      switch (t || 'n') {
        // * If the cell is defined by a formula.
        // * Or contains an inline string.
        // * Or contains a shared string.
        // * Or contains a boolean value.
        case 'str':
        case 'inlineStr':
        case 's':
        case 'b':
          // * If the formula result is not pre-computed (which is allowed by the spec)
          // then just ignore this cell.
          // * If the inline string value is not specified then just ignore this cell.
          // * If the shared string index is not specified then just ignore this cell.
          // * If the boolean value is not specified then just ignore this cell.
          return EMPTY_CELL
      }
    }
    // If the cell contains a formula that couldn't be calculated due to an error,
    // simply ignore such cell and assume it to be empty.
    if (t === 'e') {
      return EMPTY_CELL
    }
    // Return either the error code or the cell's type and value.
    return errorOrTypeAndValue
  }

  /**
   * For certain types of cell, it transforms the value.
   * Specifically, for cells of type "n" or "d", it transforms the value to `Number` or `Date` respectively.
   *
   * The reason it is done separately is because before this function is called,
   * the cells are easily "serializable". And after this function is called,
   * some of the cells' `value` properties become instances of `Date` class or any other class,
   * such as `BigInt`, serializing which would require additional manual steps to be performed.
   * Serializing cells could be utilized in case of "transferring" data between workers
   * with a `transferList`, argument which could hypothetically result in better performance
   * and less time being blocked by the "synchronous" JSON serialization.
   *
   * @param {string|number|boolean|null} value
   * @param {string} type — One of: "s", "n", "d", "b", "-"
   * @return {string|ParsedNumber|Date|boolean|null}
   */
  function parseCellValue(value, type) {
    if (type === 'n') {
      // Parse number from string.
      // Supports custom parsing function to work around the javascript number precision limitation.
      // https://gitlab.com/catamphetamine/read-excel-file/-/issues/85
      if (options.parseNumber) {
        return options.parseNumber(value)
      }
      return value
    } else if (type === 'd') {
      return new Date(value)
    } else {
      return value
    }
  }

  function createInitialStateInCell() {
    return {
      v: false,
      f: false,
      is: false,
      t: false,
      r: false,
      rPh: false,
      vText: undefined,
      fText: undefined,
      inlineString: undefined,
      attributes: undefined
    }
  }

  function onOpenTagInCell(tagName, attributes, state) {
    if (tagName === 'v') {
      state.v = true
      // Set `vText` to an empty string `""` because text content will be appended to it.
      // Text content could be split into several pieces if there's a `<CDATA>` element or a `<!-- -->` comment,
      // so it will have to be concatenated via `+=` rather than just assigned via `=`.
      //
      // Also, this way, it will be able to differentiate between two cases: when a `<v/>` element is present but empty,
      // and when a `<v/>` element is absent, because it makes a subtle difference when reading formula cells.
      // * When `<f/>` formula is present but its result is not pre-computed, the `<v/>` element is absent.
      // * When `<f/>` formula is present and its result is an empty string, the `<v/>` element is present but empty.
      //
      state.vText = ''
    } else if (tagName === 'f') {
      state.f = true
      // Set `fText` to an empty string `""` because text content will be appended to it.
      // Text content could be split into several pieces if there's a `<CDATA>` element or a `<!-- -->` comment,
      // so it will have to be concatenated via `+=` rather than just assigned via `=`.
      //
      // Also, this way, it will be able to differentiate between two cases: when an `<f/>` element is present but empty,
      // and when an `<f/>` element is absent, if someone ever requires this kind of distinction.
      //
      state.fText = ''
    } else if (tagName === 'is') {
      // The possible children of <is> are:
      // * <t> (Text): The standard child to hold plain, simple text.
      // * <r> (Rich Text Run): Used for applying different formatting styles (like bold or italic) to specific segments of text within a single cell.
      // * <rPh> (Phonetic Run): Used primarily for East Asian languages to provide phonetic reading/pronunciation data (e.g., furigana in Japanese). It associates a phonetic pronunciation run right alongside the base string text tag <t>.
      // * <phoneticPr> (Phonetic Properties): Defines formatting and settings for the phonetic text.
      state.is = true
      state.inlineString = ''
    } else if (tagName === 't') {
      state.t = true
    } else if (tagName === 'r') {
      // The possible children of <r/> are:
      // * <rPr> (Run Properties): The formatting properties for the text (font, size, color, bold, italic, etc.).
      // * <t> (Text): The actual text payload.
      // * <rPh> (Phonetic Run): Phonetic pronunciation guidance (used for East Asian languages like Japanese). It associates a phonetic pronunciation run right alongside the base string text tag <t>.
      state.r = true
    } else if (tagName === 'rPh') {
      // The possible children of <rPh/> are:
      // * <t> (Text):  Contains the actual phonetic text or reading (usually in Katakana for Japanese) that corresponds to the associated character string.
      state.rPh = true
    }
  }

  function onCloseTagInCell(tagName, state) {
    if (tagName === 'v') {
      state.v = false
      // There can only be one `<v/>` element inside a given `<c/>` element.
      // Hence, if a `<v/>` element is closed, the `vText` is finalized.
      //
      // If this cell contains a formula, `vText` should be checked for any potential
      // `_xHHHH_`-encoded characters. In non-formula case, there's no real need to
      // search for `_xHHHH_`-encoded characters because there aren't supposed to be any
      // because in that case `vText` is just a stringified number.
      if (state.attributes.t === 'str') {
        // Decode any potential `_xHHHH_`-encoded characters in the formula's pre-computed value.
        state.vText = unescapeString(state.vText)
      }
    } else
    if (tagName === 'f') {
      state.f = false
      // Decode any potential `_xHHHH_`-encoded characters in the formula.
      state.fText = unescapeString(state.fText)
    } else if (tagName === 'is') {
      state.is = false
      // Decode any potential `_xHHHH_`-encoded characters in an inline string.
      // Do it after all the `<t/>` chunks of the string have been concatenated.
      state.inlineString = unescapeString(state.inlineString)
    } else if (tagName === 't') {
      state.t = false
    } else if (tagName === 'r') {
      state.r = false
    } else if (tagName === 'rPh') {
      state.rPh = false
    }
  }

  function onTextInCell(text, state) {
    if (state.v) {
      // Text content could be split into several pieces if there's a `<CDATA>` element or a `<!-- -->` comment,
      // so it will have to be concatenated via `+=` rather than just assigned via `=`.
      state.vText += text
    } else if (state.f) {
      // Text content could be split into several pieces if there's a `<CDATA>` element or a `<!-- -->` comment,
      // so it will have to be concatenated via `+=` rather than just assigned via `=`.
      state.fText += text
    } else if (state.is) {
      if (state.rPh) {
        // Ignore anything inside `<rPh/>` tags
      } else if (state.t) {
        // Text content could be split into several pieces if there's a `<![CDATA]>` section or a `<!-- -->` comment,
        // so it will have to be concatenated via `+=` rather than just assigned via `=`.
        //
        // Sidenote: If a `<t>` element contains any `<r><t/><t/>...</r>` elements,
        // then it should append the text of all those `<r><t/><t/>...</r>` elements.
        //
        state.inlineString += text
      }
    }
  }

  // Dimensions

  function getSheetDimensions(cells) {
    // The left-top boundary is ignored and is always assumed to be `0, 0`.
    // It used to be not ignored in the past but that produced confusing behavior
    // when empty rows or columns at the start of a sheet were discarded,
    // and that was not something that users of this package expected.
    // https://github.com/catamphetamine/read-excel-file/issues/102#issuecomment-973238655
    let minRow = cells.length === 0 ? 0 : 1
    let minCol = cells.length === 0 ? 0 : 1

    let maxRow = 0
    let maxCol = 0

    for (const cell of cells) {
      if (maxRow < cell.row) {
        maxRow = cell.row
      }
      if (maxCol < cell.column) {
        maxCol = cell.column
      }
    }

    return [
      [minRow, minCol],
      [maxRow, maxCol]
    ]
  }
}
