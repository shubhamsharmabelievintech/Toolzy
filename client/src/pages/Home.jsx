import { useEffect, useState } from 'react'
import { FiArrowUpRight, FiLink, FiLock, FiTarget } from 'react-icons/fi'
import { DropZone, ErrorNote } from '../components/ui.jsx'
import { Services } from '../components/Company.jsx'
import { TOOLS, kindOf } from '../tools/registry.js'

const REASONS = [
  [FiLock, 'Nothing gets uploaded', 'Files are processed inside your browser. They never reach our server.'],
  [FiTarget, 'Exact size targets', 'Need a photo under 50 KB for a form? Type the limit and we fit it.'],
  [FiLink, 'Tools that connect', 'Edit, then compress, then make a PDF, without downloading in between.'],
]
const CARD = ['border-brand bg-brand text-white lg:col-span-3', 'border-line bg-white lg:col-span-3', 'border-line bg-white lg:col-span-2', 'border-accent bg-accent lg:col-span-2', 'border-line bg-white lg:col-span-2', 'border-line bg-white lg:col-span-2', 'border-line bg-white lg:col-span-2', 'border-line bg-white lg:col-span-2']

// Drop anything: we work out which tools can handle it.
function SmartDrop({ onSend }) {
  const [files, setFiles] = useState([])
  const [error, setError] = useState('')

  const take = (list) => {
    const kinds = new Set(list.map(kindOf))
    if (kinds.size > 1 || kinds.has(null)) {
      setFiles([])
      return setError('Drop one type of file at a time: images, PDFs or a video.')
    }
    setError('')
    setFiles(list)
  }

  const kind = files.length ? kindOf(files[0]) : null
  const matches = TOOLS.filter((t) => t.accepts === kind || (kind === 'image' && t.id === 'pdf'))

  return (
    <div className="space-y-3">
      <DropZone onFiles={take} accept="image/*,video/*,.pdf,.mkv" title="Smart Drop: add any file" hint="Images, PDFs or video. We suggest the right tool." />
      <ErrorNote>{error}</ErrorNote>
      {kind && (
        <div className="card" aria-live="polite">
          <p className="text-sm font-bold">{files.length} {kind} file{files.length > 1 && 's'} ready. What next?</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {matches.map((t) => <button key={t.id} type="button" className="btn-primary" onClick={() => onSend(t.id, files)}>{t.name}</button>)}
          </div>
        </div>
      )}
    </div>
  )
}

export default function Home({ onSend }) {
  const [total, setTotal] = useState(0)

  useEffect(() => {
    fetch('/api/stats').then((r) => (r.ok ? r.json() : null)).then((d) => setTotal(d?.total ?? 0)).catch(() => {})
  }, [])

  return (
    <>
      <section className="grid items-center gap-10 py-14 lg:grid-cols-2 lg:py-20">
        <div>
          <p className="inline-block rounded-full border border-ink px-3 py-1 text-xs font-bold uppercase tracking-widest">Free · No signup · No watermark</p>
          <h1 className="mt-5 text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-6xl">
            Every file tool.<br /><span className="text-brand">Zero uploads.</span>
          </h1>
          <p className="mt-5 max-w-md text-lg text-mute">Compress, convert and edit images, PDFs and videos right on your own device.</p>
          {total > 0 && <p className="mt-5 text-sm font-bold">{total.toLocaleString('en-IN')} tasks completed so far</p>}
        </div>
        <SmartDrop onSend={onSend} />
      </section>

      <section aria-labelledby="tools-heading">
        <h2 id="tools-heading" className="text-3xl font-extrabold tracking-tight">Pick a tool</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {TOOLS.map(({ id, name, icon: Icon, tag, text }, i) => (
            <a key={id} href={`#/tools/${id}`} className={`group flex flex-col rounded-3xl border p-6 transition hover:-translate-y-1 hover:shadow-lg ${CARD[i]}`}>
              <div className="flex items-start justify-between">
                <Icon className={`text-3xl ${i === 0 ? 'text-accent' : ''}`} aria-hidden />
                <FiArrowUpRight className="text-xl transition group-hover:rotate-45" aria-hidden />
              </div>
              <p className="mt-8 text-xs font-bold uppercase tracking-widest opacity-60">{tag}</p>
              <h3 className="mt-1 text-xl font-extrabold">{name}</h3>
              <p className="mt-2 text-sm opacity-75">{text}</p>
            </a>
          ))}
        </div>
      </section>

      <section className="mt-20" aria-labelledby="why-heading">
        <h2 id="why-heading" className="text-3xl font-extrabold tracking-tight">What makes it different</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {REASONS.map(([Icon, title, text]) => (
            <div key={title} className="card">
              <span className="grid size-11 place-items-center rounded-2xl bg-accent text-xl"><Icon aria-hidden /></span>
              <h3 className="mt-4 font-extrabold">{title}</h3>
              <p className="mt-2 text-sm text-mute">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-20">
        <Services />
      </section>
    </>
  )
}
