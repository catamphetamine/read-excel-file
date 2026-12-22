export default async function({ readSheetFromFile, expect }) {
	const rows = await readSheetFromFile()
	expect(rows.length).to.equal(3)

	// For some reason, Microsoft Excel 2007 doesn't allow to redefine `numFmtId="99"`
	// but at the same time does allow redefining `numFmtId="100"`.
	//
	// Google AI says:
	//
	// "Standard built-in Excel formats use IDs from 0 to 49 (and some regional ones up to 81).
	//  IDs 164 and above are officially reserved for custom formats, but third-party spreadsheet
	//  generators or older templates frequently assign custom IDs starting at 100 (or lower)"
	//
	expect(rows[1][1]).to.deep.equal(new Date(Date.UTC(2000, 1 - 1, 5)))
}