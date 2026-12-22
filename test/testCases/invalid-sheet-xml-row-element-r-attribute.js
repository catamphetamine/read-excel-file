export default async function({ readSheetFromFile, expect }) {
	try {
		await readSheetFromFile()
		expect(undefined).to.be.an('error')
	} catch (error) {
		expect(error.message).to.equal('<row r="XYZ">')
		expect(error.name).to.equal('Error')
	}
}