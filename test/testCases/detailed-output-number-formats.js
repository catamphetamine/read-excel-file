// `detailed-output-number-formats.xlsx` has the following cell styles in `styles.xml`:
//
// * `<xf></xf>` and `<xf fontId="1" applyFont="1"></xf>` that don't have a `numFmtId` attribute.
//   The attribute is optional and defaults to `0` ("General").
//   `write-excel-file` writes such styles for cells that don't have a number format.
// * `<xf numFmtId="100"/>`: a custom number format that is defined in `<numFmts/>` under an ID below `164`.
// * `<xf numFmtId="164"/>`: a custom number format that is defined in `<numFmts/>`.
// * `<xf numFmtId="2"/>`: a built-in number format.
//
export default async function({ readSheetFromFile, expect }) {
	expect(await readSheetFromFile()).to.deep.equal([
		['Name', 'Weight', 'Price', 'Tax'],
		['Ann', 61.5, 1234.5, 0.25]
	])

	expect(await readSheetFromFile({ detailed: true })).to.deep.equal([
		[
			{ value: 'Name', formatId: 0 }, // `formatId: 0` means "General"
			{ value: 'Weight', formatId: 0 }, // `formatId: 0` means "General"
			{ value: 'Price', formatId: 0 }, // `formatId: 0` means "General"
			{ value: 'Tax', formatId: 0 } // `formatId: 0` means "General"
		],
		[
			{ value: 'Ann', formatId: 0 }, // `formatId: 0` means "General"
			{ value: 61.5, format: '0.0" kg"' },
			{ value: 1234.5, format: '#,##0.000' },
			{ value: 0.25, formatId: 2 } // `formatId: 2` means "0.00"
		]
	])
}
