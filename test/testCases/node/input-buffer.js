export default async function({ getXlsxFileAsArrayBuffer, readSheet, expect }) {
	const arrayBuffer = getXlsxFileAsArrayBuffer()

	const contentsBuffer = Buffer.from(arrayBuffer)

	const data = await readSheet(contentsBuffer)

	expect(data).to.deep.equal([
		// ['String'],
		['Test 123']
	])

	// should handle empty buffer input
	let thrown
	try {
		await readSheet(Buffer.alloc(0))
	} catch (error) {
		thrown = error
	}
	expect(thrown).to.be.an('error')
	expect(thrown.code).to.equal('NO_DATA')
}