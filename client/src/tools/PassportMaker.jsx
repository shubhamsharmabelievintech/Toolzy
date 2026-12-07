import { useEffect, useRef, useState } from 'react'
import { Chips, DropZone, ErrorNote, Results } from '../components/ui.jsx'
import { canvasToBlob, loadBitmap, toCanvas } from '../lib/image.js'
import { encodeWithin, padJpeg } from '../lib/jpeg.js'
import { baseName } from '../lib/format.js'
import { track } from '../lib/files.js'
import { kindOf } from './registry.js'

// Common values only. Every exam and country publishes its own rules.
const PRESETS = {
  passport: { name: 'Passport 35×45 mm', width: 413, height: 531, minKB: '', maxKB: 200, print: true },
  form: { name: 'Form photo', width: 200, height: 230, minKB: 20, maxKB: 50 },
  sign: { name: 'Signature', width: 140, height: 60, minKB: 10, maxKB: 20, signature: true },
  visa: { name: 'US visa 2×2 in', width: 600, height: 600, minKB: '', maxKB: 240, print: true },
  custom: { name: 'Custom', width: 300, height: 300, minKB: '', maxKB: 100 },
}
const START_VIEW = { zoom: 1, x: 0.5, y: 0.5 }
const clamp = (v, a, b) => Math.min(Math.max(v, Math.min(a, b)), Math.max(a, b))

// Turns grey paper white and keeps the ink dark.
function cleanPaper(canvas, threshold) {
  const ctx = canvas.getContext('2d')
  const image = ctx.getImageData(0, 0, canvas.width, canvas.height)
  const d = image.data
  for (let i = 0; i < d.length; i += 4) {
    const light = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]
    const paper = light > threshold
    for (let c = 0; c < 3; c++) d[i + c] = paper ? 255 : d[i + c] * 0.7
  }
  ctx.putImageData(image, 0, 0)
}

function placement(source, width, height, view) {
  const scale = Math.max(width / source.width, height / source.height) * view.zoom
  const w = source.width * scale
  const h = source.height * scale
  return { w, h, x: clamp(width / 2 - view.x * w, 0, width - w), y: clamp(height / 2 - view.y * h, 0, height - h) }
}

