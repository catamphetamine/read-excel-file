import { describe, it } from 'mocha'
import { expect } from 'chai'

import readXlsxFileBrowser, {
	parseSheetData as parseSheetDataBrowser,
	readSheet as readSheetBrowser,
	InvalidInputError as InvalidInputErrorBrowser,
	getColumnTitleForProperty as getColumnTitleForPropertyBrowser
} from '../../browser/index.js'

import readXlsxFileWebWorker, {
	parseSheetData as parseSheetDataWebWorker,
	readSheet as readSheetWebWorker,
	InvalidInputError as InvalidInputErrorWebWorker,
	getColumnTitleForProperty as getColumnTitleForPropertyWebWorker
} from '../../web-worker/index.js'

import readXlsxFileNode, {
	parseSheetData as parseSheetDataNode,
	readSheet as readSheetNode,
	InvalidInputError as InvalidInputErrorNode,
	getColumnTitleForProperty as getColumnTitleForPropertyNode
} from '../../node/index.js'

import readXlsxFileUniversal, {
	parseSheetData as parseSheetDataUniversal,
	readSheet as readSheetUniversal,
	InvalidInputError as InvalidInputErrorUniversal,
	getColumnTitleForProperty as getColumnTitleForPropertyUniversal
} from '../../universal/index.js'

import readXlsxFileUniversalSingleThread, {
	parseSheetData as parseSheetDataUniversalSingleThread,
	readSheet as readSheetUniversalSingleThread,
	InvalidInputError as InvalidInputErrorUniversalSingleThread,
	getColumnTitleForProperty as getColumnTitleForPropertyUniversalSingleThread
} from '../../universal-single-thread/index.js'

import BrowserCommonJs from '../../browser/index.cjs'
import WebWorkerCommonJs from '../../web-worker/index.cjs'
import NodeCommonJs from '../../node/index.cjs'
import UniversalCommonJs from '../../universal/index.cjs'
import UniversalSingleThreadCommonJs from '../../universal-single-thread/index.cjs'

describe(`exports`, () => {
	it(`should export ESM`, () => {
		// Browser
		expect(readXlsxFileBrowser).to.be.a('function')
		expect(parseSheetDataBrowser).to.be.a('function')
		expect(readSheetBrowser).to.be.a('function')
		expect(InvalidInputErrorBrowser).to.be.a('function')
		expect(getColumnTitleForPropertyBrowser).to.be.a('function')

		// Web Worker
		expect(readXlsxFileWebWorker).to.be.a('function')
		expect(parseSheetDataWebWorker).to.be.a('function')
		expect(readSheetWebWorker).to.be.a('function')
		expect(InvalidInputErrorWebWorker).to.be.a('function')
		expect(getColumnTitleForPropertyWebWorker).to.be.a('function')

		// Node.js
		expect(readXlsxFileNode).to.be.a('function')
		expect(parseSheetDataNode).to.be.a('function')
		expect(readSheetNode).to.be.a('function')
		expect(InvalidInputErrorNode).to.be.a('function')
		expect(getColumnTitleForPropertyNode).to.be.a('function')

		// Universal
		expect(readXlsxFileUniversal).to.be.a('function')
		expect(parseSheetDataUniversal).to.be.a('function')
		expect(readSheetUniversal).to.be.a('function')
		expect(InvalidInputErrorUniversal).to.be.a('function')
		expect(getColumnTitleForPropertyUniversal).to.be.a('function')

		// Universal Single Thread
		expect(readXlsxFileUniversalSingleThread).to.be.a('function')
		expect(parseSheetDataUniversalSingleThread).to.be.a('function')
		expect(readSheetUniversalSingleThread).to.be.a('function')
		expect(InvalidInputErrorUniversalSingleThread).to.be.a('function')
		expect(getColumnTitleForPropertyUniversalSingleThread).to.be.a('function')
	})

	it(`should export CommonJS`, () => {
		// Browser

		expect(BrowserCommonJs).to.be.a('function')
		expect(BrowserCommonJs.default).to.be.a('function')
		expect(BrowserCommonJs.parseSheetData).to.be.a('function')
		expect(BrowserCommonJs.readSheet).to.be.a('function')
		expect(BrowserCommonJs.InvalidInputError).to.be.a('function')
		expect(BrowserCommonJs.getColumnTitleForProperty).to.be.a('function')

		// Web Worker.

		expect(WebWorkerCommonJs).to.be.a('function')
		expect(WebWorkerCommonJs.default).to.be.a('function')
		expect(WebWorkerCommonJs.parseSheetData).to.be.a('function')
		expect(WebWorkerCommonJs.readSheet).to.be.a('function')
		expect(WebWorkerCommonJs.InvalidInputError).to.be.a('function')
		expect(WebWorkerCommonJs.getColumnTitleForProperty).to.be.a('function')

		// Node.js

		expect(NodeCommonJs).to.be.a('function')
		expect(NodeCommonJs.default).to.be.a('function')
		expect(NodeCommonJs.parseSheetData).to.be.a('function')
		expect(NodeCommonJs.readSheet).to.be.a('function')
		expect(NodeCommonJs.InvalidInputError).to.be.a('function')
		expect(NodeCommonJs.getColumnTitleForProperty).to.be.a('function')

		// Universal

		expect(UniversalCommonJs).to.be.a('function')
		expect(UniversalCommonJs.default).to.be.a('function')
		expect(UniversalCommonJs.parseSheetData).to.be.a('function')
		expect(UniversalCommonJs.readSheet).to.be.a('function')
		expect(UniversalCommonJs.InvalidInputError).to.be.a('function')
		expect(UniversalCommonJs.getColumnTitleForProperty).to.be.a('function')

		// Universal Single Thread

		expect(UniversalSingleThreadCommonJs).to.be.a('function')
		expect(UniversalSingleThreadCommonJs.default).to.be.a('function')
		expect(UniversalSingleThreadCommonJs.parseSheetData).to.be.a('function')
		expect(UniversalSingleThreadCommonJs.readSheet).to.be.a('function')
		expect(UniversalSingleThreadCommonJs.InvalidInputError).to.be.a('function')
		expect(UniversalSingleThreadCommonJs.getColumnTitleForProperty).to.be.a('function')
	})
})