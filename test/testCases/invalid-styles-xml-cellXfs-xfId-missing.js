export default async function({ readSheetFromFile, expect }) {
	const rows = await readSheetFromFile()
	expect(rows.length).to.equal(3)
	expect(rows[1][1]).to.deep.equal(new Date(Date.UTC(2000, 1 - 1, 5)))
}