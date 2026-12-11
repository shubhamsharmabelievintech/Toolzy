import { Suspense, lazy, useCallback, useEffect, useState } from 'react'
import { Footer, Header } from './components/Layout.jsx'
import ToolActions from './components/ToolActions.jsx'
import AdSlot, { StickyAd } from './components/AdSlot.jsx'
import FloatingAd from './components/FloatingAd.jsx'
import { addRecent, loadList, saveList, toggleFavourite } from './lib/finder.js'
import Home from './pages/Home.jsx'
import Contact from './pages/Contact.jsx'
import { About, Faq, Privacy } from './pages/Info.jsx'
import ImageBatch from './tools/ImageBatch.jsx'
import ImageEditor from './tools/ImageEditor.jsx'
import { CALCULATORS, FITNESS, TOOLS, TOOL_CATEGORIES, categoryOf } from './tools/registry.js'

// The PDF and video libraries are large, so load them only when needed.
const PdfTools = lazy(() => import('./tools/PdfTools.jsx'))
const ExcelConverter = lazy(() => import('./tools/ExcelConverter.jsx'))
const VideoCompressor = lazy(() => import('./tools/VideoCompressor.jsx'))
const PassportMaker = lazy(() => import('./tools/PassportMaker.jsx'))
const BackgroundRemover = lazy(() => import('./tools/BackgroundRemover.jsx'))
const QrGenerator = lazy(() => import('./tools/QrGenerator.jsx'))
const InvoiceGenerator = lazy(() => import('./tools/InvoiceGenerator.jsx'))
const IdCardLayout = lazy(() => import('./tools/IdCardLayout.jsx'))
const CertificateMaker = lazy(() => import('./tools/CertificateMaker.jsx'))
const BiodataMaker = lazy(() => import('./tools/BiodataMaker.jsx'))
const InvitationMaker = lazy(() => import('./tools/InvitationMaker.jsx'))
const Calculator = lazy(() => import('./tools/Calculators.jsx'))
const FitnessCalculator = lazy(() => import('./tools/FitnessCalculators.jsx'))

const VIEWS = {
  compress: (props) => <ImageBatch mode="compress" {...props} />,
  convert: (props) => <ImageBatch mode="convert" {...props} />,
  edit: ImageEditor,
  pdf: PdfTools,
  video: VideoCompressor,
  excel: ExcelConverter,
  passport: PassportMaker,
  bgremove: BackgroundRemover,
  qr: QrGenerator,
  invoice: InvoiceGenerator,
  idcard: IdCardLayout,
  certificate: CertificateMaker,
  biodata: BiodataMaker,
  invitation: InvitationMaker,
  ...Object.fromEntries(CALCULATORS.tools.map(({ id }) => [id, () => <Calculator kind={id} />])),
  ...Object.fromEntries(FITNESS.tools.map(({ id }) => [id, () => <FitnessCalculator kind={id} />])),
}

const PAGES = { about: About, faq: Faq, privacy: Privacy, contact: Contact }

const readRoute = () => window.location.hash.replace(/^#\/?/, '')

export default function App() {
  const [route, setRoute] = useState(readRoute)
  const [visited, setVisited] = useState([])
  const [inbox, setInbox] = useState({})
  const [favourites, setFavourites] = useState(() => loadList('favourites'))
  const [recent, setRecent] = useState(() => loadList('recent'))

  useEffect(() => saveList('favourites', favourites), [favourites])
  useEffect(() => saveList('recent', recent), [recent])

  useEffect(() => {
    const change = () => {
      setRoute(readRoute())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [])

  const tool = TOOLS.find((t) => route === `tools/${t.id}`)

  // Opened tools stay mounted, so switching tabs does not lose your work.
  useEffect(() => {
    if (tool) {
      setVisited((old) => (old.includes(tool.id) ? old : [...old, tool.id]))
      setRecent((old) => addRecent(old, tool.id))
    }
    document.title = tool ? `${tool.name} — BelievInTech Tools` : 'BelievInTech Tools — Private image, PDF and video tools'
  }, [tool])

  // Don't let a file dropped outside a drop zone replace the page.
  useEffect(() => {
    const stop = (e) => e.preventDefault()
    window.addEventListener('dragover', stop)
    window.addEventListener('drop', stop)
    return () => {
      window.removeEventListener('dragover', stop)
      window.removeEventListener('drop', stop)
    }
  }, [])

  const send = useCallback((id, files) => {
    setInbox((old) => ({ ...old, [id]: { files } }))
    window.location.hash = `/tools/${id}`
  }, [])

  const Page = PAGES[route]

  return (
    <div className="flex min-h-screen flex-col">
      <Header route={route} />
      {/* A big ad on a full-width band, except above a tool. */}
      {!tool && (
        <div className="mt-3 border-y border-line bg-linear-to-r from-accent/35 via-accent/10 to-accent/35 px-4 py-4">
          <AdSlot id="billboard" />
        </div>
      )}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4">
        {tool && <AdSlot id="header" className="mt-4" />}
        {!tool && (Page ? <Page /> : <Home onSend={send} favourites={favourites} recent={recent} onClearRecent={() => setRecent([])} />)}
        {tool && (
          <div className="pt-10">
            {!TOOL_CATEGORIES.includes(categoryOf(tool.id)) ? (
              <p className="border-b border-line pb-2 text-sm font-extrabold">{categoryOf(tool.id).name}</p>
            ) : (
              <nav aria-label="Tool categories" className="flex flex-wrap gap-x-6 gap-y-2 border-b border-line">
                {TOOL_CATEGORIES.map((c) => {
                  const on = c.id === categoryOf(tool.id).id
                  return <a key={c.id} href={`#/tools/${c.tools[0].id}`} aria-current={on ? 'true' : undefined} className={`-mb-px border-b-2 pb-2 text-sm font-extrabold ${on ? 'border-brand dark:border-accent' : 'border-transparent text-mute hover:text-ink'}`}>{c.name}</a>
                })}
              </nav>
            )}
            <nav aria-label="Tools in this category" className="mt-4 flex flex-wrap gap-2">
              {categoryOf(tool.id).tools.map((t) => <a key={t.id} href={`#/tools/${t.id}`} aria-current={t.id === tool.id ? 'page' : undefined} className={`chip ${t.id === tool.id ? 'chip-on' : ''}`}>{t.name}</a>)}
            </nav>
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{tool.name}</h1>
              <ToolActions tool={tool} favourite={favourites.includes(tool.id)} onFavourite={() => setFavourites((old) => toggleFavourite(old, tool.id))} />
            </div>
            <p className="mb-6 mt-2 text-mute">{tool.text} <span className="font-bold text-ink">{tool.accepts ? 'Your files stay on your device.' : 'What you type stays on your device.'}</span></p>
          </div>
        )}
        {visited.map((id) => {
          const View = VIEWS[id]
          return (
            <div key={id} hidden={tool?.id !== id}>
              <Suspense fallback={<p className="py-10 text-center text-mute">Loading tool…</p>}>
                <View inbox={inbox[id]} onSend={send} />
              </Suspense>
            </div>
          )
        })}
      </main>
      <Footer />
      <StickyAd id="footer" />
      <FloatingAd />
    </div>
  )
}
