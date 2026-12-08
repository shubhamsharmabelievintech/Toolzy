import { useEffect, useRef, useState } from 'react'
import { PDFDocument, rgb } from 'pdf-lib'
import { Chips, DropZone, ErrorNote, Results } from '../components/ui.jsx'
import { canvasToBlob, loadBitmap, toCanvas } from '../lib/image.js'
import { track } from '../lib/files.js'
import { kindOf } from './registry.js'

// Sizes in millimetres.
const A4 = { w: 210, h: 297 }
const SIZES = { card: { name: 'Card 85.6×54 mm', w: 85.6, h: 54 }, large: { name: 'Large 100×70 mm', w: 100, h: 70 } }
const SIDES = ['front', 'back']
const GAP = 8
const TOP = 20
const PX_PER_MM = 300 / 25.4 // print quality

// Where each card goes on the page, in mm from the top left.
function positions(size, layout, copies) {
  const slots = []
  const stacked = layout === 'stacked'
  const groupW = stacked ? size.w : size.w * 2 + GAP
  const groupH = stacked ? size.h * 2 + GAP : size.h
  const left = (A4.w - groupW) / 2
  for (let n = 0; n < copies; n++) {
    const y = TOP + n * (groupH + GAP)
    if (y + groupH > A4.h - 10) break
    slots.push({ side: 'front', x: left, y })
    slots.push({ side: 'back', x: stacked ? left : left + size.w + GAP, y: stacked ? y + size.h + GAP : y })
  }
  return slots
}

function cardCanvas(card, size, fit) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(size.w * PX_PER_MM)
  canvas.height = Math.round(size.h * PX_PER_MM)
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  const turned = card.turn % 2 === 1
  const w = turned ? card.image.height : card.image.width
  const h = turned ? card.image.width : card.image.height
  const pick = fit === 'fill' ? Math.max : Math.min
  const scale = pick(canvas.width / w, canvas.height / h) * card.zoom
  ctx.imageSmoothingQuality = 'high'
  ctx.translate(canvas.width / 2, canvas.height / 2)
  ctx.rotate((card.turn * Math.PI) / 2)
  ctx.drawImage(card.image, (-card.image.width * scale) / 2, (-card.image.height * scale) / 2, card.image.width * scale, card.image.height * scale)
  return canvas
}

