import { useEffect, useRef, useState } from 'react'
import { FiChevronDown, FiMenu, FiMoon, FiSun, FiX } from 'react-icons/fi'
import { CALCULATORS, FITNESS, TOOL_CATEGORIES, categoryOf } from '../tools/registry.js'
import Search from './Search.jsx'
import { COMPANY } from '../lib/company.js'
import { ContactDetails, SocialLinks, external } from './Company.jsx'

const LINKS = [['about', 'About'], ['faq', 'FAQ'], ['contact', 'Contact']]
const linkStyle = (on) => `rounded-full px-4 py-2 text-sm font-bold ${on ? 'bg-brand text-white' : 'hover:bg-paper'}`

function ThemeToggle() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))

  const toggle = () => {
    const next = !dark
    setDark(next)
    document.documentElement.classList.toggle('dark', next)
    try {
      localStorage.setItem('theme', next ? 'dark' : 'light')
    } catch {
      // Storage can be blocked. The theme still changes for this visit.
    }
  }

  return (
    <button type="button" onClick={toggle} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} title={dark ? 'Light mode' : 'Dark mode'} className="grid size-10 cursor-pointer place-items-center rounded-full border border-line text-lg hover:border-ink">
      {dark ? <FiSun aria-hidden /> : <FiMoon aria-hidden />}
    </button>
  )
}

// Tool links under their category headings.
function ToolGroups({ groups, route, onPick, className, columns = '' }) {
  return (
    <div className={className}>
      {groups.map((category) => (
        <div key={category.id}>
          <p className="px-3 pb-1 text-xs font-bold uppercase tracking-widest text-mute">{category.name}</p>
          <ul className={columns}>
            {category.tools.map(({ id, name, icon: Icon }) => (
              <li key={id}>
                <a href={`#/tools/${id}`} onClick={onPick} aria-current={route === `tools/${id}` ? 'page' : undefined} className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold hover:bg-paper ${route === `tools/${id}` ? 'bg-paper' : ''}`}>
                  <Icon className="shrink-0 text-brand dark:text-accent" aria-hidden /> {name}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

export function Header({ route }) {
  const [open, setOpen] = useState(false) // mobile menu
  const [menu, setMenu] = useState(null) // desktop panel: 'tools', 'calc', 'fitness' or none
  const panel = useRef(null)

  const close = () => {
    setOpen(false)
    setMenu(null)
  }

  useEffect(close, [route])

  // An open panel closes on Escape or a click outside it.
  useEffect(() => {
    if (!menu) return
    const key = (e) => e.key === 'Escape' && setMenu(null)
    const outside = (e) => !panel.current.contains(e.target) && setMenu(null)
    document.addEventListener('keydown', key)
    document.addEventListener('pointerdown', outside)
    return () => {
      document.removeEventListener('keydown', key)
      document.removeEventListener('pointerdown', outside)
    }
  }, [menu])

  const current = route.startsWith('tools/') ? categoryOf(route.slice(6)) : null
  const menuButton = (id, text, on) => (
    <button type="button" onClick={() => setMenu(menu === id ? null : id)} aria-expanded={menu === id} className={`flex cursor-pointer items-center gap-1 ${linkStyle(on)}`}>
      {text} <FiChevronDown className={`transition ${menu === id ? 'rotate-180' : ''}`} aria-hidden />
    </button>
  )

  const link = ([path, text]) => (
    <a key={text} href={`#/${path}`} onClick={close} aria-current={route === path ? 'page' : undefined} className={linkStyle(route === path)}>{text}</a>
  )

  return (
    <header className="sticky top-3 z-20 mx-auto mt-3 w-full max-w-6xl px-4">
      <div ref={panel} className="relative rounded-3xl border border-line bg-surface/95 px-4 py-2.5 shadow-sm backdrop-blur">
        <div className="flex items-center justify-between">
          <a href="#/" onClick={close} className="shrink-0">
            <img src="/logo.png" alt="BelievInTech home" width="1138" height="336" className="h-12 w-auto rounded-xl sm:h-14 dark:bg-white dark:p-1.5" />
          </a>
          <div className="flex items-center gap-2">
            <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
              {link(['', 'Home'])}
              {menuButton('tools', 'Tools', TOOL_CATEGORIES.includes(current))}
              {menuButton('calc', 'Calculators', current === CALCULATORS)}
              {menuButton('fitness', 'Fitness', current === FITNESS)}
              {LINKS.map(link)}
            </nav>
            <Search />
            <ThemeToggle />
            <button type="button" className="cursor-pointer p-2 text-xl lg:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Menu">{open ? <FiX /> : <FiMenu />}</button>
          </div>
        </div>
        {menu === 'tools' && (
          <nav aria-label="All tools" className="absolute inset-x-0 top-full mt-2 hidden rounded-3xl border border-line bg-surface p-5 shadow-xl lg:block">
            <ToolGroups groups={TOOL_CATEGORIES} route={route} onPick={close} className="grid grid-cols-4 gap-4" />
          </nav>
        )}
        {menu === 'calc' && (
          <nav aria-label="All calculators" className="absolute inset-x-0 top-full mt-2 hidden rounded-3xl border border-line bg-surface p-5 shadow-xl lg:block">
            <ToolGroups groups={[CALCULATORS]} route={route} onPick={close} columns="grid grid-cols-4 gap-1" />
          </nav>
        )}
        {menu === 'fitness' && (
          <nav aria-label="All fitness calculators" className="absolute inset-x-0 top-full mt-2 hidden rounded-3xl border border-line bg-surface p-5 shadow-xl lg:block">
            <ToolGroups groups={[FITNESS]} route={route} onPick={close} columns="grid grid-cols-4 gap-1" />
          </nav>
        )}
        {open && (
          <nav className="mt-2 flex max-h-[70vh] flex-col gap-1 overflow-y-auto border-t border-line pt-2 lg:hidden" aria-label="Mobile">
            {link(['', 'Home'])}
            <ToolGroups groups={[...TOOL_CATEGORIES, CALCULATORS, FITNESS]} route={route} onPick={close} className="space-y-3 py-2" />
            {LINKS.map(link)}
          </nav>
        )}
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
          {TOOL_CATEGORIES.map((c) => <li key={c.id}><a href={`#/tools/${c.tools[0].id}`}>{c.name} tools</a></li>)}
          <li><a href={`#/tools/${CALCULATORS.tools[0].id}`}>Calculators</a></li>
          <li><a href={`#/tools/${FITNESS.tools[0].id}`}>Fitness</a></li>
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
