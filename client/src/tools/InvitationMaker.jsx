import { useEffect, useRef, useState } from 'react'
import { PDFDocument } from 'pdf-lib'
import { FiDownload, FiPlus, FiShare2, FiTrash2 } from 'react-icons/fi'
import ImagePicker from '../components/ImagePicker.jsx'
import { Chips, ErrorNote } from '../components/ui.jsx'
import { SYMBOLS } from '../lib/biodata.js'
import { download, track } from '../lib/files.js'
import { canvasToBlob } from '../lib/image.js'
import { loadImage } from '../lib/imageData.js'
import { EVENTS, SHAPES, drawInvitation, swapWording } from '../lib/invitation.js'
import { CARD_DESIGNS } from '../lib/invitationDesigns.js'

const STORE = 'believintech-invitation'
const MAX_PROGRAMS = 6
const defaults = () => ({
  event: 'wedding',
  language: 'en',
  design: EVENTS.wedding.design,
  primary: CARD_DESIGNS[EVENTS.wedding.design].primary,
  shape: 'card',
  symbol: EVENTS.wedding.symbol,
  ...EVENTS.wedding.en,
  name1: '',
  name2: '',
  family: '',
  date: '',
  time: '',
  venue: '',
  rsvp: '',
  programs: [],
  photo: '',
  emblem: '',
})

function loadSaved() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE))
    return saved && EVENTS[saved.event] && CARD_DESIGNS[saved.design] ? { ...defaults(), ...saved } : defaults()
  } catch {
    return defaults()
  }
}

function Field({ label, value, onChange, as: Tag = 'input', className = '', ...props }) {
  return (
    <label className={`block text-xs font-bold ${className}`}>
      {label}
      <Tag className="input mt-1 font-medium" value={value} onChange={(e) => onChange(e.target.value)} {...props} />
    </label>
  )
}

// A small picture of one design.
function Thumbnail({ id }) {
  const canvas = useRef(null)
  useEffect(() => {
    const design = CARD_DESIGNS[id]
    const { width, height } = SHAPES.card
    const ctx = canvas.current.getContext('2d')
    ctx.setTransform(canvas.current.width / width, 0, 0, canvas.current.height / height, 0, 0)
    ctx.fillStyle = design.paper
    ctx.fillRect(0, 0, width, height)
    const free = design.draw(ctx, width, height, design.primary, design.gold)
    // Bars stand in for the writing.
    const middle = (free.left + free.right) / 2
    const top = free.top + (free.bottom - free.top) * 0.18
    ctx.fillStyle = design.primary
    ctx.fillRect(middle - 330, top, 660, 80)
    ctx.fillRect(middle - 260, top + 330, 520, 100)
    ctx.fillStyle = design.ink
    ctx.globalAlpha = 0.35
    for (const [offset, w] of [[170, 600], [230, 460], [540, 560], [610, 420], [800, 380]]) ctx.fillRect(middle - w / 2, top + offset, w, 30)
    ctx.globalAlpha = 1
  }, [id])
  return <canvas ref={canvas} width="170" height="240" aria-hidden className="w-full rounded shadow-sm" />
}

