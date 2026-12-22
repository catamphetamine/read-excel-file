// XLSX does have "d" type for dates, but it's not commonly used.
// Instead, it prefers using "n" type for storing dates as timestamps.
//
// Whether a numeric value is a number or a date timestamp, it sometimes could be
// detected by looking at the value "format" and seeing if it's a date-specific one.

import isDateFormat from './isDateFormat.js'
import isDateFormatId from './isDateFormatId.js'

export default function isDateFormatStyle(
  style,
  defaultDateFormat,
  shouldGuessDateFormatFromNumberFormatTemplate,
  dateFormatDetectionCache
) {
  if (!style.numberFormat) {
    return false
  }
  if (
    // Whether it's a "number format" that's conventionally used for storing date timestamps.
    isDateFormatId(style.numberFormat.id) ||
    // Whether it's a "number format" that uses a "formatting template"
    // that the developer is certain is a date formatting template.
    (defaultDateFormat && style.numberFormat.template === defaultDateFormat) ||
    // Whether the "smart formatting template" feature is not disabled
    // and it has detected that it's a date formatting template by looking at it.
    (shouldGuessDateFormatFromNumberFormatTemplate && style.numberFormat.template && isDateFormat(style.numberFormat.id, style.numberFormat.template, dateFormatDetectionCache))
    ) {
    return true
  }
  return false
}
