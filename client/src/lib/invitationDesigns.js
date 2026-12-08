// Invitation card designs: the wedding borders from the biodata maker, plus
// festive ones for haldi, mehendi, birthdays and parties.
import { DESIGNS } from './biodataDesigns.js'
import { frame, shape } from './certificateClassics.js'

const TAU = Math.PI * 2
const disc = (ctx, x, y, r, color, alpha = 1) => shape(ctx, color, alpha, () => ctx.arc(x, y, r, 0, TAU))

function flower(ctx, x, y, r, color, centre, petals = 10) {
  for (let i = 0; i < petals; i++) {
    const a = (i * TAU) / petals
    shape(ctx, color, 1, () => ctx.ellipse(x + (Math.cos(a) * r) / 2, y + (Math.sin(a) * r) / 2, r / 2, r * 0.27, a, 0, TAU))
  }
  disc(ctx, x, y, r * 0.28, centre)
}

function gradient(ctx, W, H, from, to) {
  const fill = ctx.createLinearGradient(0, 0, 0, H)
  fill.addColorStop(0, from)
  fill.addColorStop(1, to)
  ctx.fillStyle = fill
  ctx.fillRect(0, 0, W, H)
}

// The same places every time, so the preview does not jump around while typing.
const scatter = (i, n) => ((Math.sin(i * 127.1 + n * 311.7) * 43758.5453) % 1 + 1) % 1

const area = (W, H, side, top, bottom) => ({ left: side, right: W - side, top, bottom: H - bottom })

