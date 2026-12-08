import { test } from 'node:test'
import assert from 'node:assert/strict'
import { SIZES, THEMES, cardFileName, cardParts } from './shareCard.js'

test('picks the badge and detail rows for the share card', () => {
  const rows = [['Category', 'Normal'], ['Healthy weight', '55 – 68 kg']]
  assert.deepEqual(cardParts(rows, true), { badge: 'Normal', details: [['Healthy weight', '55 – 68 kg']] })
  assert.deepEqual(cardParts(rows, false), { badge: 'Normal', details: [] })
  const many = Array.from({ length: 9 }, (_, i) => [`Row ${i}`, i])
  assert.equal(cardParts(many, true).details.length, 6)
  assert.equal(cardParts(many, true).badge, null)
})

test('names the picture after the calculator', () => {
  assert.equal(cardFileName('BMI Calculator'), 'my-bmi-calculator.png')
  assert.equal(cardFileName('One Rep Max'), 'my-one-rep-max.png')
})

test('every theme and size is complete', () => {
  for (const theme of Object.values(THEMES)) assert.ok(theme.name && theme.bg.length === 3 && theme.accent && theme.onAccent)
  for (const size of Object.values(SIZES)) assert.ok(size.width === 1080 && size.height >= 1080)
})
