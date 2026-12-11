// XLS <-> XLSX, done in the browser with SheetJS. Cell values, number and date
// formats, merged cells and sheet names are kept. Formulas are kept going to
// .xlsx only: a new .xls holds their results. Colours, fonts, borders, charts,
// pictures and macros are not kept.
import * as XLSX from 'xlsx'
import { baseName } from './format.js'

export const TARGETS = {
  xlsx: { bookType: 'xlsx', type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
  xls: { bookType: 'biff8', type: 'application/vnd.ms-excel' },
}

// The old .xls format cannot hold more than this in one sheet.
export const XLS_ROWS = 65536
export const XLS_COLUMNS = 256

export const targetFor = (name) => (/\.xlsx$/i.test(name) ? 'xls' : /\.xls$/i.test(name) ? 'xlsx' : null)

// SheetJS reads almost any text as a table, so check the start of the file first:
// a ZIP (xlsx), an old Office file (xls), or the XML or HTML some programs save as .xls.
export function looksLikeExcel(bytes) {
  const starts = (...head) => head.every((byte, i) => bytes[i] === byte)
  if (starts(0x50, 0x4b) || starts(0xd0, 0xcf, 0x11, 0xe0) || starts(0x09)) return true
  return new TextDecoder().decode(bytes.subarray(0, 200)).trimStart().startsWith('<')
}

export function convertWorkbook(data, name) {
  const target = targetFor(name)
  if (!target) throw new Error(`${name}: choose an .xls or .xlsx file.`)
  const bytes = new Uint8Array(data)
  if (!looksLikeExcel(bytes)) throw new Error(`${name} is not an Excel file.`)

  let book
  try {
    book = XLSX.read(bytes, { type: 'array', cellNF: true, cellStyles: true })
  } catch (err) {
    throw new Error(/password|encrypt/i.test(err.message) ? `${name} is password protected. Remove the password first.` : `${name} could not be read. It may be damaged.`)
  }

  // Refuse rather than silently cut rows off.
  if (target === 'xls') {
    for (const sheet of book.SheetNames) {
      const ref = book.Sheets[sheet]['!ref']
      if (!ref) continue
      const { e } = XLSX.utils.decode_range(ref)
      if (e.r >= XLS_ROWS || e.c >= XLS_COLUMNS) throw new Error(`${name}: the sheet “${sheet}” is too big for .xls, which holds ${XLS_ROWS.toLocaleString('en-IN')} rows and ${XLS_COLUMNS} columns.`)
    }
  }

  const { bookType, type } = TARGETS[target]
  const out = XLSX.write(book, { bookType, type: 'array', compression: true })
  return { name: `${baseName(name)}.${target}`, type, data: out, sheets: book.SheetNames.length }
}
