// Certificate maker: reading the list of names and drawing one certificate.
import { nextNumber } from './invoice.js'
import { CLASSIC_BACKGROUNDS, CLASSIC_TEMPLATES, frame, shape } from './certificateClassics.js'
import { AWARD_BACKGROUNDS, AWARD_TEMPLATES } from './certificateAwards.js'

export const MAX_NAMES = 500
export const MAX_SIGNERS = 6

export const TEMPLATES = {
  ...AWARD_TEMPLATES,
  classic: { name: 'Classic Gold', accent: '#a67c1e', paper: '#fffdf6', font: 'serif' },
  royal: { name: 'Royal Blue', accent: '#00428a', paper: '#ffffff', font: 'serif' },
  modern: { name: 'Modern Side', accent: '#0f766e', paper: '#ffffff', font: 'sans' },
  wave: { name: 'Wave', accent: '#7c2d92', paper: '#ffffff', font: 'sans' },
  minimal: { name: 'Minimal', accent: '#1f2937', paper: '#ffffff', font: 'sans' },
  ...CLASSIC_TEMPLATES,
}

export const SHAPES = {
  landscape: { name: 'Landscape', width: 2000, height: 1414 },
  portrait: { name: 'Portrait', width: 1414, height: 2000 },
}

const FONTS = {
  serif: 'Georgia, "Times New Roman", "Nirmala UI", serif',
  sans: '"Plus Jakarta Sans Variable", "Nirmala UI", sans-serif',
  script: '"Segoe Script", "Brush Script MT", "Nirmala UI", cursive',
}

export const NAME_STYLES = [['script', 'Handwriting'], ['serif', 'Classic'], ['sans', 'Bold']]

// One name per line. Pasting a column from Excel works too.
export const parseNames = (text) => text.split('\n').map((line) => line.split('\t')[0].trim().replace(/\s+/g, ' ')).filter(Boolean)

function csvRows(text) {
  const rows = [[]]
  let cell = ''
  let quoted = false
  const source = text.replace(/^﻿/, '').replace(/\r\n?/g, '\n')
  for (let i = 0; i < source.length; i++) {
    const c = source[i]
    if (quoted) {
      if (c !== '"') cell += c
      else if (source[i + 1] === '"') cell += source[++i]
      else quoted = false
    } else if (c === '"') quoted = true
    else if (c === ',' || c === '\n') {
      rows.at(-1).push(cell)
      cell = ''
      if (c === '\n') rows.push([])
    } else cell += c
  }
  rows.at(-1).push(cell)
  return rows
}

// Uses the column headed "Name" if there is one, otherwise the first column.
export function namesFromCsv(text) {
  const rows = csvRows(text)
  const column = rows[0].findIndex((cell) => /^(full |student |employee |participant )?name$/i.test(cell.trim()))
  const data = column >= 0 ? rows.slice(1) : rows
  return data.map((row) => (row[Math.max(column, 0)] ?? '').trim().replace(/\s+/g, ' ')).filter(Boolean)
}

// "BIT-001" gives BIT-001, BIT-002, ... Blank means no certificate number.
export function serials(start, count) {
  let current = start.trim()
  return Array.from({ length: count }, () => {
    const value = current
    if (current) current = nextNumber(current)
    return value
  })
}

export function wrapText(ctx, text, width) {
  const lines = []
  for (const paragraph of text.split('\n')) {
    let line = ''
    for (const word of paragraph.split(/\s+/).filter(Boolean)) {
      const next = line ? `${line} ${word}` : word
      if (line && ctx.measureText(next).width > width) {
        lines.push(line)
        line = word
      } else line = next
    }
    lines.push(line)
  }
  return lines
}

// Writes one line, shrinking the letters until it fits.
function write(ctx, text, x, y, { size, font, color, weight = 400, width, align = 'center' }) {
  let px = size
  do {
    ctx.font = `${weight} ${px}px ${FONTS[font]}`
    px -= 2
  } while (ctx.measureText(text).width > width && px > 16)
  ctx.fillStyle = color
  ctx.textAlign = align
  ctx.textBaseline = 'middle'
  ctx.fillText(text, x, y, width)
}

