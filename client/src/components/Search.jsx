import { useEffect, useRef, useState } from 'react'
import { FiSearch } from 'react-icons/fi'
import { searchTools } from '../lib/finder.js'
import { TOOLS, categoryOf } from '../tools/registry.js'

// A search button in the header. Also opens with "/" or Ctrl+K.
export default function Search() {
  const dialog = useRef(null)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const found = searchTools(TOOLS, query)

  const open = () => {
    if (dialog.current.open) return
    setQuery('')
    setActive(0)
    dialog.current.showModal()
  }
  const close = () => dialog.current.close()

  useEffect(() => {
    const key = (e) => {
      const typing = e.target.closest?.('input, textarea, select, [contenteditable]')
      if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && !typing)) {
        e.preventDefault()
        open()
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])

  const go = (tool) => {
    close()
    window.location.hash = `/tools/${tool.id}`
  }

  const move = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      const step = e.key === 'ArrowDown' ? 1 : -1
      if (found.length) setActive((active + step + found.length) % found.length)
    }
    if (e.key === 'Enter' && found[active]) {
      e.preventDefault()
      go(found[active])
    }
  }

  useEffect(() => {
    document.getElementById(`search-${found[active]?.id}`)?.scrollIntoView({ block: 'nearest' })
  }, [active])

  return (
    <>
      <button type="button" onClick={open} aria-label="Search tools" title="Search tools (Ctrl+K)" className="grid size-10 cursor-pointer place-items-center rounded-full border border-line text-lg hover:border-ink">
        <FiSearch aria-hidden />
      </button>
      <dialog
        ref={dialog}
        aria-label="Search tools"
        // A click on the dimmed area around the box closes it.
        onClick={(e) => e.target === dialog.current && close()}
        className="mx-auto mt-24 w-[min(92vw,34rem)] rounded-3xl border border-line bg-surface p-0 text-ink shadow-2xl backdrop:bg-black/50"
      >
        <div className="p-4">
          <input
            autoFocus
            className="input"
            role="combobox"
            aria-expanded="true"
            aria-controls="search-results"
            aria-activedescendant={found[active] ? `search-${found[active].id}` : undefined}
            aria-label="Search tools"
            placeholder='Try "compress" or "bill"'
            value={query}
            onChange={(e) => { setQuery(e.target.value); setActive(0) }}
            onKeyDown={move}
          />
          <ul id="search-results" role="listbox" className="mt-3 max-h-[50vh] overflow-y-auto">
            {found.map((tool, i) => (
              <li key={tool.id} id={`search-${tool.id}`} role="option" aria-selected={i === active} onClick={() => go(tool)} onPointerMove={() => setActive(i)} className={`flex cursor-pointer items-center gap-3 rounded-2xl px-3 py-2.5 ${i === active ? 'bg-paper' : ''}`}>
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent text-brand"><tool.icon aria-hidden /></span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold">{tool.name}</span>
                  <span className="block truncate text-xs text-mute">{tool.text}</span>
                </span>
                <span className="hidden text-xs text-mute sm:block">{categoryOf(tool.id).name}</span>
              </li>
            ))}
          </ul>
          {!found.length && <p className="px-3 py-6 text-center text-sm text-mute">No tool matches "{query}". <a href="#/contact" onClick={close} className="font-bold underline">Ask us for it</a></p>}
        </div>
      </dialog>
    </>
  )
}
