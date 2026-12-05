export default async function({ readSheetFromFile, expect }) {
	// `<workbookPr date1904="true"/>`: `date1904` is an `xsd:boolean`, so `true` is the same as `1`.
	// The only cell holds serial date `45000` which is `2023-03-15` in a 1900-based file
	// and `2027-03-16` in a 1904-based one.
	const data = await readSheetFromFile()

	expect(data.length).to.equal(3)

	expect(data[1][1]).to.deep.equal(new Date(Date.UTC(2004, 1 - 1, 6)))
	expect(data[1][3]).to.equal(true)

	expect(data[2][1]).to.deep.equal(new Date(Date.UTC(2009, 4 - 1, 4)))
	expect(data[2][3]).to.equal(false)
}