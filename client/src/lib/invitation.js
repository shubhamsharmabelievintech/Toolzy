// Invitation cards: ready-made wording for each programme, and the drawing.
import { SYMBOLS } from './biodata.js'
import { wrapText } from './certificate.js'
import { CARD_DESIGNS } from './invitationDesigns.js'

export const SHAPES = {
  card: { name: 'Card', width: 1414, height: 2000 },
  story: { name: 'WhatsApp Status', width: 1414, height: 2514 },
}

const event = (name, design, pair, symbol, en, hi) => ({ name, design, pair, symbol, en: words(en), hi: words(hi) })
const words = ([title, intro, message, closing]) => ({ title, intro, message, closing })

export const EVENTS = {
  wedding: event('Wedding', 'shubh', true, 'ganesh',
    ['Wedding Invitation', 'With the blessings of our elders, we invite you to the wedding of', 'Your presence and blessings will make our celebration complete.', 'We look forward to welcoming you'],
    ['शुभ विवाह', 'बड़ों के आशीर्वाद से आपको सादर आमंत्रित करते हैं', 'आपकी उपस्थिति और आशीर्वाद से हमारा आनंद पूर्ण होगा।', 'आपकी प्रतीक्षा में']),
  engagement: event('Engagement', 'gulab', true, 'ganesh',
    ['Engagement Ceremony', 'You are warmly invited to celebrate the engagement of', 'Join us as they take the first step towards a life together.', 'Hope to see you there'],
    ['सगाई समारोह', 'आपको सगाई के शुभ अवसर पर सादर आमंत्रित करते हैं', 'नए जीवन की इस पहली रस्म में पधारकर आशीर्वाद दें।', 'आपकी प्रतीक्षा में']),
  haldi: event('Haldi', 'marigold', false, 'none',
    ['Haldi Ceremony', 'Join us for the haldi of', 'Come dressed in yellow and add your colour of love.', 'See you there'],
    ['हल्दी रस्म', 'हल्दी की रस्म में आपका स्वागत है', 'पीले रंग में सजकर आएँ और खुशियों का रंग लगाएँ।', 'ज़रूर पधारें']),
  mehendi: event('Mehendi / Sangeet', 'mehendi', false, 'none',
    ['Mehendi & Sangeet', 'Join us for an evening of henna, music and dance for', 'Bring your dancing shoes and a happy heart.', 'See you there'],
    ['मेहंदी और संगीत', 'मेहंदी और संगीत की शाम में आपको आमंत्रित करते हैं', 'गीत, नृत्य और खुशियों में शामिल होने ज़रूर आएँ।', 'ज़रूर पधारें']),
  birthday: event('Birthday', 'balloons', false, 'none',
    ['Birthday Party', 'You are invited to the birthday celebration of', 'Cake, games and lots of fun are waiting for you.', 'Please come and bless'],
    ['जन्मदिन समारोह', 'जन्मदिन की खुशी में आपको आमंत्रित करते हैं', 'केक, खेल और ढेर सारी मस्ती आपका इंतज़ार कर रही है।', 'आकर आशीर्वाद दें']),
  grihpravesh: event('Griha Pravesh', 'mandala', false, 'ganesh',
    ['Griha Pravesh', 'With joy we invite you to the house warming of', 'Please join the puja and share a meal in our new home.', 'We await your blessings'],
    ['गृह प्रवेश', 'नए घर के गृह प्रवेश पर आपको सादर आमंत्रित करते हैं', 'पूजन और प्रीतिभोज में सपरिवार पधारें।', 'आपके आशीर्वाद की प्रतीक्षा में']),
  anniversary: event('Anniversary', 'wine', true, 'none',
    ['Anniversary Celebration', 'Join us to celebrate the wedding anniversary of', 'Years of love, laughter and togetherness.', 'Hope to see you there'],
    ['वर्षगाँठ समारोह', 'विवाह वर्षगाँठ के उत्सव में आपको आमंत्रित करते हैं', 'प्यार और साथ के इन सुंदर वर्षों का जश्न मनाएँ।', 'आपकी प्रतीक्षा में']),
  naming: event('Naming Ceremony', 'kamal', false, 'ganesh',
    ['Naming Ceremony', 'A little one has filled our home with joy. Join us for the naming of', 'Please come and shower your blessings on our child.', 'With love from the family'],
    ['नामकरण संस्कार', 'घर आई नन्ही खुशी के नामकरण पर आपको आमंत्रित करते हैं', 'पधारकर बच्चे को अपना आशीर्वाद दें।', 'सस्नेह, समस्त परिवार']),
  party: event('Party / Other', 'confetti', false, 'none',
    ['You are Invited', 'Please join us for a special celebration with', 'Good food, music and great company.', 'Do come'],
    ['निमंत्रण', 'एक खास आयोजन में आपको आमंत्रित करते हैं', 'स्वादिष्ट भोजन, संगीत और अच्छा साथ।', 'ज़रूर आएँ']),
}

export const TEXT_KEYS = ['title', 'intro', 'message', 'closing']

// Switching programme or language swaps ready-made wording but keeps typed text.
export function swapWording(current, from, to) {
  return Object.fromEntries(TEXT_KEYS.map((key) => [key, current[key] === from[key] ? to[key] : current[key]]))
}

export function longDate(value, language) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return ''
  return new Date(`${value}T00:00`).toLocaleDateString(language === 'hi' ? 'hi-IN' : 'en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
}