// Draws a picture inside a box without stretching it.
function fitImage(ctx, image, x, y, w, h) {
  const scale = Math.min(w / image.width, h / image.height)
  ctx.drawImage(image, x + (w - image.width * scale) / 2, y + (h - image.height * scale) / 2, image.width * scale, image.height * scale)
}

// Background decoration. Returns the area left free for the writing.
const BACKGROUNDS = {
  ...AWARD_BACKGROUNDS,
  ...CLASSIC_BACKGROUNDS,
  classic(ctx, W, H, accent) {
    frame(ctx, 45, W, H, accent, 14)
    frame(ctx, 74, W, H, accent, 3)
    for (const [x, y] of [[74, 74], [W - 74, 74], [74, H - 74], [W - 74, H - 74]]) {
      shape(ctx, accent, 1, () => {
        ctx.moveTo(x, y - 30)
        ctx.lineTo(x + 30, y)
        ctx.lineTo(x, y + 30)
        ctx.lineTo(x - 30, y)
      })
    }
    return { left: 150, right: W - 150, top: 130, bottom: H - 120 }
  },
  royal(ctx, W, H, accent) {
    frame(ctx, 25, W, H, accent, 50)
    frame(ctx, 80, W, H, accent, 3)
    const s = 260
    for (const [x, y, dx, dy] of [[50, 50, 1, 1], [W - 50, 50, -1, 1], [50, H - 50, 1, -1], [W - 50, H - 50, -1, -1]]) {
      shape(ctx, accent, 0.14, () => {
        ctx.moveTo(x, y)
        ctx.lineTo(x + dx * s, y)
        ctx.lineTo(x, y + dy * s)
      })
    }
    return { left: 150, right: W - 150, top: 140, bottom: H - 130 }
  },
  modern(ctx, W, H, accent) {
    const band = Math.round(W * 0.07)
    ctx.fillStyle = accent
    ctx.fillRect(0, 0, band, H)
    shape(ctx, accent, 0.35, () => ctx.rect(band + 20, 0, 16, H))
    shape(ctx, accent, 0.08, () => ctx.arc(W, 0, 420, 0, Math.PI * 2))
    shape(ctx, accent, 0.08, () => ctx.arc(W, H, 300, 0, Math.PI * 2))
    return { left: band + 100, right: W - 90, top: 100, bottom: H - 80 }
  },
  wave(ctx, W, H, accent) {
    for (const [lift, alpha] of [[60, 0.25], [0, 1]]) {
      shape(ctx, accent, alpha, () => {
        ctx.moveTo(0, 0)
        ctx.lineTo(W, 0)
        ctx.lineTo(W, 40 + lift)
        ctx.bezierCurveTo(W * 0.7, 150 + lift, W * 0.35, -20 + lift, 0, 90 + lift)
      })
      shape(ctx, accent, alpha, () => {
        ctx.moveTo(0, H)
        ctx.lineTo(W, H)
        ctx.lineTo(W, H - 90 - lift)
        ctx.bezierCurveTo(W * 0.65, H + 20 - lift, W * 0.3, H - 150 - lift, 0, H - 40 - lift)
      })
    }
    return { left: 120, right: W - 120, top: 175, bottom: H - 165 }
  },
  minimal(ctx, W, H, accent) {
    frame(ctx, 55, W, H, '#d1d5db', 3)
    ctx.fillStyle = accent
    ctx.fillRect(W / 2 - 130, 55, 260, 18)
    return { left: 130, right: W - 130, top: 130, bottom: H - 100 }
  },
}

const INK = '#1f2937'
const SOFT = '#5b6472'

