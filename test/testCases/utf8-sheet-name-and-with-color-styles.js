export default async function({ readSheetsFromFile, expect }) {
	const sheets = await readSheetsFromFile({ trim: false })
	expect(sheets.length).to.equal(1)
	expect(sheets[0].sheet).to.equal('ロックスケジュール')
	expect(sheets[0].data).to.deep.equal([
		['id', 'memo'],
		[1, 'abc def ghi '],
		[2, 'pqr stu']
	])
}