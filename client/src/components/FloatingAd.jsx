import { useEffect, useRef, useState } from 'react'
import { FiX } from 'react-icons/fi'
import { ADS } from '../lib/ads.js'

const SCROLL_PX = 400
// After closing, the popup stays away this long, so the page can still be used.
const GAP_MS = 20000
const SWAP_MS = 12000
const SQUARES = ['squareOne', 'squareTwo']

// A square ad that pops up when the visitor scrolls. Closing it parks a small copy at
// the bottom left, where the square ads take turns. Scrolling later pops it up again.
export default function FloatingAd() {
  // 'waiting' (not shown yet), 'popup', 'docked' or 'closed' (small copy removed).
  const [stage, setStage] = useState('waiting')
  const [turn, setTurn] = useState(0)
  const closedAt = useRef(0)
  const dialog = useRef(null)
  const ads = SQUARES.map((id) => ADS[id]).filter((ad) => ad.image)

  const close = (next) => {
    closedAt.current = Date.now()
    setStage(next)
  }

  useEffect(() => {
    if (stage === 'popup' || !ads.length) return
    const check = () => {
      // Never interrupt someone who is typing in a tool.
      const typing = document.activeElement?.matches('input, textarea, select')
      if (!typing && window.scrollY > SCROLL_PX && Date.now() - closedAt.current > GAP_MS) setStage('popup')
    }
    window.addEventListener('scroll', check, { passive: true })
    return () => window.removeEventListener('scroll', check)
  }, [stage, ads.length])

  useEffect(() => {
    if (stage === 'popup') dialog.current.showModal()
  }, [stage])

  useEffect(() => {
    if (stage !== 'docked' || ads.length < 2) return
    const timer = setInterval(() => setTurn((n) => n + 1), SWAP_MS)
    return () => clearInterval(timer)
  }, [stage, ads.length])

  if (!ads.length || stage === 'waiting' || stage === 'closed') return null
  const ad = ads[turn % ads.length]

  const picture = (
    <a href={ad.link} target="_blank" rel="sponsored noopener noreferrer" className="block aspect-square overflow-hidden rounded-2xl" onClick={() => stage === 'popup' && close('docked')}>
      <img src={ad.image} alt="Sponsored" className="size-full object-cover" />
    </a>
  )
  const closeClass = 'absolute -top-3 -right-3 grid cursor-pointer place-items-center rounded-full border border-line bg-surface text-ink shadow-lg'

  if (stage === 'popup') {
    return (
      <dialog ref={dialog} aria-label="Advertisement" onClose={() => close('docked')} onClick={(e) => e.target === dialog.current && close('docked')} className="m-auto overflow-visible bg-transparent p-0 backdrop:bg-black/55">
        <div className="relative w-[min(340px,84vw)]">
          {picture}
          <button type="button" autoFocus aria-label="Close advertisement" onClick={() => close('docked')} className={`${closeClass} size-9 text-lg`}><FiX aria-hidden /></button>
        </div>
      </dialog>
    )
  }

  return (
    <aside aria-label="Advertisement" className="fixed bottom-32 left-3 z-30 w-28 sm:bottom-24 sm:w-44">
      <div className="relative rounded-2xl shadow-2xl">
        {picture}
        <button type="button" aria-label="Remove advertisement" onClick={() => close('closed')} className={`${closeClass} size-7`}><FiX aria-hidden /></button>
      </div>
    </aside>
  )
}
