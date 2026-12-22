export default async function({ readSheetFromFile, expect }) {
	const data = await readSheetFromFile({
		parseNumber: (string) => {
			if (typeof string !== 'string') {
				throw new Error('Expected a string in `parseNumber()` function. Got a ' + typeof string)
			}
			return Number(string) + 1000
		}
	})

	expect(data).to.deep.equal([
		[
			'START DATE',
			'NUMBER OF STUDENTS',
			'IS FREE',
			'COST',
			'COURSE TITLE',
			'CONTACT'
		],
		[
			new Date(Date.UTC(2018, 3 - 1, 24)),
			1000 + 123,
			false,
			1000 + 210.45,
			'Chemistry',
			'(123) 456-7890'
		]
	])

	// When `parseNumber()` throws an error, it should be re-thrown as is.
	try {
		await readSheetFromFile({
			parseNumber: () => {
				throw new Error('Test `parseNumber()` error')
			}
		})
		throw new Error('Should have thrown an error')
	} catch (error) {
		expect(error.message).to.equal('Test `parseNumber()` error')
	}
}