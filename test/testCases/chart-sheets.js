export default async function({ readSheetFromFile, readSheetsFromFile, expect }) {
	// The first sheet in the `.xlsx` file is a chart sheet called "Chart1".
	// The second sheet is a normal sheet called "Sheet1", with the data:
	const data = [
		['x'],
		[1],
		[2]
	]

	expect(await readSheetsFromFile()).to.deep.equal([
		{ sheet: 'Chart1', data: [] },
		{ sheet: 'Sheet1', data }
	])

	expect(await readSheetFromFile()).to.deep.equal([])
	expect(await readSheetFromFile('Chart1')).to.deep.equal([])
	expect(await readSheetFromFile('Sheet1')).to.deep.equal(data)
}