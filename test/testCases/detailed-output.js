export default async function({ readSheetFromFile, readSheetsFromFile, expect }) {
	const cells = await readSheetFromFile({ detailed: true })

	expect(cells.length).to.equal(4)

	expect(cells).to.deep.equal([
		[
			{ value: 'Name', formatId: 0 }, // `formatId: 0` means "General"
			{ value: 'Date of Birth', formatId: 0 }, // `formatId: 0` means "General"
			{ value: 'Income', formatId: 0 }, // `formatId: 0` means "General"
			{ value: 'Married', formatId: 0 }, // `formatId: 0` means "General"
			{ value: 'merged columns', formatId: 0} // `formatId: 0` means "General"
		],
		[
			{ value: 'John Smith', formatId: 49 }, // `formatId: 49` means "@" ("Text")
			{ value: new Date(Date.UTC(2000, 1 - 1, 5)), format: 'mm/dd/yyyy' },
			{ value: 120000, formatId: 4 }, // `formatId: 4` means "0.00"
			{ value: true },
			{ value: null }
		],
		[
			{ value: 'Alice Brown', formatId: 49 }, // `formatId: 49` means "@" ("Text")
			{ value: new Date(Date.UTC(2005, 4 - 1, 3)), format: 'mm/dd/yyyy' },
			{ value: 60000, formatId: 4 }, // `formatId: 4` means "0.00"
			{ value: false },
			{ value: null }
		],
		[
			{ value: null },
			{ value: 'merged row', formatId: 0 }, // `formatId: 0` means "General"
			{ value: null },
			{ value: null },
			{ value: 90000, formatId: 4, formula: 'AVERAGE(C2:C3)'} // `formatId: 4` means "0.00"
		]
	])

	const sheets = await readSheetsFromFile({ detailed: true })

	expect(sheets.length).to.equal(1)

	expect(sheets[0].cells.length).to.equal(4)

	expect(sheets[0].mergedCells).to.deep.equal([
		[[1, 5], [3, 6]],
		[[4, 2], [4, 4]]
	])
}