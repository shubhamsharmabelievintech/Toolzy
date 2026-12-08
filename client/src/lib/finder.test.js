import { test } from 'node:test'
import assert from 'node:assert/strict'
import { addRecent, searchTools, toggleFavourite } from './finder.js'

const tools = [
  { id: 'compress', name: 'Image Compressor', text: 'Shrink photos', tag: '' },
  { id: 'invoice', name: 'GST Invoice Maker', text: 'Business logo and PDF', tag: '' },
  { id: 'pdf', name: 'PDF Toolkit', text: 'Merge pages', tag: '' },
]
const ids = (query) => searchTools(tools, query).map((t) => t.id)

test('finds tools by name and keywords', () => {
  assert.deepEqual(ids('compress'), ['compress'])
  assert.deepEqual(ids('BILL'), ['invoice'])
  assert.deepEqual(ids('pdf'), ['pdf', 'invoice'])
  assert.deepEqual(ids('merge pdf'), ['pdf'])
  assert.deepEqual(ids('zzz'), [])
  assert.equal(ids('  ').length, 3)
})

test('keeps favourites and recent lists tidy', () => {
  assert.deepEqual(toggleFavourite(['a'], 'b'), ['a', 'b'])
  assert.deepEqual(toggleFavourite(['a', 'b'], 'a'), ['b'])
  assert.deepEqual(addRecent(['a', 'b', 'c'], 'c', 3), ['c', 'a', 'b'])
  assert.deepEqual(addRecent(['a', 'b'], 'z', 2), ['z', 'a'])
})
