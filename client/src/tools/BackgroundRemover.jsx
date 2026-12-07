import { useEffect, useRef, useState } from 'react'
import { Chips, DropZone, ErrorNote, Results } from '../components/ui.jsx'
import { canvasToBlob, loadBitmap, toCanvas } from '../lib/image.js'
import { nextPaint, removeBackground } from '../lib/matte.js'
import { baseName } from '../lib/format.js'
import { track } from '../lib/files.js'
import { kindOf } from './registry.js'

const CHECKER = 'repeating-conic-gradient(#dde5ef 0 25%, #fff 0 50%) 0 0 / 20px 20px'

export default function BackgroundRemover({ inbox, onSend }) {
  const [file, setFile] = useState(null)
  const [cutout, setCutout] = useState(null)
  const [fill, setFill] = useState('transparent')
  const [color, setColor] = useState('#90caf9')
  const [results, setResults] = useState([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const preview = useRef(null)
  const latest = useRef(0)

  const background = fill === 'transparent' ? null : fill === 'white' ? '#ffffff' : color

  const open = async ([next]) => {
    if (kindOf(next) !== 'image') return setError('Please choose an image.')
    // Only the newest file may update the screen.
    const job = ++latest.current
    setFile(next)
    setCutout(null)
    setResults([])
    setError('')
    setBusy(true)
    try {
      const bitmap = await loadBitmap(next)
      await nextPaint()
      const out = await removeBackground(bitmap)
      bitmap.close()
      if (job !== latest.current) return
      setCutout(out)
      track('bgremove')
    } catch (err) {
      if (job !== latest.current) return
      setError(err.message)
    }
    setBusy(false)
  }

  useEffect(() => {
    if (inbox) open(inbox.files)
  }, [inbox])

  useEffect(() => {
    setResults([])
    const canvas = preview.current
    if (!cutout || !canvas) return
    canvas.width = cutout.width
    canvas.height = cutout.height
    const ctx = canvas.getContext('2d')
    if (background) {
      ctx.fillStyle = background
      ctx.fillRect(0, 0, canvas.width, canvas.height)
    }
    ctx.drawImage(cutout, 0, 0)
  }, [cutout, background])

  const save = async () => {
    try {
      const type = background ? 'image/jpeg' : 'image/png'
      const canvas = background ? toCanvas(cutout, cutout.width, cutout.height, background) : cutout
      const blob = await canvasToBlob(canvas, type, 0.92)
      setResults([{ file: new File([blob], `${baseName(file.name)}-no-bg.${background ? 'jpg' : 'png'}`, { type }) }])
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_320px]">
      <div className="min-w-0 space-y-4">
        <DropZone accept="image/*" multiple={false} onFiles={open} title="Drop a photo of a person" hint="Works best on portraits with a clear subject" />
        {busy && <p className="card text-sm font-bold" role="status">Removing background… the first time takes longer while the model loads.</p>}
        {cutout && (
          <div className="card flex justify-center">
            <canvas ref={preview} className="max-h-[60vh] max-w-full rounded-lg" style={{ background: CHECKER }} />
          </div>
        )}
        <ErrorNote>{error}</ErrorNote>
        <Results results={results} current="bgremove" onSend={onSend} />
      </div>
      <aside className="card space-y-5">
        <div>
          <span className="label">New background</span>
          <Chips label="New background" options={[['transparent', 'Transparent'], ['white', 'White'], ['color', 'Colour']]} value={fill} onChange={setFill} />
          {fill === 'color' && <input type="color" aria-label="Background colour" className="mt-3" value={color} onChange={(e) => setColor(e.target.value)} />}
        </div>
        <button type="button" className="btn-primary w-full" disabled={!cutout || busy} onClick={save}>Save image</button>
        <p className="text-xs text-mute">This tool is made for photos of people. Objects and logos may not come out well.</p>
      </aside>
    </div>
  )
}
