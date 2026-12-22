import InvalidSpreadsheetError from '../error/InvalidSpreadsheetError.js'

// `xs:boolean` "boolean" type in the XLSX specification supports
// both "1" and "true" as `TRUE` and both "0" and "false" as `FALSE`.
// https://github.com/catamphetamine/read-excel-file/pull/127/
export default function parseBoolean(string) {
	if (string === '1' || string === 'true') {
		return true
	}
	if (string === '0' || string === 'false') {
		return false
	}
	throw new InvalidSpreadsheetError(`Not a boolean: ${string}`)
}