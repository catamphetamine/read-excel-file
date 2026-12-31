import { describe, it } from 'mocha'
import { expect } from 'chai'

import parseObjectsFromDataRows, { parseObjectsFromDataRowsWithPerRowErrors, parseSeparatedSubstrings, getNextSubstring } from './parseObjectsFromDataRows.js'

// Additional included types.
import Integer from './types/additional/Integer.js'
import URL from './types/additional/URL.js'
import Email from './types/additional/Email.js'

const date = new Date(Date.UTC(2018, 3 - 1, 24))

describe('parseObjectsFromDataRows', () => {
	it('should include data row number in error objects', () => {
		const { errors, objects, columns } = parseObjectsFromDataRows([
			['NUMBER'],
			[null],
			[null]
		], {
			number: {
				column: 'NUMBER',
				type: Number,
				required: true
			}
		})

		expect(objects).to.be.undefined
		expect(errors).to.not.be.undefined
		expect(columns).to.deep.equal(['NUMBER'])

		expect(errors).to.deep.equal([{
			error: 'required',
			row: 1,
			column: 'NUMBER',
			columnIndex: 0,
			type: Number,
			value: null
		}, {
			error: 'required',
			row: 2,
			column: 'NUMBER',
			columnIndex: 0,
			type: Number,
			value: null
		}])
	})

	it('should include column index in error objects', () => {
		const { errors, objects, columns } = parseObjectsFromDataRows([
			['IRRELEVANT COLUMN 1', 'IRRELEVANT COLUMN 2', 'NUMBER'],
			[null, null, null]
		], {
			number: {
				column: 'NUMBER',
				type: Number,
				required: true
			},
			columnNotExists: {
				column: 'COLUMN NOT EXISTS',
				type: Number,
				required: true
			}
		})

		expect(objects).to.be.undefined
		expect(errors).to.not.be.undefined
		expect(columns).to.deep.equal(['IRRELEVANT COLUMN 1', 'IRRELEVANT COLUMN 2', 'NUMBER'])

		expect(errors).to.deep.equal([{
			error: 'required',
			row: 1,
			column: 'NUMBER',
			columnIndex: 2,
			type: Number,
			value: null
		}, {
			error: 'required',
			row: 1,
			column: 'COLUMN NOT EXISTS',
			columnIndex: -1,
			type: Number,
			value: undefined
		}])
	})

	it('should return all errors of all rows in order, and not slow down when there are many of them', () => {
		// When every error made a copy of the list of all previous errors,
		// this test didn't fit in the default 2-second timeout.
		const ROWS_COUNT = 60000

		const data = [['NUMBER 1', 'NUMBER 2']]
		while (data.length <= ROWS_COUNT) {
			data.push(['a', 'b'])
		}

		const { errors, objects } = parseObjectsFromDataRows(data, {
			number1: {
				column: 'NUMBER 1',
				type: Number
			},
			number2: {
				column: 'NUMBER 2',
				type: Number
			}
		})

		expect(objects).to.be.undefined
		expect(errors.length).to.equal(ROWS_COUNT * 2)

		// Doesn't call `expect()` for every error because that would be slow.
		expect(errors.every((error, i) => (
			error.row === Math.floor(i / 2) + 1 && error.columnIndex === i % 2
		))).to.equal(true)
	})
})

