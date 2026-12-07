import { useState } from 'react'
import { FiMenu, FiX } from 'react-icons/fi'
import { TOOLS } from '../tools/registry.js'
import { COMPANY } from '../lib/company.js'
import { ContactDetails, SocialLinks, external } from './Company.jsx'

const LINKS = [['', 'Home'], ['tools/compress', 'Tools'], ['about', 'About'], ['faq', 'FAQ'], ['contact', 'Contact']]

export function Header({ route }) {
  const [open, setOpen] = useState(false)
  const active = (path) => (path.startsWith('tools') ? route.startsWith('tools') : route === path)
  const links = LINKS.map(([path, text]) => (
    <a key={text} href={`#/${path}`} onClick={() => setOpen(false)} aria-current={active(path) ? 'page' : undefined} className={`rounded-full px-4 py-2 text-sm font-bold ${active(path) ? 'bg-brand text-white' : 'hover:bg-paper'}`}>{text}</a>
  ))

  return (
    <header className="sticky top-3 z-20 mx-auto mt-3 w-full max-w-6xl px-4">
      <div className="rounded-3xl border border-line bg-white/90 px-4 py-2.5 shadow-sm backdrop-blur">
        <div className="flex items-center justify-between">
          <a href="#/" className="shrink-0">
            <img src="/logo.png" alt="BelievInTech home" width="1138" height="336" className="h-12 w-auto sm:h-14" />
          </a>
          <nav className="hidden gap-1 md:flex" aria-label="Main">{links}</nav>
          <button type="button" className="cursor-pointer p-2 text-xl md:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Menu">{open ? <FiX /> : <FiMenu />}</button>
        </div>
        {open && <nav className="mt-2 flex flex-col gap-1 border-t border-line pt-2 md:hidden" aria-label="Mobile">{links}</nav>}
      </div>
    </header>
  )
}

export function Footer() {
  const column = 'space-y-2 text-sm text-white/70 [&_a:hover]:text-accent'
  return (
    <footer className="mt-24 bg-brand text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.4fr]">
        <div>
          <img src="/logo.png" alt="BelievInTech, curated and smartly work done" width="1138" height="336" className="w-56 rounded-2xl bg-white p-3" />
          <p className="mt-3 max-w-xs text-sm text-white/70">Everyday file tools that work on your device. Your files stay with you.</p>
          <div className="mt-5"><SocialLinks className="border-white/30" /></div>
        </div>
        <ul className={column}>
          <li className="font-bold text-white">Tools</li>
          {TOOLS.map((t) => <li key={t.id}><a href={`#/tools/${t.id}`}>{t.name}</a></li>)}
        </ul>
        <ul className={column}>
          <li className="font-bold text-white">Company</li>
          <li><a href="#/about">About us</a></li>
          <li><a href="#/contact">Contact us</a></li>
          <li><a href="#/faq">FAQ</a></li>
          <li><a href="#/privacy">Privacy</a></li>
          <li><a href={COMPANY.website} {...external}>Main website</a></li>
        </ul>
        <div className="text-sm text-white/70">
          <p className="mb-3 font-bold text-white">Reach us</p>
          <ContactDetails />
        </div>
      </div>
      <p className="border-t border-white/10 py-5 text-center text-xs text-white/50">© {new Date().getFullYear()} {COMPANY.legalName}. All rights reserved.</p>
    </footer>
  )
}
