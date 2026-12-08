// Wedding biodata page designs. Each draws the decoration on an A4 page and
// returns the area left free for the writing.
import { frame, shape } from './certificateClassics.js'

const TAU = Math.PI * 2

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

const disc = (ctx, x, y, r, color, alpha = 1) => shape(ctx, color, alpha, () => ctx.arc(x, y, r, 0, TAU))
const petal = (ctx, x, y, length, width, angle, color, alpha = 1) =>
  shape(ctx, color, alpha, () => ctx.ellipse(x + (Math.cos(angle) * length) / 2, y + (Math.sin(angle) * length) / 2, length / 2, width / 2, angle, 0, TAU))

function flower(ctx, x, y, r, color, centre, petals = 8, alpha = 1) {
  for (let i = 0; i < petals; i++) petal(ctx, x, y, r, r * 0.55, (i * TAU) / petals, color, alpha)
  disc(ctx, x, y, r * 0.26, centre, alpha)
}

function corners(ctx, W, H, inset, draw) {
  for (const [x, y, sx, sy] of [[inset, inset, 1, 1], [W - inset, inset, -1, 1], [inset, H - inset, 1, -1], [W - inset, H - inset, -1, -1]]) {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(sx, sy)
    draw()
    ctx.restore()
  }
}

const inside = (W, H, side, top = side, bottom = side) => ({ left: side, right: W - side, top, bottom: H - bottom })

// A peacock feather lying along an angle.
function feather(ctx, x, y, length, angle) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)
  for (let d = 20; d < length * 0.75; d += 14) {
    for (const side of [-1, 1]) {
      line(ctx, '#2f8f6b', 2, () => {
        ctx.moveTo(d, 0)
        ctx.quadraticCurveTo(d + 22, side * 20, d + 46, side * (18 + d * 0.12))
      })
    }
  }
  line(ctx, '#8a7a2a', 4, () => {
    ctx.moveTo(0, 0)
    ctx.lineTo(length * 0.8, 0)
  })
  for (const [rx, ry, color] of [[62, 46, '#2f8f6b'], [48, 36, '#d3a53a'], [34, 27, '#147a8c'], [18, 15, '#14235a']]) {
    shape(ctx, color, 1, () => ctx.ellipse(length * 0.82, 0, rx, ry, 0, 0, TAU))
  }
  ctx.restore()
}

