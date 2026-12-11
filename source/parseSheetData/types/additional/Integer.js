import InvalidError from '../../InvalidError.js'
import NumberType from '../Number.js'

export default function Integer(value) {
	value = NumberType(value)
  if (!isInteger(value)) {
    throw new InvalidError('not_an_integer')
  }
  return value
}

export function isInteger(x) {
	return Number.isInteger(x)
}