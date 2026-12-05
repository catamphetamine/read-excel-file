// This test was originally submitted by Koh Hom(Xu Feng):
// https://github.com/catamphetamine/read-excel-file/pull/138

export default async function({ readSheetFromFile, readSheetsFromFile, expect }) {
	const sheets = [
		{ sheet: 'Normal', data: [['rId1']] },
		{ sheet: 'Prototype', data: [['__proto__']] },
		{ sheet: 'Constructor', data: [['constructor']] },
		{ sheet: 'String', data: [['toString']] }
	]

	expect(await readSheetsFromFile()).to.deep.equal(sheets)
	expect(await readSheetFromFile('Prototype')).to.deep.equal(sheets[1].data)
	expect(await readSheetFromFile(2)).to.deep.equal(sheets[1].data)
	expect(await readSheetsFromFile({ sheets: [3, 2, 1] })).to.deep.equal([
		sheets[2],
		sheets[1],
		sheets[0]
	])
}