export const DESIGNS = {
  shubh: {
    name: 'Shubh Vivah', paper: '#fff8ec', primary: '#8e1b1b', gold: '#c4982f',
    draw(ctx, W, H, primary, gold) {
      frame(ctx, 32, W, H, primary, 40)
      frame(ctx, 62, W, H, gold, 8)
      frame(ctx, 80, W, H, primary, 2)
      // A marigold garland hanging along the top.
      for (let x = 105; x <= W - 105; x += 46) {
        const drop = Math.abs(Math.sin(((x - 105) / (W - 210)) * Math.PI * 5)) * 42
        flower(ctx, x, 100 + drop, 24, '#e8871e', '#f6c12c', 10)
      }
      corners(ctx, W, H, 62, () => {
        disc(ctx, 0, 0, 40, gold)
        flower(ctx, 0, 0, 34, primary, gold)
      })
      return inside(W, H, 120, 190, 120)
    },
  },
  mandala: {
    name: 'Kesar Mandala', paper: '#fffaf0', primary: '#a2430c', gold: '#d09a2c',
    draw(ctx, W, H, primary, gold) {
      frame(ctx, 44, W, H, primary, 8)
      frame(ctx, 62, W, H, gold, 3)
      for (const y of [0, H]) {
        const turn = y ? -1 : 1
        for (const [r, color] of [[165, gold], [135, primary], [100, gold]]) line(ctx, color, 3, () => ctx.arc(W / 2, y, r, y ? Math.PI : 0, y ? TAU : Math.PI))
        for (let i = 1; i < 12; i++) {
          const a = turn * ((i * Math.PI) / 12)
          petal(ctx, W / 2 + Math.cos(a) * 40, y + Math.sin(a) * 40, 56, 20, a, primary, 0.22)
          disc(ctx, W / 2 + Math.cos(a) * 150, y + Math.sin(a) * 150, 7, primary, 0.6)
        }
      }
      corners(ctx, W, H, 62, () => {
        for (const r of [60, 105]) line(ctx, primary, 3, () => ctx.arc(0, 0, r, 0, Math.PI / 2))
        for (let i = 0; i <= 4; i++) petal(ctx, 0, 0, 100, 24, (i * Math.PI) / 8, gold)
        disc(ctx, 0, 0, 28, primary)
      })
      return inside(W, H, 135, 190, 190)
    },
  },
  gulab: {
    name: 'Gulab Floral', paper: '#fff7f8', primary: '#a8325c', gold: '#c99a55',
    draw(ctx, W, H, primary, gold) {
      frame(ctx, 55, W, H, gold, 4)
      frame(ctx, 70, W, H, gold, 1.5)
      corners(ctx, W, H, 0, () => {
        for (const [x, y, length, angle] of [[120, 120, 150, 0.15], [120, 120, 150, 1.4], [200, 70, 110, 0.5], [70, 200, 110, 1.05]]) petal(ctx, x, y, length, length * 0.34, angle, '#5f8f5a', 0.75)
        flower(ctx, 105, 105, 105, '#e58aa5', '#f6d365', 7)
        flower(ctx, 105, 105, 66, primary, '#f6d365', 6, 0.85)
        flower(ctx, 240, 55, 46, '#f0a9bd', '#f6d365', 6)
        flower(ctx, 55, 240, 46, '#f0a9bd', '#f6d365', 6)
      })
      return inside(W, H, 140, 150, 150)
    },
  },
  mayur: {
    name: 'Mayur (Peacock)', paper: '#f7fbf8', primary: '#0f5c66', gold: '#bd9430',
    draw(ctx, W, H, primary, gold) {
      frame(ctx, 40, W, H, primary, 16)
      frame(ctx, 62, W, H, gold, 4)
      for (const [length, angle] of [[270, 0.1], [260, 0.72], [270, 1.45]]) feather(ctx, 55, 55, length, angle)
      for (const [length, angle] of [[270, 0.1], [260, 0.72], [270, 1.45]]) feather(ctx, W - 55, H - 55, length, angle + Math.PI)
      return { left: 150, right: W - 150, top: 170, bottom: H - 170 }
    },
  },
  darbar: {
    name: 'Royal Darbar', paper: '#fffdf6', primary: '#132a5e', gold: '#c6a043',
    draw(ctx, W, H, primary, gold) {
      ctx.fillStyle = primary
      ctx.fillRect(0, 0, W, H)
      // A palace arch cut out of the dark background.
      const arch = (inset) => {
        const l = inset
        const r = W - inset
        ctx.moveTo(l, H - inset)
        ctx.lineTo(l, 330)
        ctx.bezierCurveTo(l, 190, W * 0.24, 230, W * 0.3, 150)
        ctx.bezierCurveTo(W * 0.37, 90, W * 0.46, 120, W / 2, inset)
        ctx.bezierCurveTo(W * 0.54, 120, W * 0.63, 90, W * 0.7, 150)
        ctx.bezierCurveTo(W * 0.76, 230, r, 190, r, 330)
        ctx.lineTo(r, H - inset)
        ctx.closePath()
      }
      shape(ctx, '#fffdf6', 1, () => arch(60))
      line(ctx, gold, 10, () => arch(60))
      line(ctx, gold, 2, () => arch(82))
      for (const x of [105, W - 105]) {
        flower(ctx, x, 110, 55, gold, primary, 12)
        for (let y = 185; y < 290; y += 34) disc(ctx, x, y, 7, gold)
      }
      return inside(W, H, 130, 230, 120)
    },
  },
  haveli: {
    name: 'Emerald Haveli', paper: '#fbfaf2', primary: '#14543d', gold: '#bb9333',
    draw(ctx, W, H, primary, gold) {
      frame(ctx, 40, W, H, primary, 56)
      for (let x = 40; x <= W - 40; x += (W - 80) / 24) for (const y of [40, H - 40]) flower(ctx, x, y, 22, gold, primary, 4)
      for (let y = 40; y <= H - 40; y += (H - 80) / 34) for (const x of [40, W - 40]) flower(ctx, x, y, 22, gold, primary, 4)
      frame(ctx, 76, W, H, gold, 5)
      frame(ctx, 94, W, H, primary, 2)
      return inside(W, H, 130, 125, 125)
    },
  },
  kamal: {
    name: 'Kamal (Lotus)', paper: '#fdf8ff', primary: '#5b2a78', gold: '#c39a45',
    draw(ctx, W, H, primary, gold) {
      frame(ctx, 48, W, H, primary, 5)
      frame(ctx, 64, W, H, gold, 2)
      const lotus = (x, y, size) => {
        for (const [turn, length, alpha] of [[-1.45, 0.75, 0.5], [1.45, 0.75, 0.5], [-0.95, 0.9, 0.65], [0.95, 0.9, 0.65], [-0.45, 1, 0.8], [0.45, 1, 0.8], [0, 1.15, 1]]) {
          petal(ctx, x, y, size * length, size * 0.36, -Math.PI / 2 + turn, primary, alpha)
        }
        line(ctx, gold, 6, () => ctx.arc(x, y - size * 0.55, size * 0.75, 0.25 * Math.PI, 0.75 * Math.PI))
      }
      lotus(W / 2, H - 70, 110)
      corners(ctx, W, H, 64, () => {
        line(ctx, gold, 4, () => {
          ctx.moveTo(0, 190)
          ctx.bezierCurveTo(10, 60, 60, 10, 190, 0)
        })
        flower(ctx, 40, 40, 36, primary, gold)
      })
      return inside(W, H, 130, 120, 190)
    },
  },
  saral: {
    name: 'Elegant Ivory', paper: '#fffcf4', primary: '#3f3a34', gold: '#b08d4a',
    draw(ctx, W, H, primary, gold) {
      frame(ctx, 56, W, H, gold, 3)
      frame(ctx, 74, W, H, gold, 1)
      corners(ctx, W, H, 56, () => {
        ctx.fillStyle = gold
        ctx.fillRect(-6, -6, 96, 12)
        ctx.fillRect(-6, -6, 12, 96)
      })
      for (const y of [74, H - 74]) disc(ctx, W / 2, y, 10, gold)
      return inside(W, H, 130, 120, 120)
    },
  },
}
