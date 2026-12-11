import { useEffect, useState } from 'react'
import { DropZone, ErrorNote, FileList, Results } from '../components/ui.jsx'
import { convertWorkbook, targetFor } from '../lib/excel.js'
import { track } from '../lib/files.js'

const MAX_BYTES = 30 * 1024 ** 2

export default function ExcelConverter({ inbox }) {
  const [files, setFiles] = useState([])
  const [results, setResults] = useState([])
  const [errors, setErrors] = useState([])
  const [busy, setBusy] = useState(false)

  const add = (list) => {
    const good = list.filter((file) => targetFor(file.name) && file.size <= MAX_BYTES)
    setErrors(list.filter((file) => !good.includes(file)).map((file) => (targetFor(file.name) ? `${file.name} is larger than 30 MB.` : `${file.name}: only .xls and .xlsx files work here.`)))
    if (!good.length) return
    setFiles((old) => [...old, ...good])
    setResults([])
  }

  useEffect(() => {
    if (inbox) add(inbox.files)
  }, [inbox])

  const run = async () => {
    setBusy(true)
    setResults([])
    setErrors([])
    const done = []
    const failed = []
    for (const file of files) {
      // Let the button show "Converting" before a large file keeps the page busy.
      await new Promise((resolve) => setTimeout(resolve, 30))
      try {
        const out = convertWorkbook(await file.arrayBuffer(), file.name)
        done.push({ file: new File([out.data], out.name, { type: out.type }) })
      } catch (err) {
        failed.push(err.message)
      }
    }
    setResults(done)
    setErrors(failed)
    setBusy(false)
    if (done.length) track('excel')
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_320px]">
      <div className="min-w-0 space-y-4">
        <DropZone accept=".xls,.xlsx" onFiles={add} title="Drop Excel files here" hint=".xls becomes .xlsx, and .xlsx becomes .xls. Up to 30 MB each." />
        {files.length > 0 && <FileList files={files} onRemove={(i) => { setFiles((old) => old.filter((_, j) => j !== i)); setResults([]) }} />}
        {errors.map((message) => <ErrorNote key={message}>{message}</ErrorNote>)}
        <Results results={results} zipName="excel-files.zip" />
      </div>
      <aside className="card space-y-4">
        {files.length > 0 && (
          <ul className="space-y-1 text-sm font-bold">
            {files.map((file, i) => <li key={`${file.name}-${i}`} className="truncate">{file.name} → .{targetFor(file.name)}</li>)}
          </ul>
        )}
        <button type="button" className="btn-primary w-full" disabled={!files.length || busy} onClick={run}>{busy ? 'Converting…' : 'Convert'}</button>
        <p className="text-xs text-mute"><span className="font-bold text-ink">Kept:</span> data, number and date formats, merged cells and all sheets. Formulas stay when you make .xlsx.</p>
        <p className="text-xs text-mute"><span className="font-bold text-ink">Not kept:</span> colours, fonts, borders, charts, pictures and macros. A .xls file gets the results of formulas, not the formulas. Keep your original file.</p>
      </aside>
    </div>
  )
}
