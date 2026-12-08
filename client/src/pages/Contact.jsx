import { useState } from 'react'
import { ContactDetails, SocialLinks } from '../components/Company.jsx'

const EMPTY = { name: '', email: '', subject: '', message: '' }

export default function Contact() {
  const [form, setForm] = useState(EMPTY)
  const [state, setState] = useState({ status: 'idle', error: '' })

  const field = (name) => ({ id: name, name, value: form[name], className: 'input', onChange: (e) => setForm({ ...form, [name]: e.target.value }) })

  const submit = async (e) => {
    e.preventDefault()
    setState({ status: 'sending', error: '' })
    try {
      const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || 'Could not send your message. Please try again.')
      }
      setForm(EMPTY)
      setState({ status: 'sent', error: '' })
    } catch (err) {
      setState({ status: 'idle', error: err instanceof TypeError ? 'No connection to the server. Please try again.' : err.message })
    }
  }

  return (
    <div className="grid items-start gap-10 py-14 lg:grid-cols-2">
      <div>
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">Contact us</h1>
        <p className="mt-4 text-lg text-mute">Found a bug, want a new tool, or have a project in mind? Send us a message.</p>
        <div className="card mt-8">
          <h2 className="mb-4 text-lg font-extrabold">Reach us directly</h2>
          <ContactDetails />
          <div className="mt-5"><SocialLinks className="border-line text-brand dark:text-accent" /></div>
        </div>
      </div>
      <form onSubmit={submit} className="card space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label" htmlFor="name">Name</label><input {...field('name')} required maxLength={80} autoComplete="name" /></div>
          <div><label className="label" htmlFor="email">Email</label><input {...field('email')} type="email" required maxLength={120} autoComplete="email" /></div>
        </div>
        <div><label className="label" htmlFor="subject">Subject</label><input {...field('subject')} maxLength={120} /></div>
        <div><label className="label" htmlFor="message">Message</label><textarea {...field('message')} required maxLength={3000} rows={6} /></div>
        {state.error && <p role="alert" className="text-sm font-semibold text-red-700">{state.error}</p>}
        {state.status === 'sent' && <p role="status" className="text-sm font-bold">Thank you! Your message has been received.</p>}
        <button className="btn-primary w-full" disabled={state.status === 'sending'}>{state.status === 'sending' ? 'Sending…' : 'Send message'}</button>
      </form>
    </div>
  )
}
