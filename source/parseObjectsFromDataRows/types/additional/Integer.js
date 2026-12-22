import InvalidError from '../../InvalidError.js'
import NumberType from '../Number.js'

export default function Integer(value) {
	value = NumberType(value)
  if (!(Number.isInteger || isInteger)(value)) {
    throw new InvalidError('not_an_integer')
  }
  return value
}

// This function is a fallback for really old browsers like Internet Explorer
// that don't support `Number.isInteger()` function.
export function isInteger(value) {
  return Math.floor(value) === value
}