describe('parseObjectsFromDataRowsWithPerRowErrors', () => {
	it('should parse object from sheet data', () => {
		const results = parseObjectsFromDataRowsWithPerRowErrors([
			[
				'DATE',
				'NUMBER',
				'BOOLEAN',
				'STRING',
				'PHONE',
				'PHONE_TYPE'
			], [
				new Date(Date.parse('03/24/2018') - new Date().getTimezoneOffset() * 60 * 1000), // '43183', // '03/24/2018',
				'123',
				true,
				'abc',
				'(123) 456-7890',
				'(123) 456-7890'
			]
		], {
			date: {
				column: 'DATE',
				type: Date
			},
			number: {
				column: 'NUMBER',
				type: Number
			},
			boolean: {
				column: 'BOOLEAN',
				type: Boolean
			},
			string: {
				column: 'STRING',
				type: String
			},
			phone: {
				column: 'PHONE',
				type(value) {
					return '+11234567890'
				}
			},
			phoneType: {
				column: 'PHONE_TYPE',
				type(value) {
					return '+11234567890'
				}
			}
		})

		expect(results.length).to.equal(1)

		expect(results[0].object).to.exist
		expect(results[0].errors).to.be.undefined

		expect(results[0].object).to.deep.equal({
			date: date,
			number: 123,
			phone: '+11234567890',
			phoneType: '+11234567890',
			boolean: true,
			string: 'abc'
		})
	})

	it('should support schema entries that\'re just strings', () => {
		const results = parseObjectsFromDataRowsWithPerRowErrors([
			[
				'DATE',
				'NUMBER',
				'BOOLEAN',
				'STRING',
				'PROPERTY'
			], [
				new Date(Date.parse('03/24/2018') - new Date().getTimezoneOffset() * 60 * 1000), // '43183', // '03/24/2018',
				123,
				true,
				'abc',
				'prop'
			]
		], {
			date: 'DATE',
			number: 'NUMBER',
			boolean: {
				type: Boolean,
				column: 'BOOLEAN'
			},
			object: {
				boolean1: 'BOOLEAN',
				boolean2: {
					type: Boolean,
					column: 'BOOLEAN'
				},
				object2: {
					string: 'STRING'
				},
				object3: {
					required: false,
					schema: {
						property: 'PROPERTY',
						boolean3: 'BOOLEAN',
						boolean4: {
							type: Boolean,
							column: 'BOOLEAN'
						},
					}
				}
			}
		})

		expect(results.length).to.equal(1)

		expect(results[0].object).to.exist
		expect(results[0].errors).to.be.undefined

		expect(results[0].object).to.deep.equal({
			date: new Date(Date.UTC(2018, 3 - 1, 24)),
			number: 123,
			boolean: true,
			object: {
				boolean1: true,
				boolean2: true,
				object2: {
					string: 'abc'
				},
				object3: {
					property: 'prop',
					boolean3: true,
					boolean4: true,
				}
			}
		})
	})

	it('should support schema entries with no `type`s', () => {
		const results = parseObjectsFromDataRowsWithPerRowErrors([
			[
				'DATE',
				'NUMBER',
				'BOOLEAN',
				'STRING'
			], [
				new Date(Date.parse('03/24/2018') - new Date().getTimezoneOffset() * 60 * 1000), // '43183', // '03/24/2018',
				123,
				true,
				'abc'
			]
		], {
			date: {
				column: 'DATE'
			},
			number: {
				column: 'NUMBER'
			},
			boolean: {
				column: 'BOOLEAN'
			},
			string: {
				column: 'STRING'
			}
		})

		expect(results.length).to.equal(1)

		expect(results[0].object).to.exist
		expect(results[0].errors).to.be.undefined

		expect(results[0].object).to.deep.equal({
			date: date,
			number: 123,
			boolean: true,
			string: 'abc'
		})
	})

	it('should support header row values to be numbers', () => {
		const results = parseObjectsFromDataRowsWithPerRowErrors([
			[
				'COUNTRY',
				2025,
				2026
			],
			[
				'Norway',
				10,
				20
			],
			[
				'Sweden',
				30,
				'abc'
			],
			[
				'Finland',
				40,
				null
			]
		], {
			country: 'COUNTRY',
			previousYear: '2025',
			currentYear: {
				column: '2026',
				type: Number,
				required: true
			}
		})

		expect(results).to.deep.equal([{
			object: {
				country: 'Norway',
				previousYear: 10,
				currentYear: 20
			}
		}, {
			errors: [{
				error: 'invalid',
				reason: 'not_a_number',
				column: '2026',
				columnIndex: 2,
				type: Number,
				value: 'abc'
			}]
		}, {
			errors: [{
				error: 'required',
				column: '2026',
				columnIndex: 2,
				type: Number,
				value: null
			}]
		}])
	})

	it('should return an error when a propertry is required and the cell value is empty', () => {
		const results = parseObjectsFromDataRowsWithPerRowErrors([
			[
				'NUMBER',
				'STRING'
			],
			[
				null,
				'abc'
			]
		], {
			number: {
				column: 'NUMBER',
				type: Number,
				required: true
			},
			string: {
				column: 'STRING',
				type: String,
				required: true
			}
		})

		expect(results.length).to.equal(1)

		expect(results[0].object).to.be.undefined

		expect(results[0].errors).to.deep.equal([{
			error: 'required',
			// row: 1,
			column: 'NUMBER',
			columnIndex: 0,
			type: Number,
			value: null
		}])
	})

	it('should not skip empty rows', () => {
		const results = parseObjectsFromDataRowsWithPerRowErrors([
			['NAME'],
			// Non-empty row
			['Barack Obama'],
			// Empty row
			[null]
		], {
			name: {
				column: 'NAME',
				type: String
			}
		})

		expect(results.length).to.equal(2)

		expect(results[0].object).to.exist
		expect(results[0].errors).to.be.undefined

		expect(results[0].object).to.deep.equal({
			name: 'Barack Obama'
		})

		expect(results[1].object).to.equal(null)
		expect(results[1].errors).to.be.undefined
	})

	it('should support `required` function', () => {
		const schema = {
			courseTitle: {
				column: 'COURSE TITLE',
				type: String
			},
			notExists: {
				column: 'NOT EXISTS',
				type: Number,
				required: (parsedObject) => parsedObject.courseTitle === 'Chemistry'
			}
		}

		const data = [
			['COURSE TITLE'],
			// `required: true`.
			['Chemistry'],
			// `required: false`.
			['Math']
		]

		const results = parseObjectsFromDataRowsWithPerRowErrors(data, schema)

		expect(results.length).to.equal(2)

		expect(results[0].object).to.be.undefined
		expect(results[0].errors).to.not.be.undefined

		expect(results[0].errors).to.deep.equal([{
			error: 'required',
			// row: 1,
			column: 'NOT EXISTS',
			columnIndex: -1,
			value: undefined,
			// value: null,
			type: Number
		}])

		expect(results[1].object).to.not.be.undefined
		expect(results[1].errors).to.be.undefined

		expect(results[1].object).to.deep.equal({
			courseTitle: 'Math',
			notExists: undefined
		})
	})

	it('should parse arrays', () => {
		const results = parseObjectsFromDataRowsWithPerRowErrors([
			['NAMES'],
			// 'Barack Obama, "String, with, colons", Donald Trump'
			['Barack Obama, String, Donald Trump'],
			// Invalid syntax
			[', String'],
			// Empty row
			[null]
		], {
			names: {
				column: 'NAMES',
				type: [String]
			}
		})

		expect(results.length).to.equal(3)

		expect(results[0].object).to.exist
		expect(results[0].errors).to.be.undefined

		expect(results[0].object).to.deep.equal({
			// names: ['Barack Obama', 'String, with, colons', 'Donald Trump']
			names: ['Barack Obama', 'String', 'Donald Trump']
		})

		expect(results[1].object).to.be.undefined
		expect(results[1].errors).to.exist

		expect(results[1].errors).to.deep.equal([{
			error: 'invalid',
			reason: 'syntax',
			column: 'NAMES',
			columnIndex: 0,
			value: ', String',
			type: [String]
		}])

		expect(results[2].object).to.deep.equal(null)
		expect(results[2].errors).to.be.undefined
	})

	it('should parse integers', () => {
		const results = parseObjectsFromDataRowsWithPerRowErrors([
			[
				'INTEGER'
			], [
				'1'
			], [
				'1.2'
			]
		], {
			value: {
				column: 'INTEGER',
				type: Integer
			}
		})

		expect(results.length).to.equal(2)

		expect(results[0].object).to.exist
		expect(results[0].errors).to.be.undefined

		expect(results[0].object).to.deep.equal({
			value: 1
		})

		expect(results[1].object).to.be.undefined
		expect(results[1].errors).to.exist
		expect(results[1].errors.length).to.equal(1)

		expect(results[1].errors).to.deep.equal([{
			error: 'invalid',
			reason: 'not_an_integer',
			// row: 2,
			column: 'INTEGER',
			columnIndex: 0,
			type: Integer,
			value: '1.2'
		}])
	})

	// This test was originally submitted by `bardrop`:
	// https://github.com/catamphetamine/read-excel-file/pull/142
	it('should parse integers that don\'t fit in 32 bits', () => {
		// For example, EAN-13 barcodes.
		const results = parseObjectsFromDataRowsWithPerRowErrors([
			[
				'BARCODE'
			], [
				4006381333931
			], [
				'4006381333931'
			]
		], {
			barcode: {
				column: 'BARCODE',
				type: Integer
			}
		})

		expect(results.length).to.equal(2)

		expect(results[0].errors).to.be.undefined
		expect(results[0].object).to.deep.equal({
			barcode: 4006381333931
		})

		expect(results[1].errors).to.be.undefined
		expect(results[1].object).to.deep.equal({
			barcode: 4006381333931
		})
	})

	it('should parse URLs', () => {
		const results = parseObjectsFromDataRowsWithPerRowErrors([
			[
				'URL'
			], [
				'https://kremlin.ru'
			], [
				'kremlin.ru'
			]
		], {
			value: {
				column: 'URL',
				type: URL
			}
		})

		expect(results.length).to.equal(2)

		expect(results[0].object).to.exist
		expect(results[0].errors).to.be.undefined

		expect(results[0].object).to.deep.equal({
			value: 'https://kremlin.ru'
		})

		expect(results[1].object).to.be.undefined
		expect(results[1].errors).to.exist
		expect(results[1].errors.length).to.equal(1)

		expect(results[1].errors).to.deep.equal([{
			error: 'invalid',
			reason: 'not_a_url',
			// row: 2,
			column: 'URL',
			columnIndex: 0,
			type: URL,
			value: 'kremlin.ru'
		}])
	})

	it('should parse Emails', () => {
		const results = parseObjectsFromDataRowsWithPerRowErrors([
			[
				'EMAIL'
			], [
				'vladimir.putin@kremlin.ru'
			], [
				'123'
			]
		], {
			value: {
				column: 'EMAIL',
				type: Email
			}
		})

		expect(results.length).to.equal(2)

		expect(results[0].object).to.exist
		expect(results[0].errors).to.be.undefined

		expect(results[0].object).to.deep.equal({
			value: 'vladimir.putin@kremlin.ru'
		})

		expect(results[1].object).to.be.undefined
		expect(results[1].errors).to.exist
		expect(results[1].errors.length).to.equal(1)

		expect(results[1].errors).to.deep.equal([{
			error: 'invalid',
			reason: 'not_an_email',
			// row: 2,
			column: 'EMAIL',
			columnIndex: 0,
			type: Email,
			value: '123'
		}])
	})

	it('should call .validate()', () => {
		const results = parseObjectsFromDataRowsWithPerRowErrors([
			[
				'NAME'
			], [
				'George Bush'
			]
		], {
			name: {
				column: 'NAME',
				type: String,
				required: true,
				validate: (value) => {
					if (value === 'George Bush') {
						throw new Error('custom-error')
					}
				}
			}
		})

		expect(results.length).to.equal(1)

		expect(results[0].object).to.be.undefined
		expect(results[0].errors).to.exist

		expect(results[0].errors).to.deep.equal([{
			error: 'custom-error',
			// row: 1,
			column: 'NAME',
			columnIndex: 0,
			type: String,
			value: 'George Bush'
		}])
	})

	it('should validate numbers', () => {
		const results = parseObjectsFromDataRowsWithPerRowErrors([
			[
				'NUMBER'
			], [
				'123abc'
			]
		], {
			number: {
				column: 'NUMBER',
				type: Number,
				required: true
			}
		})

		expect(results.length).to.equal(1)

		expect(results[0].object).to.be.undefined
		expect(results[0].errors).to.exist

		expect(results[0].errors).to.deep.equal([{
			error: 'invalid',
			reason: 'not_a_number',
			// row: 1,
			column: 'NUMBER',
			columnIndex: 0,
			type: Number,
			value: '123abc'
		}])
	})

	it('should validate booleans', () => {
		const results = parseObjectsFromDataRowsWithPerRowErrors([
			[
				'TRUE',
				'FALSE',
				'INVALID'
			], [
				true,
				false,
				'TRUE'
			]
		], {
			true: {
				column: 'TRUE',
				type: Boolean,
				required: true
			},
			false: {
				column: 'FALSE',
				type: Boolean,
				required: true
			},
			invalid: {
				column: 'INVALID',
				type: Boolean,
				required: true
			}
		})

		expect(results.length).to.equal(1)

		expect(results[0].object).to.be.undefined
		expect(results[0].errors).to.exist

		expect(results[0].errors).to.deep.equal([{
			error: 'invalid',
			reason: 'not_a_boolean',
			// row: 1,
			column: 'INVALID',
			columnIndex: 2,
			type: Boolean,
			value: 'TRUE'
		}])
	})

	it('should validate dates', () => {
		const results = parseObjectsFromDataRowsWithPerRowErrors([
			[
				'DATE',
				'INVALID'
			], [
				date, // 03/24/2018',,
				'-'
			]
		], {
			date: {
				column: 'DATE',
				type: Date,
				required: true
			},
			invalid: {
				column: 'INVALID',
				type: Date,
				required: true
			}
		})

		expect(results.length).to.equal(1)

		expect(results[0].object).to.be.undefined
		expect(results[0].errors).to.exist

		expect(results[0].errors).to.deep.equal([{
			error: 'invalid',
			reason: 'not_a_date',
			// row: 1,
			column: 'INVALID',
			columnIndex: 1,
			type: Date,
			value: '-'
		}])
	})

	it('should throw parse() errors', () => {
		const type = () => {
			throw new Error('invalid')
		}

		const results = parseObjectsFromDataRowsWithPerRowErrors([
			[
				'PHONE',
				'PHONE_TYPE'
			], [
				'123',
				'123'
			]
		], {
			phone: {
				column: 'PHONE',
				type
			},
			phoneType: {
				column: 'PHONE_TYPE',
				type
			}
		})

		expect(results.length).to.equal(1)

		expect(results[0].object).to.be.undefined
		expect(results[0].errors).to.exist

		expect(results[0].errors).to.deep.equal([{
			error: 'invalid',
			// row: 1,
			column: 'PHONE',
			columnIndex: 0,
			value: '123',
			type
		}, {
			error: 'invalid',
			// row: 1,
			column: 'PHONE_TYPE',
			columnIndex: 1,
			value: '123',
			type
		}])
	})

	it('should map row numbers', () => {
		const results = parseObjectsFromDataRowsWithPerRowErrors([
			[
				'NUMBER'
			], [
				'123abc'
			]
		], {
			number: {
				column: 'NUMBER',
				type: Number
			}
		})

		// , { rowIndexSourceMap: [2, 5] })

		expect(results.length).to.equal(1)

		expect(results[0].object).to.be.undefined
		expect(results[0].errors).to.exist

		expect(results[0].errors).to.deep.equal([{
			error: 'invalid',
			reason: 'not_a_number',
			// row: 1,
			column: 'NUMBER',
			columnIndex: 0,
			type: Number,
			value: '123abc'
		}])
	})

	it('should validate "oneOf" (valid)', () => {
		const results = parseObjectsFromDataRowsWithPerRowErrors([
			[
				'STATUS'
			],
			[
				'STARTED'
			]
		], {
			status: {
				column: 'STATUS',
				type: String,
				oneOf: [
					'STARTED',
					'FINISHED'
				]
			}
		})

		expect(results.length).to.equal(1)

		expect(results[0].object).to.exist
		expect(results[0].errors).to.be.undefined

		expect(results[0].object).to.deep.equal({
			status: 'STARTED'
		})
	})

	it('should validate "oneOf" (not valid)', () => {
		const results = parseObjectsFromDataRowsWithPerRowErrors([
			[
				'STATUS'
			],
			[
				'SCHEDULED'
			]
		], {
			status: {
				column: 'STATUS',
				type: String,
				oneOf: [
					'STARTED',
					'FINISHED'
				]
			}
		})

		expect(results.length).to.equal(1)

		expect(results[0].object).to.be.undefined
		expect(results[0].errors).to.exist

		expect(results[0].errors).to.deep.equal([{
			error: 'invalid',
			reason: 'unknown',
			// row: 1,
			column: 'STATUS',
			columnIndex: 0,
			type: String,
			value: 'SCHEDULED'
		}])
	})

	it('should support `required: undefined` on nested objects (nested object properties are not required)', function() {
		const results = parseObjectsFromDataRowsWithPerRowErrors(
			[
				['A', 'B', 'CA', 'CB'],
				['a', 'b', null, null]
			],
			{
				a: {
					column: 'A',
					type: String
				},
				b: {
					column: 'B',
					type: String
				},
				c: {
    			schema: {
						a: {
							column: 'CA',
							type: String
						},
						b: {
							column: 'CB',
							type: String
						}
					}
				}
			}
		)

		expect(results.length).to.equal(1)

		expect(results[0].object).to.exist
		expect(results[0].errors).to.not.exist

		expect(results[0].object).to.deep.equal(
			{ a: 'a', b: 'b', c: null }
		)
	})

	it('should support `required: undefined` on nested objects (some of nested object properties are required)', function() {
		const results = parseObjectsFromDataRowsWithPerRowErrors(
			[
				['A', 'B', 'CA', 'CB'],
				['a', 'b', null, null]
			],
			{
				a: {
					column: 'A',
					type: String
				},
				b: {
					column: 'B',
					type: String
				},
				c: {
    			schema: {
						a: {
							column: 'CA',
							type: String
						},
						b: {
							column: 'CB',
							type: String,
							required: true
						}
					}
				}
			}
		)

		expect(results.length).to.equal(1)

		expect(results[0].object).to.not.exist
		expect(results[0].errors).to.exist

		expect(results[0].errors).to.deep.equal([{
			error: 'required',
			// row: 1,
			column: 'CB',
			columnIndex: 3,
			type: String,
			value: null
		}])
	})

	it('should support `required: false` on nested objects (nested object is completely absent)', function() {
		const results = parseObjectsFromDataRowsWithPerRowErrors(
			[
				['A', 'B', 'CA', 'CB'],
				['a', 'b', null, null]
			],
			{
				a: {
					column: 'A',
					type: String
				},
				b: {
					column: 'B',
					type: String
				},
				c: {
					required: false,
    			schema: {
						a: {
							column: 'CA',
							type: String
						},
						b: {
							column: 'CB',
							type: String,
							required: true
						}
					}
				}
			}
		)

		expect(results.length).to.equal(1)

		expect(results[0].object).to.exist
		expect(results[0].errors).to.be.undefined

		expect(results[0].object).to.deep.equal(
			{ a: 'a', b: 'b', c: null }
		)
	})

	it('should support `required: false` on nested objects (nested object is not absent)', function() {
		const results = parseObjectsFromDataRowsWithPerRowErrors(
			[
				['A', 'B', 'CA', 'CB'],
				['a', 'b', 'ca', null]
			],
			{
				a: {
					column: 'A',
					type: String
				},
				b: {
					column: 'B',
					type: String
				},
				c: {
					required: false,
    			schema: {
						a: {
							column: 'CA',
							type: String
						},
						b: {
							column: 'CB',
							type: String,
							required: true
						}
					}
				}
			}
		)

		expect(results.length).to.equal(1)

		expect(results[0].object).to.not.exist
		expect(results[0].errors).to.exist

		expect(results[0].errors).to.deep.equal([{
			error: 'required',
			// row: 1,
			column: 'CB',
			columnIndex: 3,
			type: String,
			value: null
		}])
	})

	it('should reduce empty nested objects to `null` by default', function() {
		const results = parseObjectsFromDataRowsWithPerRowErrors(
			[
				['A', 'B', 'CA', 'CB'],
				['a', 'b', 'ca', null],
				['a', null]
			],
			{
				a: {
					column: 'A',
					type: String
				},
				b: {
					column: 'B',
					type: String
				},
				c: {
    			schema: {
						a: {
							column: 'CA',
							type: String
						},
						b: {
							column: 'CB',
							type: String
						}
					}
				}
			}
		)

		expect(results.length).to.equal(2)

		expect(results[0].object).to.exist
		expect(results[0].errors).to.be.undefined

		expect(results[0].object).to.deep.equal(
			{ a: 'a', b: 'b', c: { a: 'ca', b: null } }
		)

		expect(results[1].object).to.exist
		expect(results[1].errors).to.be.undefined

		expect(results[1].object).to.deep.equal(
			{ a: 'a', b: null, c: null }
		)
	})

	it('should parse missing columns (`undefined` by default) and empty cells (`null` by default) (`required: false`)', () => {
		const results = parseObjectsFromDataRowsWithPerRowErrors([
			[
				'COLUMN_2',
				'COLUMN_3',
				'COLUMN_4'
			], [
				'12',
				'13',
				'14'
			], [
				'22',
				'23',
				null
			]
		], {
			column1: {
				column: 'COLUMN_1',
				type: String,
				required: false
			},
			column2: {
				column: 'COLUMN_2',
				type: String,
				required: false
			},
			column4: {
				column: 'COLUMN_4',
				type: String,
				required: false
			},
			column5: {
				column: 'COLUMN_5',
				type: String,
				required: false
			}
		})

		expect(results.length).to.equal(2)

		expect(results[0].object).to.exist
		expect(results[0].errors).to.be.undefined

		expect(results[0].object).to.deep.equal({
			column1: undefined,
			column2: '12',
			column4: '14',
			column5: undefined
		})

		expect(results[1].object).to.exist
		expect(results[1].errors).to.be.undefined

		expect(results[1].object).to.deep.equal({
			column1: undefined,
			column2: '22',
			column4: null,
			column5: undefined
		})
	})

	it('should parse missing columns (`undefined` by default) and empty cells (`null` by default) (`propertyValueWhenColumnIsMissing: null`) (`required: false`)', () => {
		const results = parseObjectsFromDataRowsWithPerRowErrors([
			[
				'COLUMN_2',
				'COLUMN_3',
				'COLUMN_4'
			], [
				'12',
				'13',
				'14'
			], [
				'22',
				'23',
				null
			]
		], {
			column1: {
				column: 'COLUMN_1',
				type: String,
				required: false
			},
			column2: {
				column: 'COLUMN_2',
				type: String,
				required: false
			},
			column4: {
				column: 'COLUMN_4',
				type: String,
				required: false
			},
			column5: {
				column: 'COLUMN_5',
				type: String,
				required: false
			}
		}, {
			propertyValueWhenColumnIsMissing: null
		})

		expect(results.length).to.equal(2)

		expect(results[0].object).to.exist
		expect(results[0].errors).to.be.undefined

		expect(results[0].object).to.deep.equal({
			column1: null,
			column2: '12',
			column4: '14',
			column5: null
		})

		expect(results[1].object).to.exist
		expect(results[1].errors).to.be.undefined

		expect(results[1].object).to.deep.equal({
			column1: null,
			column2: '22',
			column4: null,
			column5: null
		})
	})

	it('should parse missing columns (`undefined` by default) and empty cells (`null` by default) (`propertyValueWhenCellIsEmpty: undefined`) (`required: false`)', () => {
		const results = parseObjectsFromDataRowsWithPerRowErrors([
			[
				'COLUMN_2',
				'COLUMN_3',
				'COLUMN_4'
			], [
				'12',
				'13',
				'14'
			], [
				'22',
				'23',
				null
			]
		], {
			column1: {
				column: 'COLUMN_1',
				type: String,
				required: false
			},
			column2: {
				column: 'COLUMN_2',
				type: String,
				required: false
			},
			column4: {
				column: 'COLUMN_4',
				type: String,
				required: false
			},
			column5: {
				column: 'COLUMN_5',
				type: String,
				required: false
			}
		}, {
			propertyValueWhenCellIsEmpty: undefined
		})

		expect(results.length).to.equal(2)

		expect(results[0].object).to.exist
		expect(results[0].errors).to.be.undefined

		expect(results[0].object).to.deep.equal({
			column1: undefined,
			column2: '12',
			column4: '14',
			column5: undefined
		})

		expect(results[1].object).to.exist
		expect(results[1].errors).to.be.undefined

		expect(results[1].object).to.deep.equal({
			column1: undefined,
			column2: '22',
			column4: undefined,
			column5: undefined
		})
	})

	it('should parse missing columns (`undefined` by default) and empty cells (`null` by default) (`propertyValueWhenColumnIsMissing: null` and `propertyValueWhenCellIsEmpty: null`) (`required: false`)', () => {
		const results = parseObjectsFromDataRowsWithPerRowErrors([
			[
				'COLUMN_2',
				'COLUMN_3',
				'COLUMN_4'
			], [
				'12',
				'13',
				'14'
			], [
				'22',
				'23',
				null
			]
		], {
			column1: {
				column: 'COLUMN_1',
				type: String,
				required: false
			},
			column2: {
				column: 'COLUMN_2',
				type: String,
				required: false
			},
			column4: {
				column: 'COLUMN_4',
				type: String,
				required: false
			},
			column5: {
				column: 'COLUMN_5',
				type: String,
				required: false
			}
		}, {
			propertyValueWhenColumnIsMissing: null,
			propertyValueWhenCellIsEmpty: null
		})

		expect(results.length).to.equal(2)

		expect(results[0].object).to.exist
		expect(results[0].errors).to.be.undefined

		expect(results[0].object).to.deep.equal({
			column1: null,
			column2: '12',
			column4: '14',
			column5: null
		})

		expect(results[1].object).to.exist
		expect(results[1].errors).to.be.undefined

		expect(results[1].object).to.deep.equal({
			column1: null,
			column2: '22',
			column4: null,
			column5: null
		})
	})

	it('should parse missing columns (`undefined` by default) and empty cells (`null` by default) (`propertyValueWhenColumnIsMissing: null` and `propertyValueWhenCellIsEmpty: null`) (`required: true`)', () => {
		const results = parseObjectsFromDataRowsWithPerRowErrors([
			[
				'COLUMN_2',
				'COLUMN_3',
				'COLUMN_4'
			], [
				'12',
				'13',
				'14'
			], [
				'22',
				'23',
				null
			]
		], {
			column1: {
				column: 'COLUMN_1',
				type: String,
				required: false
			},
			column2: {
				column: 'COLUMN_2',
				type: String,
				required: false
			},
			column4: {
				column: 'COLUMN_4',
				type: String,
				required: false
			},
			column5: {
				column: 'COLUMN_5',
				type: String,
				required: true
			}
		}, {
			propertyValueWhenColumnIsMissing: null,
			propertyValueWhenCellIsEmpty: null
		})

		expect(results.length).to.equal(2)

		expect(results[0].object).to.be.undefined
		expect(results[0].errors).to.exist

		expect(results[0].errors).to.deep.equal([{
			error: 'required',
			// row: 1,
			column: 'COLUMN_5',
			columnIndex: -1,
			type: String,
			value: null
		}])

		expect(results[1].object).to.be.undefined
		expect(results[1].errors).to.exist

		expect(results[1].errors).to.deep.equal([{
			error: 'required',
			// row: 2,
			column: 'COLUMN_5',
			columnIndex: -1,
			type: String,
			value: null
		}])
	})
})

