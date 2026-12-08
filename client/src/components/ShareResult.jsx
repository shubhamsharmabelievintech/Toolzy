import { useEffect, useRef, useState } from 'react'
import { FiCopy, FiDownload, FiShare2, FiX } from 'react-icons/fi'
import { download } from '../lib/files.js'
import { SIZES, THEMES, cardFileName, drawCard } from '../lib/shareCard.js'
import { Chips, ErrorNote } from './ui.jsx'

let logoLoad
const loadLogo = () => {
  logoLoad ??= new Promise((resolve) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => resolve(null) // the card writes the name instead
    image.src = '/logo.png'
  })
  return logoLoad
}

const toBlob = (canvas) => new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('no image'))), 'image/png'))

function ShareDialog({ title, label, value, rows, onClose }) {
  const dialog = useRef(null)
  const canvas = useRef(null)
  const [theme, setTheme] = useState('navy')
  const [size, setSize] = useState('post')
  const [name, setName] = useState('')
  const [details, setDetails] = useState(true)
  const [ready, setReady] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const fileName = cardFileName(title)
  const canShare = !!navigator.canShare?.({ files: [new File([], fileName, { type: 'image/png' })] })
  const canCopy = !!window.ClipboardItem && !!navigator.clipboard?.write

  useEffect(() => {
    dialog.current.showModal()
    window.addEventListener('hashchange', onClose)
    return () => window.removeEventListener('hashchange', onClose)
  }, [])

  useEffect(() => {
    let current = true
    setMessage('')
    Promise.all([loadLogo(), document.fonts.load('800 40px "Plus Jakarta Sans Variable"').catch(() => {})]).then(([logo]) => {
      if (!current) return
      const date = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
      drawCard(canvas.current, { title, label, value, rows, name: name.trim(), theme, size, showDetails: details, logo, date })
      setReady(true)
    })
    return () => {
      current = false
    }
  }, [theme, size, name, details, title, label, value, rows])

  const run = async (action) => {
    setError('')
    setMessage('')
    try {
      await action()
    } catch (e) {
      if (e.name !== 'AbortError') setError('That did not work in this browser. Please use Download.')
    }
  }

  const save = () => run(async () => {
    download(await toBlob(canvas.current), fileName)
    setMessage('Picture downloaded.')
  })
  const share = () => run(async () => {
    const file = new File([await toBlob(canvas.current)], fileName, { type: 'image/png' })
    await navigator.share({ files: [file], title })
  })
  const copy = () => run(async () => {
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': toBlob(canvas.current) })])
    setMessage('Picture copied. Paste it into a chat with Ctrl+V.')
  })

  return (
    <dialog ref={dialog} onClose={onClose} aria-label="Share your result" className="m-auto max-h-[92vh] w-[min(56rem,94vw)] overflow-y-auto rounded-3xl border border-line bg-surface p-5 text-ink backdrop:bg-black/60">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-extrabold">Share your result</h2>
        <button type="button" onClick={onClose} aria-label="Close" className="grid size-9 cursor-pointer place-items-center rounded-full border border-line hover:border-ink"><FiX aria-hidden /></button>
      </div>

      <div className="mt-4 grid items-start gap-6 md:grid-cols-2">
        <div className="grid place-items-center rounded-2xl bg-paper p-3">
          <canvas ref={canvas} role="img" aria-label={`${title}: ${value}`} className="max-h-[62vh] max-w-full rounded-xl shadow-lg" />
        </div>

        <div className="space-y-4">
          <div>
            <p className="label">Design</p>
            <Chips label="Design" options={Object.entries(THEMES).map(([id, t]) => [id, t.name])} value={theme} onChange={setTheme} />
          </div>
          <div>
            <p className="label">Size</p>
            <Chips label="Size" options={Object.entries(SIZES).map(([id, s]) => [id, s.name])} value={size} onChange={setSize} />
          </div>
          <label className="block text-sm font-bold">
            Your name (optional)
            <input className="input mt-1.5 font-medium" maxLength={30} value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          {rows.some(([key]) => key !== 'Category') && (
            <label className="flex cursor-pointer items-center gap-2 text-sm font-bold">
              <input type="checkbox" checked={details} onChange={(e) => setDetails(e.target.checked)} /> Show details on the picture
            </label>
          )}
          <div className="flex flex-wrap gap-2 pt-2">
            {canShare && <button type="button" className="btn-primary" disabled={!ready} onClick={share}><FiShare2 aria-hidden /> Share</button>}
            <button type="button" className={canShare ? 'btn-ghost' : 'btn-primary'} disabled={!ready} onClick={save}><FiDownload aria-hidden /> Download</button>
            {canCopy && <button type="button" className="btn-ghost" disabled={!ready} onClick={copy}><FiCopy aria-hidden /> Copy</button>}
          </div>
          <p className="text-sm font-bold" aria-live="polite">{message}</p>
          <ErrorNote>{error}</ErrorNote>
          <p className="text-xs text-mute">The picture is made on your device. It is shared only when you choose to. Check it first, as it shows your health numbers.</p>
        </div>
      </div>
    </dialog>
  )
}

export default function ShareResult(props) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" className="btn-primary mt-5 w-full" onClick={() => setOpen(true)}><FiShare2 aria-hidden /> Share my result</button>
      {open && <ShareDialog {...props} onClose={() => setOpen(false)} />}
    </>
  )
}
