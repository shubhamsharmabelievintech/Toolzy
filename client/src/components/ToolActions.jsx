import { useEffect, useState } from 'react'
import { FaWhatsapp } from 'react-icons/fa6'
import { FiCheck, FiLink, FiStar } from 'react-icons/fi'
import { external } from './Company.jsx'

// Favourite and share buttons shown beside a tool's title.
export default function ToolActions({ tool, favourite, onFavourite }) {
  const [note, setNote] = useState('')
  // Only the link to the tool is shared, never a file or anything typed.
  const url = `${window.location.origin}${window.location.pathname}#/tools/${tool.id}`
  const message = `${tool.name} - free tool by BelievInTech: ${url}`

  useEffect(() => setNote(''), [tool.id])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setNote('Link copied')
    } catch {
      setNote(`Copy this link: ${url}`)
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" className="chip flex items-center gap-2" aria-pressed={favourite} onClick={onFavourite}>
        <FiStar className={favourite ? 'fill-amber-400 text-amber-500' : ''} aria-hidden /> {favourite ? 'Favourite' : 'Add to favourites'}
      </button>
      <a className="chip flex items-center gap-2" href={`https://wa.me/?text=${encodeURIComponent(message)}`} {...external}>
        <FaWhatsapp aria-hidden /> Share
      </a>
      <button type="button" className="chip flex items-center gap-2" onClick={copy}>
        {note === 'Link copied' ? <FiCheck aria-hidden /> : <FiLink aria-hidden />} Copy link
      </button>
      <span role="status" className="text-xs font-bold break-all">{note}</span>
    </div>
  )
}
