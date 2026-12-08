import { useRef, useState } from 'react'

// Cuts away the empty space around the strokes.
function trimmed(canvas, box) {
  const pad = 10
  const x = Math.max(0, box.left - pad)
  const y = Math.max(0, box.top - pad)
  const w = Math.min(canvas.width, box.right + pad) - x
  const h = Math.min(canvas.height, box.bottom + pad) - y
  const out = document.createElement('canvas')
  out.width = w
  out.height = h
  out.getContext('2d').drawImage(canvas, x, y, w, h, 0, 0, w, h)
  return out.toDataURL('image/png')
}

// Sign with a mouse or a finger.
export default function SignaturePad({ onDone, onCancel }) {
  const canvas = useRef(null)
  const last = useRef(null)
  const box = useRef(null)
  const [drawn, setDrawn] = useState(false)

  const point = (e) => {
    const rect = canvas.current.getBoundingClientRect()
    return { x: ((e.clientX - rect.left) * canvas.current.width) / rect.width, y: ((e.clientY - rect.top) * canvas.current.height) / rect.height }
  }

  const stroke = (from, to) => {
    const ctx = canvas.current.getContext('2d')
    ctx.strokeStyle = '#0b1f4d'
    ctx.lineWidth = 5
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(from.x, from.y)
    ctx.lineTo(to.x + 0.1, to.y)
    ctx.stroke()
    const b = box.current ?? { left: to.x, right: to.x, top: to.y, bottom: to.y }
    box.current = { left: Math.min(b.left, from.x, to.x), right: Math.max(b.right, from.x, to.x), top: Math.min(b.top, from.y, to.y), bottom: Math.max(b.bottom, from.y, to.y) }
    setDrawn(true)
  }

  const down = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    last.current = point(e)
    stroke(last.current, last.current)
  }
  const move = (e) => {
    if (!last.current) return
    const next = point(e)
    stroke(last.current, next)
    last.current = next
  }
  const up = () => {
    last.current = null
  }
  const clear = () => {
    canvas.current.getContext('2d').clearRect(0, 0, canvas.current.width, canvas.current.height)
    box.current = null
    setDrawn(false)
  }

  return (
    <div>
      <canvas ref={canvas} width="600" height="200" aria-label="Draw your signature here" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} className="w-full max-w-md cursor-crosshair touch-none rounded-xl border-2 border-dashed border-line bg-white" />
      <div className="mt-2 flex flex-wrap gap-2">
        <button type="button" className="btn-primary" disabled={!drawn} onClick={() => onDone(trimmed(canvas.current, box.current))}>Use signature</button>
        <button type="button" className="btn-ghost" onClick={clear}>Clear</button>
        <button type="button" className="btn-ghost" onClick={onCancel}>Cancel</button>
      </div>
    </div>
  )
}
