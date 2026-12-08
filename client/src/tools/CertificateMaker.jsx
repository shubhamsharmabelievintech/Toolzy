import { useEffect, useMemo, useRef, useState } from 'react'
import { PDFDocument } from 'pdf-lib'
import { FiChevronLeft, FiChevronRight, FiDownload, FiEdit3, FiPlus, FiStar, FiTrash2 } from 'react-icons/fi'
import ImagePicker from '../components/ImagePicker.jsx'
import SignaturePad from '../components/SignaturePad.jsx'
import TemplatePicker from '../components/TemplatePicker.jsx'
import { Chips, ErrorNote } from '../components/ui.jsx'
import { MAX_NAMES, MAX_SIGNERS, NAME_STYLES, SHAPES, TEMPLATES, drawCertificate, namesFromCsv, parseNames, serials } from '../lib/certificate.js'
import { AWARD_PRESET, quarterBody, quarters } from '../lib/certificateAwards.js'
import { download, downloadZip, track } from '../lib/files.js'
import { canvasToBlob } from '../lib/image.js'
import { loadImage } from '../lib/imageData.js'

const STORE = 'believintech-certificate'
const today = () => new Date().toLocaleDateString('en-CA')
const SIGNER = { name: '', role: '', image: '' }
const DEFAULTS = {
  template: 'classic',
  orientation: 'landscape',
  accent: TEMPLATES.classic.accent,
  nameStyle: 'script',
  logo: '',
  stamp: '',
  org: '',
  title: 'Certificate of Appreciation',
  lead: 'This certificate is proudly presented to',
  body: 'in recognition of outstanding effort and valuable contribution.',
  serial: '',
  signers: [SIGNER],
}
const TITLES = ['Employee of the Quarter', 'Employee of the Month', 'Certificate of Appreciation', 'Certificate of Participation', 'Certificate of Achievement', 'Certificate of Completion', 'Certificate of Internship', 'Certificate of Excellence']