describe('getNextSubstring', () => {
	it('should parse substrings from a string with a given separator character', () => {
		expect(getNextSubstring('abcde,fg,h', ',', 0)).to.deep.equal(['abcde', 5])

		// Custom separator and trimming.
		expect(parseSeparatedSubstrings(' abcde,fg  , h ', ',')).to.deep.equal(['abcde', 'fg', 'h'])

		// Should ignore commas inside quotes.
		// expect(getNextSubstring('abc"de,f"g,h', ',', 0)).to.deep.equal(['abcde,fg', 10])

		// Custom separator and trimming.
		// Should ignore commas inside quotes.
		// expect(parseSeparatedSubstrings(' abc"de,f"g  , h ', ',')).to.deep.equal(['abcde,fg', 'h'])
	})

	it('should support passing a custom `transformEmptyObject()` function', () => {
		const { errors, objects } = parseObjectsFromDataRows([
			['NUMBER 1', 'NUMBER 2'],
			[1000, null],
			[null, null]
		], {
			number1: {
				column: 'NUMBER 1',
				type: Number
			},
			object: {
				schema: {
					number2: {
						column: 'NUMBER 2',
						type: Number
					}
				}
			}
		}, {
			transformEmptyObject: (object, { path }) => {
				if (!path) {
					return 1
				}
				return 2
			}
		})

		expect(objects).to.not.be.undefined
		expect(errors).to.be.undefined

		expect(objects).to.deep.equal([{ number1: 1000, object: 2 }, 1])
	})

	it('should support passing a custom `transformEmptyArray()` function', () => {
		const { errors, objects } = parseObjectsFromDataRows([
			['STRING', 'NUMBER'],
			[null, 1]
		], {
			string: {
				column: 'STRING',
				type: [String]
			},
			number: {
				column: 'NUMBER',
				type: Number
			}
		}, {
			transformEmptyArray: (array, { path }) => {
				if (path === 'string') {
					return 'd'
				}
				return 'e'
			}
		})

		expect(objects).to.not.be.undefined
		expect(errors).to.be.undefined

		expect(objects).to.deep.equal([
			{ string: 'd', number: 1 }
		])
	})

	it('should support passing custom `propertyValueWhenColumnIsMissing` / `propertyValueWhenCellIsEmpty` options', () => {
		const { errors, objects } = parseObjectsFromDataRows([
			['NUMBER 1', 'NUMBER 2'],
			[1000, null]
		], {
			number2: {
				column: 'NUMBER 2',
				type: Number
			},
			number3: {
				column: 'NUMBER 3',
				type: Number
			}
		}, {
			propertyValueWhenColumnIsMissing: '-',
			propertyValueWhenCellIsEmpty: ' ',
			// Even when `propertyValueWhenColumnIsMissing` or `propertyValueWhenCellIsEmpty`
			// are defined as non-`undefined` and non-`null` values, the enclosing object
			// will still be considered empty. To work around that type of "gotcha",
			// here it also specifies a custom `transformEmptyObject()` function
			// that doesn't discard the enclosing object.
			transformEmptyObject(object, { path }) {
				return object
			}
		})

		expect(objects).to.not.be.undefined
		expect(errors).to.be.undefined

		expect(objects).to.deep.equal([{ number2: ' ', number3: '-' }])
	})
})