import { describe, it } from 'mocha'
import { expect } from 'chai'

import parseFilePaths from './parseFilePaths.js'
import parseXml from '../xml/parseXml.js'

describe('parseFilePaths', () => {
	for (const namespace of [
		'http://schemas.openxmlformats.org/officeDocument/2006/relationships/',
		'http://purl.oclc.org/ooxml/officeDocument/relationships/'
	]) {
		it(`should preserve relationship IDs for ${namespace}`, async () => {
			const ids = ['rId1', '__proto__', 'constructor', 'toString']
			const result = await parseFilePaths(`
				<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
					${ids.map((id, index) => `<Relationship Id="${id}" Type="${namespace}worksheet" Target="worksheets/sheet${index + 1}.xml"/>`).join('')}
				</Relationships>
			`, parseXml)

			expect(Object.keys(result.sheets)).to.deep.equal(ids)
			for (const [index, id] of ids.entries()) {
				expect(result.sheets[id]).to.equal(`xl/worksheets/sheet${index + 1}.xml`)
			}
		})
	}
})
