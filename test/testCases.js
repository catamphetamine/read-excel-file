export default [
	{
		name: 'empty',
		description: 'should read an empty spreadsheet'
	},
	{
		name: '1904-based-dates',
		description: 'should parse 1904-based macOS dates'
	},
	{
		name: 'trim-string-values',
		description: 'should trim string values by default'
	},
	{
		name: 'cell-of-type-boolean',
		description: 'should parse boolean values'
	},
	{
		name: 'cell-of-type-date-with-iso-date-string-value',
		description: 'should parse cells with `t="d"` attribute whose value is an ISO date string'
	},
	{
		name: 'cell-of-type-date-with-iso-time-string-in-epoch-1904',
		description: 'should parse time-only `<c t="d">` values using the 1904 baseline when `date1904="1"` flag is set'
	},
	{
		name: 'inline-string-with-rich-formatting-and-phonetic-elements',
		description: 'should parse inline strings, and when doing so, it should concatenate "rich text run" <r> elements and skip "rich text run properties" `<rPr/>` or elements "phonetic" elements `<rPh/>`'
	},
	{
		name: 'x-escaped-characters',
		description: 'should decode `_xHHHH_` escape sequences in shared strings, inline strings and sheet names'
	},
	{
		name: 'without-styles-xml-or-shared-strings-xml',
		description: 'should parse `.xlsx` files that don\'t include `styles.xml` or `sharedStrings.xml`'
	},
	{
		name: 'made-in-macos-excel-2011',
		description: 'should read basic file'
	},
	{
		name: 'made-in-macos-excel-2011-with-custom-font',
		description: 'should read a file that was create in MacOS Excel 2011 (with custom font)'
	},
	{
		name: 'utf8-sheet-name-and-with-color-styles',
		description: 'should read a file with a UTF-8 sheet name, and that uses various coloring styles'
	},
	{
		name: 'merged-cells',
		description: 'should read merged cells'
	},
	{
		name: 'no-row-or-cell-address',
		description: 'should read a sheet whose `<row/>` and `<c/>` elements have no `r` attribute'
	},
	{
		name: 'multiple-sheets',
		description: 'should read multiple sheets'
	},
	{
		name: 'chart-sheets',
		description: 'should skip sheets that only contain a chart'
	},
	{
		name: 'sheet-names-equal-to-js-object-prototype-properties',
		description: 'should correctly read sheet names that\'re identical to the names of "hidden" properties of a javascript object, such as `"__proto__"`, `"constructor"` or `"toString"`'
	},
	{
		name: 'artificial-boolean-values',
		description: 'should correctly parse artificial boolean values such as `"true"`/`"false"` rather than the normal `"1"`/`"0"`'
	},
	{
		name: 'string-values-in-non-ascii-character-encoding',
		description: 'should correctly read string values that contain non-ASCII characters'
	},
	{
		name: 'custom-number-parser',
		description: 'should support custom `parseNumber` function'
	},
	{
		name: 'sheet-dimensions-absent',
		description: 'should read the entire sheet when <dimension> element is not present in `sheet{id}.xml`'
	},
	{
		name: 'read-sheet',
		description: 'should read a single sheet'
	},
	{
		name: 'schema',
		description: 'should parse objects from sheet data when `schema` parameter is passed'
	},
	{
		name: 'shared-strings-handle-rich-formatting-elements-and-ignore-phonetic-elements',
		description: 'when reading `sharedStrings.xml`, it should concatenate "rich text run" <r> elements and skip "rich text run properties" `<rPr/>` or elements "phonetic" elements `<rPh/>`'
	},
	{
		name: 'formula',
		description: 'should read pre-computed results of formulas'
	},
	{
		name: 'error-in-cell',
		description: 'should read a sheet that has a cell with an error'
	},
	{
		name: 'xml-cdata-and-comments',
		description: 'should read cells whose text contains <![CDATA]> sections or <!-- --> comments'
	},
	{
		name: 'detailed-output',
		description: 'should output additional details when passing `detailed: true` option'
	},
	{
		name: 'detailed-output-number-format-variants',
		description: 'should output the number format of cells whose style has no `numFmtId` or uses a custom number format with an ID below 164 when passing `detailed: true` option'
	},
	{
		name: 'number-formats',
		description: 'should correctly interpret cells that use various number formats as numbers'
	},
	{
		name: 'dates',
		description: 'should correctly convert Excel serial dates to javascript dates'
	},
	{
		name: 'date-formats',
		description: 'should correctly interpret cells that use various date formats as dates'
	},
	{
		name: 'time-formats',
		description: 'should correctly interpret cells that use various time formats as time'
	},
	{
		name: 'cell-of-type-date',
		description: 'should parse dates that\'re written as `<c t="d">` rather than `<c t="n">`'
	},
	{
		name: 'gaps-in-rows-and-columns',
		description: 'should read a sheet that has gaps in rows and columns'
	},
	{
		name: 'tag-names-contain-xml-namespace',
		description: 'should correctly parse XML tags that contain XML namespace in the tag name'
	},
	{
		name: 'some-xml-file-is-missing',
		description: '`workbook.xml` file is not present in the archive'
	},
	{
		name: 'invalid-styles-xml-number-format-id-99-overlaps-with-reserved-range',
		description: '`styles.xml` contains a date <numberFormat> that overlaps with `numFmtId="99"` from the reserved range of 0...163 but is not allowed to overwrite it'
	},
	{
		name: 'invalid-styles-xml-number-format-id-100-overlaps-with-reserved-range',
		description: '`styles.xml` contains a date <numberFormat> that overwrites `numFmtId="100"` from the reserved range of 0...163'
	},
	{
		name: 'invalid-styles-xml-cellXfs-xfId-missing',
		description: '`styles.xml` contains a <numberFormat> inside <cellXfs>, which doesn\'t have an `xfId` attribute'
	},
	{
		name: 'invalid-styles-xml-cellXfs-xfId-points-to-non-existing-base-style',
		description: '`styles.xml` contains a <numberFormat> inside <cellXfs>, which doesn\'t have an `xfId` attribute'
	},
	{
		name: 'cell-value-missing-or-cell-has-error',
		description: 'A spreadsheet having sloppy mistakes in the markup could still be repaired: when `<v/>` tag is expected but not present or is empty, or when there\'s an error in a cell when calculating a formula'
	},
	{
		name: 'invalid-sheet-xml-cell-element-r-attribute',
		description: '`sheet.xml` file contains invalid value in the `r` attribute of a <c>'
	},
	{
		name: 'invalid-sheet-xml-row-element-r-attribute',
		description: '`sheet.xml` file contains invalid value in the `r` attribute of a <row>'
	},
	{
		name: 'sheet-xml-file-not-found',
		description: '`sheet.xml` file path is specified in `workbook.xml.rels` but not found inside the archive'
	},
	{
		name: 'sheet-xml-file-path-not-specified',
		description: '`sheet.xml` file path is  not specified in `workbook.xml.rels`'
	},
	{
		name: 'strict',
		description: 'should read Strict OpenXML `.xlsx` format'
	}
]