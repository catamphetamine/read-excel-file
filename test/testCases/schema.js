// Parse objects from sheet data when `schema` parameter is passed.
export default async function({ readSheetFromFile, expect }) {
	await testClonableSchema({ readSheetFromFile, expect })
	await testClonableSchemaWithSimpleNotation({ readSheetFromFile, expect })
	await testClonableSchemaThatProducesErrors({ readSheetFromFile, expect })
	await testClonableSchemaWithCustomParseNumberFunction({ readSheetFromFile, expect })

	await testNonClonableSchemaWithValidateFunction({ readSheetFromFile, expect })
	await testNonClonableSchemaWithParseFunction({ readSheetFromFile, expect })
}

async function testClonableSchema({ readSheetFromFile, expect }) {
	// This variant of `schema` is clonable, and no `parseNumber()` function is specified,
	// so the schema tranformations will be done in a worker (when available).
	const schema = {
		info: {
			base: {
				name: {
					column: 'Name'
				},
				dateOfBirth: {
					column: 'Date of Birth',
					type: Date
				},
			},
			income: {
				column: 'Income',
				type: Number
			}
		},
		married: {
			column: 'Married',
			type: Boolean
		}
	}

	const { objects, errors, columns } = await readSheetFromFile({ schema })

	expect(columns).to.deep.equal([
		'Name',
		'Date of Birth',
		'Income',
		'Married'
	])

	expect(errors).to.be.undefined

	expect(objects).to.deep.equal([
		{
			info: {
				base: {
					name: 'John Smith',
					dateOfBirth: new Date(Date.UTC(2000, 1 - 1, 5))
				},
				income: 120000
			},
			married: true
		},
		{
			info: {
				base: {
					name: 'Alice Brown',
					dateOfBirth: new Date(Date.UTC(2005, 4 - 1, 3))
				},
				income: 60000
			},
			married: false
		}
	])
}

async function testClonableSchemaWithSimpleNotation({ readSheetFromFile, expect }) {
	// Simplified form of a schema — just column names.
	const schema = {
		info: {
			base: {
				name: 'Name',
				dateOfBirth: 'Date of Birth',
			},
			income: 'Income'
		},
		married: 'Married'
	}

	const { objects, errors, columns } = await readSheetFromFile({ schema })

	expect(columns).to.deep.equal([
		'Name',
		'Date of Birth',
		'Income',
		'Married'
	])

	expect(errors).to.be.undefined

	expect(objects).to.deep.equal([
		{
			info: {
				base: {
					name: 'John Smith',
					dateOfBirth: new Date(Date.UTC(2000, 1 - 1, 5))
				},
				income: 120000
			},
			married: true
		},
		{
			info: {
				base: {
					name: 'Alice Brown',
					dateOfBirth: new Date(Date.UTC(2005, 4 - 1, 3))
				},
				income: 60000
			},
			married: false
		}
	])
}

async function testClonableSchemaThatProducesErrors({ readSheetFromFile, expect }) {
	// Clonable schema that produces errors.
	const schema = {
		name: {
			column: 'Absent Column',
			required: true
		},
		dateOfBirth: {
			column: 'Date of Birth',
			type: Date
		},
		income: {
			column: 'Income',
			type: Number
		},
		married: {
			column: 'Married',
			type: Boolean
		}
	}

	const { objects, errors, columns } = await readSheetFromFile({ schema })

	expect(columns).to.deep.equal([
		'Name',
		'Date of Birth',
		'Income',
		'Married'
	])

	expect(objects).to.be.undefined

	expect(errors).to.deep.equal([
		{
			error: 'required',
			row: 1,
			columnIndex: -1,
			column: 'Absent Column',
			value: undefined
		},
		{
			error: 'required',
			row: 2,
			columnIndex: -1,
			column: 'Absent Column',
			value: undefined
		}
	])
}

async function testClonableSchemaWithCustomParseNumberFunction({ readSheetFromFile, expect }) {
	// This variant of `schema` is clonable, but a custom `parseNumber()` function is specified,
	// so the schema tranformations won't be done in a worker and will be done in the main thread.
	const schema = {
		info: {
			base: {
				name: {
					column: 'Name'
				},
				dateOfBirth: {
					column: 'Date of Birth',
					type: Date
				},
			},
			income: {
				column: 'Income',
				type: Number
			}
		},
		married: {
			column: 'Married',
			type: Boolean
		}
	}

	const { objects, errors, columns } = await readSheetFromFile({
		schema,
		parseNumber: (string) => {
			return 1000 * Number(string)
		}
	})

	expect(columns).to.deep.equal([
		'Name',
		'Date of Birth',
		'Income',
		'Married'
	])

	expect(errors).to.be.undefined

	expect(objects).to.deep.equal([
		{
			info: {
				base: {
					name: 'John Smith',
					dateOfBirth: new Date(Date.UTC(2000, 1 - 1, 5))
				},
				income: 120000 * 1000
			},
			married: true
		},
		{
			info: {
				base: {
					name: 'Alice Brown',
					dateOfBirth: new Date(Date.UTC(2005, 4 - 1, 3))
				},
				income: 60000 * 1000
			},
			married: false
		}
	])
}

async function testNonClonableSchemaWithValidateFunction({ readSheetFromFile, expect }) {
	// This variant of `schema` is not clonable, so the schema tranformations
	// won't be done in a worker and will be done in the main thread.
	const schema = {
		info: {
			base: {
				name: {
					column: 'Name',
					validate: (value) => value.length > 2
				},
				dateOfBirth: {
					column: 'Date of Birth',
					type: Date
				},
			},
			income: {
				column: 'Income',
				type: Number
			}
		},
		married: {
			column: 'Married',
			type: Boolean
		}
	}

	const { objects, errors, columns } = await readSheetFromFile({ schema })

	expect(columns).to.deep.equal([
		'Name',
		'Date of Birth',
		'Income',
		'Married'
	])

	expect(errors).to.be.undefined

	expect(objects).to.deep.equal([
		{
			info: {
				base: {
					name: 'John Smith',
					dateOfBirth: new Date(Date.UTC(2000, 1 - 1, 5))
				},
				income: 120000
			},
			married: true
		},
		{
			info: {
				base: {
					name: 'Alice Brown',
					dateOfBirth: new Date(Date.UTC(2005, 4 - 1, 3))
				},
				income: 60000
			},
			married: false
		}
	])
}

async function testNonClonableSchemaWithParseFunction({ readSheetFromFile, expect }) {
	// This variant of `schema` is not clonable, so the schema tranformations
	// won't be done in a worker and will be done in the main thread.
	const schema = {
		info: {
			base: {
				name: {
					column: 'Name',
					type: (value) => '(' + value.length + ') ' + value
				},
				dateOfBirth: {
					column: 'Date of Birth',
					type: Date
				},
			},
			income: {
				column: 'Income',
				type: Number
			}
		},
		married: {
			column: 'Married',
			type: Boolean
		}
	}

	const { objects, errors, columns } = await readSheetFromFile({ schema })

	expect(columns).to.deep.equal([
		'Name',
		'Date of Birth',
		'Income',
		'Married'
	])

	expect(errors).to.be.undefined

	expect(objects).to.deep.equal([
		{
			info: {
				base: {
					name: '(10) John Smith',
					dateOfBirth: new Date(Date.UTC(2000, 1 - 1, 5))
				},
				income: 120000
			},
			married: true
		},
		{
			info: {
				base: {
					name: '(11) Alice Brown',
					dateOfBirth: new Date(Date.UTC(2005, 4 - 1, 3))
				},
				income: 60000
			},
			married: false
		}
	])
}
