export default async function({ readSheetFromFile, expect }) {
	const data = await readSheetFromFile()

	expect(data).to.deep.equal([
		// Shared strings.
		['<b>Tom & Jerry</b> &amp; Co', 'Tom & Jerry & Spike', 'Tom & Jerry', 'Tom & Jerry'],
		// Inline strings.
		['<b>Tom & Jerry</b> &amp; Co', 'Tom & Jerry & Spike', 'Tom & Jerry', 'Tom & Jerry'],
		// `<v/>` values: numbers, a pre-computed result of a formula and an index of a shared string.
		[123, 123, 'Tom & Jerry', 'Tom & Jerry']
	])
}