export default function InvitationMaker() {
  const [form, setForm] = useState(loadSaved)
  const [pictures, setPictures] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [storageNote, setStorageNote] = useState('')
  const preview = useRef(null)

  const patch = (change) => setForm((old) => ({ ...old, ...change }))
  const patchProgram = (i, change) => setForm((old) => ({ ...old, programs: old.programs.map((p, n) => (n === i ? { ...p, ...change } : p)) }))
  const pair = EVENTS[form.event].pair
  const fileName = `invitation-${(form.name1.trim() || form.event).replace(/[\\/:*?"<>|\s]+/g, '-').slice(0, 40)}`
  const canShare = !!navigator.canShare?.({ files: [new File([], 'a.png', { type: 'image/png' })] })

  // Saved in this browser only, so the card is not lost.
  useEffect(() => {
    try {
      localStorage.setItem(STORE, JSON.stringify(form))
      setStorageNote('')
    } catch {
      setStorageNote('The pictures are too large to remember in this browser. You can still download the card.')
    }
  }, [form])

  useEffect(() => {
    let stale = false
    Promise.all([loadImage(form.photo), loadImage(form.emblem), document.fonts.ready]).then(([photo, emblem]) => {
      if (!stale) setPictures({ photo, emblem })
    })
    return () => {
      stale = true
    }
  }, [form.photo, form.emblem])

  useEffect(() => {
    if (pictures) drawInvitation(preview.current, { ...form, ...pictures, pair })
  }, [form, pictures, pair])

  const pickEvent = (id) => {
    const next = EVENTS[id]
    patch({
      event: id,
      design: next.design,
      primary: CARD_DESIGNS[next.design].primary,
      symbol: next.symbol,
      ...swapWording(form, EVENTS[form.event][form.language], next[form.language]),
    })
  }

  const pickLanguage = (language) => patch({ language, ...swapWording(form, EVENTS[form.event][form.language], EVENTS[form.event][language]) })

  const run = async (action) => {
    setError('')
    if (!form.name1.trim()) return setError('Enter the name first.')
    setBusy(true)
    try {
      await action()
      track('invitation')
    } catch (err) {
      if (err.name !== 'AbortError') setError(err.message)
    }
    setBusy(false)
  }

  const asImage = async () => new File([await canvasToBlob(preview.current, 'image/png')], `${fileName}.png`, { type: 'image/png' })
  const saveImage = () => run(async () => download(await asImage()))
  const share = () => run(async () => navigator.share({ files: [await asImage()] }))
  const savePdf = () => run(async () => {
    const pdf = await PDFDocument.create()
    const image = await pdf.embedJpg(await (await canvasToBlob(preview.current, 'image/jpeg', 0.93)).arrayBuffer())
    const width = 360 // 5 inches
    const height = (width * image.height) / image.width
    pdf.addPage([width, height]).drawImage(image, { x: 0, y: 0, width, height })
    download(new Blob([await pdf.save()], { type: 'application/pdf' }), `${fileName}.pdf`)
  })

  const forget = () => {
    if (!window.confirm('Remove the saved invitation and photos from this browser?')) return
    setForm(defaults())
  }

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[1.15fr_1fr]">
      <div className="min-w-0 space-y-4">
        <section className="card space-y-4">
          <h2 className="font-extrabold">1. Programme</h2>
          <Chips label="Programme" options={Object.entries(EVENTS).map(([id, e]) => [id, e.name])} value={form.event} onChange={pickEvent} />
          <Chips label="Language" options={[['en', 'English'], ['hi', 'हिन्दी']]} value={form.language} onChange={pickLanguage} />
        </section>

        <section className="card space-y-4">
          <h2 className="font-extrabold">2. Design</h2>
          <div role="group" aria-label="Design" className="grid max-h-96 grid-cols-3 gap-2 overflow-y-auto rounded-2xl border border-line p-2 sm:grid-cols-5">
            {Object.entries(CARD_DESIGNS).map(([id, design]) => (
              <button key={id} type="button" aria-pressed={form.design === id} onClick={() => patch({ design: id, primary: design.primary })} className={`flex cursor-pointer flex-col justify-between gap-1.5 rounded-xl border-2 p-1.5 text-xs font-bold ${form.design === id ? 'border-brand bg-accent/20 dark:border-accent' : 'border-transparent hover:border-line'}`}>
                <Thumbnail id={id} />
                {design.name}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-end gap-5">
            <label className="text-xs font-bold">Colour<input type="color" className="mt-1 block h-10 w-16 cursor-pointer" value={form.primary} onChange={(e) => patch({ primary: e.target.value })} /></label>
            <Chips label="Shape" options={Object.entries(SHAPES).map(([id, s]) => [id, s.name])} value={form.shape} onChange={(shape) => patch({ shape })} />
          </div>
          <div>
            <p className="mb-1 text-xs font-bold">Symbol at the top</p>
            <Chips label="Symbol" options={Object.entries(SYMBOLS).map(([id, s]) => [id, s.name])} value={form.symbol} onChange={(symbol) => patch({ symbol })} />
          </div>
          <div className="flex flex-wrap gap-6">
            <ImagePicker label="Photo (optional)" value={form.photo} onPick={(photo) => patch({ photo })} onClear={() => patch({ photo: '' })} onError={setError} />
            <ImagePicker label="Own god picture (optional)" value={form.emblem} onPick={(emblem) => patch({ emblem })} onClear={() => patch({ emblem: '' })} onError={setError} />
          </div>
        </section>

        <section className="card space-y-3">
          <h2 className="font-extrabold">3. Details</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label={pair ? 'First name' : 'Name'} maxLength={40} className={pair ? '' : 'sm:col-span-2'} value={form.name1} onChange={(name1) => patch({ name1 })} />
            {pair && <Field label="Second name" maxLength={40} value={form.name2} onChange={(name2) => patch({ name2 })} />}
          </div>
          <Field label="Family line (optional)" maxLength={90} placeholder="Son / daughter of Mr. and Mrs. …" value={form.family} onChange={(family) => patch({ family })} />
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Date" type="date" value={form.date} onChange={(date) => patch({ date })} />
            <Field label="Time" maxLength={40} placeholder="7:00 PM onwards" value={form.time} onChange={(time) => patch({ time })} />
          </div>
          <Field label="Venue and address" as="textarea" rows={2} maxLength={160} value={form.venue} onChange={(venue) => patch({ venue })} />
          <Field label="RSVP / contact (optional)" maxLength={90} value={form.rsvp} onChange={(rsvp) => patch({ rsvp })} />
        </section>

        <section className="card space-y-3">
          <h2 className="font-extrabold">4. Other functions (optional)</h2>
          {form.programs.map((program, i) => (
            <div key={i} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)_auto] items-center gap-2">
              <input aria-label={`Function ${i + 1} name`} className="input font-medium" maxLength={30} placeholder="Haldi" value={program.name} onChange={(e) => patchProgram(i, { name: e.target.value })} />
              <input aria-label={`Function ${i + 1} date and time`} className="input font-medium" maxLength={40} placeholder="12 Feb, 10 AM" value={program.when} onChange={(e) => patchProgram(i, { when: e.target.value })} />
              <button type="button" className="cursor-pointer p-2 text-mute hover:text-red-600" aria-label={`Remove function ${i + 1}`} onClick={() => patch({ programs: form.programs.filter((_, n) => n !== i) })}><FiTrash2 aria-hidden /></button>
            </div>
          ))}
          <button type="button" className="btn-ghost" disabled={form.programs.length >= MAX_PROGRAMS} onClick={() => patch({ programs: [...form.programs, { name: '', when: '' }] })}><FiPlus aria-hidden /> Add function</button>
        </section>

        <details className="card">
          <summary className="cursor-pointer font-extrabold">5. Change the wording</summary>
          <div className="mt-4 space-y-3">
            <Field label="Title" maxLength={40} value={form.title} onChange={(title) => patch({ title })} />
            <Field label="Opening line" as="textarea" rows={2} maxLength={160} value={form.intro} onChange={(intro) => patch({ intro })} />
            <Field label="Message" as="textarea" rows={2} maxLength={220} value={form.message} onChange={(message) => patch({ message })} />
            <Field label="Last line" maxLength={60} value={form.closing} onChange={(closing) => patch({ closing })} />
          </div>
        </details>

        <p className="text-xs text-mute">Your card is saved in this browser only. <button type="button" className="cursor-pointer font-bold underline" onClick={forget}>Clear all details</button></p>
        <ErrorNote>{storageNote}</ErrorNote>
      </div>

      <div className="min-w-0 space-y-4 xl:sticky xl:top-24">
        <div className="card flex flex-wrap gap-2">
          <button type="button" className="btn-primary" disabled={busy || !pictures} onClick={saveImage}><FiDownload aria-hidden /> Download image</button>
          <button type="button" className="btn-ghost" disabled={busy || !pictures} onClick={savePdf}>Download PDF</button>
          {canShare && <button type="button" className="btn-ghost" disabled={busy || !pictures} onClick={share}><FiShare2 aria-hidden /> Share</button>}
        </div>
        <ErrorNote>{error}</ErrorNote>
        <canvas ref={preview} role="img" aria-label="Invitation preview" className="mx-auto max-h-[75vh] max-w-full rounded-lg border border-line shadow-sm" />
      </div>
    </div>
  )
}
