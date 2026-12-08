import { FaFacebookF, FaInstagram, FaLinkedinIn, FaWhatsapp, FaYoutube } from 'react-icons/fa6'
import { FiArrowUpRight, FiMail, FiMapPin, FiPhone } from 'react-icons/fi'
import { COMPANY, SERVICES } from '../lib/company.js'

const SOCIALS = [
  ['LinkedIn', FaLinkedinIn, 'https://www.linkedin.com/company/believintech/'],
  ['Instagram', FaInstagram, 'https://www.instagram.com/believ_in_tech/'],
  ['Facebook', FaFacebookF, 'https://www.facebook.com/BelievInTech/'],
  ['YouTube', FaYoutube, 'https://www.youtube.com/@believintechnologies'],
  ['WhatsApp', FaWhatsapp, COMPANY.whatsapp],
]

export const external = { target: '_blank', rel: 'noopener noreferrer' }

export function SocialLinks({ className = '' }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {SOCIALS.map(([name, Icon, href]) => (
        <li key={name}>
          <a href={href} {...external} aria-label={name} title={name} className={`grid size-10 place-items-center rounded-full border transition hover:bg-accent hover:text-brand ${className}`}><Icon aria-hidden /></a>
        </li>
      ))}
    </ul>
  )
}

export function ContactDetails({ className = '' }) {
  const rows = [
    [FiMail, <a href={`mailto:${COMPANY.email}`} className="hover:underline">{COMPANY.email}</a>],
    [FiPhone, <a href={COMPANY.phoneHref} className="hover:underline">{COMPANY.phone}</a>],
    [FiMapPin, <span>{COMPANY.address}</span>],
  ]
  return (
    <ul className={`space-y-3 ${className}`}>
      {rows.map(([Icon, content], i) => (
        <li key={i} className="flex items-start gap-3"><Icon className="mt-1 shrink-0" aria-hidden />{content}</li>
      ))}
    </ul>
  )
}

export function ServiceChips() {
  return (
    <ul className="flex flex-wrap gap-2">
      {SERVICES.map(([name, path]) => (
        <li key={name}><a href={`${COMPANY.website}${path}`} {...external} className="chip inline-block">{name}</a></li>
      ))}
    </ul>
  )
}

export function Services() {
  return (
    <div className="card">
      <h2 className="text-2xl font-extrabold tracking-tight">Need a website or an app?</h2>
      <p className="mb-5 mt-2 text-mute">These tools are built by BelievInTech. Our team can build your product too.</p>
      <ServiceChips />
      <a href={COMPANY.website} {...external} className="btn-primary mt-6">Visit believintech.com <FiArrowUpRight aria-hidden /></a>
    </div>
  )
}
