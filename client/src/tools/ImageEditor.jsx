import { useEffect, useRef, useState } from 'react'
import { Chips, DropZone, ErrorNote, Results } from '../components/ui.jsx'
import { canvasToBlob, loadBitmap, toCanvas } from '../lib/image.js'
import { baseName, extensionFor } from '../lib/format.js'
import { track } from '../lib/files.js'
import { kindOf } from './registry.js'

const NEUTRAL = { brightness: 100, contrast: 100, saturate: 100, grayscale: 0, sepia: 0, blur: 0 }
const SLIDERS = [['brightness', 'Brightness', 200], ['contrast', 'Contrast', 200], ['saturate', 'Saturation', 200], ['grayscale', 'Black & white', 100], ['sepia', 'Sepia', 100], ['blur', 'Blur', 20]]
const TEXT_SLIDERS = [['size', 'Size', 2, 25], ['x', 'Left ↔ right', 0, 100], ['y', 'Top ↔ bottom', 0, 100]]
const NO_TEXT = { value: '', color: '#ffffff', size: 8, x: 50, y: 90 }
const canFilter = typeof CanvasRenderingContext2D !== 'undefined' && 'filter' in CanvasRenderingContext2D.prototype

function render(target, source, adjust, text) {
  target.width = source.width
  target.height = source.height
  const ctx = target.getContext('2d')
  // Blur is scaled so it looks the same on small and large photos.
  const blur = (adjust.blur * source.width) / 1000
  ctx.filter = `brightness(${adjust.brightness}%) contrast(${adjust.contrast}%) saturate(${adjust.saturate}%) grayscale(${adjust.grayscale}%) sepia(${adjust.sepia}%) blur(${blur}px)`
  ctx.drawImage(source, 0, 0)
  ctx.filter = 'none'
  if (text.value) {
    ctx.font = `800 ${(source.width * text.size) / 100}px "Plus Jakarta Sans Variable", sans-serif`
    ctx.fillStyle = text.color
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text.value, (source.width * text.x) / 100, (source.height * text.y) / 100)
  }
}

function blank(width, height) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return canvas
}

