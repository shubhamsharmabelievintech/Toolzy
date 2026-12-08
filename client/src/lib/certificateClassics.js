// Classic certificate borders. Each draws the decoration and returns the area
// that is left free for the writing.

export function frame(ctx, inset, width, height, color, line) {
  ctx.strokeStyle = color
  ctx.lineWidth = line
  ctx.strokeRect(inset, inset, width - inset * 2, height - inset * 2)
}

export function shape(ctx, color, alpha, path) {
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.fillStyle = color
  ctx.beginPath()
  path()
  ctx.fill()
  ctx.restore()
}

function line(ctx, color, width, path) {
  ctx.save()
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.lineCap = 'round'
  ctx.beginPath()
  path()
  ctx.stroke()
  ctx.restore()
}

const disc = (ctx, x, y, r, color, alpha = 1) => shape(ctx, color, alpha, () => ctx.arc(x, y, r, 0, Math.PI * 2))
const ring = (ctx, x, y, r, color, width) => line(ctx, color, width, () => ctx.arc(x, y, r, 0, Math.PI * 2))

// Draws the same ornament in all four corners, mirrored to face inwards.
function corners(ctx, W, H, inset, draw) {
  for (const [x, y, sx, sy] of [[inset, inset, 1, 1], [W - inset, inset, -1, 1], [inset, H - inset, 1, -1], [W - inset, H - inset, -1, -1]]) {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(sx, sy)
    draw()
    ctx.restore()
  }
}

// `foot` moves the date and number inwards, clear of large corner ornaments.
const inside = (W, H, x, y = x - 20, foot = 0) => ({ left: x, right: W - x, top: y, bottom: H - y, foot })

const GOLD = '#b8912f'
const PALE_GOLD = '#d9bf72'

// A flower made of petals around a centre.
function rosette(ctx, x, y, r, color, centre) {
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8
    disc(ctx, x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72, r * 0.28, color)
  }
  disc(ctx, x, y, r * 0.68, color)
  disc(ctx, x, y, r * 0.5, centre)
  ring(ctx, x, y, r * 0.36, color, r * 0.07)
}

// A branch with leaves on both sides, growing along a curve.
function laurel(ctx, x, bottom, height, side, color) {
  const point = (t) => ({ x: x + side * Math.sin(t * Math.PI) * 38, y: bottom - t * height })
  line(ctx, color, 5, () => {
    ctx.moveTo(x, bottom)
    for (let t = 0.05; t <= 1; t += 0.05) ctx.lineTo(point(t).x, point(t).y)
  })
  for (let i = 1; i <= 11; i++) {
    const p = point(i / 12)
    for (const turn of [-1, 1]) {
      shape(ctx, color, 0.9, () => ctx.ellipse(p.x + turn * 17, p.y - 14, 9, 25, turn * 0.7, 0, Math.PI * 2))
    }
  }
}

export const CLASSIC_TEMPLATES = {
  filigree: { name: 'Ivory Filigree', accent: '#8a6a1f', paper: '#fffbf0', font: 'serif' },
  maroon: { name: 'Royal Maroon', accent: '#7a1530', paper: '#fffaf2', font: 'serif' },
  laurel: { name: 'Emerald Laurel', accent: '#1d6b45', paper: '#fdfdf8', font: 'serif' },
  navygold: { name: 'Navy & Gold', accent: '#12294f', paper: '#ffffff', font: 'serif' },
  parchment: { name: 'Parchment', accent: '#6b4423', paper: '#f6e9c9', font: 'serif' },
  deco: { name: 'Art Deco', accent: '#2b2b2b', paper: '#fbf7ec', font: 'serif' },
  guilloche: { name: 'Security Weave', accent: '#1f5c8b', paper: '#fbfdff', font: 'serif' },
  victorian: { name: 'Victorian', accent: '#4a2c5e', paper: '#fdfaf5', font: 'serif' },
  medal: { name: 'Gold Medal', accent: '#1e3a5f', paper: '#fffdf7', font: 'serif' },
  prestige: { name: 'Black Prestige', accent: '#161616', paper: '#fffdf8', font: 'serif' },
  mandala: { name: 'Mandala', accent: '#9a3412', paper: '#fffaf0', font: 'serif' },
}

