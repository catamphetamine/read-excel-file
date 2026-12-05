import parseXml from '../xml/parseXml.js'
import unpackXlsxFile from './unpackXlsxFileUniversalSingleThread.js'

import parseSpreadsheetContents from '../xlsx/parseSpreadsheetContents.js'

const createWorkerFunction = undefined

/**
 * Reads an `.xlsx` file.
 * @param  {(Blob|ArrayBuffer|ArrayBufferView)} input
 * @param  {object} [options]
 * @return {Promise<Sheet[]>}
 */
export default function readXlsxFile(input, options) {
	// `options.worker` is ignored in this case because this export is single-threaded by design.
	return unpackXlsxFile(input)
		.then((contents) => parseSpreadsheetContents(createWorkerFunction, parseXml, contents, options))
}