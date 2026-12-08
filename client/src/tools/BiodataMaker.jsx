import { useEffect, useRef, useState } from 'react'
import { PDFDocument } from 'pdf-lib'
import { FiDownload, FiPlus, FiShare2, FiTrash2 } from 'react-icons/fi'
import ImagePicker from '../components/ImagePicker.jsx'
import { Chips, ErrorNote } from '../components/ui.jsx'
import { HEADINGS, PAGE, SYMBOLS, drawBiodata, emptySections, labelOf } from '../lib/biodata.js'
import { DESIGNS } from '../lib/biodataDesigns.js'
import { download, downloadZip, track } from '../lib/files.js'
import { canvasToBlob } from '../lib/image.js'
import { loadImage } from '../lib/imageData.js'

const STORE = 'believintech-biodata'
const defaults = () => ({ design: 'shubh', primary: DESIGNS.shubh.primary, symbol: 'ganesh', language: 'en', heading: HEADINGS.en, photo: '', emblem: '', sections: emptySections() })

function loadSaved() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE))
    return saved && DESIGNS[saved.design] && Array.isArray(saved.sections) ? { ...defaults(), ...saved } : defaults()
  } catch {
    return defaults()
  }
}

// A small picture of one design.
function Thumbnail({ id }) {
  const canvas = useRef(null)
  useEffect(() => {
    const design = DESIGNS[id]
    const ctx = canvas.current.getContext('2d')
    ctx.setTransform(canvas.current.width / PAGE.width, 0, 0, canvas.current.height / PAGE.height, 0, 0)
    ctx.fillStyle = design.paper
    ctx.fillRect(0, 0, PAGE.width, PAGE.height)
    const area = design.draw(ctx, PAGE.width, PAGE.height, design.primary, design.gold)
    // Grey bars stand in for the writing.
    ctx.fillStyle = design.primary
    ctx.fillRect(PAGE.width / 2 - 260, area.top + 60, 520, 60)
    ctx.fillStyle = '#c9c2b8'
    for (let y = area.top + 220; y < area.bottom - 60; y += 100) ctx.fillRect(area.left + 40, y, (area.right - area.left) * 0.7, 28)
  }, [id])
  return <canvas ref={canvas} width="170" height="240" aria-hidden className="w-full rounded shadow-sm" />
}

async function makePdf(pages) {
  const pdf = await PDFDocument.create()
  pdf.setTitle('Marriage Biodata')
  for (const canvas of pages) {
    const image = await pdf.embedJpg(await (await canvasToBlob(canvas, 'image/jpeg', 0.92)).arrayBuffer())
    pdf.addPage([595.28, 841.89]).drawImage(image, { x: 0, y: 0, width: 595.28, height: 841.89 })
  }
  return pdf.save()
}

