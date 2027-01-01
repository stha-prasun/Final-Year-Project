import { useState } from 'react'
import type { FormEvent } from 'react'
import toast from 'react-hot-toast'
import Footer from '../components/shared/Footer.tsx'
import Mandala from '../components/shared/Mandala.tsx'
import Sidebar from '../components/shared/Sidebar.tsx'

const ALLOWED_SUFFIXES = ['localhost', 'local', 'test']

const normalizeHostname = (input: string) =>
  input
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/[/?#].*$/, '')
    .replace(/:\d+$/, '')
    .replace(/\.$/, '')

const validateHostname = (hostname: string) => {
  if (!hostname) return 'Enter a domain name.'
  if (hostname.length > 253) return 'That domain name is too long.'

  const labels = hostname.split('.')

  if (labels.length < 2) {
    return 'Use at least two parts, like examplesite.local.'
  }

  for (const label of labels) {
    if (label.length === 0) {
      return 'Each part needs at least one letter or number.'
    }
    if (label.length > 63) {
      return 'Each part can be up to 63 characters.'
    }
    if (!/^[a-z0-9-]+$/.test(label)) {
      return 'Use only letters, numbers and hyphens in each part.'
    }
    if (label.startsWith('-') || label.endsWith('-')) {
      return 'A part can’t start or end with a hyphen.'
    }
  }

  const suffix = labels[labels.length - 1]
  if (!ALLOWED_SUFFIXES.includes(suffix)) {
    return 'For now, domains must end in .local, .localhost or .test.'
  }

  return null
}

const formatConnectedOn = (date: Date | null) =>
  date
    ? date.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : ''

const Domain = () => {
  const [domain, setDomain] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [connectedDomain, setConnectedDomain] = useState<string | null>(null)
  const [connectedOn, setConnectedOn] = useState<Date | null>(null)

  const normalized = normalizeHostname(domain)
  const preview = normalized && normalized !== domain.trim() ? normalized : null

  const handleConnect = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const validationError = validateHostname(normalized)

    if (validationError) {
      setError(validationError)
      return
    }

    setConnectedDomain(normalized)
    setConnectedOn(new Date())
    setDomain('')
    setError(null)
    toast.success('Domain connected successfully')
  }

  const handleDisconnect = () => {
    if (!connectedDomain) return

    if (
      !window.confirm(
        `Disconnect “${connectedDomain}”? Your site will no longer be served at this address.`,
      )
    ) {
      return
    }

    setConnectedDomain(null)
    setConnectedOn(null)
    toast.success('Domain disconnected successfully')
  }

  return (
    <div className="flex min-h-screen flex-col bg-sage font-hind text-ink antialiased lg:flex-row">
      <Sidebar />

      <main className="flex min-w-0 flex-1 flex-col px-6 pt-8 pb-2 sm:px-10 lg:pt-12 lg:pb-2">
        <header>
          <h1 className="font-display text-5xl leading-tight sm:text-6xl">
            Custom domain
          </h1>
          <p className="mt-2 max-w-lg">
            Give your published site an address of its own.
          </p>
        </header>

        <section
          aria-label="Domain status"
          className="mt-8 flex flex-wrap items-start justify-between gap-4 border-2 border-ink bg-white px-6 py-5"
        >
          <div className="min-w-0">
            <p className="text-sm font-semibold">Current domain</p>
            <p className="break-all font-display text-3xl leading-tight">
              {connectedDomain ?? 'Not connected'}
            </p>
            <p className="mt-1 text-sm">
              {connectedDomain
                ? `Connected on ${formatConnectedOn(connectedOn)}. Your published site is served at this address.`
                : 'Connect a domain below to serve your published site at your own address.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span
              className={
                connectedDomain
                  ? 'w-fit bg-ink px-2.5 py-0.5 text-sm font-semibold text-marker'
                  : 'w-fit border-2 border-ink px-2 py-px text-sm font-semibold'
              }
            >
              {connectedDomain ? 'Connected' : 'Not connected'}
            </span>

            {connectedDomain ? (
              <>
                <a
                  href={`http://${connectedDomain}`}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold underline underline-offset-2"
                >
                  Open site
                </a>
                <button
                  type="button"
                  onClick={handleDisconnect}
                  className="btn btn-danger btn-sm"
                >
                  Disconnect
                </button>
              </>
            ) : null}
          </div>
        </section>

        <div className="mt-6 grid gap-6 xl:grid-cols-2">
          <section aria-labelledby="connect-h" className="bg-blush p-6 sm:p-8">
            <h2 id="connect-h" className="font-display text-3xl leading-tight">
              {connectedDomain ? 'Change your domain' : 'Connect your domain'}
            </h2>
            <p className="mt-2">
              {connectedDomain
                ? 'Enter a different domain to replace the one above.'
                : 'Enter the domain you want to use for your site. You can paste a full link and we’ll tidy it up.'}
            </p>

            <form className="mt-6" onSubmit={handleConnect} noValidate>
              <label className="block text-sm font-semibold">
                Domain name
                <input
                  type="text"
                  value={domain}
                  onChange={(event) => {
                    setDomain(event.target.value)
                    if (error) setError(null)
                  }}
                  placeholder="examplesite.local"
                  autoComplete="off"
                  spellCheck={false}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? 'domain-error' : 'domain-help'}
                  className="mt-1.5 w-full border-2 border-ink/25 bg-white/60 px-3 py-2.5 text-base font-normal focus:border-ink focus:bg-white focus:outline-none"
                />
              </label>

              {error ? (
                <p
                  id="domain-error"
                  role="alert"
                  className="mt-1 text-sm font-semibold text-danger"
                >
                  {error}
                </p>
              ) : (
                <p id="domain-help" className="mt-1 text-sm">
                  {preview ? (
                    <>
                      Will be saved as{' '}
                      <span className="break-all font-semibold">{preview}</span>
                      .
                    </>
                  ) : (
                    'For now, domains need to end in .local, .localhost or .test.'
                  )}
                </p>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-4">
                <button type="submit" className="btn btn-pri">
                  {connectedDomain ? 'Update domain' : 'Connect domain'}
                </button>
              </div>
            </form>
          </section>

          <section
            aria-labelledby="own-h"
            className="relative overflow-hidden border-2 border-ink bg-paper p-6 sm:p-8"
          >
            <Mandala className="pointer-events-none absolute -bottom-24 -right-24 w-64" />
            <div className="relative max-w-xs">
              <p className="text-[0.65rem] font-bold uppercase tracking-[0.2em] text-ink/55">
                A place of your own
              </p>
              <h2
                id="own-h"
                className="mt-2 font-display text-3xl leading-tight"
              >
                Your site deserves its own address.
              </h2>
              <p className="mt-2">
                Same pages, same content — just easier to remember and share.
              </p>
              <p
                lang="sa"
                className="mt-8 font-display text-4xl leading-none text-ink/30"
              >
                स्वगृहम्
              </p>
            </div>
          </section>
        </div>

        <Footer />
      </main>
    </div>
  )
}

export default Domain
