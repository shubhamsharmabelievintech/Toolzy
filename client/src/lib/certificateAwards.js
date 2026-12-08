// Award designs, such as Employee of the Quarter. Each has a round space for the
// winner's photo, with a star shown when there is no photo.
import { frame, shape } from './certificateClassics.js'

const GOLD = '#c9a13b'
const PALE = '#f3dd9a'

export const AWARD_TEMPLATES = {
  starperformer: { name: 'Star Performer', accent: '#0b2a5b', paper: '#ffffff', font: 'sans', award: true },
  spotlight: { name: 'Golden Spotlight', accent: '#8a5a0a', paper: '#fffaec', font: 'serif', award: true },
  champion: { name: 'Champion', accent: '#8c1d2f', paper: '#ffffff', font: 'serif', award: true },
}

export const AWARD_PRESET = {
  title: 'Employee of the Quarter',
  lead: 'This award is proudly presented to',
}

// Three-month periods of the calendar year.
export const quarters = (year) => [`January – March ${year}`, `April – June ${year}`, `July – September ${year}`, `October – December ${year}`]

export const quarterBody = (period) => `for outstanding performance, dedication and teamwork during ${period}.`

function star(ctx, x, y, radius, color, alpha = 1) {
  shape(ctx, color, alpha, () => {
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 - Math.PI / 2
      const r = i % 2 ? radius * 0.42 : radius
      ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r)
    }
  })
}

// Where the photo goes and what is left for the writing.
function layout(W, H) {
  if (W > H) {
    return { slot: { x: 390, y: H * 0.46, r: 220 }, area: { left: 760, right: W - 110, top: 110, bottom: H - 105, foot: 0 } }
  }
  return { slot: { x: W / 2, y: 400, r: 205 }, area: { left: 125, right: W - 125, top: 680, bottom: H - 120, foot: 0 } }
}

function photoSlot(ctx, { x, y, r }, photo, accent) {
  shape(ctx, GOLD, 1, () => ctx.arc(x, y, r + 22, 0, Math.PI * 2))
  shape(ctx, '#ffffff', 1, () => ctx.arc(x, y, r + 10, 0, Math.PI * 2))
  ctx.save()
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.clip()
  if (photo) {
    // Fill the circle, keeping more of the top where the face usually is.
    const scale = Math.max((r * 2) / photo.width, (r * 2) / photo.height)
    const w = photo.width * scale
    const h = photo.height * scale
    ctx.drawImage(photo, x - w / 2, y - r - (h - r * 2) * 0.25, w, h)
  } else {
    ctx.fillStyle = accent
    ctx.fillRect(x - r, y - r, r * 2, r * 2)
    star(ctx, x, y + r * 0.04, r * 0.66, PALE)
  }
  ctx.restore()
}

// Three stars under the photo.
function starRow(ctx, { x, y, r }, color) {
  star(ctx, x - 95, y + r + 80, 30, color)
  star(ctx, x, y + r + 90, 44, color)
  star(ctx, x + 95, y + r + 80, 30, color)
}

export const AWARD_BACKGROUNDS = {
  starperformer(ctx, W, H, accent, photo) {
    const { slot, area } = layout(W, H)
    ctx.fillStyle = accent
    if (W > H) {
      ctx.fillRect(0, 0, 700, H)
      ctx.fillStyle = GOLD
      ctx.fillRect(700, 0, 16, H)
    } else {
      ctx.fillRect(0, 0, W, 560)
      ctx.fillStyle = GOLD
      ctx.fillRect(0, 560, W, 16)
    }
    for (const [x, y, r] of [[90, 110, 26], [200, 70, 14], [610, 150, 20], [560, 90, 11], [110, 460, 13], [640, 430, 15]]) star(ctx, x * (W > H ? 1 : 1.9), y, r, PALE, 0.7)
    photoSlot(ctx, slot, photo, accent)
    if (W > H) starRow(ctx, slot, PALE)
    shape(ctx, accent, 0.06, () => ctx.arc(W, H, 340, 0, Math.PI * 2))
    return area
  },

  spotlight(ctx, W, H, accent, photo) {
    const { slot, area } = layout(W, H)
    // Rays of light behind the photo.
    ctx.save()
    ctx.beginPath()
    ctx.rect(70, 70, W - 140, H - 140)
    ctx.clip()
    for (let i = 0; i < 36; i += 2) {
      shape(ctx, GOLD, 0.11, () => {
        ctx.moveTo(slot.x, slot.y)
        ctx.arc(slot.x, slot.y, 760, (i * Math.PI) / 18, ((i + 1) * Math.PI) / 18)
      })
    }
    ctx.restore()
    frame(ctx, 40, W, H, GOLD, 20)
    frame(ctx, 70, W, H, accent, 4)
    photoSlot(ctx, slot, photo, accent)
    starRow(ctx, slot, GOLD)
    return area
  },

  champion(ctx, W, H, accent, photo) {
    const { slot, area } = layout(W, H)
    frame(ctx, 40, W, H, accent, 18)
    frame(ctx, 66, W, H, GOLD, 4)
    // Leaves curving around both sides of the photo.
    for (const side of [-1, 1]) {
      for (let i = 0; i < 11; i++) {
        const a = Math.PI / 2 + side * (0.35 + i * 0.22)
        const d = slot.r + 66
        shape(ctx, GOLD, 1, () => ctx.ellipse(slot.x + Math.cos(a) * d, slot.y + Math.sin(a) * d, 36 - i, 13, a + Math.PI / 2 + side * 0.5, 0, Math.PI * 2))
      }
    }
    photoSlot(ctx, slot, photo, accent)
    // A ribbon below the photo.
    const y = slot.y + slot.r + 55
    for (const side of [-1, 1]) {
      shape(ctx, accent, 0.75, () => {
        ctx.moveTo(slot.x + side * 140, y - 8)
        ctx.lineTo(slot.x + side * 255, y - 8)
        ctx.lineTo(slot.x + side * 220, y + 32)
        ctx.lineTo(slot.x + side * 255, y + 72)
        ctx.lineTo(slot.x + side * 140, y + 72)
      })
    }
    ctx.fillStyle = accent
    ctx.fillRect(slot.x - 180, y - 30, 360, 80)
    for (const dx of [-80, 0, 80]) star(ctx, slot.x + dx, y + 10, 24, PALE)
    return area
  },
}
