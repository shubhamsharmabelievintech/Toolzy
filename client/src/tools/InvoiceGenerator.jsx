import { useEffect, useMemo, useRef, useState } from 'react'
import { PDFDocument } from 'pdf-lib'
import QRCode from 'qrcode'
import { FiDownload, FiPlus, FiTrash2 } from 'react-icons/fi'
import { ErrorNote } from '../components/ui.jsx'
import { STATES, isGstin, money, nextNumber, totals } from '../lib/invoice.js'
import { PAGE, drawInvoice } from '../lib/invoiceDraw.js'
import { QR_PAYLOADS } from '../lib/qr.js'
import { canvasToBlob, loadBitmap, toCanvas } from '../lib/image.js'
import { download, track } from '../lib/files.js'

const STORE = 'believintech-invoice'
const today = () => new Date().toLocaleDateString('en-CA') // YYYY-MM-DD in local time
const PARTY = { name: '', address: '', phone: '', email: '', gstin: '', state: '' }
const ITEM = { name: '', hsn: '', qty: 1, rate: '', discount: '', gst: 18 }
const SELLER = { ...PARTY, logo: '', signature: '', upiId: '', bank: '', notes: '', accent: '#00428a' }

function loadSaved() {
  try {
    return JSON.parse(localStorage.getItem(STORE)) ?? {}
  } catch {
    return {}
  }
}

// Logos are shrunk before saving, so they fit in browser storage.
async function toDataUrl(file) {
  const bitmap = await loadBitmap(file)
  const scale = Math.min(1, 600 / Math.max(bitmap.width, bitmap.height))
  const url = toCanvas(bitmap, bitmap.width * scale, bitmap.height * scale).toDataURL('image/png')
  bitmap.close()
  return url
}

const loadImage = (src) =>
  new Promise((resolve) => {
    if (!src) return resolve(null)
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => resolve(null)
    image.src = src
  })

function Field({ label, value, onChange, as: Tag = 'input', className = '', ...props }) {
  return (
    <label className={`block text-xs font-bold ${className}`}>
      {label}
      <Tag className="input mt-1 font-medium" value={value} onChange={(e) => onChange(e.target.value)} {...props} />
    </label>
  )
}

function StateSelect({ value, onChange }) {
  return (
    <Field label="State" as="select" value={value} onChange={onChange}>
      <option value="">Select state</option>
      {STATES.map(([code, name]) => <option key={code} value={code}>{code} - {name}</option>)}
    </Field>
  )
}

function PartyFields({ party, set }) {
  // A GSTIN starts with the state code, so fill the state from it.
  const gstin = (value) => {
    const text = value.toUpperCase().trim()
    const code = text.slice(0, 2)
    set({ gstin: text, ...(STATES.some(([c]) => c === code) ? { state: code } : {}) })
  }
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Field label="Name" className="sm:col-span-2" value={party.name} onChange={(name) => set({ name })} />
      <Field label="Address" as="textarea" rows={2} className="sm:col-span-2" value={party.address} onChange={(address) => set({ address })} />
      <Field label="Phone" value={party.phone} onChange={(phone) => set({ phone })} />
      <Field label="Email" value={party.email} onChange={(email) => set({ email })} />
      <div>
        <Field label="GSTIN (optional)" maxLength={15} value={party.gstin} onChange={gstin} />
        {party.gstin && !isGstin(party.gstin) && <p className="mt-1 text-xs text-amber-700">This does not look like a complete GSTIN.</p>}
      </div>
      <StateSelect value={party.state} onChange={(state) => set({ state })} />
    </div>
  )
}

function ImagePicker({ label, value, onPick, onClear, onError }) {
  return (
    <div className="text-xs font-bold">
      {label}
      <div className="mt-1 flex items-center gap-3">
        {value && <img src={value} alt={`${label} preview`} className="h-12 max-w-32 rounded border border-line bg-white object-contain p-1" />}
        <label className="btn-ghost">
          {value ? 'Change' : 'Upload'}
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={async (e) => {
              const file = e.target.files[0]
              e.target.value = ''
              if (!file) return
              try {
                onPick(await toDataUrl(file))
              } catch (err) {
                onError(err.message)
              }
            }}
          />
        </label>
        {value && <button type="button" className="cursor-pointer text-red-600" onClick={onClear}>Remove</button>}
      </div>
    </div>
  )
}

