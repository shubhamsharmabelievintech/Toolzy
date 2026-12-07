import { useEffect, useState } from 'react'
import { Chips, DropZone, ErrorNote, FileList, Results } from '../components/ui.jsx'
import { processImage } from '../lib/image.js'
import { track } from '../lib/files.js'
import { kindOf } from './registry.js'

const FORMATS = [['image/jpeg', 'JPG'], ['image/webp', 'WebP'], ['image/png', 'PNG']]
const TARGETS = [20, 50, 100, 200, 500]

// Shared by the compressor and the converter.
export default function ImageBatch({ mode, inbox, onSend }) {
  const compress = mode === 'compress'
  const [files, setFiles] = useState([])
  const [results, setResults] = useState([])
  const [type, setType] = useState(compress ? 'image/jpeg' : 'image/png')
  const [method, setMethod] = useState('quality')
  const [quality, setQuality] = useState(compress ? 70 : 92)
  const [targetKB, setTargetKB] = useState(100)
  const [maxWidth, setMaxWidth] = useState('')
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')

  const add = (list) => {
    const images = list.filter((f) => kindOf(f) === 'image')
    setError(images.length < list.length ? 'Only image files can be used here.' : '')
    setFiles((old) => [...old, ...images])
    setResults([])
  }

  useEffect(() => {
    if (!inbox) return
    setFiles(inbox.files)
    setResults([])
    setError('')
  }, [inbox])

  const bySize = compress && method === 'size'
  const formats = compress ? FORMATS.filter(([id]) => id !== 'image/png') : FORMATS

  const run = async () => {
    setError('')
    setResults([])
    if (bySize && !(targetKB > 0)) return setError('Enter a target size in KB.')
    const done = []
    const failed = []
    for (const [i, file] of files.entries()) {
      setBusy(`Working on ${i + 1} of ${files.length}…`)
      try {
        const out = await processImage(file, {
          type,
          quality: quality / 100,
          maxWidth: Number(maxWidth) || undefined,
          maxBytes: bySize ? targetKB * 1024 : undefined,
        })
        // Never hand back a "compressed" file that is bigger than the original.
        const keepOriginal = compress && !maxWidth && out.size >= file.size && (!bySize || file.size <= targetKB * 1024)
        done.push({ file: keepOriginal ? file : out, before: file.size })
        setResults([...done])
      } catch (err) {
        failed.push(`${file.name}: ${err.message}`)
      }
    }
    setBusy('')
    setError(failed.join(' · '))
    if (done.length) track(mode)
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_320px]">
      <div className="min-w-0 space-y-4">
        <DropZone accept="image/*" onFiles={add} title="Drop images here" hint="You can add several at once" />
        <FileList files={files} onRemove={(i) => { setFiles(files.filter((_, n) => n !== i)); setResults([]) }} />
        <ErrorNote>{error}</ErrorNote>
        <Results results={results} current={mode} onSend={onSend} zipName={`${mode}ed-images.zip`} />
      </div>

      <aside className="card space-y-5">
        <div>
          <span className="label">{compress ? 'Save as' : 'Convert to'}</span>
          <Chips label="Output format" options={formats} value={type} onChange={setType} />
        </div>
        {compress && (
          <div>
            <span className="label">Compress by</span>
            <Chips label="Compression method" options={[['quality', 'Quality'], ['size', 'Target size']]} value={method} onChange={setMethod} />
          </div>
        )}
        {bySize ? (
          <div>
            <label className="label" htmlFor={`${mode}-target`}>Maximum size (KB)</label>
            <input id={`${mode}-target`} className="input" type="number" min="1" value={targetKB} onChange={(e) => setTargetKB(Number(e.target.value))} />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {TARGETS.map((kb) => <button key={kb} type="button" className="chip" onClick={() => setTargetKB(kb)}>{kb} KB</button>)}
            </div>
          </div>
        ) : (
          type !== 'image/png' && (
            <div>
              <label className="label" htmlFor={`${mode}-quality`}>Quality: {quality}%</label>
              <input id={`${mode}-quality`} type="range" min="10" max="100" value={quality} onChange={(e) => setQuality(Number(e.target.value))} />
            </div>
          )
        )}
        <div>
          <label className="label" htmlFor={`${mode}-width`}>Max width in px (optional)</label>
          <input id={`${mode}-width`} className="input" type="number" min="1" placeholder="Keep original" value={maxWidth} onChange={(e) => setMaxWidth(e.target.value)} />
        </div>
        <button type="button" className="btn-primary w-full" disabled={!files.length || !!busy} onClick={run}>
          {busy || (compress ? 'Compress' : 'Convert')}
        </button>
      </aside>
    </div>
  )
}
