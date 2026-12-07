// This file was originally submitted by Oba Yang:
// https://github.com/catamphetamine/read-excel-file/pull/139

import { describe, it } from 'mocha'
import { expect } from 'chai'

import parseDateString from './parseDateString.js'

describe('parseDateString', () => {
	it('should parse a date', () => {
		expect(parseDateString('2023-03-15')).to.deep.equal(new Date('2023-03-15T00:00:00.000Z'))
	})

	it('should parse a date and time without a time zone as UTC', () => {
		expect(parseDateString('2023-03-15T18:00:00.000')).to.deep.equal(new Date('2023-03-15T18:00:00.000Z'))
		expect(parseDateString('2023-03-15T18:00:00')).to.deep.equal(new Date('2023-03-15T18:00:00.000Z'))
		expect(parseDateString('2023-03-15T18:22:13.33344007842242475')).to.deep.equal(new Date('2023-03-15T18:22:13.333Z'))
	})

	it('should parse a date and time with a time zone', () => {
		expect(parseDateString('2021-06-10T00:47:45.700Z')).to.deep.equal(new Date('2021-06-10T00:47:45.700Z'))
		expect(parseDateString('2021-06-10T03:47:45.700+03:00')).to.deep.equal(new Date('2021-06-10T00:47:45.700Z'))
	})

	it('should parse a time the same way as a "serial" date less than 1', () => {
		expect(parseDateString('06:00:00.000')).to.deep.equal(new Date('1899-12-31T06:00:00.000Z'))
		expect(parseDateString('00:00:01.0000000000000023075')).to.deep.equal(new Date('1899-12-31T00:00:01.000Z'))
		expect(parseDateString('23:59')).to.deep.equal(new Date('1899-12-31T23:59:00.000Z'))
	})

	it('should parse a time the same way as a "serial" date less than 1 (1904 baseline)', () => {
		expect(parseDateString('06:00:00.000', true)).to.deep.equal(new Date('1904-01-01T06:00:00.000Z'))
	})

	it('should not parse an invalid value', () => {
		expect(isNaN(parseDateString('abc').getTime())).to.equal(true)
		expect(isNaN(parseDateString('25:00:00').getTime())).to.equal(true)
		expect(isNaN(parseDateString('12:60:00').getTime())).to.equal(true)
	})
})