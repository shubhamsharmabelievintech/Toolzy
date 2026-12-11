import { ServiceChips, SocialLinks, external } from '../components/Company.jsx'
import { COMPANY, STATS } from '../lib/company.js'

function Page({ title, intro, children }) {
  return (
    <article className="mx-auto max-w-3xl py-14">
      <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">{title}</h1>
      <p className="mt-4 text-lg text-mute">{intro}</p>
      <div className="mt-10 space-y-4">{children}</div>
    </article>
  )
}

const Block = ({ title, children }) => (
  <section className="card">
    <h2 className="text-xl font-extrabold">{title}</h2>
    <p className="mt-2 leading-7 text-mute">{children}</p>
  </section>
)

export function About() {
  return (
    <Page title="About us" intro="Believ-In Technologies is a web design and development company in Gurgaon. This toolkit is our answer to file tools that make you upload, wait, sign up and pay.">
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {STATS.map(([value, name]) => (
          <div key={name} className="card flex flex-col-reverse text-center">
            <dt className="text-sm text-mute">{name}</dt>
            <dd className="text-2xl font-extrabold text-brand dark:text-accent">{value}</dd>
          </div>
        ))}
      </dl>
      <Block title="Our idea">Your computer and phone are powerful enough to handle everyday file work. So the tools run on your device, and your documents and photos stay private.</Block>
      <Block title="What you get">An image compressor with exact size targets, an image converter, an image editor, a PDF toolkit, an Excel converter, a video compressor, a passport photo and signature maker, a background remover, a QR code generator, a GST invoice maker, a certificate maker, a marriage biodata maker, an invitation card maker, an ID card print layout, everyday calculators and fitness calculators, all in one place.</Block>
      <Block title="What we promise">No forced signup, no watermark on your files, and honest messages when something is not supported.</Block>
      <section className="card">
        <h2 className="mb-4 text-xl font-extrabold">What we build</h2>
        <ServiceChips />
      </section>
      <section className="card">
        <h2 className="mb-4 text-xl font-extrabold">Follow us</h2>
        <SocialLinks className="border-line text-brand dark:text-accent" />
      </section>
      <div className="flex flex-wrap gap-3">
        <a href="#/contact" className="btn-primary">Talk to us</a>
        <a href={COMPANY.website} {...external} className="btn-ghost">Visit our website</a>
      </div>
    </Page>
  )
}

const FAQS = [
  ['Are my files uploaded anywhere?', 'No. Compression, conversion and editing all happen in your browser.'],
  ['Can I paste a screenshot?', 'Yes. Open an image tool, or the home page, and press Ctrl+V (Cmd+V on a Mac).'],
  ['How do I find a tool quickly?', 'Press Ctrl+K or the search button at the top. You can also star a tool to keep it on the home page.'],
  ['Is it free?', 'Yes. There is no signup and no watermark.'],
  ['How do I get a photo under a certain size?', 'Open the Image Compressor, choose "Target size" and enter the limit in KB. The photo may be scaled down to fit.'],
  ['Why is video compression slow?', 'It runs on your own processor. A lower resolution and shorter clips finish much faster.'],
  ['Why does the video tool download something first?', 'It loads a video engine of about 32 MB. Your browser can cache it for next time.'],
  ['Are the passport and form sizes official?', 'They are common values to start from. Rules differ between exams and countries, so check the official notification and change the pixels or KB if needed.'],
  ['Why did the background remover miss some parts?', 'It is trained for photos of people. A plain background and good light give the best result.'],
  ['Can I convert PDF to Word?', 'Not yet. The PDF Toolkit currently does images to PDF, PDF to images, merging and page extraction.'],
]

export function Faq() {
  return (
    <Page title="Questions" intro="Short answers to the things people ask most.">
      {FAQS.map(([q, a]) => (
        <details key={q} className="card">
          <summary className="cursor-pointer font-extrabold">{q}</summary>
          <p className="mt-3 text-mute">{a}</p>
        </details>
      ))}
    </Page>
  )
}

export function Privacy() {
  return (
    <Page title="Privacy" intro="What stays on your device, and what we store.">
      <Block title="Your files">Files you open in the tools are processed in your browser and are not sent to our server.</Block>
      <Block title="Marriage biodata">The details and photos you add are saved in your browser so the form is not lost. They are not sent to us. Use "Clear all details" to remove them, especially on a shared computer.</Block>
      <Block title="Invitation maker">The details and photos of your invitation are saved in your browser so the card is not lost. They are not sent to us. Use "Clear all details" to remove them.</Block>
      <Block title="Certificate maker">Your certificate design, logo, stamp, signer names and signatures are saved in your browser so you can reuse them. The names of the people receiving certificates are not saved. Use "Clear saved design" to remove them, especially on a shared computer.</Block>
      <Block title="Invoice maker">Your business details, logo, signature and last invoice number are saved in your browser so you do not have to type them again. Customer details and items are not saved. Use "Clear saved details" to remove them, especially on a shared computer.</Block>
      <Block title="Saved in your browser">Your theme, favourite tools and recently used tools are remembered on your device only.</Block>
      <Block title="Usage counter">When a task finishes, we add one to a counter for that tool. No file, file name or personal detail is included.</Block>
      <Block title="Contact form">If you write to us, we store your name, email, subject and message so we can reply. You can ask us to delete them through the same form.</Block>
      <Block title="Server logs">Like most websites, our server and hosting provider may process your IP address to deliver pages and block abuse.</Block>
    </Page>
  )
}
