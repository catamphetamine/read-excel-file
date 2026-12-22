import { describe, it } from 'mocha'
import { expect } from 'chai'

import { zipSync, strToU8 } from 'fflate'

import unzipFromUint8ArraySync from './unzipFromUint8ArraySync.js'

describe('unzipFromUint8ArraySync', () => {
	it('should read a `.zip` archive', async () => {
		const zip = zipSync({ 'a.xml': strToU8('<a/>') })
		const files = unzipFromUint8ArraySync(zip)
		expect(Object.keys(files)).to.deep.equal(['a.xml'])
	})
})