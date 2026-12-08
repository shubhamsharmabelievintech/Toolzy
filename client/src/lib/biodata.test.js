import { test } from 'node:test'
import assert from 'node:assert/strict'
import { emptySections, filledSections, labelOf, paginate, showValue } from './biodata.js'
import { DESIGNS } from './biodataDesigns.js'

test('prints only the filled fields, in the chosen language', () => {
  const sections = emptySections()
  sections[0].fields[0].value = ' Asha Rao '
  sections[2].fields[0].value = 'R. Rao'
  assert.deepEqual(filledSections(sections, 'en'), [
    { title: 'Personal Details', rows: [['Name', 'Asha Rao']] },
    { title: 'Family Details', rows: [["Father's Name", 'R. Rao']] },
  ])
  assert.equal(filledSections(sections, 'hi')[0].rows[0][0], 'नाम')
  assert.equal(filledSections(emptySections(), 'en').length, 0)
})

test('keeps a label the visitor changed and writes dates in words', () => {
  assert.equal(labelOf({ en: 'Name', hi: 'नाम', label: 'Full Name' }, 'hi'), 'Full Name')
  assert.equal(showValue({ type: 'date', value: '1998-03-05' }, 'en'), '5 March 1998')
  assert.equal(showValue({ type: 'text', value: '1998-03-05' }, 'en'), '1998-03-05')
})

test('starts a new page when full and never leaves a heading alone', () => {
  const blocks = [{ height: 40 }, { height: 40 }, { heading: true, height: 30 }, { height: 40 }]
  const pages = paginate(blocks, 120, 200)
  assert.deepEqual(pages.map((p) => p.length), [2, 2])
  assert.deepEqual(pages[1].map((b) => b.y), [0, 30])
})

test('offers eight complete designs', () => {
  const all = Object.values(DESIGNS)
  assert.equal(all.length, 8)
  assert.ok(all.every((d) => d.name && d.paper && d.primary && d.gold && typeof d.draw === 'function'))
})
