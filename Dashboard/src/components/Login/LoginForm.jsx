import { useState } from 'react'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const LoginForm = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (!EMAIL_PATTERN.test(email.trim())) {
      setError('Enter a valid email address, like you@company.com.')
      return
    }

    if (password.length < 8) {
      setError('Your password must be at least 8 characters.')
      return
    }

    setSubmitting(true)

    try {
      // TODO: replace this with the real authentication request.
      await new Promise((resolve) => setTimeout(resolve, 800))
      console.log('Signed in as', email.trim())
    } catch {
      setError('Something went wrong. Try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <h1 className="text-4xl font-bold leading-tight">Sign in</h1>
      <p className="mt-2">Open your sites and content.</p>

      <form onSubmit={handleSubmit} className="mt-10 space-y-7" noValidate>
        {error && (
          <div
            role="alert"
            aria-live="polite"
            className="border-l-4 border-[#8A1C1C] bg-white/50 px-3 py-2 text-sm text-[#8A1C1C]"
          >
            {error}
          </div>
        )}

        <div>
          <label htmlFor="email" className="block text-sm font-semibold">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            className="mt-1 w-full border-0 border-b-2 border-ink/40 bg-transparent px-0 py-2.5 text-base placeholder:text-ink/50 focus:border-ink focus:bg-white/40 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-semibold">
            Password
          </label>
          <div className="relative mt-1">
            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="At least 8 characters"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              className="w-full border-0 border-b-2 border-ink/40 bg-transparent px-0 py-2.5 pr-14 text-base placeholder:text-ink/50 focus:border-ink focus:bg-white/40 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((current) => !current)}
              aria-controls="password"
              aria-pressed={showPassword}
              className="absolute inset-y-0 right-0 flex items-center px-1 text-sm font-semibold underline underline-offset-2 focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink"
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full border-2 border-ink bg-marker px-4 py-3.5 text-base font-semibold text-ink transition hover:bg-ink hover:text-marker focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:opacity-60"
        >
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </>
  )
}

export default LoginForm
