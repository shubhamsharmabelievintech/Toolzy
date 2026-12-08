// Marriage biodata: the form fields and how they are laid out on A4 pages.
import { DESIGNS } from './biodataDesigns.js'
import { wrapText } from './certificate.js'

export const PAGE = { width: 1414, height: 2000 }

export const SYMBOLS = {
  ganesh: { name: 'श्री गणेश', mark: 'ॐ', line: '॥ श्री गणेशाय नमः ॥' },
  om: { name: 'ॐ', mark: 'ॐ', line: '' },
  swastik: { name: 'स्वस्तिक', mark: '卐', line: '॥ शुभ विवाह ॥' },
  sikh: { name: 'ੴ', mark: 'ੴ', line: '' },
  bismillah: { name: 'बिस्मिल्लाह', mark: '', line: 'بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ' },
  cross: { name: '✝', mark: '✝', line: '' },
  none: { name: 'None', mark: '', line: '' },
}

export const HEADINGS = { en: 'Marriage Biodata', hi: 'विवाह परिचय पत्र' }

const field = (en, hi, type = 'text') => ({ en, hi, type, value: '' })

export const emptySections = () => [
  {
    en: 'Personal Details',
    hi: 'व्यक्तिगत विवरण',
    fields: [
      field('Name', 'नाम'),
      field('Date of Birth', 'जन्म तिथि', 'date'),
      field('Time of Birth', 'जन्म समय'),
      field('Place of Birth', 'जन्म स्थान'),
      field('Height', 'लंबाई'),
      field('Complexion', 'रंग'),
      field('Blood Group', 'रक्त समूह'),
      field('Religion / Caste', 'धर्म / जाति'),
      field('Gotra', 'गोत्र'),
      field('Rashi / Nakshatra', 'राशि / नक्षत्र'),
      field('Manglik', 'मांगलिक'),
      field('Hobbies', 'रुचियाँ'),
    ],
  },
  {
    en: 'Education & Career',
    hi: 'शिक्षा और कार्य',
    fields: [field('Education', 'शिक्षा'), field('Occupation', 'व्यवसाय'), field('Company', 'कंपनी / संस्थान'), field('Annual Income', 'वार्षिक आय')],
  },
  {
    en: 'Family Details',
    hi: 'पारिवारिक विवरण',
    fields: [field("Father's Name", 'पिता का नाम'), field("Father's Occupation", 'पिता का व्यवसाय'), field("Mother's Name", 'माता का नाम'), field("Mother's Occupation", 'माता का व्यवसाय'), field('Brothers', 'भाई'), field('Sisters', 'बहन'), field('Maternal Uncle', 'मामा')],
  },
  {
    en: 'Contact Details',
    hi: 'संपर्क विवरण',
    fields: [field('Contact Person', 'संपर्क व्यक्ति'), field('Mobile', 'मोबाइल'), field('Email', 'ईमेल'), field('Address', 'पता')],
  },
]

// A label the visitor typed wins over the built-in one.
export const labelOf = (item, language) => item.label ?? item[language] ?? ''

