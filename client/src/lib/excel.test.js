import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as XLSX from 'xlsx'
import { convertWorkbook, targetFor } from './excel.js'

function sample(bookType) {
  const book = XLSX.utils.book_new()
  const sheet = XLSX.utils.aoa_to_sheet([['नाम', 'Amount'], ['Asha', 1200.5], ['Ravi', 300]])
  sheet.B4 = { t: 'n', f: 'SUM(B2:B3)', v: 1500.5 }
  sheet.C2 = { t: 'n', v: 46000, z: 'dd-mm-yyyy' }
  sheet['!ref'] = 'A1:C4'
  sheet['!merges'] = [XLSX.utils.decode_range('A5:B5')]
  XLSX.utils.book_append_sheet(book, sheet, 'Sales')
  XLSX.utils.book_append_sheet(book, XLSX.utils.aoa_to_sheet([['second']]), 'Notes')
  return XLSX.write(book, { type: 'array', bookType })
}

test('picks the other format from the file name', () => {
  assert.equal(targetFor('a.XLS'), 'xlsx')
  assert.equal(targetFor('a.xlsx'), 'xls')
  assert.equal(targetFor('a.csv'), null)
})

// 'xlml' is the XML kind of .xls. SheetJS cannot write formulas into the binary
// kind, so it cannot be used to make a sample that has one.
for (const [from, to] of [['biff8', 'xlsx'], ['xlml', 'xlsx'], ['xlsx', 'xls']]) {
  test(`converts ${from} to ${to} and keeps the data`, () => {
    const out = convertWorkbook(sample(from), to === 'xlsx' ? 'report.xls' : 'report.xlsx')
    assert.equal(out.name, `report.${to}`)
    assert.equal(out.sheets, 2)
    const bytes = new Uint8Array(out.data)
    assert.equal(bytes[0], to === 'xlsx' ? 0x50 : 0xd0)
    const book = XLSX.read(bytes, { type: 'array', cellNF: true })
    assert.deepEqual(book.SheetNames, ['Sales', 'Notes'])
    const { Sales } = book.Sheets
    assert.equal(Sales.A1.v, 'नाम')
    assert.equal(Sales.B2.v, 1200.5)
    assert.equal(Sales.B4.v, 1500.5)
    // The old format gets the result of a formula, not the formula.
    if (from === 'xlml') assert.equal(Sales.B4.f, 'SUM(B2:B3)')
    assert.equal(Sales.C2.z.toLowerCase().replace(/\\/g, ''), 'dd-mm-yyyy')
    if (from !== 'xlml') assert.equal(Sales['!merges'].length, 1) // the xlml sample writer drops merges
  })
}

test('refuses a file that is not Excel', () => {
  assert.throws(() => convertWorkbook(new TextEncoder().encode('just,some,text'), 'fake.xlsx'), /not an Excel file/)
})

test('refuses to cut rows off for the old format', () => {
  const book = XLSX.utils.book_new()
  const sheet = XLSX.utils.aoa_to_sheet([['top']])
  sheet.A70000 = { t: 'n', v: 1 }
  sheet['!ref'] = 'A1:A70000'
  XLSX.utils.book_append_sheet(book, sheet, 'Big')
  assert.throws(() => convertWorkbook(XLSX.write(book, { type: 'array', bookType: 'xlsx' }), 'big.xlsx'), /too big for \.xls/)
})
