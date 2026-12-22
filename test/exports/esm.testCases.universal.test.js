import fs from 'node:fs'

import readXlsxFile, { readSheet } from '../../universal/index.js'

import TEST_CASES from '../testCases.js'

import runTestCases from '../runTestCases.js'

// This test checks that the ESM build works correctly and that Babel transformations
// didn't "break" `worker-f`, because `worker-f` doesn't like it when Babel transpiles the code.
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