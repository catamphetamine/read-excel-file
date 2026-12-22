export default async function({ readSheetFromFile, expect }) {
	// Default behavior: strings are trimmed.
	const dataTrimmed = await readSheetFromFile()
	expect(dataTrimmed).to.deep.equal([
		['text']
	])

	// Custom behavior: strings are not trimmed.
	const dataNonTrimmed = await readSheetFromFile({ trim: false })
	expect(dataNonTrimmed).to.deep.equal([
		[' text ']
	])
}