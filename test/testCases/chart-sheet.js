export default async function({ readSheetFromFile, readSheetsFromFile, expect }) {
	// The first sheet in this file is a chart sheet called "Chart1".
	const data = [['x'], [1], [2]]

	expect(await readSheetsFromFile()).to.deep.equal([{ sheet: 'Sheet1', data }])
	expect(await readSheetFromFile()).to.deep.equal(data)
	expect(await readSheetFromFile('Sheet1')).to.deep.equal(data)

	try {
		await readSheetFromFile('Chart1')
		expect(undefined).to.be.an('error')
	} catch (error) {
		expect(error.name).to.equal('SheetNotFoundError')
	}
}
