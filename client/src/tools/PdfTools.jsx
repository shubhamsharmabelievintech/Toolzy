import { useEffect, useState } from 'react'
import { PDFDocument } from 'pdf-lib'
import * as pdfjs from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import { Chips, DropZone, ErrorNote, FileList, Results } from '../components/ui.jsx'
import { canvasToBlob, loadBitmap, toCanvas } from '../lib/image.js'
import { baseName, parsePageRanges } from '../lib/format.js'
import { track } from '../lib/files.js'
import { kindOf } from './registry.js'

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl

const MODES = [['img2pdf', 'Images → PDF'], ['pdf2img', 'PDF → Images'], ['merge', 'Merge PDFs'], ['split', 'Extract pages']]
const A4 = [595.28, 841.89]

const pdfFile = (bytes, name) => new File([bytes], name, { type: 'application/pdf' })

async function openPdf(file) {
  try {
    return await PDFDocument.load(await file.arrayBuffer())
  } catch (err) {
    throw new Error(/encrypt/i.test(err.message) ? `"${file.name}" is password protected.` : `"${file.name}" is not a readable PDF.`)
  }
}

async function imagesToPdf(files, pageSize) {
  const pdf = await PDFDocument.create()
  for (const file of files) {
    // Redrawing through a canvas applies photo rotation and supports every format.
    const bitmap = await loadBitmap(file)
    const png = file.type === 'image/png'
    const canvas = toCanvas(bitmap, bitmap.width, bitmap.height, png ? null : '#fff')
    bitmap.close()
    const bytes = await (await canvasToBlob(canvas, png ? 'image/png' : 'image/jpeg', 0.92)).arrayBuffer()
    const image = png ? await pdf.embedPng(bytes) : await pdf.embedJpg(bytes)
    if (pageSize === 'fit') {
      pdf.addPage([image.width, image.height]).drawImage(image, { x: 0, y: 0, width: image.width, height: image.height })
    } else {
      const [w, h] = image.width > image.height ? [A4[1], A4[0]] : A4
      const scale = Math.min((w - 48) / image.width, (h - 48) / image.height)
      const width = image.width * scale
      const height = image.height * scale
      pdf.addPage([w, h]).drawImage(image, { x: (w - width) / 2, y: (h - height) / 2, width, height })
    }
  }
  return pdfFile(await pdf.save(), 'images.pdf')
}

async function pdfToImages(file, type, onProgress) {
  const task = pdfjs.getDocument({ data: await file.arrayBuffer() })
  try {
    const doc = await task.promise
    const out = []
    for (let n = 1; n <= doc.numPages; n++) {
      onProgress(`Page ${n} of ${doc.numPages}…`)
      const page = await doc.getPage(n)
      const natural = page.getViewport({ scale: 1 })
      // About 150 dpi, capped so huge pages do not exhaust memory.
      const viewport = page.getViewport({ scale: Math.min(2, 4000 / Math.max(natural.width, natural.height)) })
      const canvas = document.createElement('canvas')
      canvas.width = Math.ceil(viewport.width)
      canvas.height = Math.ceil(viewport.height)
      // 'print' intent keeps rendering when the tab is in the background.
      await page.render({ canvas, viewport, intent: 'print' }).promise
      const blob = await canvasToBlob(canvas, type, 0.92)
      out.push(new File([blob], `${baseName(file.name)}-page-${n}.${type === 'image/png' ? 'png' : 'jpg'}`, { type }))
      page.cleanup()
    }
    return out
  } finally {
    await task.destroy()
  }
}

async function copyPages(target, source, indexes) {
  for (const page of await target.copyPages(source, indexes)) target.addPage(page)
}

