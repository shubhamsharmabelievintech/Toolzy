import { useEffect, useState } from 'react'
import { FiArrowRight, FiArrowUpRight, FiCheckCircle, FiDownload, FiLink, FiLock, FiMousePointer, FiSliders, FiTarget, FiUploadCloud } from 'react-icons/fi'
import { DropZone, ErrorNote } from '../components/ui.jsx'
import AdSlot from '../components/AdSlot.jsx'
import { Services } from '../components/Company.jsx'
import { CALCULATORS, FITNESS, TOOLS, TOOL_CATEGORIES, kindOf } from '../tools/registry.js'

const POPULAR = ['compress', 'passport', 'bgremove', 'pdf', 'invoice']

const REASONS = [
  [FiLock, 'Nothing gets uploaded', 'Files are processed inside your browser. They never reach our server.'],
  [FiTarget, 'Exact size targets', 'Need a photo under 50 KB for a form? Type the limit and we fit it.'],
  [FiLink, 'Tools that connect', 'Edit, then compress, then make a PDF, without downloading in between.'],
]

const STEPS = [
  [FiMousePointer, 'Pick a tool', 'Search, browse a category or just drop a file.'],
  [FiSliders, 'Set it your way', 'Choose size, format or layout and see what you get.'],
  [FiDownload, 'Download', 'Save the result. No account and no watermark.'],
]

// A tint for each category, so the groups are easy to tell apart.
const TINTS = {
  image: 'bg-sky-100 text-sky-800 dark:bg-sky-400/15 dark:text-sky-300',
  documents: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-400/15 dark:text-indigo-300',
  video: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-400/15 dark:text-cyan-300',
  business: 'bg-blue-100 text-blue-800 dark:bg-blue-400/15 dark:text-blue-300',
}

const lift = 'transition duration-200 hover:-translate-y-1 hover:border-brand hover:shadow-xl hover:shadow-brand/10 dark:hover:border-accent'

const toolById = (id) => TOOLS.find((t) => t.id === id)

const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

function SectionTitle({ id, eyebrow, title, children }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-brand dark:text-accent">{eyebrow}</p>
      <h2 id={id} className="mt-2 scroll-mt-28 text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h2>
      {children && <p className="mt-3 text-mute">{children}</p>}
    </div>
  )
}

