export default async function({ readSheetFromFile, expect }) {
	const data = await readSheetFromFile()

	expect(data).to.deep.equal([
		['One', 'Two'],
		['Three', 'Four']
	])
}