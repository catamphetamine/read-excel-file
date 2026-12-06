import parseExcelTimestamp from './parseExcelTimestamp.js'

// Matches a time without a date: "hh:mm:ss" with optional fractional seconds.
//
// Microsoft Excel writes such values in "Strict OpenXML" `.xlsx` files
// for time-only cells, i.e. when the "serial" date is less than `1`.
// Example: "06:00:00.000".
//
// This variable is exported only to be specified in `worker-f` dependencies.
//
export const ISO_TIME_REG_EXP = /^(\d{2}):(\d{2})(?::(\d{2})(\.\d+)?)?$/

// Matches a date and a time without a time zone designator ("Z" or "+hh:mm" or "-hh:mm").
//
// Microsoft Excel writes such values in "Strict OpenXML" `.xlsx` files.
// Example: "2023-03-15T18:00:00.000".
//
// This variable is exported only to be specified in `worker-f` dependencies.
//
export const ISO_DATE_TIME_WITHOUT_TIME_ZONE_REG_EXP = /^\d{4}-\d{2}-\d{2}T[\d:.]+$/

/**
 * Parses the value of a `t="d"` cell, which is an ISO 8601 date and/or time string.
 *
 * Spreadsheet date and time values have no time zone: in `t="n"` cells, they're "serial" dates
 * that are converted to UTC timestamps. So a date-and-time value without a time zone designator
 * should also be read as UTC rather than in the local time zone of the computer that reads the file,
 * otherwise the same spreadsheet saved as "Strict OpenXML" would produce a different result.
 *
 * A time-only value is converted the same way a "serial" date less than `1` would be.
 *
 * @param {string} value
 * @param {boolean} [epoch1904]
 * @returns {number} [timestamp] Returns `undefined` if the value couldn't be parsed.
 */
export default function parseDateCellValue(value, epoch1904) {
  const timeMatch = value.match(ISO_TIME_REG_EXP)
  if (timeMatch) {
    const hours = Number(timeMatch[1])
    const minutes = Number(timeMatch[2])
    const seconds = timeMatch[3] ? Number(timeMatch[3]) : 0
    const fractionalSeconds = timeMatch[4] ? Number(timeMatch[4]) : 0
    if (hours > 23 || minutes > 59 || seconds > 59) {
      return
    }
    return parseExcelTimestamp(
      (hours * 60 * 60 + minutes * 60 + seconds + fractionalSeconds) / (24 * 60 * 60),
      epoch1904
    )
  }

  if (ISO_DATE_TIME_WITHOUT_TIME_ZONE_REG_EXP.test(value)) {
    value += 'Z'
  }

  const timestamp = new Date(value).getTime()
  if (isNaN(timestamp)) {
    return
  }
  return timestamp
}