// Small cards, used for the calculator and fitness sections.
function MiniGrid({ tools, tint }) {
  return (
    <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {tools.map(({ id, name, icon: Icon, tag }) => (
        <li key={id}>
          <a href={`#/tools/${id}`} className={`flex h-full items-center gap-3 rounded-2xl border border-line bg-surface p-4 ${lift}`}>
            <span className={`grid size-11 shrink-0 place-items-center rounded-2xl text-xl ${tint}`}><Icon aria-hidden /></span>
            <span>
              <span className="block text-sm font-extrabold">{name}</span>
              <span className="block text-xs text-mute">{tag}</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  )
}

// Shortcuts to the visitor's own tools, remembered in this browser.
function Shortcuts({ title, ids, onClear }) {
  const tools = ids.map(toolById).filter(Boolean)
  if (!tools.length) return null
  return (
    <div>
      <div className="flex items-center gap-3">
        <h2 className="text-sm font-bold uppercase tracking-widest text-mute">{title}</h2>
        {onClear && <button type="button" className="cursor-pointer text-xs font-bold underline" onClick={onClear}>Clear</button>}
      </div>
      <ul className="mt-3 flex flex-wrap gap-2">
        {tools.map(({ id, name, icon: Icon }) => (
          <li key={id}><a href={`#/tools/${id}`} className="chip flex items-center gap-2"><Icon className="text-brand dark:text-accent" aria-hidden /> {name}</a></li>
        ))}
      </ul>
    </div>
  )
}

// Drop anything: we work out which tools can handle it.
function SmartDrop({ onSend }) {
  const [files, setFiles] = useState([])
  const [error, setError] = useState('')

  const take = (list) => {
    const kinds = new Set(list.map(kindOf))
    if (kinds.size > 1 || kinds.has(null)) {
      setFiles([])
      return setError('Drop one type of file at a time: images, PDFs, Excel files or a video.')
    }
    setError('')
    setFiles(list)
  }

  const kind = files.length ? kindOf(files[0]) : null
  const matches = TOOLS.filter((t) => t.accepts === kind || (kind === 'image' && t.id === 'pdf'))

  return (
    <div className="space-y-3 text-ink">
      <div className="rounded-[2rem] bg-white/15 p-2 shadow-2xl backdrop-blur">
        <DropZone onFiles={take} accept="image/*,video/*,.pdf,.mkv,.xls,.xlsx" title="Smart Drop: add any file" hint="Images, PDFs, Excel or video. You can also paste an image with Ctrl+V." />
      </div>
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

function Hero({ onSend }) {
  return (
    <section className="relative mt-6 overflow-hidden rounded-[2.5rem] bg-linear-to-br from-[#001f45] via-brand to-[#0a63b8] px-5 py-12 text-white sm:px-10 lg:py-16">
      {/* Decoration only */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="hero-grid absolute inset-0" />
        <div className="absolute -top-24 -right-16 size-80 rounded-full bg-accent/30 blur-3xl" />
        <div className="absolute -bottom-32 -left-20 size-80 rounded-full bg-sky-400/20 blur-3xl" />
      </div>

      <div className="relative grid items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-bold">
            <FiCheckCircle className="text-accent" aria-hidden /> Free · No signup · No watermark
          </p>
          <h1 className="mt-6 text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-6xl">
            Every file tool.<br /><span className="text-accent">Zero uploads.</span>
          </h1>
          <p className="mt-5 max-w-lg text-lg text-white/80">Images, PDFs, video, bills, calculators and fitness checks in one place, working right on your own device.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" className="btn bg-white text-brand hover:bg-accent" onClick={() => scrollTo('tools-heading')}>Explore tools <FiArrowRight aria-hidden /></button>
            <button type="button" className="btn border border-white/35 hover:bg-white/10" onClick={() => scrollTo('calc-heading')}>Calculators</button>
            <button type="button" className="btn border border-white/35 hover:bg-white/10" onClick={() => scrollTo('fitness-heading')}>Fitness</button>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-widest text-white/60">Popular</span>
            {POPULAR.map(toolById).map(({ id, name, icon: Icon }) => (
              <a key={id} href={`#/tools/${id}`} className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold transition hover:bg-white/25"><Icon aria-hidden /> {name}</a>
            ))}
          </div>
        </div>

        <div className="relative">
          <div aria-hidden className="float absolute -top-6 -left-3 z-10 hidden items-center gap-2 rounded-2xl bg-white px-4 py-2.5 text-xs font-extrabold text-[#00428a] shadow-xl sm:flex">
            <FiLock /> Stays on your device
          </div>
          <div aria-hidden className="float float-late absolute -right-2 -bottom-5 z-10 hidden items-center gap-2 rounded-2xl bg-accent px-4 py-2.5 text-xs font-extrabold text-[#00428a] shadow-xl sm:flex">
            <FiUploadCloud /> Drag, drop, done
          </div>
          <SmartDrop onSend={onSend} />
        </div>
      </div>
    </section>
  )
}

export default function Home({ onSend, favourites, recent, onClearRecent }) {
  const [total, setTotal] = useState(0)

  useEffect(() => {
    fetch('/api/stats').then((r) => (r.ok ? r.json() : null)).then((d) => setTotal(d?.total ?? 0)).catch(() => {})
  }, [])

  const toolCount = TOOL_CATEGORIES.reduce((sum, c) => sum + c.tools.length, 0)
  const numbers = [
    [toolCount, 'File and business tools'],
    [CALCULATORS.tools.length + FITNESS.tools.length, 'Calculators'],
    ['0', 'Files uploaded to us'],
    total > 0 ? [total.toLocaleString('en-IN'), 'Tasks completed'] : ['₹0', 'Cost to use'],
  ]

  return (
    <>
      <Hero onSend={onSend} />

      <dl className="relative z-10 mx-3 -mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-line bg-line shadow-lg sm:mx-8 lg:grid-cols-4">
        {numbers.map(([value, label]) => (
          <div key={label} className="flex flex-col-reverse bg-surface px-4 py-5 text-center">
            <dt className="mt-1 text-xs font-semibold text-mute">{label}</dt>
            <dd className="text-3xl font-extrabold text-brand dark:text-accent">{value}</dd>
          </div>
        ))}
      </dl>

      {(favourites.length > 0 || recent.length > 0) && (
        <section className="mt-12 space-y-5" aria-label="Your tools">
          <Shortcuts title="Your favourites" ids={favourites} />
          <Shortcuts title="Recently used" ids={recent.filter((id) => !favourites.includes(id))} onClear={onClearRecent} />
        </section>
      )}

      <section className="mt-20" aria-labelledby="tools-heading">
        <SectionTitle id="tools-heading" eyebrow="Toolbox" title="Pick a tool">Everything is grouped, so you find it fast.</SectionTitle>
        {TOOL_CATEGORIES.map((category) => (
          <div key={category.id} className="mt-10">
            <div className="flex items-center gap-4">
              <h3 className="text-sm font-extrabold uppercase tracking-widest">{category.name}</h3>
              <span className="h-px flex-1 bg-line" aria-hidden />
              <span className="text-xs font-bold text-mute">{category.tools.length} tool{category.tools.length > 1 && 's'}</span>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {category.tools.map(({ id, name, icon: Icon, tag, text }) => (
                <a key={id} href={`#/tools/${id}`} className={`group relative flex flex-col overflow-hidden rounded-3xl border border-line bg-surface p-5 ${lift}`}>
                  <span aria-hidden className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-linear-to-r from-brand to-accent transition-transform duration-300 group-hover:scale-x-100" />
                  <div className="flex items-start justify-between">
                    <span className={`grid size-12 place-items-center rounded-2xl text-xl transition group-hover:scale-110 ${TINTS[category.id]}`}><Icon aria-hidden /></span>
                    <span className="grid size-8 place-items-center rounded-full border border-line transition group-hover:border-brand group-hover:bg-brand group-hover:text-white"><FiArrowUpRight aria-hidden /></span>
                  </div>
                  <h4 className="mt-5 text-lg font-extrabold">{name}</h4>
                  <p className="mt-2 flex-1 text-sm text-mute">{text}</p>
                  <p className="mt-4 self-start rounded-full bg-paper px-3 py-1 text-xs font-bold text-mute">{tag}</p>
                </a>
              ))}
            </div>
          </div>
        ))}
      </section>

      {/* A grey band across the whole screen. The shadow widens it without adding a scrollbar. */}
      <div className="mt-20 border-y border-line bg-line/50 py-8 shadow-[0_0_0_100vmax_color-mix(in_srgb,var(--color-line)_50%,transparent)] [clip-path:inset(0_-100vmax)]">
        <AdSlot id="middle" />
      </div>

      <section className="mt-24" aria-labelledby="calc-heading">
        <SectionTitle id="calc-heading" eyebrow="Quick maths" title="Calculators">Answers for money, dates and units as you type.</SectionTitle>
        <MiniGrid tools={CALCULATORS.tools} tint="bg-linear-to-br from-brand to-[#0a63b8] text-white" />
      </section>

      <section className="mt-24" aria-labelledby="fitness-heading">
        <SectionTitle id="fitness-heading" eyebrow="Stay healthy" title="Fitness">Quick estimates for weight, diet and workouts. Not medical advice.</SectionTitle>
        <MiniGrid tools={FITNESS.tools} tint="bg-accent text-brand" />
      </section>

      <section className="mt-24" aria-labelledby="how-heading">
        <SectionTitle id="how-heading" eyebrow="Simple" title="How it works" />
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {STEPS.map(([Icon, title, text], i) => (
            <li key={title} className="card relative overflow-hidden">
              <span aria-hidden className="absolute -top-4 right-3 text-8xl font-extrabold text-brand/10 dark:text-accent/15">{i + 1}</span>
              <span className="grid size-11 place-items-center rounded-2xl bg-accent text-xl text-brand"><Icon aria-hidden /></span>
              <h3 className="mt-4 font-extrabold">{title}</h3>
              <p className="mt-2 text-sm text-mute">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-24 rounded-[2.5rem] bg-accent/20 px-5 py-12 sm:px-10 dark:bg-surface" aria-labelledby="why-heading">
        <SectionTitle id="why-heading" eyebrow="Why us" title="What makes it different" />
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {REASONS.map(([Icon, title, text]) => (
            <div key={title} className="card text-center">
              <span className="mx-auto grid size-12 place-items-center rounded-full bg-brand text-xl text-white"><Icon aria-hidden /></span>
              <h3 className="mt-4 font-extrabold">{title}</h3>
              <p className="mt-2 text-sm text-mute">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-24">
        <Services />
      </section>
    </>
  )
}