export default function BiodataMaker() {
  const [form, setForm] = useState(loadSaved)
  const [pages, setPages] = useState([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [storageNote, setStorageNote] = useState('')
  const holder = useRef(null)

  const patch = (change) => setForm((old) => ({ ...old, ...change }))
  const patchSection = (s, change) => setForm((old) => ({ ...old, sections: old.sections.map((section, i) => (i === s ? { ...section, ...change(section) } : section)) }))
  const patchField = (s, f, change) => patchSection(s, (section) => ({ fields: section.fields.map((item, i) => (i === f ? { ...item, ...change } : item)) }))

  const fileName = `biodata-${(form.sections[0]?.fields[0]?.value || 'marriage').replace(/[\\/:*?"<>|\s]+/g, '-').slice(0, 40)}`
  const canShare = !!navigator.canShare?.({ files: [new File([], 'a.pdf', { type: 'application/pdf' })] })

  // Saved in this browser only, so the form is not lost.
  useEffect(() => {
    try {
      localStorage.setItem(STORE, JSON.stringify(form))
      setStorageNote('')
    } catch {
      setStorageNote('The pictures are too large to remember in this browser. You can still download the biodata.')
    }
  }, [form])

  useEffect(() => {
    let stale = false
    const timer = setTimeout(async () => {
      const [photo, emblem] = await Promise.all([loadImage(form.photo), loadImage(form.emblem)])
      await document.fonts.ready
      if (!stale) setPages(drawBiodata({ ...form, photo, emblem }))
    }, 250)
    return () => {
      stale = true
      clearTimeout(timer)
    }
  }, [form])

  useEffect(() => {
    holder.current?.replaceChildren(
      ...pages.map((canvas, i) => {
        canvas.className = 'w-full rounded-lg border border-line shadow-sm'
        canvas.setAttribute('aria-label', `Biodata preview page ${i + 1}`)
        return canvas
      }),
    )
  }, [pages])

  const pickLanguage = (language) => {
    // A heading the visitor typed is kept.
    const heading = Object.values(HEADINGS).includes(form.heading) ? HEADINGS[language] : form.heading
    patch({ language, heading })
  }

  const run = async (action) => {
    setError('')
    if (!form.sections[0]?.fields[0]?.value.trim()) return setError('Enter the name in Personal Details first.')
    setBusy(true)
    try {
      await action()
      track('biodata')
    } catch (err) {
      if (err.name !== 'AbortError') setError(err.message)
    }
    setBusy(false)
  }

  const savePdf = () => run(async () => download(new Blob([await makePdf(pages)], { type: 'application/pdf' }), `${fileName}.pdf`))
  const saveImage = () => run(async () => {
    const files = await Promise.all(pages.map(async (canvas, i) => new File([await canvasToBlob(canvas, 'image/png')], `${fileName}${pages.length > 1 ? `-${i + 1}` : ''}.png`, { type: 'image/png' })))
    if (files.length === 1) download(files[0])
    else await downloadZip(files, `${fileName}.zip`)
  })
  const share = () => run(async () => navigator.share({ files: [new File([await makePdf(pages)], `${fileName}.pdf`, { type: 'application/pdf' })] }))

  const forget = () => {
    if (!window.confirm('Remove all biodata details and photos from this browser?')) return
    setForm(defaults())
  }

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[1.1fr_1fr]">
      <div className="min-w-0 space-y-4">
        <section className="card space-y-4">
          <h2 className="font-extrabold">1. Design</h2>
          <div role="group" aria-label="Design" className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {Object.entries(DESIGNS).map(([id, design]) => (
              <button key={id} type="button" aria-pressed={form.design === id} onClick={() => patch({ design: id, primary: design.primary })} className={`flex cursor-pointer flex-col justify-between gap-1.5 rounded-xl border-2 p-1.5 text-xs font-bold ${form.design === id ? 'border-brand bg-accent/20 dark:border-accent' : 'border-transparent hover:border-line'}`}>
                <Thumbnail id={id} />
                {design.name}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-end gap-5">
            <label className="text-xs font-bold">Colour<input type="color" className="mt-1 block h-10 w-16 cursor-pointer" value={form.primary} onChange={(e) => patch({ primary: e.target.value })} /></label>
            <Chips label="Language of labels" options={[['en', 'English'], ['hi', 'हिन्दी']]} value={form.language} onChange={pickLanguage} />
          </div>
          <div>
            <p className="mb-1 text-xs font-bold">Symbol at the top</p>
            <Chips label="Symbol" options={Object.entries(SYMBOLS).map(([id, s]) => [id, s.name])} value={form.symbol} onChange={(symbol) => patch({ symbol })} />
          </div>
          <div className="flex flex-wrap gap-6">
            <ImagePicker label="Photo" value={form.photo} onPick={(photo) => patch({ photo })} onClear={() => patch({ photo: '' })} onError={setError} />
            <ImagePicker label="Own god picture for the top (optional)" value={form.emblem} onPick={(emblem) => patch({ emblem })} onClear={() => patch({ emblem: '' })} onError={setError} />
          </div>
          <label className="block text-xs font-bold">
            Heading
            <input className="input mt-1 font-medium" maxLength={40} value={form.heading} onChange={(e) => patch({ heading: e.target.value })} />
          </label>
        </section>

        {form.sections.map((section, s) => (
          <details key={section.en} className="card" open={s === 0}>
            <summary className="cursor-pointer font-extrabold">{s + 2}. {section[form.language]}</summary>
            <p className="mt-3 text-xs text-mute">Empty fields are not printed. You can change any label.</p>
            <div className="mt-3 space-y-2">
              {section.fields.map((item, f) => (
                <div key={f} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)_auto] items-center gap-2">
                  <input aria-label={`Label ${f + 1}`} className="input text-xs font-bold" maxLength={30} value={labelOf(item, form.language)} onChange={(e) => patchField(s, f, { label: e.target.value })} />
                  <input aria-label={labelOf(item, form.language) || `Value ${f + 1}`} type={item.type} className="input font-medium" maxLength={160} value={item.value} onChange={(e) => patchField(s, f, { value: e.target.value })} />
                  <button type="button" className="cursor-pointer p-2 text-mute hover:text-red-600" aria-label={`Remove ${labelOf(item, form.language) || 'field'}`} onClick={() => patchSection(s, (old) => ({ fields: old.fields.filter((_, i) => i !== f) }))}><FiTrash2 aria-hidden /></button>
                </div>
              ))}
            </div>
            <button type="button" className="btn-ghost mt-3" onClick={() => patchSection(s, (old) => ({ fields: [...old.fields, { label: '', type: 'text', value: '' }] }))}><FiPlus aria-hidden /> Add field</button>
          </details>
        ))}

        <p className="text-xs text-mute">Everything you type is saved in this browser only. On a shared computer, remove it when you finish. <button type="button" className="cursor-pointer font-bold underline" onClick={forget}>Clear all details</button></p>
        <ErrorNote>{storageNote}</ErrorNote>
      </div>

      <div className="min-w-0 space-y-4 xl:sticky xl:top-24 xl:max-h-[calc(100vh-7rem)] xl:overflow-y-auto">
        <div className="card flex flex-wrap gap-2">
          <button type="button" className="btn-primary" disabled={busy || !pages.length} onClick={savePdf}><FiDownload aria-hidden /> {busy ? 'Creating…' : 'Download PDF'}</button>
          <button type="button" className="btn-ghost" disabled={busy || !pages.length} onClick={saveImage}>Download image</button>
          {canShare && <button type="button" className="btn-ghost" disabled={busy || !pages.length} onClick={share}><FiShare2 aria-hidden /> Share</button>}
        </div>
        <ErrorNote>{error}</ErrorNote>
        <div ref={holder} className="space-y-3" />
      </div>
    </div>
  )
}
