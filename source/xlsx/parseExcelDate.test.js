import { describe, it } from 'mocha'
import { expect } from 'chai'

import parseExcelDate from './parseExcelDate.js'

describe('parseExcelDate', () => {
	it('should parse Excel "serial" dates', () => {
		const date = new Date(Date.UTC(2018, 3 - 1, 24))
    // Excel stores dates as integers.
    // E.g. '24/03/2018' === 43183
		expect(parseExcelDate(43183).getTime()).to.equal(date.getTime())
	})

	it('should parse Excel "serial" dates (1904 baseline)', () => {
		const date = new Date(Date.UTC(2018, 3 - 1, 24))
    // Excel stores dates as integers.
    // E.g. '24/03/2018' === 43183
		const DAYS_BETWEEN_1900_EPOCH_AND_1904_EPOCH = 1462
		expect(parseExcelDate(43183 - DAYS_BETWEEN_1900_EPOCH_AND_1904_EPOCH, true).getTime()).to.equal(date.getTime())
	})

	it('should parse time specified as an Excel "serial" date (1904 baseline)', () => {
		expect(parseExcelDate(0.25, true)).to.deep.equal('1904-01-01T06:00:00.000Z')
		// https://github.com/catamphetamine/read-excel-file/issues/141
		// Or, if it chose a uniform baseline between `date1904` and non-`date1904` systems:
		// expect(parseExcelDate(0.25, true)).to.deep.equal('1899-12-31T06:00:00.000Z')
	})

	it('should not lose a millisecond to floating-point error in the time part', () => {
		// Excel stores "2023-01-01 16:00" as 44927.666666666664,
		// which is a tiny bit less than the exact value.
		expect(parseExcelDate(44927.666666666664).toISOString()).to.equal('2023-01-01T16:00:00.000Z')
		// Excel stores "1970-01-01 02:24" as 25569.1.
		expect(parseExcelDate(25569.1).toISOString()).to.equal('1970-01-01T02:24:00.000Z')
		// Excel stores "2023-01-01 00:00:01" as 44927.00001157407.
		expect(parseExcelDate(44927.00001157407).toISOString()).to.equal('2023-01-01T00:00:01.000Z')
	})

	it('should parse Excel "serial" dates before March 1st, 1900', () => {
		// Excel thinks that February 29th, 1900 existed, so only the dates after it lag 1 day behind.
		expect(parseExcelDate(1).toISOString()).to.equal('1900-01-01T00:00:00.000Z')
		expect(parseExcelDate(1.25).toISOString()).to.equal('1900-01-01T06:00:00.000Z')
		expect(parseExcelDate(31).toISOString()).to.equal('1900-01-31T00:00:00.000Z')
		expect(parseExcelDate(59).toISOString()).to.equal('1900-02-28T00:00:00.000Z')
		expect(parseExcelDate(59.5).toISOString()).to.equal('1900-02-28T12:00:00.000Z')
		// The non-existent February 29th, 1900.
		expect(parseExcelDate(60).toISOString()).to.equal('1900-02-28T00:00:00.000Z')
		expect(parseExcelDate(61).toISOString()).to.equal('1900-03-01T00:00:00.000Z')
		// A time without a date stays where it was.
		expect(parseExcelDate(0.5).toISOString()).to.equal('1899-12-31T12:00:00.000Z')
	})
})
