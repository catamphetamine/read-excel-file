import { describe, it } from 'mocha'
import { expect } from 'chai'

import InvalidSpreadsheetError from '../error/InvalidSpreadsheetError.js'

import parseBoolean from './parseBoolean.js'

describe('parseBoolean', () => {
	it('should parse booleans', () => {
		expect(parseBoolean('1')).to.equal(true)
		expect(parseBoolean('true')).to.equal(true)

		expect(parseBoolean('0')).to.equal(false)
		expect(parseBoolean('false')).to.equal(false)

		expect(() => parseBoolean('.')).to.throw(InvalidSpreadsheetError)
	})
})