import { describe, it } from 'mocha'
import { expect } from 'chai'

import { isInteger } from './Integer.js'

describe('Integer', () => {
	it('should validate an Integer', () => {
		expect(isInteger(1.2)).to.equal(false)
		expect(isInteger(1)).to.equal(true)
		expect(isInteger(0)).to.equal(true)
		expect(isInteger(-0)).to.equal(true)
		expect(isInteger(-1)).to.equal(true)
		expect(isInteger(-1.2)).to.equal(false)
	})

	it('should validate an Integer that doesn\'t fit in 32 bits', () => {
		expect(isInteger(2147483647)).to.equal(true)
		expect(isInteger(2147483648)).to.equal(true)
		expect(isInteger(2147483648.5)).to.equal(false)
		expect(isInteger(-2147483648)).to.equal(true)
		expect(isInteger(-2147483649)).to.equal(true)
		expect(isInteger(-2147483649.5)).to.equal(false)
		// An EAN-13 barcode.
		expect(isInteger(4006381333931)).to.equal(true)
		expect(isInteger(Number.MAX_SAFE_INTEGER)).to.equal(true)
		expect(isInteger(Number.MIN_SAFE_INTEGER)).to.equal(true)
	})
})