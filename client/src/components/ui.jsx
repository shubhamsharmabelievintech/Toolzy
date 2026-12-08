import { useEffect, useRef, useState } from 'react'
import { FiDownload, FiUploadCloud, FiX } from 'react-icons/fi'
import { download, downloadZip } from '../lib/files.js'
import { formatBytes, savedPercent } from '../lib/format.js'

export function DropZone({ onFiles, accept, multiple = true, title = 'Drop files here', hint, noPaste = false }) {
  const input = useRef(null)
  const zone = useRef(null)
  const [over, setOver] = useState(false)

  const take = (list) => {
    const files = [...list]
    if (files.length) onFiles(multiple ? files : files.slice(0, 1))
  }

  // Ctrl+V sends a copied image or file to the first drop zone on screen.
  useEffect(() => {
    const paste = (e) => {
      const files = [...(e.clipboardData?.files ?? [])]
      const typing = e.target.closest?.('input, textarea')
      const hidden = !zone.current?.offsetParent || document.querySelector('dialog[open]')
      if (e.defaultPrevented || noPaste || hidden || !files.length || (typing && e.clipboardData.getData('text'))) return
      e.preventDefault()
      // Screenshots are all called "image.png", so give them separate names.
      take(files.map((file, i) => (file.name === 'image.png' ? new File([file], `pasted-${Date.now()}-${i}.png`, { type: file.type }) : file)))
    }
    window.addEventListener('paste', paste)
    return () => window.removeEventListener('paste', paste)
  })

  return (
    <div
      ref={zone}
      onDragOver={(e) => { e.preventDefault(); setOver(true) }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files) }}
      className={`rounded-3xl border-2 border-dashed p-8 text-center transition ${over ? 'border-brand bg-accent/30 dark:border-accent' : 'border-brand/30 bg-surface'}`}
    >
      <FiUploadCloud className="mx-auto text-3xl" aria-hidden />
      <p className="mt-3 text-lg font-extrabold">{title}</p>
      {hint && <p className="mt-1 text-sm text-mute">{hint}</p>}
      <button type="button" className="btn-primary mt-4" onClick={() => input.current.click()}>Choose {multiple ? 'files' : 'file'}</button>
      <input ref={input} type="file" accept={accept} multiple={multiple} className="hidden" onChange={(e) => { take(e.target.files); e.target.value = '' }} />
    </div>
  )
}

export function FileList({ files, onRemove, onMove }) {
  return (
    <ul className="space-y-2">
      {files.map((file, i) => (
        <li key={`${file.name}-${i}`} className="flex items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-2.5 text-sm">
          <span className="min-w-0 flex-1 truncate font-semibold">{file.name}</span>
          <span className="text-mute">{formatBytes(file.size)}</span>
          {onMove && (
            <>
              <button type="button" className="cursor-pointer disabled:opacity-25" disabled={i === 0} onClick={() => onMove(i, -1)} aria-label={`Move ${file.name} up`}>↑</button>
              <button type="button" className="cursor-pointer disabled:opacity-25" disabled={i === files.length - 1} onClick={() => onMove(i, 1)} aria-label={`Move ${file.name} down`}>↓</button>
            </>
          )}
          <button type="button" className="cursor-pointer" onClick={() => onRemove(i)} aria-label={`Remove ${file.name}`}><FiX /></button>
        </li>
      ))}
    </ul>
  )
}

function Thumb({ file }) {
  const [url, setUrl] = useState('')
  useEffect(() => {
    const next = URL.createObjectURL(file)
    setUrl(next)
    return () => URL.revokeObjectURL(next)
  }, [file])
  return url && <img src={url} alt="" className="size-12 shrink-0 rounded-lg bg-paper object-cover" />
}

const NEXT = [['compress', 'Compress'], ['convert', 'Convert'], ['edit', 'Edit'], ['pdf', 'Make PDF'], ['passport', 'Passport photo'], ['bgremove', 'Remove background']]

// results: [{ file, before? }]. Images can be passed straight to another tool.
export function Results({ results, current, onSend, zipName = 'files.zip' }) {
  if (!results.length) return null
  const files = results.map((r) => r.file)
  const images = files.filter((f) => f.type.startsWith('image/'))

  return (
    <div className="card" aria-live="polite">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-extrabold">Ready ({files.length})</h3>
        {files.length > 1 && <button type="button" className="btn-accent" onClick={() => downloadZip(files, zipName)}><FiDownload /> Download all (ZIP)</button>}
      </div>
      <ul className="mt-4 divide-y divide-line">
        {results.map(({ file, before }, i) => (
          <li key={i} className="flex items-center gap-3 py-3">
            {file.type.startsWith('image/') && <Thumb file={file} />}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold">{file.name}</p>
              <p className="text-sm text-mute">
                {before ? `${formatBytes(before)} → ` : ''}{formatBytes(file.size)}
                {before > file.size && <span className="ml-2 rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-brand">{savedPercent(before, file.size)}% smaller</span>}
                {before > 0 && file.size > before && <span className="ml-2 text-xs font-bold text-amber-700">larger than original</span>}
              </p>
            </div>
            <button type="button" className="btn-ghost" onClick={() => download(file)} aria-label={`Download ${file.name}`}><FiDownload /></button>
          </li>
        ))}
      </ul>
      {onSend && images.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-4">
          <span className="text-sm font-bold">Continue with:</span>
          {NEXT.filter(([id]) => id !== current).map(([id, label]) => (
            <button key={id} type="button" className="chip" onClick={() => onSend(id, images)}>{label}</button>
          ))}
        </div>
      )}
    </div>
  )
}

export function Chips({ options, value, onChange, label }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map(([id, text]) => (
        <button key={id} type="button" aria-pressed={value === id} className={`chip ${value === id ? 'chip-on' : ''}`} onClick={() => onChange(id)}>{text}</button>
      ))}
    </div>
  )
}

export function ErrorNote({ children }) {
  if (!children) return null
  return <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{children}</p>
}