// data: texts, options and already loaded pictures (logo, stamp, signer.image).
export function drawCertificate(canvas, data) {
  const template = TEMPLATES[data.template]
  const { width: W, height: H } = SHAPES[data.orientation]
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = template.paper
  ctx.fillRect(0, 0, W, H)

  const accent = data.accent
  const area = BACKGROUNDS[data.template](ctx, W, H, accent, data.photo)
  const width = area.right - area.left
  const middle = area.left + width / 2
  const head = template.font

  // Signatures sit at the bottom, in rows.
  const signers = data.signers.slice(0, MAX_SIGNERS)
  const perRow = data.orientation === 'landscape' ? 6 : 3
  const rows = Math.ceil(signers.length / perRow)
  const rowHeight = 220
  const footer = 50
  const signTop = area.bottom - footer - rows * rowHeight

  signers.forEach((signer, i) => {
    const row = Math.floor(i / perRow)
    const inRow = Math.min(perRow, signers.length - row * perRow)
    const column = width / inRow
    const w = Math.min(column - 40, 420)
    const x = area.left + column * (i % perRow) + column / 2
    const y = signTop + row * rowHeight
    if (signer.image) {
      ctx.save()
      ctx.globalCompositeOperation = 'multiply' // hides the white paper of a scanned signature
      fitImage(ctx, signer.image, x - w / 2, y + 8, w, 104)
      ctx.restore()
    }
    ctx.fillStyle = SOFT
    ctx.fillRect(x - w / 2, y + 118, w, 2)
    if (signer.name) write(ctx, signer.name, x, y + 150, { size: 34, weight: 700, font: 'sans', color: INK, width: w })
    if (signer.role) write(ctx, signer.role, x, y + 190, { size: 27, font: 'sans', color: SOFT, width: w })
  })

  const footY = area.bottom - 14
  const indent = area.foot ?? 0
  const footWidth = width / 2 - indent - 30
  if (data.date) write(ctx, `Date: ${data.date}`, area.left + indent, footY, { size: 28, font: 'sans', color: SOFT, width: footWidth, align: 'left' })
  if (data.serial) write(ctx, `Certificate No: ${data.serial}`, area.right - indent, footY, { size: 28, font: 'sans', color: SOFT, width: footWidth, align: 'right' })

  // The main writing: measured first, then centred in the space that is left.
  const space = (signers.length ? signTop : area.bottom - footer) - area.top - 20
  ctx.font = `400 34px ${FONTS.sans}`
  const body = data.body.trim() ? wrapText(ctx, data.body.trim(), Math.min(width, 1350)).slice(0, 8) : []
  const blocks = []
  const add = (height, draw) => blocks.push({ height, draw })

  if (data.logo) add(190, (y) => fitImage(ctx, data.logo, middle - 300, y, 600, 170))
  if (data.org) add(76, (y) => write(ctx, data.org, middle, y + 34, { size: 48, weight: 700, font: head, color: INK, width }))
  add(134, (y) => write(ctx, data.title, middle, y + 66, { size: 92, weight: 800, font: head, color: accent, width }))
  if (data.lead) add(66, (y) => write(ctx, data.lead, middle, y + 30, { size: 34, font: 'sans', color: SOFT, width }))
  add(190, (y) => {
    write(ctx, data.name, middle, y + 82, { size: 112, weight: data.nameStyle === 'script' ? 400 : 700, font: data.nameStyle, color: INK, width: width - 80 })
    ctx.fillStyle = accent
    ctx.fillRect(middle - Math.min(width, 1000) / 2, y + 164, Math.min(width, 1000), 3)
  })
  if (body.length) {
    add(body.length * 52 + 20, (y) => body.forEach((line, i) => write(ctx, line, middle, y + 36 + i * 52, { size: 34, font: 'sans', color: INK, width })))
  }

  const total = blocks.reduce((sum, b) => sum + b.height, 0)
  const scale = Math.min(1, space / total)
  ctx.save()
  ctx.translate(middle, area.top + Math.max(0, space - total * scale) / 2)
  ctx.scale(scale, scale)
  ctx.translate(-middle, 0)
  let y = 0
  for (const block of blocks) {
    block.draw(y)
    y += block.height
  }
  ctx.restore()

  // The seal goes in the top right corner.
  if (data.stamp) {
    ctx.save()
    ctx.globalCompositeOperation = 'multiply'
    fitImage(ctx, data.stamp, area.right - 220, area.top, 220, 220)
    ctx.restore()
  }
}