const FESTIVE = {
  marigold: {
    name: 'Haldi Marigold', paper: '#fff6cf', primary: '#b35c00', gold: '#e59a12', ink: '#4a3108',
    draw(ctx, W, H) {
      gradient(ctx, W, H, '#ffe9a3', '#fffbe8')
      // Strings of marigold hanging from the top.
      for (let i = 0; i <= 14; i++) {
        const x = 30 + (i * (W - 60)) / 14
        const length = i < 3 || i > 11 ? 7 - Math.min(i, 14 - i) : 2
        for (let j = 0; j < length; j++) flower(ctx, x, 30 + j * 82, 44, j % 2 ? '#f6b21b' : '#ee7d12', '#ffd94d')
        shape(ctx, '#4f8a3c', 1, () => ctx.ellipse(x, 30 + length * 82 - 20, 14, 34, 0, 0, TAU))
      }
      for (let x = 40; x < W; x += 92) flower(ctx, x, H - 40, 56, '#ee7d12', '#ffd94d')
      return area(W, H, 170, 250, 150)
    },
  },
  mehendi: {
    name: 'Mehendi Green', paper: '#f4f8e8', primary: '#3d6b1f', gold: '#a8781c', ink: '#263a14',
    draw(ctx, W, H, primary, gold) {
      frame(ctx, 36, W, H, primary, 14)
      frame(ctx, 62, W, H, gold, 3)
      for (const [x, y] of [[62, 62], [W - 62, 62], [62, H - 62], [W - 62, H - 62]]) {
        for (const [r, color] of [[230, primary], [180, gold], [120, primary]]) {
          ctx.save()
          ctx.strokeStyle = color
          ctx.lineWidth = 4
          ctx.beginPath()
          ctx.arc(x, y, r, 0, TAU)
          ctx.rect(62, 62, W - 124, H - 124)
          ctx.clip()
          ctx.beginPath()
          ctx.arc(x, y, r, 0, TAU)
          ctx.stroke()
          ctx.restore()
        }
        for (let i = 0; i < 24; i++) {
          const a = (i * TAU) / 24
          const px = x + Math.cos(a) * 205
          const py = y + Math.sin(a) * 205
          if (px > 70 && px < W - 70 && py > 70 && py < H - 70) disc(ctx, px, py, 11, primary, 0.8)
        }
        disc(ctx, x, y, 60, primary)
      }
      return area(W, H, 150, 220, 220)
    },
  },
  midnight: {
    name: 'Royal Night', paper: '#0d1b3d', primary: '#f1d58a', gold: '#c9a343', ink: '#f8f3e4', dark: true,
    draw(ctx, W, H, primary, gold) {
      gradient(ctx, W, H, '#162a5c', '#070f26')
      for (let i = 0; i < 170; i++) disc(ctx, scatter(i, 1) * W, scatter(i, 2) * H, 1.5 + scatter(i, 3) * 4, primary, 0.2 + scatter(i, 4) * 0.5)
      frame(ctx, 46, W, H, gold, 6)
      frame(ctx, 68, W, H, gold, 2)
      for (const [x, y] of [[68, 68], [W - 68, 68], [68, H - 68], [W - 68, H - 68]]) flower(ctx, x, y, 56, gold, '#162a5c', 12)
      return area(W, H, 140, 140, 130)
    },
  },
  wine: {
    name: 'Wine & Rose Gold', paper: '#4a1030', primary: '#f3c6b0', gold: '#d99a7f', ink: '#fff0ea', dark: true,
    draw(ctx, W, H, primary, gold) {
      gradient(ctx, W, H, '#5d1840', '#2c0820')
      frame(ctx, 55, W, H, gold, 3)
      ctx.save()
      ctx.strokeStyle = gold
      ctx.lineWidth = 4
      for (const r of [0, 22]) {
        ctx.beginPath()
        ctx.arc(W / 2, 520, W / 2 - 100 - r, Math.PI, TAU)
        ctx.lineTo(W - 100 - r, H - 100 - r)
        ctx.lineTo(100 + r, H - 100 - r)
        ctx.closePath()
        ctx.stroke()
      }
      ctx.restore()
      for (const [x, y] of [[100, 100], [W - 100, 100]]) {
        flower(ctx, x, y, 90, gold, '#5d1840', 8)
        flower(ctx, x, y, 52, primary, '#5d1840', 6)
      }
      return area(W, H, 170, 200, 160)
    },
  },
  balloons: {
    name: 'Birthday Balloons', paper: '#f5fbff', primary: '#d6336c', gold: '#f59f00', ink: '#243447',
    draw(ctx, W, H) {
      gradient(ctx, W, H, '#e7f5ff', '#ffffff')
      const colours = ['#ff6b6b', '#4dabf7', '#ffd43b', '#69db7c', '#b197fc', '#ff922b']
      for (const [i, [x, y]] of [[100, 150], [230, 90], [150, 330], [W - 100, 150], [W - 230, 90], [W - 150, 330]].entries()) {
        ctx.save()
        ctx.strokeStyle = '#8a99a8'
        ctx.lineWidth = 3
        ctx.beginPath()
        ctx.moveTo(x, y + 92)
        ctx.bezierCurveTo(x - 40, y + 170, x + 40, y + 220, x, y + 300)
        ctx.stroke()
        ctx.restore()
        shape(ctx, colours[i], 0.92, () => ctx.ellipse(x, y, 70, 88, 0, 0, TAU))
        shape(ctx, '#ffffff', 0.45, () => ctx.ellipse(x - 24, y - 32, 13, 24, 0.5, 0, TAU))
      }
      for (let i = 0; i < 90; i++) disc(ctx, scatter(i, 5) * W, H - scatter(i, 6) * 150, 5 + scatter(i, 7) * 9, colours[i % colours.length], 0.8)
      return area(W, H, 150, 330, 190)
    },
  },
  confetti: {
    name: 'Party Confetti', paper: '#1f1147', primary: '#ffd43b', gold: '#ff6bcb', ink: '#ffffff', dark: true,
    draw(ctx, W, H) {
      gradient(ctx, W, H, '#2b1560', '#12082e')
      const colours = ['#ff6bcb', '#ffd43b', '#4dd4ff', '#7cf29c', '#ff8a5c']
      for (let i = 0; i < 420; i++) {
        const x = scatter(i, 8) * W
        const y = scatter(i, 9) * H
        // Keep the middle clear for the writing.
        if (x > 150 && x < W - 150 && y > 170 && y < H - 150) continue
        ctx.save()
        ctx.translate(x, y)
        ctx.rotate(scatter(i, 10) * TAU)
        ctx.fillStyle = colours[i % colours.length]
        ctx.fillRect(-12, -5, 24, 10)
        ctx.restore()
      }
      return area(W, H, 150, 180, 160)
    },
  },
}

const wedding = Object.fromEntries(Object.entries(DESIGNS).map(([id, design]) => [id, { ...design, ink: '#2b2623' }]))

export const CARD_DESIGNS = { ...wedding, ...FESTIVE }
