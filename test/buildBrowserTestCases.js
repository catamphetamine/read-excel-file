import fs from 'node:fs'

import testCases from './testCases.js'
import testCasesBrowserAdditional from './testCases.browser.additional.js'

const browserTestCases = testCases.concat(testCasesBrowserAdditional)

const browserTestCasesCode =
	'const functions = {}' + '\n' + '\n' +
	'const spreadsheets = {}' + '\n' + '\n' +
	'const testCases = ' + JSON.stringify(testCases, null, 2) + '\n' + '\n' +
	browserTestCases.map(({ name }) => {
		return fs.readFileSync(`./test/testCases/${name}.js`, 'utf8').replace('export default async function', `functions['${name}'] = async function`)
	}).join('\n\n') +
	'\n' + '\n' +
	browserTestCases.map(({ name }) => {
		return `spreadsheets['${name}'] = '${fs.readFileSync(`./test/testCases/${name}.xlsx`, 'base64').toString()}'`
	}).join('\n\n') +
	'\n' + '\n' +
	'export default testCases.map(testCase => ({ ...testCase, func: functions[testCase.name], file: spreadsheets[testCase.name] }))'

fs.writeFileSync('./test/testCases.browser.js', browserTestCasesCode)