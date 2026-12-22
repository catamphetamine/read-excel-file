import convertXlsxDateSerialNumberToNumericTimestamp from './convertXlsxDateSerialNumberToNumericTimestamp.js'

// Parses an Excel Date (represented by a "serial" floating-point number)
// into a javascript `Date` in UTC+0 timezone (with time is set to 00:00).
//
// https://www.pcworld.com/article/3063622/software/mastering-excel-date-time-serial-numbers-networkdays-datevalue-and-more.html
// "If you need to calculate dates in your spreadsheets,
//  Excel uses its own unique system, which it calls Serial Numbers".
//
export default function convertXlsxDateSerialNumberToDate(excelSerialDate, epoch1904) {
  return new Date(convertXlsxDateSerialNumberToNumericTimestamp(excelSerialDate, epoch1904))
}