function loadSaved() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE)) ?? {}
    return { ...DEFAULTS, ...saved, ...(TEMPLATES[saved.template] ? {} : { template: DEFAULTS.template }) }
  } catch {
    return DEFAULTS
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

const fileSafe = (name) => name.replace(/[\\/:*?"<>|]+/g, ' ').trim().slice(0, 60) || 'certificate'

// A4 in PDF points.
const PDF_SIZE = { landscape: [841.89, 595.28], portrait: [595.28, 841.89] }

async function addPage(pdf, canvas, orientation) {
  const image = await pdf.embedJpg(await (await canvasToBlob(canvas, 'image/jpeg', 0.9)).arrayBuffer())
  const [width, height] = PDF_SIZE[orientation]
  pdf.addPage([width, height]).drawImage(image, { x: 0, y: 0, width, height })
}

export default function CertificateMaker() {
  const [design, setDesign] = useState(loadSaved)
  const [mode, setMode] = useState('single')
  const [single, setSingle] = useState('')
  const [photo, setPhoto] = useState('') // the winner's photo is not saved
  const [list, setList] = useState('')
  const [date, setDate] = useState(today())
  const [index, setIndex] = useState(0)
  const [pictures, setPictures] = useState(null)
  const [signing, setSigning] = useState(null)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [storageNote, setStorageNote] = useState('')
  const preview = useRef(null)

  const isAward = !!TEMPLATES[design.template].award
  const year = Number(date.slice(0, 4)) || new Date().getFullYear()
  const periods = quarters(year)

  const patch = (change) => setDesign((old) => ({ ...old, ...change }))
  const patchSigner = (i, change) => setDesign((old) => ({ ...old, signers: old.signers.map((s, n) => (n === i ? { ...s, ...change } : s)) }))

  const names = useMemo(() => (mode === 'single' ? parseNames(single).slice(0, 1) : parseNames(list)), [mode, single, list])
  const shown = Math.min(index, Math.max(names.length - 1, 0))
  const numbers = useMemo(() => serials(design.serial, Math.max(names.length, 1)), [design.serial, names.length])
  const tooMany = names.length > MAX_NAMES

  // The design is remembered in this browser. Names are not saved.
  useEffect(() => {
    try {
      localStorage.setItem(STORE, JSON.stringify(design))
      setStorageNote('')
    } catch {
      setStorageNote('The pictures are too large to remember in this browser. You can still download certificates.')
    }
  }, [design])

  // Pictures are decoded once and reused for every certificate.
  useEffect(() => {
    let stale = false
    Promise.all([
      loadImage(design.logo),
      loadImage(design.stamp),
      loadImage(photo),
      Promise.all(design.signers.map((s) => loadImage(s.image))),
      document.fonts.load('800 40px "Plus Jakarta Sans Variable"').catch(() => {}),
    ]).then(([logo, stamp, face, signatures]) => {
      if (!stale) setPictures({ logo, stamp, face, signatures })
    })
    return () => {
      stale = true
    }
  }, [design.logo, design.stamp, design.signers, photo])

  const dataFor = (name, serial) => ({
    ...design,
    name,
    serial,
    date: date ? new Date(`${date}T00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '',
    logo: pictures.logo,
    stamp: pictures.stamp,
    // One photo belongs to one person, so bulk certificates go without it.
    photo: mode === 'single' ? pictures.face : null,
    signers: design.signers.map((s, i) => ({ ...s, image: pictures.signatures[i] })),
  })

  useEffect(() => {
    if (pictures) drawCertificate(preview.current, dataFor(names[shown] ?? 'Recipient Name', numbers[shown]))
  }, [design, pictures, names, shown, numbers, date, mode])

  const pickTemplate = (template) => patch({ template, accent: TEMPLATES[template].accent })

  const makeAward = () => {
    const month = Number(date.slice(5, 7)) || new Date().getMonth() + 1
    pickTemplate(isAward ? design.template : 'starperformer')
    patch({ ...AWARD_PRESET, body: quarterBody(periods[Math.floor((month - 1) / 3)]) })
    setMode('single')
    setIndex(0)
  }

  const readList = async (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    setError('')
    if (!/\.(csv|txt)$/i.test(file.name)) return setError('Choose a CSV or TXT file. In Excel use "Save As" and pick CSV.')
    const found = namesFromCsv(await file.text())
    if (!found.length) return setError('No names were found in that file.')
    setList(found.join('\n'))
    setIndex(0)
  }

  // kind: 'pdf' (all in one), 'separate' (a PDF each) or 'image'.
  const make = async (kind) => {
    setError('')
    if (!names.length) return setError(mode === 'single' ? 'Enter the name of the person.' : 'Add at least one name to the list.')
    if (tooMany) return setError(`Make up to ${MAX_NAMES} certificates at a time.`)
    if (!design.title.trim()) return setError('Enter a certificate title.')
    try {
      const canvas = document.createElement('canvas')
      const combined = kind === 'pdf' ? await PDFDocument.create() : null
      const files = []
      for (let i = 0; i < names.length; i++) {
        setBusy(`Making ${i + 1} of ${names.length}…`)
        await new Promise((resolve) => setTimeout(resolve)) // let the screen update
        drawCertificate(canvas, dataFor(names[i], numbers[i]))
        if (combined) await addPage(combined, canvas, design.orientation)
        else if (kind === 'separate') {
          const pdf = await PDFDocument.create()
          await addPage(pdf, canvas, design.orientation)
          files.push(new File([await pdf.save()], `${fileSafe(names[i])}.pdf`, { type: 'application/pdf' }))
        } else files.push(new File([await canvasToBlob(canvas, 'image/png')], `${fileSafe(names[i])}.png`, { type: 'image/png' }))
      }
      if (combined) {
        const fileName = names.length === 1 ? `certificate-${fileSafe(names[0])}.pdf` : 'certificates.pdf'
        download(new Blob([await combined.save()], { type: 'application/pdf' }), fileName)
      } else if (files.length === 1) download(files[0])
      else await downloadZip(files, 'certificates.zip')
      track('certificate')
    } catch (err) {
      setError(err.message)
    }
    setBusy('')
  }

  const forget = () => {
    if (!window.confirm('Remove the saved certificate design, logo and signatures from this browser?')) return
    setDesign(DEFAULTS)
    setPhoto('')
    setSigning(null)
  }

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[1fr_1.25fr]">
      <div className="min-w-0 space-y-4">
        <section className="card space-y-4">
          <h2 className="font-extrabold">1. Design</h2>
          <button type="button" className="btn-accent w-full" onClick={makeAward}><FiStar aria-hidden /> Employee of the Quarter</button>
          <TemplatePicker value={design.template} orientation={design.orientation} onChange={pickTemplate} />
          <div className="flex flex-wrap items-end gap-5">
            <Chips label="Page shape" options={Object.entries(SHAPES).map(([id, s]) => [id, s.name])} value={design.orientation} onChange={(orientation) => patch({ orientation })} />
            <label className="text-xs font-bold">Colour<input type="color" className="mt-1 block h-10 w-16 cursor-pointer" value={design.accent} onChange={(e) => patch({ accent: e.target.value })} /></label>
          </div>
          <div>
            <p className="mb-1 text-xs font-bold">Style of the person's name</p>
            <Chips label="Name style" options={NAME_STYLES} value={design.nameStyle} onChange={(nameStyle) => patch({ nameStyle })} />
          </div>
          {isAward && (
            <div className="space-y-3 rounded-2xl border border-line p-3">
              {mode === 'single' ? (
                <ImagePicker label="Employee photo (optional)" value={photo} onPick={setPhoto} onClear={() => setPhoto('')} onError={setError} />
              ) : (
                <p className="text-xs text-mute">Photos work with single certificates only.</p>
              )}
              <div>
                <p className="mb-1 text-xs font-bold">Quarter (changes the text below the name)</p>
                <Chips label="Quarter" options={periods.map((p) => [quarterBody(p), p.replace(` ${year}`, '')])} value={design.body} onChange={(body) => patch({ body })} />
              </div>
            </div>
          )}
          <div className="flex flex-wrap gap-6">
            <ImagePicker label="Company logo" value={design.logo} onPick={(logo) => patch({ logo })} onClear={() => patch({ logo: '' })} onError={setError} />
            <ImagePicker label="Stamp / seal (optional)" value={design.stamp} onPick={(stamp) => patch({ stamp })} onClear={() => patch({ stamp: '' })} onError={setError} />
          </div>
        </section>

        <section className="card space-y-3">
          <h2 className="font-extrabold">2. Words</h2>
          <Field label="Company / organisation name" maxLength={80} value={design.org} onChange={(org) => patch({ org })} />
          <Field label="Certificate title" maxLength={60} list="certificate-titles" value={design.title} onChange={(title) => patch({ title })} />
          <datalist id="certificate-titles">{TITLES.map((t) => <option key={t} value={t} />)}</datalist>
          <Field label="Line above the name" maxLength={90} value={design.lead} onChange={(lead) => patch({ lead })} />
          <Field label="Text below the name" as="textarea" rows={3} maxLength={400} value={design.body} onChange={(body) => patch({ body })} />
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Date (optional)" type="date" value={date} onChange={setDate} />
            <Field label="Certificate number (optional)" maxLength={30} placeholder="BIT-001" value={design.serial} onChange={(serial) => patch({ serial })} />
          </div>
        </section>

        <section className="card space-y-3">
          <h2 className="font-extrabold">3. Who is it for?</h2>
          <Chips label="How many" options={[['single', 'Single certificate'], ['bulk', 'Bulk (many names)']]} value={mode} onChange={(next) => { setMode(next); setIndex(0) }} />
          {mode === 'single' ? (
            <Field label="Person's name" maxLength={60} value={single} onChange={setSingle} />
          ) : (
            <>
              <Field label="Names, one on each line" as="textarea" rows={7} placeholder={'Asha Rao\nImran Khan\nPriya Sharma'} value={list} onChange={setList} />
              <div className="flex flex-wrap items-center gap-3">
                <label className="btn-ghost">
                  Import CSV / TXT
                  <input type="file" accept=".csv,.txt,text/csv,text/plain" className="sr-only" onChange={readList} />
                </label>
                <p className={`text-sm font-bold ${tooMany ? 'text-red-600' : 'text-mute'}`} aria-live="polite">{names.length} name{names.length !== 1 && 's'}{tooMany && ` (limit ${MAX_NAMES})`}</p>
              </div>
              <p className="text-xs text-mute">You can also copy a column of names from Excel and paste it here.</p>
            </>
          )}
        </section>

        <section className="card space-y-4">
          <h2 className="font-extrabold">4. Signatures</h2>
          {design.signers.map((signer, i) => (
            <fieldset key={i} className="space-y-3 rounded-2xl border border-line p-3">
              <legend className="px-1 text-xs font-bold text-mute">Signature {i + 1}</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Name" maxLength={40} value={signer.name} onChange={(name) => patchSigner(i, { name })} />
                <Field label="Designation" maxLength={40} placeholder="Director" value={signer.role} onChange={(role) => patchSigner(i, { role })} />
              </div>
              {signing === i ? (
                <SignaturePad onDone={(image) => { patchSigner(i, { image }); setSigning(null) }} onCancel={() => setSigning(null)} />
              ) : (
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div className="flex flex-wrap items-end gap-3">
                    <ImagePicker label="Signature picture (optional)" value={signer.image} onPick={(image) => patchSigner(i, { image })} onClear={() => patchSigner(i, { image: '' })} onError={setError} />
                    <button type="button" className="btn-ghost" onClick={() => setSigning(i)}><FiEdit3 aria-hidden /> Draw</button>
                  </div>
                  <button type="button" className="btn-ghost" aria-label={`Remove signature ${i + 1}`} onClick={() => { patch({ signers: design.signers.filter((_, n) => n !== i) }); setSigning(null) }}><FiTrash2 aria-hidden /></button>
                </div>
              )}
            </fieldset>
          ))}
          <button type="button" className="btn-ghost" disabled={design.signers.length >= MAX_SIGNERS} onClick={() => patch({ signers: [...design.signers, SIGNER] })}><FiPlus aria-hidden /> Add signature</button>
          <p className="text-xs text-mute">Add up to {MAX_SIGNERS}. Leave the picture empty to sign with a pen after printing. Use only signatures you are allowed to use.</p>
        </section>

        <p className="text-xs text-mute">Your design, logo and signatures are saved in this browser only. Names are not saved. <button type="button" className="cursor-pointer font-bold underline" onClick={forget}>Clear saved design</button></p>
        <ErrorNote>{storageNote}</ErrorNote>
      </div>

      <div className="min-w-0 space-y-4 xl:sticky xl:top-24">
        <div className="card space-y-3">
          <canvas ref={preview} role="img" aria-label="Certificate preview" className="mx-auto max-h-[65vh] max-w-full rounded-lg border border-line shadow-sm" />
          {mode === 'bulk' && names.length > 1 && (
            <div className="flex items-center justify-center gap-3 text-sm font-bold">
              <button type="button" className="btn-ghost" disabled={shown === 0} onClick={() => setIndex(shown - 1)} aria-label="Previous name"><FiChevronLeft aria-hidden /></button>
              <span>{shown + 1} of {names.length}</span>
              <button type="button" className="btn-ghost" disabled={shown >= names.length - 1} onClick={() => setIndex(shown + 1)} aria-label="Next name"><FiChevronRight aria-hidden /></button>
            </div>
          )}
        </div>
        <div className="card flex flex-wrap gap-2">
          <button type="button" className="btn-primary" disabled={!!busy || !pictures} onClick={() => make('pdf')}><FiDownload aria-hidden /> {names.length > 1 ? `One PDF (${names.length} pages)` : 'Download PDF'}</button>
          {names.length > 1 && <button type="button" className="btn-ghost" disabled={!!busy || !pictures} onClick={() => make('separate')}>Separate PDFs (ZIP)</button>}
          <button type="button" className="btn-ghost" disabled={!!busy || !pictures} onClick={() => make('image')}>{names.length > 1 ? 'PNG images (ZIP)' : 'Download PNG'}</button>
          <p className="w-full text-sm font-bold" aria-live="polite">{busy}</p>
        </div>
        <ErrorNote>{error}</ErrorNote>
      </div>
    </div>
  )
}