function render(canvas, source, { width, height, view, background, clean, name, date }) {
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = background
  ctx.fillRect(0, 0, width, height)
  ctx.imageSmoothingQuality = 'high'
  const p = placement(source, width, height, view)
  ctx.drawImage(source, p.x, p.y, p.w, p.h)
  if (clean) cleanPaper(canvas, clean)

  const lines = [name, date && new Date(`${date}T00:00`).toLocaleDateString('en-GB')].filter(Boolean)
  if (!lines.length) return
  const line = height * 0.085
  const strip = line * lines.length + line * 0.4
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, height - strip, width, strip)
  ctx.fillStyle = '#000'
  ctx.font = `700 ${line * 0.8}px Arial, sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  lines.forEach((text, i) => ctx.fillText(text.toUpperCase(), width / 2, height - strip + line * (i + 0.7), width - 8))
}

// 6×4 inch photo paper at 300 dpi, filled with copies.
function printSheet(photo) {
  const sheet = document.createElement('canvas')
  sheet.width = 1800
  sheet.height = 1200
  const ctx = sheet.getContext('2d')
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, 1800, 1200)
  const cols = Math.floor(1800 / photo.width)
  const rows = Math.floor(1200 / photo.height)
  const gapX = (1800 - cols * photo.width) / (cols + 1)
  const gapY = (1200 - rows * photo.height) / (rows + 1)
  ctx.strokeStyle = '#999'
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = gapX + c * (photo.width + gapX)
      const y = gapY + r * (photo.height + gapY)
      ctx.drawImage(photo, x, y)
      ctx.strokeRect(x, y, photo.width, photo.height)
    }
  }
  return sheet
}

export default function PassportMaker({ inbox, onSend }) {
  const [preset, setPreset] = useState('passport')
  const [size, setSize] = useState(PRESETS.passport)
  const [file, setFile] = useState(null)
  const [original, setOriginal] = useState(null)
  const [cutout, setCutout] = useState(null)
  const [view, setView] = useState(START_VIEW)
  const [background, setBackground] = useState('#ffffff')
  const [clean, setClean] = useState(false)
  const [threshold, setThreshold] = useState(150)
  const [name, setName] = useState('')
  const [date, setDate] = useState('')
  const [results, setResults] = useState([])
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const preview = useRef(null)
  const drag = useRef(null)

  const source = cutout ?? original
  const signature = !!PRESETS[preset].signature
  const width = clamp(Math.round(Number(size.width)) || 0, 20, 3000)
  const height = clamp(Math.round(Number(size.height)) || 0, 20, 3000)
  const options = { width, height, view, background, clean: signature && clean ? threshold : 0, name: signature ? '' : name, date: signature ? '' : date }

  const open = async ([next]) => {
    if (kindOf(next) !== 'image') return setError('Please choose an image.')
    try {
      const bitmap = await loadBitmap(next)
      const limit = Math.min(1, 3000 / Math.max(bitmap.width, bitmap.height))
      setOriginal(toCanvas(bitmap, bitmap.width * limit, bitmap.height * limit))
      bitmap.close()
      setFile(next)
      setCutout(null)
      setView(START_VIEW)
      setError('')
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => {
    if (inbox) open(inbox.files)
  }, [inbox])

  useEffect(() => {
    if (source && preview.current) render(preview.current, source, options)
    setResults([])
  }, [source, width, height, view, background, clean, threshold, name, date, preset])

  const choose = (id) => {
    setPreset(id)
    setSize(PRESETS[id])
    setView(START_VIEW)
    setError('')
  }

  const removeBg = async () => {
    setError('')
    setBusy('Removing background…')
    try {
      const { removeBackground, nextPaint } = await import('../lib/matte.js')
      await nextPaint()
      setCutout(await removeBackground(original))
    } catch (err) {
      setError(err.message)
    }
    setBusy('')
  }

  const down = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    const p = placement(source, width, height, view)
    // Start from where the picture really is, so dragging never feels stuck.
    drag.current = { px: e.clientX, py: e.clientY, x: (width / 2 - p.x) / p.w, y: (height / 2 - p.y) / p.h, w: p.w, h: p.h }
  }
  const move = (e) => {
    const start = drag.current
    if (!start) return
    const unit = width / e.currentTarget.getBoundingClientRect().width
    setView((v) => ({ ...v, x: start.x - ((e.clientX - start.px) * unit) / start.w, y: start.y - ((e.clientY - start.py) * unit) / start.h }))
  }
  const up = () => { drag.current = null }

  const create = async () => {
    setError('')
    setResults([])
    const maxBytes = Number(size.maxKB) * 1024
    const minBytes = Number(size.minKB) * 1024
    if (minBytes && maxBytes && minBytes > maxBytes) return setError('Minimum KB cannot be more than maximum KB.')
    try {
      const canvas = document.createElement('canvas')
      render(canvas, source, options)
      let blob = await encodeWithin((q) => canvasToBlob(canvas, 'image/jpeg', q), maxBytes)
      if (blob.size < minBytes) blob = new Blob([padJpeg(new Uint8Array(await blob.arrayBuffer()), minBytes)], { type: 'image/jpeg' })
      if (maxBytes && blob.size > maxBytes) throw new Error('Minimum and maximum KB are too close. Widen the range.')
      const stem = `${baseName(file.name)}-${signature ? 'signature' : 'photo'}`
      const out = [{ file: new File([blob], `${stem}-${width}x${height}.jpg`, { type: 'image/jpeg' }) }]
      if (PRESETS[preset].print) {
        const sheet = await canvasToBlob(printSheet(canvas), 'image/jpeg', 0.95)
        out.push({ file: new File([sheet], `${stem}-print-sheet-6x4.jpg`, { type: 'image/jpeg' }) })
      }
      setResults(out)
      track('passport')
    } catch (err) {
      setError(err.message)
    }
  }

  const number = (key, label) => (
    <label className="block text-xs font-bold">
      {label}
      <input className="input mt-1" type="number" min="0" value={size[key]} placeholder="Any" onChange={(e) => { setSize({ ...size, [key]: e.target.value }); setResults([]) }} />
    </label>
  )

  return (
    <div className="space-y-5">
      <Chips label="Size preset" options={Object.entries(PRESETS).map(([id, p]) => [id, p.name])} value={preset} onChange={choose} />
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0 space-y-4">
          <DropZone accept="image/*" multiple={false} onFiles={open} title={signature ? 'Drop a photo of your signature' : 'Drop your photo'} />
          {source && (
            <div className="card flex flex-col items-center gap-3">
              <canvas
                ref={preview}
                className="max-h-[55vh] max-w-full cursor-move touch-none border border-line"
                style={{ width: signature ? 420 : 300, height: 'auto' }}
                onPointerDown={down}
                onPointerMove={move}
                onPointerUp={up}
                onPointerCancel={up}
              />
              <p className="text-sm text-mute">{width} × {height} px · Drag to move</p>
              <label className="block w-full max-w-xs text-xs font-bold">
                Zoom
                <input type="range" min="0.3" max="4" step="0.05" value={view.zoom} onChange={(e) => setView({ ...view, zoom: Number(e.target.value) })} />
              </label>
            </div>
          )}
          <ErrorNote>{error}</ErrorNote>
          <Results results={results} current="passport" onSend={onSend} />
        </div>

        <aside className="card space-y-5">
          <div className="grid grid-cols-2 gap-3">
            {number('width', 'Width (px)')}
            {number('height', 'Height (px)')}
            {number('minKB', 'Minimum KB')}
            {number('maxKB', 'Maximum KB')}
          </div>
          <p className="text-xs text-mute">These are common values. Always check the official notification before you submit.</p>

          {signature ? (
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm font-bold"><input type="checkbox" checked={clean} onChange={(e) => setClean(e.target.checked)} /> Make paper white</label>
              {clean && <input type="range" aria-label="Paper cleaning strength" min="60" max="230" value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} />}
            </div>
          ) : (
            <>
              <div>
                <span className="label">Background</span>
                <button type="button" className="btn-ghost w-full" disabled={!original || !!busy} onClick={cutout ? () => setCutout(null) : removeBg}>
                  {busy || (cutout ? 'Restore original background' : 'Remove background')}
                </button>
                <div className="mt-2 flex items-center gap-2">
                  {['#ffffff', '#dbeafe', '#1d4ed8', '#e5e7eb'].map((color) => (
                    <button key={color} type="button" aria-label={`Background ${color}`} aria-pressed={background === color} onClick={() => setBackground(color)} className={`size-8 cursor-pointer rounded-full border-2 ${background === color ? 'border-ink' : 'border-line'}`} style={{ background: color }} />
                  ))}
                  <input type="color" aria-label="Custom background colour" value={background} onChange={(e) => setBackground(e.target.value)} />
                </div>
              </div>
              <div className="space-y-2">
                <span className="label">Name and date strip (optional)</span>
                <input className="input" aria-label="Name on photo" placeholder="Name" maxLength={40} value={name} onChange={(e) => setName(e.target.value)} />
                <input className="input" aria-label="Date on photo" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              </div>
            </>
          )}
          <button type="button" className="btn-primary w-full" disabled={!source || !!busy} onClick={create}>Create</button>
        </aside>
      </div>
    </div>
  )
}
