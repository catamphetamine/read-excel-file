import { describe, it } from 'mocha'

import path from 'node:path'
import fs from 'node:fs/promises'

import minimist from 'minimist'

import readSheetNode from '../../source/export/readSheetNode.js'
import readSheetUniversal from '../../source/export/readSheetUniversal.js'
import readSheetBrowser from '../../source/export/readSheetBrowser.js'

// Get the command-line arguments.
const args = minimist(process.argv.slice(2))

// Set this flag to `true` for an additional step
// of transforming sheet data using a `schema`.
const WITH_SCHEMA = false

// Enables the console output in `checkpoint.js`.
global.READ_EXCEL_FILE_CHECKPOINTS = true

const FILES = await getXlsxFilesList(import.meta.dirname)

const SCHEMA = {
	name: {
		column: 'Name'
	},
	email: {
		column: 'Email',
		type: Email
	},
	phone: {
		column: 'Phone',
		type: PhoneNumber
	},
	address: {
		column: 'Address'
	},
	company: {
		column: 'Company'
	},
	text: {
		column: 'Text'
	},
	description: {
		column: 'Description'
	},
	jobTitle: {
		column: 'Job Title'
	}
}

const ENVIRONMENT = args.environment

if (!ENVIRONMENT) {
	throw new Error('`--environment <name>` option not passed')
}

const READ_SHEET_BY_ENVIRONMENT = {
	node: readSheetNode,
	universal: readSheetUniversal,
	browser: readSheetBrowser
}

const readSheet = READ_SHEET_BY_ENVIRONMENT[ENVIRONMENT]

// An example of a custom `type` parser function.
// It will parse the cell value when it's not empty.
function PhoneNumber(value) {
  const number = parsePhoneNumber(value)
  if (!number) {
    throw new Error('invalid')
  }
  return number
}

describe('readXlsxFile (benchmark)', () => {
	// This test case is not written using `async`/`await` syntax to work around the error:
	// "Error: Timeout of 2000ms exceeded."
	it('should read *.xlsx files of different sizes and track the time', () => {
		const test = async (fileName, shouldUseWorker) => {
			console.log('Read', '"' + fileName + '"')
			console.log()
			const fileDataUint8Array = await fs.readFile(path.resolve('./test/benchmark/' + fileName))
			const startedAt = Date.now()
			await readSheet(
				getInputForEnvironment(fileDataUint8Array, ENVIRONMENT),
				{ schema: WITH_SCHEMA ? SCHEMA : undefined, worker: shouldUseWorker }
			)
			const timeElapsed = Date.now() - startedAt
			console.log()
			console.log('Finished', 'in', timeElapsed, 'ms')
		}

		// Wait for `mocha` to output its console logs ("1 passing")
		// so that it doesn't get mixed up with the benchmark log output.
		new Promise((resolve) => {
			setTimeout(resolve, 50)
		})
			.then(async () => {
				const runTests = async (shouldUseWorker) => {
					console.log()
					console.log('============================================')
					console.log('Environment:', ENVIRONMENT)
					if (typeof shouldUseWorker === 'boolean') {
						console.log('Worker:', shouldUseWorker)
					}
					console.log('============================================')
					console.log()
					for (const fileName of FILES) {
						await test(fileName, shouldUseWorker)
						if (FILES.indexOf(fileName) < FILES.length - 1) {
							console.log()
							console.log('--------------------------------------------')
							console.log()
						}
					}
				}
				await runTests()
			})
			.then(() => {
				// console.log('Finished')
			}, (error) => {
				console.error(error)
				process.exit(1)
			})
	})
})

function getInputForEnvironment(isUint8Array, environment) {
	switch (environment) {
		case 'universal':
			return isUint8Array.buffer
		case 'node':
			return isUint8Array
		default:
			throw new Error(`Unknown environment: ${environment}`)
	}
}

async function getXlsxFilesList(dirPath) {
	// 1. Read all files in the directory
	const files = await fs.readdir(dirPath)

	// 2. Filter for .xlsx files and map to get their full paths
	const xlsxFiles = files.filter(file => path.extname(file).toLowerCase() === '.xlsx')

	// 3. Get stats (including size) for each file
	const fileStats = await Promise.all(
		xlsxFiles.map(async (file) => {
			const fullPath = path.join(dirPath, file)
			const stats = await fs.stat(fullPath)
			return {
				filename: file,
				size: stats.size // Size in bytes
			}
		})
	)

	// 4. Sort by size (ascending). Use 'b.size - a.size' for descending.
	fileStats.sort((a, b) => a.size - b.size)

	// 5. Return just the sorted filenames
	return fileStats.map(item => item.filename)
}