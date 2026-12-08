// Draws the invoice on A4 canvases. Using the browser to draw text means the
// rupee sign and Hindi names come out correctly, and preview equals the PDF.
import { amountInWords, money, stateName } from './invoice.js'

export const PAGE = { width: 1240, height: 1754 } // A4 at 150 dpi
const M = 70
const RIGHT = PAGE.width - M
const NAVY = '#0a2547'
const GREY = '#52647d'
const LINE = '#c9d8ea'
const FAMILY = '"Plus Jakarta Sans Variable", "Nirmala UI", sans-serif'

function newPage() {
  const canvas = document.createElement('canvas')
  canvas.width = PAGE.width
  canvas.height = PAGE.height
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, PAGE.width, PAGE.height)
  ctx.textBaseline = 'top'
  return { canvas, ctx }
}

function style(ctx, size, weight = 500, color = NAVY) {
  ctx.font = `${weight} ${size}px ${FAMILY}`
  ctx.fillStyle = color
}

function wrap(ctx, text, width) {
  const lines = []
  for (const paragraph of String(text).split('\n')) {
    let line = ''
    for (const word of paragraph.split(/\s+/).filter(Boolean)) {
      const next = line ? `${line} ${word}` : word
      if (ctx.measureText(next).width <= width) {
        line = next
        continue
      }
      if (line) lines.push(line)
      // Break a single word that is wider than the column.
      line = ''
      for (const char of word) {
        if (ctx.measureText(line + char).width > width && line) {
          lines.push(line)
          line = ''
        }
        line += char
      }
    }
    if (line) lines.push(line)
  }
  return lines
}

// Writes wrapped text and returns the y position below it.
function block(ctx, text, x, y, width, { size = 20, weight = 500, color = NAVY, align = 'left' } = {}) {
  if (!text) return y
  style(ctx, size, weight, color)
  ctx.textAlign = align
  for (const line of wrap(ctx, text, width)) {
    ctx.fillText(line, x, y)
    y += size * 1.45
  }
  ctx.textAlign = 'left'
  return y
}

function rule(ctx, y, color = LINE, thickness = 1.5) {
  ctx.fillStyle = color
  ctx.fillRect(M, y, RIGHT - M, thickness)
}

function fitImage(ctx, image, x, y, maxW, maxH, alignRight = false) {
  const scale = Math.min(maxW / image.width, maxH / image.height)
  const w = image.width * scale
  const h = image.height * scale
  ctx.drawImage(image, alignRight ? x - w : x, y, w, h)
  return h
}

const contactLines = (party) => [party.address, party.phone && `Phone: ${party.phone}`, party.email, party.gstin && `GSTIN: ${party.gstin}`, party.state && `State: ${stateName(party.state)} (${party.state})`].filter(Boolean)

function header(ctx, { seller, invoice, accent }, images) {
  let left = M
  if (images.logo) left = M + fitImage(ctx, images.logo, M, M, 320, 120) + 18
  left = block(ctx, seller.name || 'Your business name', M, left, 600, { size: 34, weight: 800 })
  for (const line of contactLines(seller)) left = block(ctx, line, M, left, 560, { size: 19, color: GREY })

  let right = block(ctx, seller.gstin ? 'TAX INVOICE' : 'INVOICE', RIGHT, M, 480, { size: 40, weight: 800, color: accent, align: 'right' })
  right = block(ctx, `No: ${invoice.number}`, RIGHT, right + 8, 480, { size: 22, weight: 700, align: 'right' })
  const date = (value) => new Date(`${value}T00:00`).toLocaleDateString('en-GB')
  if (invoice.date) right = block(ctx, `Date: ${date(invoice.date)}`, RIGHT, right, 480, { color: GREY, align: 'right' })
  if (invoice.due) right = block(ctx, `Due date: ${date(invoice.due)}`, RIGHT, right, 480, { color: GREY, align: 'right' })

  const y = Math.max(left, right) + 18
  rule(ctx, y, accent, 4)
  return y + 24
}

function columns(interState, hasDiscount) {
  // [title, width, value]. The description column takes the remaining width.
  const list = [
    ['#', 40, (_, i) => String(i + 1)],
    ['Item', 0, (l) => l.name],
    ['HSN/SAC', 110, (l) => l.hsn],
    ['Qty', 70, (l) => String(l.qty || 0)],
    ['Rate', 130, (l) => money(Number(l.rate) || 0)],
    hasDiscount && ['Disc%', 75, (l) => String(l.discount || 0)],
    ['Taxable', 140, (l) => money(l.taxable)],
    ['GST%', 70, (l) => String(l.gst)],
    [interState ? 'IGST' : 'CGST+SGST', 135, (l) => money(l.igst + l.cgst + l.sgst)],
    ['Amount', 140, (l) => money(l.total)],
  ].filter(Boolean)
  const used = list.reduce((sum, [, width]) => sum + width, 0)
  list[1][1] = RIGHT - M - used
  return list
}

