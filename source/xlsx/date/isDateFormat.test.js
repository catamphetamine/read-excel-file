import { describe, it } from 'mocha'
import { expect } from 'chai'

import { isDateFormatTemplate } from './isDateFormat.js'

describe('isDateFormat', () => {
	it('should detect date format', () => {
		expect(isDateFormatTemplate('dd/mm/yyyy')).to.equal(true)
		expect(isDateFormatTemplate('dd/mm/yy;@')).to.equal(true)
		expect(isDateFormatTemplate('d/m/yyyy;@')).to.equal(true)
		expect(isDateFormatTemplate('d/m/yy;@')).to.equal(true)

		expect(isDateFormatTemplate('[$-40c]yyyy-mm-dd')).to.equal(true)
		expect(isDateFormatTemplate('[$-419]d-mmm-yyyy;@')).to.equal(true)
		expect(isDateFormatTemplate('[$-419]mmmm yyyy;@')).to.equal(true)
		expect(isDateFormatTemplate('[$-419]d mmm;@')).to.equal(true)
		expect(isDateFormatTemplate('[$-419]d mmm yy;@')).to.equal(true)
		expect(isDateFormatTemplate('[$-419]d mmm yyyy;@')).to.equal(true)
		expect(isDateFormatTemplate('[$-FC19]dd mmmm yyyy;@')).to.equal(true)
		expect(isDateFormatTemplate('[$-FC19]dd\\ mmmm\\ yyyy\\ \\г\\.;@')).to.equal(true)
		expect(isDateFormatTemplate('[$-FC19]dd mmmm yyyy г.;@')).to.equal(true)
		expect(isDateFormatTemplate('[$-419]dddd d mmmm yyyy г.;@')).to.equal(true)
		expect(isDateFormatTemplate('[$-804]aaaa;@')).to.equal(true)
		expect(isDateFormatTemplate('[$-en-US]yyyy-mm-dd')).to.equal(true)
		expect(isDateFormatTemplate('[<45000]"Due: "yyyy-mm-dd; "Date: "yyyy-mm-dd')).to.equal(true)
		expect(isDateFormatTemplate('[<40000]"Old";mm/dd/yyyy')).to.equal(true)
		expect(isDateFormatTemplate('[$-,F]yyyy-mm-dd')).to.equal(true)
		expect(isDateFormatTemplate('[$-fa-IR,300]yyyy-mm-dd')).to.equal(true)

		expect(isDateFormatTemplate('"Date: "yyyy-mm-dd')).to.equal(true)

		expect(isDateFormatTemplate('[hh]:mm:ss')).to.equal(true)
		expect(isDateFormatTemplate('[mm]:ss')).to.equal(true)
		expect(isDateFormatTemplate('dd')).to.equal(true)
		expect(isDateFormatTemplate('d:hh:mm')).to.equal(true)
		expect(isDateFormatTemplate('[hh]:mm:ss.000')).to.equal(true)
		expect(isDateFormatTemplate('[s].00')).to.equal(true) // Seconds elapsed in a minute. Forces seconds to display a leading zero if it's < 10.
		expect(isDateFormatTemplate('ss.00')).to.equal(true) // Excel forces a two-digit display for fractions of a second, padding with zeros if necessary.
		expect(isDateFormatTemplate('[m]:ss')).to.equal(true)

		// Excel accepts elapsed time tokens with any number of letters
		// and keeps them as is when saving a file: `[hhh]`, `[mmmm]`, `[sss].000`.
		expect(isDateFormatTemplate('[hhh]')).to.equal(true)
		expect(isDateFormatTemplate('[hhhh]')).to.equal(true)
		expect(isDateFormatTemplate('[mmm]')).to.equal(true)
		expect(isDateFormatTemplate('[mmmm]')).to.equal(true)
		expect(isDateFormatTemplate('[sss]')).to.equal(true)
		expect(isDateFormatTemplate('[SSS]')).to.equal(true)
		expect(isDateFormatTemplate('[sss].000')).to.equal(true)
		expect(isDateFormatTemplate('[ssss].0')).to.equal(true)
		expect(isDateFormatTemplate('[hhh]:mm')).to.equal(true)
		expect(isDateFormatTemplate('[mmm]:ss.00')).to.equal(true)

		expect(isDateFormatTemplate('d "days"')).to.equal(true)
		expect(isDateFormatTemplate('[>100]"Future: "d/m/yy;[<50]"Past: "d/m/yy;0 "Current: "d/m/yy')).to.equal(true)
		expect(isDateFormatTemplate('[DBNum1][$-404]yyyy"年"m"月"d"日";@')).to.equal(true)
		expect(isDateFormatTemplate('[Yellow][DBNum1][$-404]yyyy"年"m"月"d"日";@')).to.equal(true)
		expect(isDateFormatTemplate('m"月"d"日";@')).to.equal(true)
		expect(isDateFormatTemplate('"Date: " "Confirmed on " mm/dd/yyyy')).to.equal(true)
		expect(isDateFormatTemplate('[$-804][$-F800]yyyy-mm-dd')).to.equal(true)
		expect(isDateFormatTemplate('bbbb')).to.equal(true)
		expect(isDateFormatTemplate('bb')).to.equal(true)
		expect(isDateFormatTemplate('BBBB')).to.equal(true)
		expect(isDateFormatTemplate('[$-41E]bbbb/mm/dd')).to.equal(true)
		expect(isDateFormatTemplate('[$-411]ggge"年"m"月"d"日"')).to.equal(true)
		expect(isDateFormatTemplate('[$-411]gge"年"m"月"d"日"')).to.equal(true)
		expect(isDateFormatTemplate('[$-411]ge\\.m\\.d')).to.equal(true)
		expect(isDateFormatTemplate('[$-404]gggee"年"m"月"d"日"')).to.equal(true)
		expect(isDateFormatTemplate('ggg')).to.equal(true)
		expect(isDateFormatTemplate('g')).to.equal(true)

		// Date tokens written next to each other without a separator.
		// Example: `yyyymmdd` displays "20251216".
		expect(isDateFormatTemplate('yyyymmdd')).to.equal(true)
		expect(isDateFormatTemplate('yyyymmdd;@')).to.equal(true)
		expect(isDateFormatTemplate('yymmdd')).to.equal(true)
		expect(isDateFormatTemplate('ddmmyyyy')).to.equal(true)
		expect(isDateFormatTemplate('yyyymm')).to.equal(true)
		expect(isDateFormatTemplate('hhmm')).to.equal(true)
		expect(isDateFormatTemplate('hhmmss')).to.equal(true)
		expect(isDateFormatTemplate('mmss.0')).to.equal(true)
		expect(isDateFormatTemplate('yyyymmddhhmmss')).to.equal(true)
		expect(isDateFormatTemplate('dmmm')).to.equal(true)
		expect(isDateFormatTemplate('mmmyy')).to.equal(true)
		expect(isDateFormatTemplate('hhmmAM/PM')).to.equal(true)
		expect(isDateFormatTemplate('[$-804]aaaammdd')).to.equal(true)

		// "Literal" characters in a date format.
		expect(isDateFormatTemplate('_0yyyy-mm-dd')).to.equal(true)
		expect(isDateFormatTemplate('*0yyyy-mm-dd')).to.equal(true)

		// `_y` is a space here, so what's left of `yyyy` is `yyy`.
		expect(isDateFormatTemplate('dd_mm_yyyy')).to.equal(true)
		expect(isDateFormatTemplate('dd_mm_eeee')).to.equal(true)
		expect(isDateFormatTemplate('dd_mm_bbbb')).to.equal(true)
	})

	it('should detect non-date format', () => {
		expect(isDateFormatTemplate('$#,##0.00')).to.equal(false)
		expect(isDateFormatTemplate('0.0 "days"')).to.equal(false)
		expect(isDateFormatTemplate('\\d "days"')).to.equal(false)
		expect(isDateFormatTemplate('"days"')).to.equal(false)
		expect(isDateFormatTemplate('0.0 \\m')).to.equal(false)
		expect(isDateFormatTemplate('0.0%')).to.equal(false)
		expect(isDateFormatTemplate('[>=100]0.0 पहुंचते "High"; 0.0')).to.equal(false)
		expect(isDateFormatTemplate('#,##0.00;(#,##0.00);""')).to.equal(false)
		expect(isDateFormatTemplate('[Red][>1000]0.00;[Blue][<0]0.00;0.00')).to.equal(false)
		expect(isDateFormatTemplate('[Green]0.0 "Units Up";[Red]-0.0 "Units Down";[Blue]"Zero change"')).to.equal(false)
		expect(isDateFormatTemplate('$#,##0.00;[Red]-$#,##0.00')).to.equal(false)
		expect(isDateFormatTemplate('\\y\\y\\y\\y-\\m\\m-\\d\\d')).to.equal(false)
		expect(isDateFormatTemplate('0\\b')).to.equal(false)
		expect(isDateFormatTemplate('0"b"')).to.equal(false)
		expect(isDateFormatTemplate('General')).to.equal(false)
		expect(isDateFormatTemplate('[Green]0.00')).to.equal(false)
		expect(isDateFormatTemplate('[hms]')).to.equal(false)
		expect(isDateFormatTemplate('0.00E+00')).to.equal(false)
		expect(isDateFormatTemplate('##0.0E+0')).to.equal(false)
		expect(isDateFormatTemplate('dmy0')).to.equal(false)

		// A semicolon that's quoted, skipped (`_`) or repeated (`*`) doesn't separate the parts of a format.
		expect(isDateFormatTemplate('0" km; day"')).to.equal(false)
		expect(isDateFormatTemplate('"d;m"')).to.equal(false)
		expect(isDateFormatTemplate('0_;d')).to.equal(false)
		expect(isDateFormatTemplate('0*;d')).to.equal(false)

		// A backslash in a quoted text doesn't escape the closing quote.
		expect(isDateFormatTemplate('"C:\\"0" days"')).to.equal(false)

		// An escaped quote doesn't start a quoted text.
		expect(isDateFormatTemplate('0;\\"-" days"')).to.equal(false)

		// `_D_M_` is an empty space that has the width of "DM" (Deutsche Mark).
		expect(isDateFormatTemplate('_-* #,##0\\ _D_M_-;\\-* #,##0\\ _D_M_-;_-* "-"\\ _D_M_-;_-@_-')).to.equal(false)

		// `*d` fills the cell with letters "d".
		expect(isDateFormatTemplate('0;"-"*d')).to.equal(false)
	})
})