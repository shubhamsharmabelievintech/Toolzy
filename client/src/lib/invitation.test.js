import { test } from 'node:test'
import assert from 'node:assert/strict'
import { SYMBOLS } from './biodata.js'
import { EVENTS, TEXT_KEYS, longDate, swapWording } from './invitation.js'
import { CARD_DESIGNS } from './invitationDesigns.js'

test('every programme has full wording in both languages and a real design', () => {
  for (const item of Object.values(EVENTS)) {
    assert.ok(CARD_DESIGNS[item.design], `${item.name} design`)
    assert.ok(SYMBOLS[item.symbol], `${item.name} symbol`)
    for (const language of ['en', 'hi']) assert.ok(TEXT_KEYS.every((key) => item[language][key]), `${item.name} ${language}`)
  }
})

test('changing programme swaps ready wording but keeps typed text', () => {
  const current = { ...EVENTS.wedding.en, message: 'My own words' }
  const next = swapWording(current, EVENTS.wedding.en, EVENTS.birthday.en)
  assert.equal(next.title, 'Birthday Party')
  assert.equal(next.message, 'My own words')
})

test('writes the date with its weekday', () => {
  assert.match(longDate('2027-02-14', 'en'), /^Sunday,? 14 February,? 2027$/)
  assert.equal(longDate('', 'en'), '')
})

test('offers many card designs', () => {
  const all = Object.values(CARD_DESIGNS)
  assert.equal(all.length, 14)
  assert.ok(all.every((d) => d.name && d.paper && d.primary && d.gold && d.ink && typeof d.draw === 'function'))
})