export function showValue(item, language) {
  const value = item.value.trim()
  if (item.type !== 'date' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return value
  return new Date(`${value}T00:00`).toLocaleDateString(language === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
}

// Only filled fields are printed, and empty sections are left out.
export function filledSections(sections, language) {
  return sections
    .map((section) => ({
      title: section[language] ?? section.en,
      rows: section.fields.map((f) => [labelOf(f, language).trim(), showValue(f, language)]).filter(([, value]) => value),
    }))
    .filter((section) => section.rows.length)
}

// Splits blocks of known heights into pages. A heading never ends a page.
export function paginate(blocks, firstSpace, nextSpace) {
  const pages = [[]]
  let used = 0
  let space = firstSpace
  blocks.forEach((block, i) => {
    const needed = block.height + (block.heading ? (blocks[i + 1]?.height ?? 0) : 0)
    if (used + needed > space && pages.at(-1).length) {
      pages.push([])
      used = 0
      space = nextSpace
    }
    pages.at(-1).push({ ...block, y: used })
    used += block.height
  })
  return pages
}

const FONT = 'Georgia, "Times New Roman", "Nirmala UI", serif'
const INK = '#2b2623'

function write(ctx, text, x, y, { size, color, weight = 400, align = 'left', width }) {
  let px = size
  do {
    ctx.font = `${weight} ${px}px ${FONT}`
    px -= 2
  } while (width && ctx.measureText(text).width > width && px > 14)
  ctx.fillStyle = color
  ctx.textAlign = align
  ctx.textBaseline = 'middle'
  ctx.fillText(text, x, y, width)
}

function cover(ctx, image, x, y, w, h) {
  const scale = Math.max(w / image.width, h / image.height)
  const sw = w / scale
  const sh = h / scale
  ctx.drawImage(image, (image.width - sw) / 2, (image.height - sh) * 0.25, sw, sh, x, y, w, h)
}

function newPage(design, primary) {
  const canvas = document.createElement('canvas')
  canvas.width = PAGE.width
  canvas.height = PAGE.height
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = design.paper
  ctx.fillRect(0, 0, PAGE.width, PAGE.height)
  const area = design.draw(ctx, PAGE.width, PAGE.height, primary, design.gold)
  return { canvas, ctx, area }
}

// Returns one canvas per page.
export function drawBiodata({ design: id, primary, symbol, language, heading, sections, photo, emblem }) {
  const design = DESIGNS[id]
  const first = newPage(design, primary)
  const { ctx, area } = first
  const width = area.right - area.left
  const middle = area.left + width / 2

  // The top of the first page: symbol or picture, then the heading.
  let y = area.top
  const mark = SYMBOLS[symbol]
  if (emblem) {
    const scale = Math.min(260 / emblem.width, 170 / emblem.height)
    ctx.drawImage(emblem, middle - (emblem.width * scale) / 2, y, emblem.width * scale, emblem.height * scale)
    y += emblem.height * scale + 12
  } else if (mark.mark) {
    write(ctx, mark.mark, middle, y + 32, { size: 66, color: primary, weight: 700, align: 'center' })
    y += 72
  }
  if (mark.line) {
    write(ctx, mark.line, middle, y + 20, { size: 30, color: primary, weight: 700, align: 'center', width })
    y += 46
  }
  if (heading.trim()) {
    write(ctx, heading.trim(), middle, y + 34, { size: 52, color: primary, weight: 700, align: 'center', width })
    ctx.fillStyle = design.gold
    ctx.fillRect(middle - 170, y + 72, 340, 4)
    y += 90
  }

  const data = filledSections(sections, language)
  const photoBox = photo ? { w: 320, h: 400, y } : null

  // Measure everything at a given size. Rows beside the photo are narrower.
  const measure = (scale) => {
    const blocks = []
    let used = 0
    const size = Math.round(31 * scale)
    const lineHeight = Math.round(42 * scale)
    const labelWidth = Math.round(330 * scale)
    for (const section of data) {
      blocks.push({ heading: true, title: section.title, height: Math.round(76 * scale) })
      used += blocks.at(-1).height
      for (const [label, value] of section.rows) {
        const beside = photoBox && used < photoBox.h + 20
        const rowWidth = beside ? width - photoBox.w - 40 : width
        const valueWidth = rowWidth - labelWidth - 34
        ctx.font = `400 ${size}px ${FONT}`
        const lines = wrapText(ctx, value, valueWidth)
        const height = lines.length * lineHeight + Math.round(4 * scale)
        blocks.push({ label, lines, height, valueWidth, labelWidth, size, lineHeight })
        used += height
      }
    }
    return { blocks, used }
  }

  // Prefer one page, even if the letters get a little smaller.
  const room = area.bottom - y
  let scale = 1
  let measured = measure(scale)
  while (measured.used > room && scale > 0.74) {
    scale -= 0.06
    measured = measure(scale)
  }
  if (measured.used > room) measured = measure((scale = 0.94))

  const pages = paginate(measured.blocks, room, area.bottom - area.top)
  const canvases = pages.map((blocks, index) => {
    const page = index === 0 ? first : newPage(design, primary)
    const top = index === 0 ? y : page.area.top
    for (const block of blocks) {
      const by = top + block.y
      const left = page.area.left
      if (block.heading) {
        write(page.ctx, block.title, left, by + block.height * 0.52, { size: Math.round(38 * scale), color: primary, weight: 700, width: width - (photoBox && index === 0 ? photoBox.w + 40 : 0) })
        page.ctx.fillStyle = design.gold
        page.ctx.fillRect(left, by + block.height * 0.82, 130, 4)
      } else {
        const cy = by + block.lineHeight / 2
        write(page.ctx, block.label, left, cy, { size: block.size, color: primary, weight: 700, width: block.labelWidth })
        write(page.ctx, ':', left + block.labelWidth + 8, cy, { size: block.size, color: primary, weight: 700 })
        block.lines.forEach((text, i) => write(page.ctx, text, left + block.labelWidth + 34, cy + i * block.lineHeight, { size: block.size, color: INK, width: block.valueWidth }))
      }
    }
    return page.canvas
  })

  if (photo) {
    const x = area.right - photoBox.w
    ctx.fillStyle = design.gold
    ctx.fillRect(x - 10, photoBox.y + 4, photoBox.w + 20, photoBox.h + 20)
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(x - 4, photoBox.y + 10, photoBox.w + 8, photoBox.h + 8)
    cover(ctx, photo, x, photoBox.y + 14, photoBox.w, photoBox.h)
  }
  return canvases
}
