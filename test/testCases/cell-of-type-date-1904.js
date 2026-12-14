// `cell-of-type-date-1904.xlsx` was saved by Microsoft Excel in "Strict Open XML Spreadsheet" format
// in a workbook that uses the 1904 date system (`<workbookPr date1904="1"/>`).
// It stores dates and times in `t="d"` cells as ISO 8601 strings:
//
// * "2023-03-15"
// * "2023-03-15T18:00:00.000"
// * "06:00:00.000"
// * "00:00:00.9999999999999999450"
//
// Time-only values should use the 1904 baseline, same as "serial" dates less than `1`
// in the same spreadsheet saved in the default ("Transitional") format.
//
export default async function({ readSheetFromFile, expect }) {
	const data = await readSheetFromFile()

	expect(data.length).to.equal(4)

	expect(data[0][0]).to.equal('Date')
	expect(data[0][1]).to.deep.equal(new Date('2023-03-15T00:00:00.000Z'))

	expect(data[1][0]).to.equal('Date and time')
	expect(data[1][1]).to.deep.equal(new Date('2023-03-15T18:00:00.000Z'))

	expect(data[2][0]).to.equal('Time')
	expect(data[2][1]).to.deep.equal(new Date('1904-01-01T06:00:00.000Z'))

	expect(data[3][0]).to.equal('Time with seconds')
	expect(data[3][1]).to.deep.equal(new Date('1904-01-01T00:00:01.000Z'))
}
