// Non-strict auto-repair feature has been requested by some users:
// https://gitlab.com/catamphetamine/read-excel-file/-/work_items/118
export default async function({ readSheetFromFile, expect }) {
	const data = await readSheetFromFile()
	expect(data).to.deep.equal([])
}