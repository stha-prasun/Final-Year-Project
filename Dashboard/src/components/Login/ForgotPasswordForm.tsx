import { useState } from 'react'
import type { FormEvent } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const ForgotPasswordForm = () => {
  const API_ENDPOINT = import.meta.env.VITE_API_ENDPOINT

  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    if (!EMAIL_PATTERN.test(email.trim())) {
      setError('Enter a valid email address, like you@company.com.')
      return
    }

    try {
      const res = await axios.post(
        `${API_ENDPOINT}/auth/forgot-password`,
        { email: email.trim() },
        {
          headers: { 'Content-Type': 'application/json' },
          withCredentials: true,
        },
      )

      if (res.data.success) {
        toast.success(res.data.message)
        setSent(true)
      }
    } catch (error) {
      toast.error(
        axios.isAxiosError(error)
          ? error.response?.data?.message
          : 'Could not send reset link',
      )
    }
  }

  return (
    <>
      <h1 className="text-4xl font-bold leading-tight">Forgot password</h1>
      <p className="mt-2">
        Enter your email and we will send you a link to reset it.
      </p>

      {sent ? (
        <div className="mt-10 space-y-7">
          <div
            role="status"
            aria-live="polite"
            className="border-l-4 border-ink bg-white/50 px-3 py-2 text-sm"
          >
            If an account exists for {email.trim()}, a reset link has been sent.
          </div>

          <Link
            to="/"
            className="block w-full border-2 border-ink bg-marker px-4 py-3.5 text-center text-base font-semibold text-ink transition hover:bg-ink hover:text-marker focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            Back to sign in
          </Link>
        </div>
      ) : (
        <>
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

            <button
              type="submit"
              className="w-full border-2 border-ink bg-marker px-4 py-3.5 text-base font-semibold text-ink transition hover:bg-ink hover:text-marker focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              Send reset link
            </button>
          </form>

          <p className="mt-6 text-sm">
            Remembered it?{' '}
            <Link to="/" className="font-semibold underline underline-offset-2">
              Sign in
            </Link>
          </p>
        </>
      )}
    </>
  )
}

export default ForgotPasswordForm
