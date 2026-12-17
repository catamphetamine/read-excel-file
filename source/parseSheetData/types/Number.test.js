import { describe, it } from 'mocha'
import { expect } from 'chai'

import NumberType from './Number.js'

describe('Number', () => {
	function expectNotANumber(value) {
		expect(() => NumberType(value)).to.throw().with.property('reason', 'not_a_number')
	}

	it('should parse a number', () => {
		expect(NumberType(1.5)).to.equal(1.5)
		expect(NumberType('1.5')).to.equal(1.5)
		expect(NumberType('-12')).to.equal(-12)
	})

	it('should parse a string number with trailing zeros in the fractional part', () => {
		expect(NumberType('1.50')).to.equal(1.5)
		expect(NumberType('19.90')).to.equal(19.9)
		expect(NumberType('2.0')).to.equal(2)
		expect(NumberType('-0.10')).to.equal(-0.1)
		expect(NumberType('100.000')).to.equal(100)
	})

	it('should not parse a string that is not written as a plain number', () => {
		expectNotANumber('')
		expectNotANumber(' ')
		expectNotANumber('123abc')
		expectNotANumber('0x10')
		expectNotANumber('1e3')
		expectNotANumber('007')
		expectNotANumber('2.')
		expectNotANumber('1.50a')
		// A number that can't be represented exactly is still rejected.
		expectNotANumber('0.10000000000000000001')
	})
})
