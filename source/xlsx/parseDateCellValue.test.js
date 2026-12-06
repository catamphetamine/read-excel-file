import { describe, it } from 'mocha'
import { expect } from 'chai'

import parseDateCellValue from './parseDateCellValue.js'

describe('parseDateCellValue', () => {
	it('should parse a date', () => {
		expect(parseDateCellValue('2023-03-15')).to.equal(Date.parse('2023-03-15T00:00:00.000Z'))
	})

	it('should parse a date and time without a time zone as UTC', () => {
		expect(parseDateCellValue('2023-03-15T18:00:00.000')).to.equal(Date.parse('2023-03-15T18:00:00.000Z'))
		expect(parseDateCellValue('2023-03-15T18:00:00')).to.equal(Date.parse('2023-03-15T18:00:00.000Z'))
		expect(parseDateCellValue('2023-03-15T18:22:13.33344007842242475')).to.equal(Date.parse('2023-03-15T18:22:13.333Z'))
	})

	it('should parse a date and time with a time zone', () => {
		expect(parseDateCellValue('2021-06-10T00:47:45.700Z')).to.equal(Date.parse('2021-06-10T00:47:45.700Z'))
		expect(parseDateCellValue('2021-06-10T03:47:45.700+03:00')).to.equal(Date.parse('2021-06-10T00:47:45.700Z'))
	})

	it('should parse a time the same way as a "serial" date less than 1', () => {
		expect(parseDateCellValue('06:00:00.000')).to.equal(Date.parse('1899-12-30T06:00:00.000Z'))
		expect(parseDateCellValue('00:00:01.0000000000000023075')).to.equal(Date.parse('1899-12-30T00:00:01.000Z'))
		expect(parseDateCellValue('23:59')).to.equal(Date.parse('1899-12-30T23:59:00.000Z'))
	})

	it('should parse a time the same way as a "serial" date less than 1 (1904 baseline)', () => {
		expect(parseDateCellValue('06:00:00.000', true)).to.equal(Date.parse('1904-01-01T06:00:00.000Z'))
	})

	it('should not parse an invalid value', () => {
		expect(parseDateCellValue('abc')).to.be.undefined
		expect(parseDateCellValue('25:00:00')).to.be.undefined
		expect(parseDateCellValue('12:60:00')).to.be.undefined
	})
})
