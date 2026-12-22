import { describe, it } from 'mocha'
import { expect } from 'chai'

import fs from 'node:fs'

import readSheet from '../source/export/readSheetNode.js'
import readXlsxFile from '../source/export/readXlsxFileNode.js'

import TEST_CASES from './testCases.node.js'

import runTestCases from './runTestCases.js'

describe('readXlsxFile (test cases) (/node)', function() {
	it('should read *.xlsx files (without worker)', async function() {
		// Increase the default timeout of `2000` ms.
		this.timeout(10000)
		// Run test cases.
		await runTestCases(TEST_CASES, {
			getTestCaseFunction,
			getXlsxFileAsArrayBuffer,
			getArgumentForReadFunction,
			readSheet,
			readXlsxFile,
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
			getArgumentForReadFunction,
			readSheet,
			readXlsxFile,
			options: { worker: true }
		})
	})
})

async function getTestCaseFunction(testCaseName) {
	const jsFilePath = new URL('./testCases/' + testCaseName + '.js', import.meta.url).href
	return (await import(jsFilePath)).default
}

function getArgumentForReadFunction(testCaseName) {
	return './test/testCases/' + testCaseName + '.xlsx'
}

function getXlsxFileAsArrayBuffer(testCaseName) {
	const xlsxFilePath = './test/testCases/' + testCaseName + '.xlsx'
	const buffer = fs.readFileSync(xlsxFilePath)
	return buffer.buffer.slice(
		buffer.byteOffset,
		buffer.byteOffset + buffer.byteLength
	)
}

// async function shouldThrow(message, func) {
//   try {
//     await func()
//     throw new Error('Must throw an error')
//   } catch (error) {
//     if (error.message.includes(message)) {
//       // The error is the expected one.
//     } else {
//       console.error(error)
//       throw new Error(`Expected the error message "${error.message}" to contain "${message}"`)
//     }
//   }
// }