export default function ImageEditor({ inbox, onSend }) {
  const [file, setFile] = useState(null)
  const [history, setHistory] = useState([])
  const [adjust, setAdjust] = useState(NEUTRAL)
  const [text, setText] = useState(NO_TEXT)
  const [cropping, setCropping] = useState(false)
  const [box, setBox] = useState(null)
  const [width, setWidth] = useState('')
  const [type, setType] = useState('image/jpeg')
  const [results, setResults] = useState([])
  const [error, setError] = useState('')
  const preview = useRef(null)
  const start = useRef(null)
  const image = history.at(-1)

  const open = async ([next]) => {
    if (kindOf(next) !== 'image') return setError('Only image files can be edited.')
    try {
      const bitmap = await loadBitmap(next)
      setHistory([toCanvas(bitmap, bitmap.width, bitmap.height)])
      bitmap.close()
      setFile(next)
      setAdjust(NEUTRAL)
      setText(NO_TEXT)
      setType(next.type === 'image/png' || next.type === 'image/webp' ? next.type : 'image/jpeg')
      setCropping(false)
      setBox(null)
      setResults([])
      setError('')
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => {
    if (inbox) open(inbox.files)
  }, [inbox])

  useEffect(() => setWidth(image?.width ?? ''), [image])

  useEffect(() => {
    if (image && preview.current) render(preview.current, image, adjust, text)
    // Any change makes an earlier saved result out of date.
    setResults([])
  }, [image, adjust, text, type])

  // Crop, rotate, flip and resize create a new step that can be undone.
  const push = (canvas) => {
    setHistory((old) => [...old.slice(-9), canvas])
    setBox(null)
  }

  const transform = (w, h, prepare) => {
    const canvas = blank(w, h)
    const ctx = canvas.getContext('2d')
    prepare(ctx)
    ctx.drawImage(image, 0, 0)
    push(canvas)
  }

  const rotate = (dir) => transform(image.height, image.width, (ctx) => {
    ctx.translate(dir > 0 ? image.height : 0, dir > 0 ? 0 : image.width)
    ctx.rotate((dir * Math.PI) / 2)
  })
  const flip = (horizontal) => transform(image.width, image.height, (ctx) => {
    ctx.translate(horizontal ? image.width : 0, horizontal ? 0 : image.height)
    ctx.scale(horizontal ? -1 : 1, horizontal ? 1 : -1)
  })

  const resize = () => {
    const w = Math.round(Number(width))
    if (!(w >= 1 && w <= 10000)) return setError('Width must be between 1 and 10000 px.')
    setError('')
    push(toCanvas(image, w, (image.height * w) / image.width))
  }

  const point = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const clamp = (v) => Math.min(1, Math.max(0, v))
    return { x: clamp((e.clientX - rect.left) / rect.width), y: clamp((e.clientY - rect.top) / rect.height) }
  }
  const down = (e) => {
    if (!cropping) return
    e.currentTarget.setPointerCapture(e.pointerId)
    start.current = point(e)
    setBox(null)
  }
  const move = (e) => {
    if (!start.current) return
    const a = start.current
    const b = point(e)
    setBox({ x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(a.x - b.x), h: Math.abs(a.y - b.y) })
  }
  const up = () => { start.current = null }

  const applyCrop = () => {
    const w = Math.round(box.w * image.width)
    const h = Math.round(box.h * image.height)
    if (w < 1 || h < 1) return
    const canvas = blank(w, h)
    canvas.getContext('2d').drawImage(image, box.x * image.width, box.y * image.height, w, h, 0, 0, w, h)
    push(canvas)
    setCropping(false)
  }

  const save = async () => {
    setError('')
    try {
      const output = blank(1, 1)
      render(output, image, adjust, text)
      const final = type === 'image/jpeg' ? toCanvas(output, output.width, output.height, '#fff') : output
      const blob = await canvasToBlob(final, type, 0.92)
      setResults([{ file: new File([blob], `${baseName(file.name)}-edited.${extensionFor(type)}`, { type }) }])
      track('edit')
    } catch (err) {
      setError(err.message)
    }
  }

  if (!image) {
    return (
      <div className="space-y-4">
        <DropZone accept="image/*" multiple={false} onFiles={open} title="Drop one image to edit" />
        <ErrorNote>{error}</ErrorNote>
      </div>
    )
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_320px]">
      <div className="min-w-0 space-y-4">
        <div className="card flex flex-col items-center gap-3">
          <div
            className={`relative inline-block max-w-full overflow-hidden ${cropping ? 'cursor-crosshair touch-none select-none' : ''}`}
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
          >
            <canvas ref={preview} className="block max-h-[65vh] max-w-full" />
            {box && (
              <div className="pointer-events-none absolute border-2 border-white shadow-[0_0_0_9999px_rgb(0_0_0/0.45)]" style={{ left: `${box.x * 100}%`, top: `${box.y * 100}%`, width: `${box.w * 100}%`, height: `${box.h * 100}%` }} />
            )}
          </div>
          <p className="text-sm text-mute">{image.width} × {image.height} px{cropping && ' · Drag on the image to select an area'}</p>
        </div>
        <ErrorNote>{error}</ErrorNote>
        <Results results={results} current="edit" onSend={onSend} />
      </div>

      <aside className="card space-y-5">
        <div className="flex flex-wrap gap-2">
          <button type="button" className={`chip ${cropping ? 'chip-on' : ''}`} onClick={() => { setCropping(!cropping); setBox(null) }}>Crop</button>
          {cropping && <button type="button" className="chip disabled:opacity-40" disabled={!box} onClick={applyCrop}>Apply crop</button>}
          <button type="button" className="chip" onClick={() => rotate(-1)}>⟲ Rotate</button>
          <button type="button" className="chip" onClick={() => rotate(1)}>⟳ Rotate</button>
          <button type="button" className="chip" onClick={() => flip(true)}>Flip ↔</button>
          <button type="button" className="chip" onClick={() => flip(false)}>Flip ↕</button>
          <button type="button" className="chip disabled:opacity-40" disabled={history.length < 2} onClick={() => { setHistory(history.slice(0, -1)); setBox(null) }}>Undo</button>
        </div>
        <div>
          <label className="label" htmlFor="edit-width">Resize (width px)</label>
          <div className="flex gap-2">
            <input id="edit-width" className="input" type="number" min="1" value={width} onChange={(e) => setWidth(e.target.value)} />
            <button type="button" className="btn-ghost" onClick={resize}>Apply</button>
          </div>
        </div>
        <details open>
          <summary className="cursor-pointer text-sm font-bold">Colour and effects</summary>
          {!canFilter && <p className="mt-2 text-xs text-amber-700">This browser does not support these effects.</p>}
          <div className="mt-3 space-y-3">
            {SLIDERS.map(([key, name, max]) => (
              <label key={key} className="block text-xs font-semibold">
                {name}
                <input type="range" min="0" max={max} disabled={!canFilter} value={adjust[key]} onChange={(e) => setAdjust({ ...adjust, [key]: Number(e.target.value) })} />
              </label>
            ))}
            <button type="button" className="chip" onClick={() => setAdjust(NEUTRAL)}>Reset effects</button>
          </div>
        </details>
        <details>
          <summary className="cursor-pointer text-sm font-bold">Add text</summary>
          <div className="mt-3 space-y-3">
            <input className="input" aria-label="Text to add" placeholder="Your text" value={text.value} onChange={(e) => setText({ ...text, value: e.target.value })} />
            <label className="flex items-center justify-between text-xs font-semibold">Colour <input type="color" value={text.color} onChange={(e) => setText({ ...text, color: e.target.value })} /></label>
            {TEXT_SLIDERS.map(([key, name, min, max]) => (
              <label key={key} className="block text-xs font-semibold">
                {name}
                <input type="range" min={min} max={max} value={text[key]} onChange={(e) => setText({ ...text, [key]: Number(e.target.value) })} />
              </label>
            ))}
          </div>
        </details>
        <div>
          <span className="label">Save as</span>
          <Chips label="Output format" options={[['image/jpeg', 'JPG'], ['image/png', 'PNG'], ['image/webp', 'WebP']]} value={type} onChange={setType} />
        </div>
        <button type="button" className="btn-primary w-full" onClick={save}>Save image</button>
        <button type="button" className="btn-ghost w-full" onClick={() => { setHistory([]); setFile(null); setResults([]) }}>Open another image</button>
      </aside>
    </div>
  )
}
