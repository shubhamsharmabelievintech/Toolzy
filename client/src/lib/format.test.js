import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fitToSize, formatBytes, parsePageRanges, savedPercent, uniqueNames } from './format.js'

test('formats sizes', () => {
  assert.equal(formatBytes(500), '500 B')
  assert.equal(formatBytes(2048), '2.0 KB')
  assert.equal(formatBytes(3 * 1024 ** 2), '3.00 MB')
  assert.equal(savedPercent(100, 25), 75)
})

test('parses page ranges', () => {
  assert.deepEqual(parsePageRanges('1-3, 5', 6), [0, 1, 2, 4])
  for (const bad of ['7', '3-1', 'abc', '']) assert.throws(() => parsePageRanges(bad, 6))
})

test('makes duplicate names unique', () => {
  assert.deepEqual(uniqueNames(['a.jpg', 'a.jpg', 'a (2).jpg']), ['a.jpg', 'a (2).jpg', 'a (2) (2).jpg'])
})

test('fits output under the target size', async () => {
  const encode = async (scale, quality) => ({ size: Math.round(1_000_000 * scale * scale * quality) })
  assert.ok((await fitToSize(encode, 500_000)).size <= 500_000)
  assert.ok((await fitToSize(encode, 50_000)).size <= 50_000)
  await assert.rejects(fitToSize(async () => ({ size: 10 }), 5))
})
