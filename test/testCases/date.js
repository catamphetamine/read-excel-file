export default async function({ readSheetFromFile, expect }) {
	const data = await readSheetFromFile()

	expect(data).to.deep.equal([
		[
			'"12:00"',
			new Date('1899-12-31T12:00:00.000Z'),
			null,
			null,
			null
		],
		[
			'"Dec 31, 1899"',
			'"Jan 1, 1900"',
			'"Feb 28, 1900"',
			'"Feb 29, 1900"',
			'"Mar 1, 1900"'
		],
		[
			new Date('1899-12-31T00:00:00.000Z'),
			new Date('1900-01-01T00:00:00.000Z'),
			new Date('1900-02-28T00:00:00.000Z'),
			new Date('1900-02-28T00:00:00.000Z'),
			new Date('1900-03-01T00:00:00.000Z')
		]
	])
}