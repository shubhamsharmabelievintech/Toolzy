import { test } from 'node:test'
import assert from 'node:assert/strict'
import { TEMPLATES, namesFromCsv, parseNames, serials, wrapText } from './certificate.js'
import { quarterBody, quarters } from './certificateAwards.js'

test('reads typed or pasted names, one per line', () => {
  assert.deepEqual(parseNames('  Asha   Rao \n\nImran Khan\t98765\r\n'), ['Asha Rao', 'Imran Khan'])
})

test('reads names from a CSV file', () => {
  assert.deepEqual(namesFromCsv('S.No,Name,City\r\n1,Asha,Delhi\r\n2,"Khan, Imran",Pune\r\n'), ['Asha', 'Khan, Imran'])
  assert.deepEqual(namesFromCsv('﻿Asha\nImran "IK" Khan\n'), ['Asha', 'Imran IK Khan'])
  assert.deepEqual(namesFromCsv('"Ravi ""R"" Das",x\n'), ['Ravi "R" Das'])
})

test('counts certificate numbers upward', () => {
  assert.deepEqual(serials('BIT-009', 3), ['BIT-009', 'BIT-010', 'BIT-011'])
  assert.deepEqual(serials(' ', 2), ['', ''])
})

test('wraps long text and keeps line breaks', () => {
  const ctx = { measureText: (text) => ({ width: text.length * 10 }) }
  assert.deepEqual(wrapText(ctx, 'one two three\nfour', 80), ['one two', 'three', 'four'])
})

test('has many designs, each complete', () => {
  const all = Object.values(TEMPLATES)
  assert.equal(all.length, 19)
  assert.equal(new Set(all.map((t) => t.name)).size, all.length)
  assert.ok(all.every((t) => /^#[0-9a-f]{6}$/i.test(t.accent) && /^#[0-9a-f]{6}$/i.test(t.paper) && t.font))
})

test('writes the quarter into the award text', () => {
  assert.equal(quarters(2026).length, 4)
  assert.equal(quarterBody(quarters(2026)[3]), 'for outstanding performance, dedication and teamwork during October – December 2026.')
})