export const CLASSIC_BACKGROUNDS = {
  filigree(ctx, W, H, accent) {
    frame(ctx, 55, W, H, accent, 6)
    frame(ctx, 76, W, H, GOLD, 2)
    corners(ctx, W, H, 92, () => {
      line(ctx, GOLD, 5, () => {
        ctx.moveTo(0, 170)
        ctx.bezierCurveTo(0, 40, 40, 0, 170, 0)
        ctx.moveTo(14, 120)
        ctx.bezierCurveTo(90, 130, 130, 90, 120, 14)
        ctx.moveTo(40, 40)
        ctx.bezierCurveTo(110, 30, 100, 110, 55, 88)
        ctx.moveTo(40, 40)
        ctx.bezierCurveTo(30, 110, 110, 100, 88, 55)
      })
      disc(ctx, 30, 30, 11, accent)
      disc(ctx, 188, 0, 6, GOLD)
      disc(ctx, 0, 188, 6, GOLD)
    })
    return inside(W, H, 180, 140, 110)
  },

  maroon(ctx, W, H, accent) {
    frame(ctx, 48, W, H, accent, 56)
    frame(ctx, 48, W, H, PALE_GOLD, 6)
    frame(ctx, 92, W, H, GOLD, 5)
    frame(ctx, 108, W, H, accent, 2)
    corners(ctx, W, H, 48, () => {
      ctx.fillStyle = accent
      ctx.fillRect(-34, -34, 68, 68)
      ctx.strokeStyle = PALE_GOLD
      ctx.lineWidth = 5
      ctx.strokeRect(-34, -34, 68, 68)
      rosette(ctx, 0, 0, 24, PALE_GOLD, accent)
    })
    return inside(W, H, 160, 140)
  },

  laurel(ctx, W, H, accent) {
    frame(ctx, 45, W, H, accent, 10)
    frame(ctx, 68, W, H, GOLD, 3)
    const height = Math.min(620, H * 0.45)
    laurel(ctx, 138, H / 2 + height / 2, height, -1, accent)
    laurel(ctx, W - 138, H / 2 + height / 2, height, 1, accent)
    corners(ctx, W, H, 68, () => disc(ctx, 0, 0, 16, GOLD))
    return inside(W, H, 220, 125)
  },

  navygold(ctx, W, H, accent) {
    frame(ctx, 36, W, H, accent, 72)
    frame(ctx, 84, W, H, GOLD, 8)
    frame(ctx, 104, W, H, accent, 2)
    corners(ctx, W, H, 84, () => {
      shape(ctx, accent, 1, () => {
        ctx.moveTo(0, 0)
        ctx.lineTo(150, 0)
        ctx.lineTo(0, 150)
      })
      line(ctx, GOLD, 6, () => {
        ctx.moveTo(165, 0)
        ctx.lineTo(0, 165)
      })
      disc(ctx, 42, 42, 14, GOLD)
    })
    return inside(W, H, 170, 150, 55)
  },

  parchment(ctx, W, H, accent) {
    const glow = ctx.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, Math.max(W, H) * 0.65)
    glow.addColorStop(0, 'rgba(255,250,230,0.9)')
    glow.addColorStop(1, 'rgba(176,128,62,0.45)')
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, W, H)
    frame(ctx, 60, W, H, accent, 8)
    frame(ctx, 80, W, H, accent, 2)
    frame(ctx, 94, W, H, accent, 2)
    corners(ctx, W, H, 60, () => {
      line(ctx, accent, 4, () => {
        ctx.arc(0, 0, 80, 0, Math.PI / 2)
        ctx.moveTo(115, 0)
        ctx.arc(0, 0, 115, 0, Math.PI / 2)
      })
      disc(ctx, 40, 40, 12, accent)
    })
    return inside(W, H, 160, 145)
  },

  deco(ctx, W, H, accent) {
    frame(ctx, 50, W, H, accent, 4)
    frame(ctx, 64, W, H, GOLD, 10)
    corners(ctx, W, H, 64, () => {
      for (let i = 0; i <= 6; i++) {
        const a = (i * Math.PI) / 12
        line(ctx, i % 2 ? GOLD : accent, 5, () => {
          ctx.moveTo(0, 0)
          ctx.lineTo(Math.cos(a) * 150, Math.sin(a) * 150)
        })
      }
      line(ctx, accent, 6, () => ctx.arc(0, 0, 162, 0, Math.PI / 2))
      disc(ctx, 0, 0, 46, accent)
    })
    for (const y of [64, H - 64]) {
      for (const [size, color] of [[38, accent], [20, GOLD]]) {
        shape(ctx, color, 1, () => {
          ctx.moveTo(W / 2 - size * 2.4, y)
          ctx.lineTo(W / 2, y - size)
          ctx.lineTo(W / 2 + size * 2.4, y)
          ctx.lineTo(W / 2, y + size)
        })
      }
    }
    return inside(W, H, 190, 145, 65)
  },

  guilloche(ctx, W, H, accent) {
    // Interlaced waves, like the borders on bank notes.
    const band = (length, place) => {
      for (let k = 0; k < 6; k++) {
        line(ctx, k % 2 ? accent : GOLD, 1.6, () => {
          for (let d = 0; d <= length; d += 5) {
            const [x, y] = place(d, Math.sin(d / 26 + (k * Math.PI) / 3) * 24)
            if (d) ctx.lineTo(x, y)
            else ctx.moveTo(x, y)
          }
        })
      }
    }
    band(W - 160, (d, o) => [80 + d, 80 + o])
    band(W - 160, (d, o) => [80 + d, H - 80 + o])
    band(H - 160, (d, o) => [80 + o, 80 + d])
    band(H - 160, (d, o) => [W - 80 + o, 80 + d])
    frame(ctx, 44, W, H, accent, 5)
    frame(ctx, 116, W, H, accent, 3)
    corners(ctx, W, H, 80, () => rosette(ctx, 0, 0, 48, accent, '#ffffff'))
    return inside(W, H, 165, 145)
  },

  victorian(ctx, W, H, accent) {
    frame(ctx, 46, W, H, accent, 8)
    frame(ctx, 100, W, H, accent, 3)
    const beads = (from, to, place) => {
      const count = Math.round((to - from) / 36)
      for (let i = 0; i <= count; i++) {
        const [x, y] = place(from + ((to - from) * i) / count)
        disc(ctx, x, y, i % 2 ? 6 : 10, i % 2 ? GOLD : accent)
      }
    }
    beads(100, W - 100, (x) => [x, 73])
    beads(100, W - 100, (x) => [x, H - 73])
    beads(100, H - 100, (y) => [73, y])
    beads(100, H - 100, (y) => [W - 73, y])
    corners(ctx, W, H, 73, () => rosette(ctx, 0, 0, 44, accent, PALE_GOLD))
    return inside(W, H, 165, 140)
  },

  medal(ctx, W, H, accent) {
    frame(ctx, 50, W, H, GOLD, 16)
    frame(ctx, 76, W, H, accent, 3)
    frame(ctx, 90, W, H, GOLD, 2)
    const x = 255
    const y = 250
    for (const [dx, color] of [[-42, accent], [42, accent]]) {
      shape(ctx, color, 1, () => {
        ctx.moveTo(x + dx - 34, y + 40)
        ctx.lineTo(x + dx + 34, y + 40)
        ctx.lineTo(x + dx * 1.7 + 34, y + 190)
        ctx.lineTo(x + dx * 1.7, y + 160)
        ctx.lineTo(x + dx * 1.7 - 34, y + 190)
      })
    }
    rosette(ctx, x, y, 104, GOLD, '#fbeeb8')
    shape(ctx, accent, 1, () => {
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5 - Math.PI / 2
        const r = i % 2 ? 14 : 32
        ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r)
      }
    })
    // The writing starts to the right of the medal on wide pages, below it on tall ones.
    return W > H ? { left: 390, right: W - 160, top: 130, bottom: H - 125 } : { left: 150, right: W - 150, top: 430, bottom: H - 130 }
  },

  prestige(ctx, W, H, accent) {
    frame(ctx, 30, W, H, accent, 60)
    frame(ctx, 76, W, H, GOLD, 6)
    frame(ctx, 94, W, H, GOLD, 2)
    corners(ctx, W, H, 0, () => {
      shape(ctx, accent, 1, () => {
        ctx.moveTo(0, 0)
        ctx.lineTo(250, 0)
        ctx.lineTo(0, 250)
      })
      line(ctx, GOLD, 12, () => {
        ctx.moveTo(272, 0)
        ctx.lineTo(0, 272)
      })
      line(ctx, PALE_GOLD, 3, () => {
        ctx.moveTo(300, 0)
        ctx.lineTo(0, 300)
      })
    })
    return inside(W, H, 200, 150)
  },

  mandala(ctx, W, H, accent) {
    frame(ctx, 40, W, H, accent, 10)
    frame(ctx, 58, W, H, GOLD, 3)
    corners(ctx, W, H, 58, () => {
      for (const [r, color] of [[70, accent], [130, GOLD], [185, accent]]) {
        line(ctx, color, 3, () => ctx.arc(0, 0, r, 0, Math.PI / 2))
      }
      for (let i = 0; i <= 6; i++) {
        const a = (i * Math.PI) / 12
        shape(ctx, accent, 0.85, () => ctx.ellipse(Math.cos(a) * 100, Math.sin(a) * 100, 27, 11, a, 0, Math.PI * 2))
        disc(ctx, Math.cos(a) * 158, Math.sin(a) * 158, 11, GOLD)
      }
      disc(ctx, 0, 0, 52, accent)
      disc(ctx, 0, 0, 30, GOLD)
    })
    return inside(W, H, 175, 150, 95)
  },
}
