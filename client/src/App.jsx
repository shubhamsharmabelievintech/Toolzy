import { Suspense, lazy, useCallback, useEffect, useState } from 'react'
import { Footer, Header } from './components/Layout.jsx'
import Home from './pages/Home.jsx'
import Contact from './pages/Contact.jsx'
import { About, Faq, Privacy } from './pages/Info.jsx'
import ImageBatch from './tools/ImageBatch.jsx'
import ImageEditor from './tools/ImageEditor.jsx'
import { TOOLS } from './tools/registry.js'

// The PDF and video libraries are large, so load them only when needed.
const PdfTools = lazy(() => import('./tools/PdfTools.jsx'))
const VideoCompressor = lazy(() => import('./tools/VideoCompressor.jsx'))
const PassportMaker = lazy(() => import('./tools/PassportMaker.jsx'))
const BackgroundRemover = lazy(() => import('./tools/BackgroundRemover.jsx'))
const QrGenerator = lazy(() => import('./tools/QrGenerator.jsx'))

const VIEWS = {
  compress: (props) => <ImageBatch mode="compress" {...props} />,
  convert: (props) => <ImageBatch mode="convert" {...props} />,
  edit: ImageEditor,
  pdf: PdfTools,
  video: VideoCompressor,
  passport: PassportMaker,
  bgremove: BackgroundRemover,
  qr: QrGenerator,
}

const PAGES = { about: About, faq: Faq, privacy: Privacy, contact: Contact }

const readRoute = () => window.location.hash.replace(/^#\/?/, '')

export default function App() {
  const [route, setRoute] = useState(readRoute)
  const [visited, setVisited] = useState([])
  const [inbox, setInbox] = useState({})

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
    if (tool) setVisited((old) => (old.includes(tool.id) ? old : [...old, tool.id]))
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
      <main className="mx-auto w-full max-w-6xl flex-1 px-4">
        {!tool && (Page ? <Page /> : <Home onSend={send} />)}
        {tool && (
          <div className="pt-10">
            <nav aria-label="Tools" className="flex flex-wrap gap-2">
              {TOOLS.map((t) => <a key={t.id} href={`#/tools/${t.id}`} className={`chip ${t.id === tool.id ? 'chip-on' : ''}`}>{t.name}</a>)}
            </nav>
            <h1 className="mt-8 text-3xl font-extrabold tracking-tight sm:text-4xl">{tool.name}</h1>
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
    </div>
  )
}
