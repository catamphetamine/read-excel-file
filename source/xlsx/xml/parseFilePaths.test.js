import { describe, it } from 'mocha'
import { expect } from 'chai'

import parseFilePaths from './parseFilePaths.js'
import parseXml from '../../xml/parseXml.js'

describe('parseFilePaths', () => {
	// This test checks the correct handling of sheet names that're identical to
	// those of "hidden" properties of a javascript object `{}`.
	// https://github.com/catamphetamine/read-excel-file/pull/138
	it('should correctly handle sheet names that are idential to "hidden" properties of a javascript object', async () => {
		const sheetNamesSameAsJavascriptHiddenProperties = [
			'__proto__',
			'constructor',
			'toString'
		]

		const { sheets } = await parseFilePaths(`
			<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
				${sheetNamesSameAsJavascriptHiddenProperties.map((sheetName, index) => `<Relationship Id="${sheetName}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${index + 1}.xml"/>`).join('')}
			</Relationships>
		`, parseXml)

		expect(Object.keys(sheets)).to.deep.equal(sheetNamesSameAsJavascriptHiddenProperties)

		for (const [index, sheetName] of sheetNamesSameAsJavascriptHiddenProperties.entries()) {
			expect(sheets[sheetName]).to.equal(`xl/worksheets/sheet${index + 1}.xml`)
		}
	})
})