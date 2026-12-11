import { useState } from 'react'
import { FiChevronDown, FiChevronUp } from 'react-icons/fi'
import { ADS, SIZES } from '../lib/ads.js'

const CLOSED = 'sticky-ad-closed'

// A banner that stays at the bottom of the screen. The arrow hides it for the rest of the visit.
export function StickyAd({ id }) {
  const [open, setOpen] = useState(() => sessionStorage.getItem(CLOSED) !== '1')
  const { image, mobileImage, link } = ADS[id]
  if (!image) return null

  const toggle = () => {
    sessionStorage.setItem(CLOSED, open ? '1' : '0')
    setOpen(!open)
  }
  const Arrow = open ? FiChevronDown : FiChevronUp

  return (
    <>
      {/* Room under the footer, so the ad never hides its last line. */}
      {open && <div aria-hidden className="h-[120px] bg-brand sm:h-[88px]" />}
      <aside aria-label="Advertisement" className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex flex-col items-center">
        <button type="button" onClick={toggle} aria-expanded={open} aria-label={open ? 'Hide advertisement' : 'Show advertisement'} className="pointer-events-auto flex h-6 cursor-pointer items-center gap-1.5 rounded-t-xl border border-b-0 border-line bg-surface px-4 text-[10px] font-bold uppercase tracking-widest text-mute">
          Ad <Arrow className="text-base" aria-hidden />
        </button>
        {open && (
          <div className="pointer-events-auto flex w-full justify-center border-t border-line bg-surface p-1.5 shadow-[0_-8px_24px_rgb(0_0_0/0.12)]">
            <a href={link} target="_blank" rel="sponsored noopener noreferrer" className="block h-[100px] w-full max-w-[320px] overflow-hidden rounded-xl sm:h-auto sm:max-w-[728px] sm:aspect-[970/90]">
              <picture>
                {mobileImage && <source media="(max-width: 639px)" srcSet={mobileImage} />}
                <img src={image} alt="Sponsored" className="size-full object-cover" />
              </picture>
            </a>
          </div>
        )}
      </aside>
    </>
  )
}

export default function AdSlot({ id, className = '' }) {
  const { shape, image, mobileImage, link } = ADS[id]
  if (!image && !import.meta.env.DEV) return null
  const { desktop, mobile } = SIZES[shape]
  const frame = shape === 'strip'
    ? 'mx-auto aspect-[300/160] w-full max-w-[300px] sm:max-w-[970px] sm:aspect-[970/120]'
    : shape === 'billboard'
    ? 'mx-auto aspect-[300/250] w-full max-w-[300px] sm:max-w-[970px] sm:aspect-[970/250]'
    : 'mx-auto h-[100px] w-full max-w-[320px] sm:h-auto sm:max-w-[970px] sm:aspect-[970/90]'

  return (
    <aside aria-label="Advertisement" className={className}>
      <p className="mb-1 text-center text-[10px] font-bold uppercase tracking-widest text-mute">Advertisement</p>
      {image ? (
        <a href={link} target="_blank" rel="sponsored noopener noreferrer" className={`block overflow-hidden ${shape === 'strip' ? '' : 'rounded-2xl'} ${frame}`}>
          <picture>
            {mobileImage && <source media="(max-width: 639px)" srcSet={mobileImage} />}
            <img src={image} alt="Sponsored" className="size-full object-cover" />
          </picture>
        </a>
      ) : (
        <div className={`grid place-items-center rounded-2xl border-2 border-dashed border-brand/30 bg-accent/15 p-2 text-center dark:border-accent/30 ${frame}`}>
          <p className="text-sm font-extrabold text-mute">
            Your ad here
            <span className="block text-xs font-semibold">
              {mobile ? <><span className="sm:hidden">{mobile.join(' × ')}</span><span className="hidden sm:inline">{desktop.join(' × ')}</span></> : desktop.join(' × ')}
            </span>
          </p>
        </div>
      )}
    </aside>
  )
}
