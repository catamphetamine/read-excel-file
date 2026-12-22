import { describe, it } from 'mocha'
import { expect } from 'chai'

import fs from 'node:fs'

import readSheet from '../source/export/readSheetUniversalSingleThread.js'
import readXlsxFile from '../source/export/readXlsxFileUniversalSingleThread.js'

import TEST_CASES from './testCases.js'

import runTestCases from './runTestCases.js'

describe('readXlsxFile (test cases) (/universal-single-thread)', function() {
	it('should read *.xlsx files', async function() {
		// Increase the default timeout of `2000` ms.
		this.timeout(10000)
		// Run test cases.
		await runTestCases(TEST_CASES, {
			getTestCaseFunction,
			getXlsxFileAsArrayBuffer,
			getArgumentForReadFunction: getXlsxFileAsArrayBuffer,
			readSheet,
			readXlsxFile
		})
	})
})

async function getTestCaseFunction(testCaseName) {
	const jsFilePath = new URL('./testCases/' + testCaseName + '.js', import.meta.url).href
	return (await import(jsFilePath)).default
}

function getXlsxFileAsArrayBuffer(testCaseName) {
	const xlsxFilePath = './test/testCases/' + testCaseName + '.xlsx'
	const buffer = fs.readFileSync(xlsxFilePath)
	return buffer.buffer.slice(
		buffer.byteOffset,
		buffer.byteOffset + buffer.byteLength
	)
}