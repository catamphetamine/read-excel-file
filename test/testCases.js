export default [
	{
		name: 'trim',
		description: 'should allow control of value trimming'
	},
	{
		name: '1904-based-dates',
		description: 'should parse 1904-based macOS dates'
	},
	{
		name: 'boolean',
		description: 'should parse booleans'
	},
	{
		name: 'date',
		description: 'should parse dates'
	},
	{
		name: 'cell-of-type-date',
		description: 'should parse dates that\'re written as `<c t="d">` rather than `<c t="n">`'
	},
	{
		name: 'cell-of-type-date-just-time-string-in-epoch-1904',
		description: 'should parse time-only `<c t="d">` values using the 1904 baseline when `date1904="1"` flag is set'
	},
	{
		name: 'inline-string',
		description: 'should parse inline strings'
	},
	{
		name: 'x-escaped-characters',
		description: 'should decode `_xHHHH_` escape sequences in shared strings, inline strings and sheet names'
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
		name: 'detailed-output-number-formats',
		description: 'should output the number format of cells whose style has no `numFmtId` or uses a custom number format with an ID below 164 when passing `detailed: true` option'
	},
	{
		name: 'number-formats',
		description: 'should correctly interpret cells that use various number formats as numbers'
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
		name: 'made-in-macos-excel-2011',
		description: 'should read basic file'
	},
	{
		name: 'made-in-macos-excel-2011-with-custom-font',
		description: 'should read a file that was create in MacOS Excel 2011 (with custom font)'
	},
	{
		name: 'color-styles-and-utf8-sheet-name',
		description: 'should read a file with color styles and UTF-8 sheet name'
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
		name: 'sheet-names-equal-to-js-object-prototype-properties',
		description: 'should correctly read sheet names that\'re identical to the names of "hidden" properties of a javascript object, such as `"__proto__"`, `"constructor"` or `"toString"`'
	},
	{
		name: 'artificial-boolean-values',
		description: 'should correctly parse artificial boolean values such as `"true"`/`"false"` rather than the normal `"1"`/`"0"`'
	},
	{
		name: 'non-ascii-character-encoding',
		description: 'should correctly read non-ASCII characters'
	},
	{
		name: 'custom-number-parser',
		description: 'should support custom `parseNumber` function'
	},
	{
		name: 'dimensions-absent',
		description: 'should read the entire sheet when dimensions aren\'t specified'
	},
	{
		name: 'large-metadata-before-sheet-data',
		description: 'should read a sheet when its metadata spans multiple XML parsing chunks'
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
		name: 'advanced-shared-strings',
		description: 'should skip "phonetic" elements `<rPh/>` and handle "rich formatting" `<rPr/>` elements when parsing `sharedStrings.xml`'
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
		name: 'gaps',
		description: 'should read a sheet that has gaps in rows and columns'
	},
	{
		name: 'xml-namespace',
		description: 'should correctly parse XML namespaces'
	},
	{
		name: 'internal-file-missing',
		description: 'should handle when `workbook.xml` file is not present in the archive'
	},
	{
		name: 'repairable-spreadsheet',
		description: 'should repair an `.xlsx` file having sloppy mistakes in `.xml` files content'
	},
	{
		name: 'strict',
		description: 'should read Strict OpenXML `.xlsx` format'
	}
]