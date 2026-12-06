// `strict-dates.xlsx` was saved by Microsoft Excel in "Strict Open XML Spreadsheet" format.
// It stores dates and times in `t="d"` cells as ISO 8601 strings without a time zone,
// and time-only values without a date:
//
// * "2023-03-15"
// * "2023-03-15T18:00:00.000"
// * "2023-03-15T18:22:13.33344007842242475"
// * "06:00:00.000"
// * "00:00:01.0000000000000023075"
//
// The same spreadsheet saved in the default ("Transitional") format stores those
// as "serial" dates, and the values read from it should be the same.
//
export default async function({ readSheetFromFile, expect }) {
	const data = await readSheetFromFile()

	expect(data.length).to.equal(5)

	expect(data[0][0]).to.equal('Date')
	expect(data[0][1]).to.deep.equal(new Date('2023-03-15T00:00:00.000Z'))

	expect(data[1][0]).to.equal('Date and time')
	expect(data[1][1]).to.deep.equal(new Date('2023-03-15T18:00:00.000Z'))

	expect(data[2][0]).to.equal('Date and time with milliseconds')
	expect(data[2][1]).to.deep.equal(new Date('2023-03-15T18:22:13.333Z'))

	expect(data[3][0]).to.equal('Time')
	expect(data[3][1]).to.deep.equal(new Date('1899-12-30T06:00:00.000Z'))

	expect(data[4][0]).to.equal('Time with seconds')
	expect(data[4][1]).to.deep.equal(new Date('1899-12-30T00:00:01.000Z'))
}
