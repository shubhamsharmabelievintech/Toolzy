// Draws a fitness result as a picture, ready to share.

export const THEMES = {
  navy: { name: 'Navy', bg: ['#001f45', '#00428a', '#0a63b8'], text: '#ffffff', soft: 'rgba(255,255,255,0.74)', panel: 'rgba(255,255,255,0.10)', line: 'rgba(255,255,255,0.18)', accent: '#90caf9', onAccent: '#00295a' },
  light: { name: 'Light', bg: ['#ffffff', '#eef6ff', '#d6ebff'], text: '#0a2547', soft: '#52647d', panel: '#ffffff', line: '#d8e6f5', accent: '#00428a', onAccent: '#ffffff' },
  energy: { name: 'Energy', bg: ['#7a1f5c', '#d9436a', '#f58a3c'], text: '#ffffff', soft: 'rgba(255,255,255,0.84)', panel: 'rgba(255,255,255,0.16)', line: 'rgba(255,255,255,0.26)', accent: '#ffffff', onAccent: '#a32457' },
  fresh: { name: 'Fresh', bg: ['#04342c', '#0b6b57', '#14a07a'], text: '#ffffff', soft: 'rgba(255,255,255,0.78)', panel: 'rgba(255,255,255,0.12)', line: 'rgba(255,255,255,0.2)', accent: '#b9f6d2', onAccent: '#04342c' },
}

export const SIZES = {
  post: { name: 'Post', width: 1080, height: 1350 },
  square: { name: 'Square', width: 1080, height: 1080 },
  story: { name: 'Story / Status', width: 1080, height: 1920 },
}

const FAMILY = '"Plus Jakarta Sans Variable", "Nirmala UI", sans-serif'
const MAX_ROWS = 6

// A "Category" row becomes the badge under the big number.
export function cardParts(rows, showDetails) {
  const badge = rows.find(([name]) => name === 'Category')?.[1] ?? null
  const details = showDetails ? rows.filter(([name]) => name !== 'Category').slice(0, MAX_ROWS) : []
  return { badge, details }
}

export const cardFileName = (title) => `my-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}.png`

// Shrinks the font until the text fits the width.
function write(ctx, text, x, y, { size, weight = 700, color, align = 'center', width = 900 }) {
  let px = size
  do {
    ctx.font = `${weight} ${px}px ${FAMILY}`
    px -= 2
  } while (ctx.measureText(text).width > width && px > 14)
  ctx.fillStyle = color
  ctx.textAlign = align
  ctx.textBaseline = 'middle'
  ctx.fillText(text, x, y, width)
}

function box(ctx, x, y, w, h, radius, fill, stroke) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, radius)
  ctx.fillStyle = fill
  ctx.fill()
  if (stroke) {
    ctx.strokeStyle = stroke
    ctx.lineWidth = 2
    ctx.stroke()
  }
}

function circle(ctx, x, y, radius, color, alpha) {
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

export function drawCard(canvas, { title, label, value, rows, name, theme, size, showDetails, logo, date }) {
  const t = THEMES[theme]
  const { width, height } = SIZES[size]
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')

  const gradient = ctx.createLinearGradient(0, 0, width, height)
  t.bg.forEach((color, i) => gradient.addColorStop(i / (t.bg.length - 1), color))
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, width, height)
  circle(ctx, width - 60, 90, 300, t.accent, 0.12)
  circle(ctx, 40, height - 120, 260, t.accent, 0.1)

  // Logo on a white plate, so it reads on every theme.
  const top = 56
  if (logo) {
    const logoWidth = 340
    const logoHeight = (logoWidth * logo.height) / logo.width
    box(ctx, (width - logoWidth - 40) / 2, top, logoWidth + 40, logoHeight + 24, 26, '#ffffff', theme === 'light' ? t.line : null)
    ctx.drawImage(logo, (width - logoWidth) / 2, top + 12, logoWidth, logoHeight)
  } else {
    write(ctx, 'BelievInTech', width / 2, top + 60, { size: 52, weight: 800, color: t.text })
  }

  const { badge, details } = cardParts(rows, showDetails)
  const rowHeight = 74
  const panelHeight = details.length ? details.length * rowHeight + 32 : 0
  const blockHeight = (name ? 66 : 0) + 76 + 56 + 190 + (badge ? 104 : 0) + (panelHeight ? panelHeight + 36 : 0)

  // Centre the middle part, shrinking it if the picture is short.
  const from = 230
  const space = height - from - 160
  const scale = Math.min(1, space / blockHeight)
  ctx.save()
  ctx.translate(width / 2, from + (space - blockHeight * scale) / 2)
  ctx.scale(scale, scale)

  let y = 0
  if (name) {
    write(ctx, `${name}'s result`, 0, y + 28, { size: 40, weight: 700, color: t.soft })
    y += 66
  }
  write(ctx, title, 0, y + 34, { size: 62, weight: 800, color: t.text })
  y += 76
  write(ctx, label, 0, y + 26, { size: 32, weight: 600, color: t.soft })
  y += 56
  write(ctx, value, 0, y + 98, { size: 170, weight: 800, color: t.accent })
  y += 190

  if (badge) {
    ctx.font = `800 40px ${FAMILY}`
    const w = Math.min(ctx.measureText(badge).width + 88, 900)
    box(ctx, -w / 2, y + 8, w, 76, 38, t.accent)
    write(ctx, badge, 0, y + 48, { size: 40, weight: 800, color: t.onAccent, width: w - 60 })
    y += 104
  }

  if (panelHeight) {
    y += 36
    box(ctx, -470, y, 940, panelHeight, 36, t.panel, t.line)
    details.forEach(([key, text], i) => {
      const middle = y + 16 + rowHeight * i + rowHeight / 2
      write(ctx, key, -430, middle, { size: 30, weight: 600, color: t.soft, align: 'left', width: 490 })
      write(ctx, String(text), 430, middle, { size: 34, weight: 800, color: t.text, align: 'right', width: 330 })
      if (i) {
        ctx.fillStyle = t.line
        ctx.fillRect(-430, middle - rowHeight / 2, 860, 2)
      }
    })
  }
  ctx.restore()

  write(ctx, `${date}  ·  believintech.com`, width / 2, height - 92, { size: 30, weight: 700, color: t.text })
  write(ctx, 'Only an estimate, not medical advice.', width / 2, height - 48, { size: 24, weight: 500, color: t.soft })
}
