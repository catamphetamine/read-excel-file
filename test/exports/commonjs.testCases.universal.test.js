import fs from 'node:fs'

import readXlsxFile, { readSheet } from '../../universal/index.cjs'

import TEST_CASES from '../testCases.js'

import runTestCases from '../runTestCases.js'

// This test checks that it doesn't use `worker-f` when running a "commonjs" build of `/node` export.
// If the "commonjs" build wasn't patched to not use workers,
// this test would have exited with an error: "Invalid dependency name: _createXmlParser.default"
//
// P.S. The `/browser` "commonjs" export was unable to be tested this way
// because `web-test-runner` doesn't support running "commonjs" code.
//
describe('readXlsxFile (/universal) (commonjs)', function() {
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
	const jsFilePath = new URL('../testCases/' + testCaseName + '.js', import.meta.url).href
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