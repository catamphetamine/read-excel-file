import { describe, it } from 'mocha'
import { expect } from 'chai'

import parseStyles from './parseStyles.js'
import parseXml from '../../xml/parseXml.js'

describe('parseStyles', () => {
	it('should inherit base style for xfId="0" without leaking xfId and allow overrides', async () => {
		const styles = await parseStyles(`
			<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
				<cellStyleXfs count="1">
					<xf numFmtId="14"/>
				</cellStyleXfs>
				<cellXfs count="2">
					<xf xfId="0"/>
					<xf numFmtId="2" xfId="0"/>
				</cellXfs>
			</styleSheet>
		`, parseXml)

		expect(styles).to.deep.equal([
			{ numberFormat: { id: 14 } },
			{ numberFormat: { id: 2 } }
		])
	})

	it('should resolve custom numberFormats in cellStyleXfs', async () => {
		const styles = await parseStyles(`
			<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
				<numFmts count="1">
					<numFmt numFmtId="164" formatCode="yyyy-mm-dd"/>
				</numFmts>
				<cellStyleXfs count="2">
					<xf numFmtId="164"/>
					<xf numFmtId="164"/>
				</cellStyleXfs>
				<cellXfs count="2">
					<xf xfId="0"/>
					<xf xfId="1"/>
				</cellXfs>
			</styleSheet>
		`, parseXml)

		expect(styles).to.deep.equal([
			{ numberFormat: { id: 164, template: 'yyyy-mm-dd' } },
			{ numberFormat: { id: 164, template: 'yyyy-mm-dd' } }
		])
	})

	it('should strip xfId="0" safely when cellStyleXfs is missing', async () => {
		const styles = await parseStyles(`
			<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
				<cellXfs count="1">
					<xf xfId="0"/>
				</cellXfs>
			</styleSheet>
		`, parseXml)

		expect(styles).to.deep.equal([
			{}
		])
	})
})