export default function InvoiceGenerator() {
  const [saved] = useState(loadSaved)
  const [seller, setSeller] = useState({ ...SELLER, ...saved.seller })
  const [buyer, setBuyer] = useState(PARTY)
  const [meta, setMeta] = useState({ number: saved.number ?? 'INV-001', date: today(), due: '' })
  const [items, setItems] = useState([ITEM])
  const [roundOff, setRoundOff] = useState(true)
  const [pages, setPages] = useState([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [storageNote, setStorageNote] = useState('')
  const holder = useRef(null)

  const patchSeller = (patch) => setSeller((old) => ({ ...old, ...patch }))
  const patchBuyer = (patch) => setBuyer((old) => ({ ...old, ...patch }))
  const patchItem = (index, patch) => setItems((old) => old.map((item, i) => (i === index ? { ...item, ...patch } : item)))

  const interState = !!(seller.state && buyer.state && seller.state !== buyer.state)
  const sums = useMemo(() => totals(items, { interState, roundOff }), [items, interState, roundOff])

  // Business details are remembered in this browser only.
  useEffect(() => {
    try {
      localStorage.setItem(STORE, JSON.stringify({ seller, number: meta.number }))
      setStorageNote('')
    } catch {
      setStorageNote('Could not save your business details in this browser.')
    }
  }, [seller, meta.number])

  useEffect(() => {
    let stale = false
    const timer = setTimeout(async () => {
      let qr = null
      if (seller.upiId && sums.total > 0) {
        try {
          const payload = QR_PAYLOADS.upi({ upiId: seller.upiId, payee: seller.name, amount: sums.total })
          qr = await loadImage(await QRCode.toDataURL(payload, { margin: 1, width: 340 }))
        } catch {
          qr = null // The form shows why the UPI ID is not used.
        }
      }
      const [logo, signature] = await Promise.all([loadImage(seller.logo), loadImage(seller.signature)])
      await document.fonts.ready
      if (stale) return
      const data = { seller, buyer, interState, accent: seller.accent, invoice: { ...meta, bank: seller.bank, notes: seller.notes } }
      setPages(drawInvoice(data, sums, { logo, signature, qr }))
    }, 250)
    return () => {
      stale = true
      clearTimeout(timer)
    }
  }, [seller, buyer, meta, sums, interState])

  useEffect(() => {
    holder.current?.replaceChildren(
      ...pages.map((canvas, i) => {
        canvas.className = 'w-full rounded-lg border border-line shadow-sm'
        canvas.setAttribute('aria-label', `Invoice preview page ${i + 1}`)
        return canvas
      }),
    )
  }, [pages])

  const upiProblem = seller.upiId && !/^[\w.-]{2,}@[a-z][a-z0-9.-]+$/i.test(seller.upiId.trim())

  const save = async () => {
    setError('')
    if (!seller.name.trim()) return setError('Enter your business name.')
    if (!buyer.name.trim()) return setError('Enter the customer name.')
    if (!meta.number.trim()) return setError('Enter an invoice number.')
    if (!sums.lines.some((l) => l.name.trim() && l.total > 0)) return setError('Add at least one item with a name, quantity and rate.')
    if (sums.lines.some((l) => l.total > 0 && !l.name.trim())) return setError('Every item with an amount needs a name.')
    setBusy(true)
    try {
      const pdf = await PDFDocument.create()
      pdf.setTitle(`Invoice ${meta.number}`)
      for (const canvas of pages) {
        const image = await pdf.embedJpg(await (await canvasToBlob(canvas, 'image/jpeg', 0.92)).arrayBuffer())
        const width = 595.28
        const height = (width * PAGE.height) / PAGE.width
        pdf.addPage([width, height]).drawImage(image, { x: 0, y: 0, width, height })
      }
      const safe = meta.number.replace(/[^\w-]+/g, '-')
      download(new Blob([await pdf.save()], { type: 'application/pdf' }), `invoice-${safe}.pdf`)
      track('invoice')
    } catch (err) {
      setError(err.message)
    }
    setBusy(false)
  }

  const newInvoice = () => {
    setMeta({ number: nextNumber(meta.number), date: today(), due: '' })
    setBuyer(PARTY)
    setItems([ITEM])
    setError('')
  }

  const forget = () => {
    if (!window.confirm('Remove your saved business details and logo from this browser?')) return
    setSeller(SELLER)
  }

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[1.1fr_1fr]">
      <div className="min-w-0 space-y-4">
        <details className="card" open>
          <summary className="cursor-pointer font-extrabold">1. Your business</summary>
          <div className="mt-4 space-y-4">
            <div className="flex flex-wrap gap-6">
              <ImagePicker label="Logo" value={seller.logo} onPick={(logo) => patchSeller({ logo })} onClear={() => patchSeller({ logo: '' })} onError={setError} />
              <ImagePicker label="Signature (optional)" value={seller.signature} onPick={(signature) => patchSeller({ signature })} onClear={() => patchSeller({ signature: '' })} onError={setError} />
              <label className="text-xs font-bold">Invoice colour<input type="color" className="mt-1 block h-10 w-16 cursor-pointer" value={seller.accent} onChange={(e) => patchSeller({ accent: e.target.value })} /></label>
            </div>
            <PartyFields party={seller} set={patchSeller} />
            <div>
              <Field label="UPI ID for payment QR (optional)" placeholder="name@bank" value={seller.upiId} onChange={(upiId) => patchSeller({ upiId })} />
              {upiProblem && <p className="mt-1 text-xs text-amber-700">Enter a valid UPI ID, like name@bank. No QR is added until then.</p>}
            </div>
            <Field label="Bank details (optional)" as="textarea" rows={3} placeholder={'Bank name\nAccount number\nIFSC'} value={seller.bank} onChange={(bank) => patchSeller({ bank })} />
            <Field label="Notes / terms (optional)" as="textarea" rows={2} value={seller.notes} onChange={(notes) => patchSeller({ notes })} />
            <p className="text-xs text-mute">These details are saved in this browser only. <button type="button" className="cursor-pointer font-bold underline" onClick={forget}>Clear saved details</button></p>
            <ErrorNote>{storageNote}</ErrorNote>
          </div>
        </details>

        <details className="card" open>
          <summary className="cursor-pointer font-extrabold">2. Customer and invoice</summary>
          <div className="mt-4 space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Invoice number" maxLength={16} value={meta.number} onChange={(number) => setMeta({ ...meta, number })} />
              <Field label="Date" type="date" value={meta.date} onChange={(date) => setMeta({ ...meta, date })} />
              <Field label="Due date" type="date" value={meta.due} onChange={(due) => setMeta({ ...meta, due })} />
            </div>
            <PartyFields party={buyer} set={patchBuyer} />
            <p className="text-sm font-bold">
              {seller.state && buyer.state ? (interState ? 'Different states: IGST applies.' : 'Same state: CGST + SGST apply.') : 'Select both states to choose between IGST and CGST + SGST. CGST + SGST is used for now.'}
            </p>
          </div>
        </details>

        <section className="card space-y-4">
          <h2 className="font-extrabold">3. Items</h2>
          {items.map((item, i) => (
            <fieldset key={i} className="grid grid-cols-2 gap-3 rounded-2xl border border-line p-3 sm:grid-cols-6">
              <legend className="px-1 text-xs font-bold text-mute">Item {i + 1}</legend>
              <Field label="Description" className="col-span-2 sm:col-span-4" value={item.name} onChange={(name) => patchItem(i, { name })} />
              <Field label="HSN/SAC" className="col-span-2 sm:col-span-2" value={item.hsn} onChange={(hsn) => patchItem(i, { hsn })} />
              <Field label="Qty" type="number" min="0" step="any" value={item.qty} onChange={(qty) => patchItem(i, { qty })} />
              <Field label="Rate (₹)" type="number" min="0" step="any" className="sm:col-span-2" value={item.rate} onChange={(rate) => patchItem(i, { rate })} />
              <Field label="Disc %" type="number" min="0" max="100" step="any" value={item.discount} onChange={(discount) => patchItem(i, { discount })} />
              <Field label="GST %" type="number" min="0" step="any" list="gst-rates" value={item.gst} onChange={(gst) => patchItem(i, { gst })} />
              <div className="flex items-end justify-end">
                <button type="button" className="btn-ghost disabled:opacity-30" disabled={items.length === 1} onClick={() => setItems(items.filter((_, n) => n !== i))} aria-label={`Remove item ${i + 1}`}><FiTrash2 /></button>
              </div>
            </fieldset>
          ))}
          <datalist id="gst-rates">{[0, 0.25, 3, 5, 12, 18, 28, 40].map((r) => <option key={r} value={r} />)}</datalist>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button type="button" className="btn-ghost" onClick={() => setItems([...items, ITEM])}><FiPlus /> Add item</button>
            <label className="flex items-center gap-2 text-sm font-bold"><input type="checkbox" checked={roundOff} onChange={(e) => setRoundOff(e.target.checked)} /> Round off total</label>
          </div>
        </section>
      </div>

      <div className="min-w-0 space-y-4 xl:sticky xl:top-24 xl:max-h-[calc(100vh-7rem)] xl:overflow-y-auto">
        <div className="card flex flex-wrap items-center justify-between gap-3">
          <p className="text-lg font-extrabold" aria-live="polite">Total: ₹ {money(sums.total)}</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-primary" disabled={busy || !pages.length} onClick={save}><FiDownload /> {busy ? 'Creating…' : 'Download PDF'}</button>
            <button type="button" className="btn-ghost" onClick={newInvoice}>New invoice</button>
          </div>
        </div>
        <ErrorNote>{error}</ErrorNote>
        <div ref={holder} className="space-y-3" />
        <p className="text-xs text-mute">Check tax rates, HSN/SAC codes and required fields with your accountant before using invoices for GST filing.</p>
      </div>
    </div>
  )
}