export default function IdCardLayout({ inbox }) {
  const [cards, setCards] = useState({ front: null, back: null })
  const [sizeId, setSizeId] = useState('card')
  const [layout, setLayout] = useState('stacked')
  const [fit, setFit] = useState('fill')
  const [copies, setCopies] = useState(1)
  const [border, setBorder] = useState(true)
  const [results, setResults] = useState([])
  const [error, setError] = useState('')
  const preview = useRef(null)

  const size = SIZES[sizeId]
  const slots = positions(size, layout, copies)

  const open = async (side, file) => {
    if (kindOf(file) !== 'image') return setError('Please choose an image (JPG, PNG or WebP).')
    try {
      const bitmap = await loadBitmap(file)
      const limit = Math.min(1, 2400 / Math.max(bitmap.width, bitmap.height))
      const image = toCanvas(bitmap, bitmap.width * limit, bitmap.height * limit)
      bitmap.close()
      setCards((old) => ({ ...old, [side]: { image, name: file.name, turn: 0, zoom: 1 } }))
      setError('')
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => {
    inbox?.files.slice(0, 2).forEach((file, i) => open(SIDES[i], file))
  }, [inbox])

  const patch = (side, change) => setCards((old) => ({ ...old, [side]: { ...old[side], ...change } }))

  useEffect(() => {
    setResults([])
    const canvas = preview.current
    const scale = canvas.width / A4.w
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    for (const slot of slots) {
      const box = [slot.x * scale, slot.y * scale, size.w * scale, size.h * scale]
      const card = cards[slot.side]
      if (card) ctx.drawImage(cardCanvas(card, size, fit), ...box)
      else {
        ctx.fillStyle = '#eef4fc'
        ctx.fillRect(...box)
        ctx.fillStyle = '#52647d'
        ctx.font = '700 24px sans-serif'
        ctx.textAlign = 'center'
        ctx.fillText(slot.side.toUpperCase(), box[0] + box[2] / 2, box[1] + box[3] / 2)
      }
      if (border) {
        ctx.strokeStyle = '#8a99ad'
        ctx.strokeRect(...box)
      }
    }
  }, [cards, sizeId, layout, fit, copies, border])

  const create = async () => {
    setError('')
    try {
      const pdf = await PDFDocument.create()
      const pt = (mm) => (mm * 72) / 25.4
      const page = pdf.addPage([pt(A4.w), pt(A4.h)])
      const embedded = {}
      for (const side of SIDES) {
        if (!cards[side]) continue
        const blob = await canvasToBlob(cardCanvas(cards[side], size, fit), 'image/jpeg', 0.95)
        embedded[side] = await pdf.embedJpg(await blob.arrayBuffer())
      }
      for (const slot of slots) {
        if (!embedded[slot.side]) continue
        // PDF measures from the bottom of the page.
        const box = { x: pt(slot.x), y: pt(A4.h - slot.y - size.h), width: pt(size.w), height: pt(size.h) }
        page.drawImage(embedded[slot.side], box)
        if (border) page.drawRectangle({ ...box, borderColor: rgb(0.55, 0.6, 0.68), borderWidth: 0.6 })
      }
      setResults([{ file: new File([await pdf.save()], 'id-card-a4.pdf', { type: 'application/pdf' }) }])
      track('idcard')
    } catch (err) {
      setError(err.message)
    }
  }

  const maxCopies = positions(size, layout, 10).length / 2

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_320px]">
      <div className="min-w-0 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          {SIDES.map((side) => (
            <div key={side} className="space-y-3">
              <DropZone noPaste={side === 'front' && !!cards.front} accept="image/*" multiple={false} onFiles={([file]) => open(side, file)} title={`${side === 'front' ? 'Front' : 'Back'} side`} hint={cards[side]?.name ?? 'Drop a photo or scan'} />
              {cards[side] && (
                <div className="card space-y-3 !p-4">
                  <div className="flex gap-2">
                    <button type="button" className="chip" onClick={() => patch(side, { turn: (cards[side].turn + 1) % 4 })}>⟳ Rotate</button>
                    <button type="button" className="chip" onClick={() => setCards({ ...cards, [side]: null })}>Remove</button>
                  </div>
                  <label className="block text-xs font-bold">Zoom<input type="range" min="0.8" max="2" step="0.01" value={cards[side].zoom} onChange={(e) => patch(side, { zoom: Number(e.target.value) })} /></label>
                </div>
              )}
            </div>
          ))}
        </div>
        <div className="card flex justify-center">
          <canvas ref={preview} width="840" height="1188" aria-label="A4 page preview" className="w-full max-w-md border border-line shadow-sm" />
        </div>
        <ErrorNote>{error}</ErrorNote>
        <Results results={results} />
      </div>

      <aside className="card space-y-5">
        <div><span className="label">Card size</span><Chips label="Card size" options={Object.entries(SIZES).map(([id, s]) => [id, s.name])} value={sizeId} onChange={(id) => { setSizeId(id); setCopies(1) }} /></div>
        <div><span className="label">Arrange</span><Chips label="Arrangement" options={[['stacked', 'Top and bottom'], ['side', 'Side by side']]} value={layout} onChange={(id) => { setLayout(id); setCopies(1) }} /></div>
        <div><span className="label">Picture</span><Chips label="Picture fit" options={[['fill', 'Fill card'], ['fit', 'Show whole image']]} value={fit} onChange={setFit} /></div>
        <label className="block text-sm font-bold">Copies on the page: {copies}<input type="range" min="1" max={maxCopies} value={copies} onChange={(e) => setCopies(Number(e.target.value))} /></label>
        <label className="flex items-center gap-2 text-sm font-bold"><input type="checkbox" checked={border} onChange={(e) => setBorder(e.target.checked)} /> Cutting border</label>
        <button type="button" className="btn-primary w-full" disabled={!cards.front && !cards.back} onClick={create}>Create A4 PDF</button>
        <p className="text-xs text-mute">When printing, choose "Actual size" or 100% scale, not "Fit to page".</p>
      </aside>
    </div>
  )
}
