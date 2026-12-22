export default async function({ readSheetFromFile, expect }) {
	try {
		await readSheetFromFile()
		expect(undefined).to.be.an('error')
	} catch (error) {
		expect(error.name).to.equal('InvalidSpreadsheetError')
		expect(error.message).to.equal('File not found: xl/worksheets/sheet1.xml')
	}
}