const LABELS = { en: { venue: 'Venue', rsvp: 'RSVP' }, hi: { venue: 'स्थान', rsvp: 'संपर्क' } }

const SERIF = 'Georgia, "Times New Roman", "Nirmala UI", serif'
const SCRIPT = '"Segoe Script", "Brush Script MT", "Nirmala UI", cursive'

export function drawInvitation(canvas, data) {
  const design = CARD_DESIGNS[data.design]
  const { width: W, height: H } = SHAPES[data.shape]
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = design.paper
  ctx.fillRect(0, 0, W, H)
  const primary = data.primary
  const free = design.draw(ctx, W, H, primary, design.gold)
  const width = free.right - free.left
  const middle = free.left + width / 2

  const blocks = []
  const add = (height, draw) => blocks.push({ height, draw })

  const text = (value, y, { size, color = design.ink, weight = 400, font = SERIF }) => {
    let px = size
    do {
      ctx.font = `${weight} ${px}px ${font}`
      px -= 2
    } while (ctx.measureText(value).width > width && px > 18)
    ctx.fillStyle = color
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(value, middle, y, width)
  }
  const line = (value, height, options) => value.trim() && add(height, (y) => text(value.trim(), y + height / 2, options))
  const paragraph = (value, size, options = {}) => {
    if (!value.trim()) return
    ctx.font = `${options.weight ?? 400} ${size}px ${SERIF}`
    const lines = wrapText(ctx, value.trim(), width)
    const step = Math.round(size * 1.45)
    add(lines.length * step + 14, (y) => lines.forEach((item, i) => text(item, y + step / 2 + i * step, { size, ...options })))
  }
  const divider = () => add(46, (y) => {
    ctx.fillStyle = design.gold
    ctx.fillRect(middle - 190, y + 22, 150, 3)
    ctx.fillRect(middle + 40, y + 22, 150, 3)
    ctx.beginPath()
    ctx.moveTo(middle, y + 8)
    ctx.lineTo(middle + 18, y + 23)
    ctx.lineTo(middle, y + 38)
    ctx.lineTo(middle - 18, y + 23)
    ctx.fill()
  })

  const mark = SYMBOLS[data.symbol]
  if (data.emblem) {
    const scale = Math.min(300 / data.emblem.width, 190 / data.emblem.height)
    add(data.emblem.height * scale + 16, (y) => ctx.drawImage(data.emblem, middle - (data.emblem.width * scale) / 2, y, data.emblem.width * scale, data.emblem.height * scale))
  } else line(mark.mark, 100, { size: 76, color: primary, weight: 700 })
  line(mark.line, 62, { size: 42, color: primary, weight: 700 })
  line(data.title, 132, { size: 90, color: primary, weight: 700 })
  divider()
  paragraph(data.intro, 44)

  if (data.photo) {
    const r = 180
    add(r * 2 + 46, (y) => {
      const cy = y + r + 20
      ctx.beginPath()
      ctx.arc(middle, cy, r + 12, 0, Math.PI * 2)
      ctx.fillStyle = design.gold
      ctx.fill()
      ctx.save()
      ctx.beginPath()
      ctx.arc(middle, cy, r, 0, Math.PI * 2)
      ctx.clip()
      const scale = Math.max((r * 2) / data.photo.width, (r * 2) / data.photo.height)
      const w = data.photo.width * scale
      const h = data.photo.height * scale
      ctx.drawImage(data.photo, middle - w / 2, cy - r - (h - r * 2) * 0.25, w, h)
      ctx.restore()
    })
  }

  const name = { size: 128, color: primary, font: SCRIPT }
  line(data.name1, 176, name)
  if (data.pair && data.name2.trim()) {
    line('&', 70, { size: 54, color: design.gold })
    line(data.name2, 176, name)
  }
  line(data.family, 62, { size: 40 })
  paragraph(data.message, 40)

  const when = [longDate(data.date, data.language), data.time.trim()].filter(Boolean)
  if (when.length || data.venue.trim()) divider()
  if (when[0]) line(when[0], 74, { size: 52, color: primary, weight: 700 })
  if (when[1]) line(when[1], 64, { size: 46, weight: 700 })
  if (data.venue.trim()) {
    line(LABELS[data.language].venue, 64, { size: 40, color: primary, weight: 700 })
    paragraph(data.venue, 44)
  }

  const programs = data.programs.filter((p) => p.name.trim())
  if (programs.length) {
    divider()
    for (const program of programs) line([program.name.trim(), program.when.trim()].filter(Boolean).join('  •  '), 64, { size: 40, weight: 700 })
  }

  if (data.rsvp.trim()) {
    add(16, () => {})
    paragraph(`${LABELS[data.language].rsvp}: ${data.rsvp.trim()}`, 38)
  }
  line(data.closing, 78, { size: 48, color: primary, font: SCRIPT })

  // Everything is centred, and shrunk together if the card is full.
  const total = blocks.reduce((sum, block) => sum + block.height, 0)
  const space = free.bottom - free.top
  const scale = Math.min(1, space / total)
  ctx.save()
  ctx.translate(middle, free.top + (space - total * scale) / 2)
  ctx.scale(scale, scale)
  ctx.translate(-middle, 0)
  let y = 0
  for (const block of blocks) {
    block.draw(y)
    y += block.height
  }
  ctx.restore()
}