export default function PdfTools({ inbox, onSend }) {
  const [mode, setMode] = useState('img2pdf')
  const [files, setFiles] = useState([])
  const [pageSize, setPageSize] = useState('a4')
  const [imageType, setImageType] = useState('image/jpeg')
  const [ranges, setRanges] = useState('1')
  const [results, setResults] = useState([])
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')

  const wantsImages = mode === 'img2pdf'
  const single = mode === 'pdf2img' || mode === 'split'

  const changeMode = (next) => {
    if (busy) return
    setMode(next)
    setFiles([])
    setResults([])
    setError('')
  }

  const add = (list) => {
    const kind = wantsImages ? 'image' : 'pdf'
    const good = list.filter((f) => kindOf(f) === kind)
    setError(good.length < list.length ? `Only ${kind === 'pdf' ? 'PDF' : 'image'} files can be used here.` : '')
    setFiles((old) => (single ? good.slice(0, 1) : [...old, ...good]))
    setResults([])
  }

  useEffect(() => {
    if (!inbox) return
    const pdfs = inbox.files.filter((f) => kindOf(f) === 'pdf')
    setMode(pdfs.length > 1 ? 'merge' : pdfs.length ? 'pdf2img' : 'img2pdf')
    setFiles(inbox.files)
    setResults([])
    setError('')
  }, [inbox])

  const move = (i, dir) => {
    const next = [...files]
    ;[next[i], next[i + dir]] = [next[i + dir], next[i]]
    setFiles(next)
    setResults([])
  }

  const run = async () => {
    setBusy('Working…')
    setError('')
    setResults([])
    try {
      let out
      if (mode === 'img2pdf') out = [await imagesToPdf(files, pageSize)]
      else if (mode === 'pdf2img') out = await pdfToImages(files[0], imageType, setBusy)
      else if (mode === 'merge') {
        const merged = await PDFDocument.create()
        for (const file of files) {
          const source = await openPdf(file)
          await copyPages(merged, source, source.getPageIndices())
        }
        out = [pdfFile(await merged.save(), 'merged.pdf')]
      } else {
        const source = await openPdf(files[0])
        const picked = await PDFDocument.create()
        await copyPages(picked, source, parsePageRanges(ranges, source.getPageCount()))
        out = [pdfFile(await picked.save(), `${baseName(files[0].name)}-pages.pdf`)]
      }
      setResults(out.map((file) => ({ file })))
      track('pdf')
    } catch (err) {
      setError(err?.name === 'PasswordException' ? 'This PDF is password protected.' : err.message)
    }
    setBusy('')
  }

  return (
    <div className="space-y-5">
      <Chips label="PDF tool" options={MODES} value={mode} onChange={changeMode} />
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0 space-y-4">
          <DropZone
            accept={wantsImages ? 'image/*' : 'application/pdf,.pdf'}
            multiple={!single}
            onFiles={add}
            title={wantsImages ? 'Drop images here' : single ? 'Drop a PDF here' : 'Drop PDFs here'}
            hint={mode === 'merge' || wantsImages ? 'Use the arrows to change the order' : undefined}
          />
          <FileList files={files} onMove={single ? undefined : move} onRemove={(i) => { setFiles(files.filter((_, n) => n !== i)); setResults([]) }} />
          <ErrorNote>{error}</ErrorNote>
          <Results results={results} current="pdf" onSend={onSend} zipName="pdf-pages.zip" />
        </div>
        <aside className="card space-y-5">
          {mode === 'img2pdf' && (
            <div>
              <span className="label">Page size</span>
              <Chips label="Page size" options={[['a4', 'A4'], ['fit', 'Same as image']]} value={pageSize} onChange={setPageSize} />
            </div>
          )}
          {mode === 'pdf2img' && (
            <div>
              <span className="label">Image format</span>
              <Chips label="Image format" options={[['image/jpeg', 'JPG'], ['image/png', 'PNG']]} value={imageType} onChange={setImageType} />
            </div>
          )}
          {mode === 'merge' && <p className="text-sm text-mute">Add two or more PDFs. They are joined in the order shown.</p>}
          {mode === 'split' && (
            <div>
              <label className="label" htmlFor="pdf-ranges">Pages to keep</label>
              <input id="pdf-ranges" className="input" value={ranges} onChange={(e) => setRanges(e.target.value)} placeholder="1-3, 5" />
              <p className="mt-1.5 text-xs text-mute">Example: 1-3, 5, 8</p>
            </div>
          )}
          <button type="button" className="btn-primary w-full" disabled={!!busy || files.length < (mode === 'merge' ? 2 : 1)} onClick={run}>
            {busy || 'Create'}
          </button>
        </aside>
      </div>
    </div>
  )
}
