// `fflate` readme is too complicated:
// https://github.com/101arrowz/fflate/issues/251
// I just used whatever approach seemed to work.
//
// It was a choice between "syncrhonous" (blocking) unzip via `unzipSync()`
// and "asynchronous" (non-blocking) unzip via `unzip()`.
//
// In the readme they say that using "asynchronous" API  will cause the compression or decompression
// run in a separate thread by using Web (or Node) Workers, so it won't block the main thread.
// Yet, they also say that there is an initial overhead to using workers of about 50ms for each
// asynchronous function. For small (under about 50kB) payloads, they say that the "asynchronous" API
// will be much slower compared to the "synchronous" one. However, when compressing larger files
// or multiple files at once, the "synchronous" API causes the main thread to hang for too long,
// and the "asynchronous" API is an order of magnitude better.
//
import { unzipSync } from 'fflate'

import { createUnzipError } from './UnzipError.js'

/**
 * Reads `*.zip` file contents. Ignores anything besides `.xml` or `.xml.rels` files.
 * @param  {Uint8Array} input
 * @return {Record<string,Uint8Array>} An object holding `*.zip` file entries.
 */
export default function unzipFromUint8ArraySync(input, options) {
	try {
		return unzipSync(input, createFlateOptions(options))
	} catch (error) {
		handleError(error)
	}
}

/**
 * Creates `fflate` options from `options`.
 * @param  {object} [options]
 * @param  {({ path: string }) => boolean} [options.filter]
 * @return {object}
 */
function createFlateOptions({ filter } = {}) {
	return {
		// Ignore certain types of files.
		filter: (file) => {
			if (filter) {
				return filter({
					path: file.name
				})
			}
			return true
		}
	}
}

function handleError(error) {
	// This function attempts to guess if a given `error` was thrown by `fflate`.
	//
	// `fflate` doesn't export a `FlateError` class.
	// https://github.com/101arrowz/fflate/issues/290
	// return error instanceof FlateError
	//
	// Here, it attempts to guess if an `error` is a `FlateError`
	// by checking if `error.code` is a `number`.
	//
	if (typeof error.code === 'number') {
		// If `fflate` throws its specific error then it implies that the `.zip` file is not valid.
		throw createUnzipError(error)
	} else {
		// Otherwise, it's some kind of an unrelated error.
		throw error
	}
}
