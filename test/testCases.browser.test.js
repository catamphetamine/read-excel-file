// This `import` had to be commented out to work around a weird error:
// "SyntaxError: The requested module 'http://localhost:8000/node_modules/mocha/index.js' doesn't provide an export named: 'describe'"
//
// import { describe, it } from 'mocha'

import readSheetBrowser from '../source/export/readSheetBrowser.js'
import readXlsxFileBrowser from '../source/export/readXlsxFileBrowser.js'

import TEST_CASES from './testCases.browser.js'

import runTestCases from './runTestCases.js'

describe('readXlsxFile (/browser)', function() {
	it('should read *.xlsx files (without worker)', async function() {
		// Increase the default timeout of `2000` ms.
		this.timeout(10000)
		// Run test cases.
		await runTestCases(TEST_CASES, {
			getTestCaseFunction,
			getXlsxFileAsArrayBuffer,
			getArgumentForReadFunction: getXlsxFileAsArrayBuffer,
			readSheet: readSheetBrowser,
			readXlsxFile: readXlsxFileBrowser,
			options: { worker: false }
		})
	})

	it('should read *.xlsx files (with worker)', async function() {
		// Increase the default timeout of `2000` ms.
		this.timeout(10000)
		// Run test cases.
		await runTestCases(TEST_CASES, {
			getTestCaseFunction,
			getXlsxFileAsArrayBuffer,
			getArgumentForReadFunction: getXlsxFileAsArrayBuffer,
			readSheet: readSheetBrowser,
			readXlsxFile: readXlsxFileBrowser,
			options: { worker: true }
		})
	})
})

function getXlsxFileAsArrayBuffer(testCaseName) {
	return Uint8Array.fromBase64(TEST_CASES.find(_ => _.name === testCaseName).file).buffer
}

async function getTestCaseFunction(testCaseName) {
	return TEST_CASES.find(_ => _.name === testCaseName).func
}