function tableHead(ctx, cols, y) {
  ctx.fillStyle = '#eef4fc'
  ctx.fillRect(M, y, RIGHT - M, 40)
  let x = M
  cols.forEach(([title, width], i) => {
    const right = i > 2
    block(ctx, title, right ? x + width - 8 : x + 8, y + 10, 200, { size: 16, weight: 800, align: right ? 'right' : 'left' })
    x += width
  })
  return y + 40
}

export function drawInvoice(data, sums, images) {
  const { seller, buyer, invoice, interState, accent } = data
  const pages = []
  let page
  let y
  const addPage = () => {
    page = newPage()
    pages.push(page.canvas)
    y = M
  }

  addPage()
  let { ctx } = page
  y = header(ctx, data, images)

  let left = block(ctx, 'BILL TO', M, y, 600, { size: 16, weight: 800, color: accent })
  left = block(ctx, buyer.name || 'Customer name', M, left, 600, { size: 26, weight: 800 })
  for (const line of contactLines(buyer)) left = block(ctx, line, M, left, 600, { size: 19, color: GREY })
  const supply = buyer.state || seller.state
  if (supply) block(ctx, `Place of supply: ${stateName(supply)} (${supply})`, RIGHT, y, 440, { color: GREY, align: 'right' })
  y = left + 26

  const cols = columns(interState, sums.lines.some((l) => Number(l.discount) > 0))
  y = tableHead(ctx, cols, y)

  sums.lines.forEach((line, i) => {
    style(ctx, 18)
    const cells = cols.map(([, width, value]) => wrap(ctx, value(line, i) ?? '', width - 14))
    const height = Math.max(1, ...cells.map((c) => c.length)) * 26 + 16
    if (y + height > PAGE.height - M - 40) {
      addPage()
      ctx = page.ctx
      y = tableHead(ctx, cols, y)
    }
    let x = M
    cells.forEach((lines, c) => {
      const width = cols[c][1]
      const right = c > 2
      lines.forEach((text, n) => block(ctx, text, right ? x + width - 8 : x + 8, y + 10 + n * 26, width, { size: 18, align: right ? 'right' : 'left' }))
      x += width
    })
    y += height
    rule(ctx, y)
  })

  // Totals and footer stay together on one page.
  if (y > PAGE.height - 640) {
    addPage()
    ctx = page.ctx
  }
  y += 24
  const top = y

  const rows = [
    ['Taxable amount', sums.taxable],
    !interState && sums.cgst && ['CGST', sums.cgst],
    !interState && sums.sgst && ['SGST / UTGST', sums.sgst],
    interState && sums.igst && ['IGST', sums.igst],
    sums.roundOff && ['Round off', sums.roundOff],
  ].filter(Boolean)
  for (const [label, value] of rows) {
    block(ctx, label, 760, y, 240, { color: GREY })
    y = block(ctx, money(value), RIGHT, y, 220, { align: 'right' }) + 6
  }
  ctx.fillStyle = accent
  ctx.fillRect(740, y + 4, RIGHT - 740, 58)
  block(ctx, 'TOTAL', 760, y + 18, 200, { size: 22, weight: 800, color: '#fff' })
  block(ctx, `₹ ${money(sums.total)}`, RIGHT - 14, y + 16, 340, { size: 26, weight: 800, color: '#fff', align: 'right' })
  const totalsEnd = y + 80

  let words = block(ctx, 'Amount in words', M, top, 600, { size: 16, weight: 800, color: accent })
  words = block(ctx, amountInWords(sums.total), M, words, 620, { weight: 700 })
  if (invoice.bank) {
    words = block(ctx, 'Payment details', M, words + 18, 600, { size: 16, weight: 800, color: accent })
    words = block(ctx, invoice.bank, M, words, 620, { size: 19 })
  }
  if (images.qr) {
    ctx.drawImage(images.qr, M, words + 14, 170, 170)
    block(ctx, 'Scan to pay by UPI', M, words + 190, 220, { size: 16, color: GREY })
    words += 220
  }

  y = Math.max(totalsEnd, words) + 24
  if (invoice.notes) {
    y = block(ctx, 'Notes / Terms', M, y, 600, { size: 16, weight: 800, color: accent })
    y = block(ctx, invoice.notes, M, y, 660, { size: 18, color: GREY })
  }

  const signY = Math.min(Math.max(totalsEnd + 40, PAGE.height - 330), PAGE.height - 250)
  block(ctx, `For ${seller.name || 'Your business name'}`, RIGHT, signY, 380, { weight: 700, align: 'right' })
  if (images.signature) fitImage(ctx, images.signature, RIGHT, signY + 36, 260, 90, true)
  block(ctx, 'Authorised signatory', RIGHT, signY + 140, 380, { size: 17, color: GREY, align: 'right' })

  if (pages.length > 1) {
    pages.forEach((canvas, i) => block(canvas.getContext('2d'), `Page ${i + 1} of ${pages.length}`, RIGHT, PAGE.height - 45, 200, { size: 15, color: GREY, align: 'right' }))
  }
  return pages
}
