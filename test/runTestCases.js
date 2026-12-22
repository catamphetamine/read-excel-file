import { expect } from 'chai'

// Runs test cases
export default async function runTestCases(TEST_CASES, {
	// `readXlsxFile` function is optional.
	// It iis only used in Node.js tests to test reading `.xlsx` file from a `Buffer` or a `Blob`.
	getTestCaseFunction,
	getXlsxFileAsArrayBuffer,
	getArgumentForReadFunction,
	readSheet,
	readXlsxFile,
	options: customOptions
}) {
	for (const testCase of TEST_CASES) {
		const testCaseName = testCase.name
		console.log('      ' + testCase.description)
		try {
			const testCaseFunction = await getTestCaseFunction(testCaseName)
			await testCaseFunction({
				// Returns the test file as an `ArrayBuffer`.
				getXlsxFileAsArrayBuffer: () => getXlsxFileAsArrayBuffer(testCaseName),
				// Reads a single sheet from arbitrary input, such as an `ArrayBuffer`.
				// It is used to test reading an `.xlsx` file from various types of input.
				readSheet,
				// Reads a single sheet from the test file.
				readSheetFromFile: (sheet, options) => {
					// The `sheet` argument could be omitted.
					// In that case, the `options` argument will be in its place.
					if (!options && sheet && !(typeof sheet === 'number' || typeof sheet === 'string')) {
						options = sheet
						sheet = undefined
					}
					options = {
						...options,
						...customOptions
					}
					return readSheet(getArgumentForReadFunction(testCaseName), sheet, options)
				},
				// Reads multiple sheets from the test file.
				readSheetsFromFile: (options) => {
					options = {
						...options,
						...customOptions
					}
					return readXlsxFile(getArgumentForReadFunction(testCaseName), options)
				},
				// `chai` `expect()` function.
				expect
			})
		} catch (error) {
			console.error(`Error while running test case "${testCaseName}":`)
			throw error
		}
	}
}