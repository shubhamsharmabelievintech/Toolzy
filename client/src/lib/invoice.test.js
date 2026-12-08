import { test } from 'node:test'
import assert from 'node:assert/strict'
import { amountInWords, isGstin, nextNumber, totals } from './invoice.js'

const items = [
  { qty: 2, rate: 500, discount: 10, gst: 18 },
  { qty: 1, rate: 99.99, discount: '', gst: 5 },
]

test('splits GST into CGST and SGST within a state', () => {
  const t = totals(items, { interState: false, roundOff: false })
  assert.equal(t.taxable, 999.99)
  assert.equal(t.cgst, 83.5)
  assert.equal(t.sgst, 83.5)
  assert.equal(t.igst, 0)
  assert.equal(t.total, 1166.99)
})

test('uses IGST between states and rounds off', () => {
  const t = totals(items, { interState: true, roundOff: true })
  assert.equal(t.igst, 167)
  assert.equal(t.cgst, 0)
  assert.equal(t.total, 1167)
  assert.equal(t.roundOff, 0.01)
})

test('ignores empty or negative values', () => {
  assert.equal(totals([{ qty: '', rate: -5, gst: 18 }], { interState: false }).total, 0)
})

test('writes amounts in Indian words', () => {
  assert.equal(amountInWords(0), 'Rupees Zero Only')
  assert.equal(amountInWords(1167), 'Rupees One Thousand One Hundred Sixty Seven Only')
  assert.equal(amountInWords(12500000.5), 'Rupees One Crore Twenty Five Lakh and Fifty Paise Only')
})

test('checks GSTIN shape and increments invoice numbers', () => {
  assert.ok(isGstin('06ABCDE1234F1Z5'))
  assert.ok(!isGstin('06ABCDE1234F1X5'))
  assert.equal(nextNumber('INV-009'), 'INV-010')
  assert.equal(nextNumber('2026/99/A'), '2026/100/A')
  assert.equal(nextNumber('BILL'), 'BILL-2')
})
