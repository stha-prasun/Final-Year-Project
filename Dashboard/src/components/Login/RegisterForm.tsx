import { useState } from 'react'
import type { FormEvent } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'
import { Link, useNavigate } from 'react-router-dom'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const NAME_PATTERN = /^[\p{L}\p{M}]+(?:[ '\-.][\p{L}\p{M}]+)*$/u

const RegisterForm = () => {
  const navigate = useNavigate()
  const API_ENDPOINT = import.meta.env.VITE_API_ENDPOINT

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    const trimmedName = name.trim()

    if (!trimmedName) {
      setError('Enter your name.')
      return
    }

    if (/\d/.test(trimmedName)) {
      setError('Name must not contain numbers.')
      return
    }

    if (!NAME_PATTERN.test(trimmedName)) {
      setError(
        'Name may only include letters, spaces, hyphens, apostrophes, or periods.',
      )
      return
    }

    if (!EMAIL_PATTERN.test(email.trim())) {
      setError('Enter a valid email address, like you@company.com.')
      return
    }

    if (password.length < 8) {
      setError('Your password must be at least 8 characters.')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    try {
      const res = await axios.post(
        `${API_ENDPOINT}/auth/register`,
        { name: trimmedName, email: email.trim(), password },
        {
          headers: { 'Content-Type': 'application/json' },
          withCredentials: true,
        },
      )

      if (res.data.success) {
        setPassword('')
        setConfirmPassword('')
        toast.success(res.data.message)
        navigate('/')
      }
    } catch (error) {
      toast.error(
        axios.isAxiosError(error)
          ? error.response?.data?.message
          : 'Signup failed',
      )
    }
  }

  return (
    <>
      <h1 className="text-4xl font-bold leading-tight">Create account</h1>
      <p className="mt-2">Start building your sites and content.</p>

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
          <label htmlFor="name" className="block text-sm font-semibold">
            Name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Jane Doe"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            className="mt-1 w-full border-0 border-b-2 border-ink/40 bg-transparent px-0 py-2.5 text-base placeholder:text-ink/50 focus:border-ink focus:bg-white/40 focus:outline-none"
          />
        </div>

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
              autoComplete="new-password"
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

        <div>
          <label
            htmlFor="confirmPassword"
            className="block text-sm font-semibold"
          >
            Confirm password
          </label>
          <div className="relative mt-1">
            <input
              id="confirmPassword"
              name="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              required
              className="w-full border-0 border-b-2 border-ink/40 bg-transparent px-0 py-2.5 pr-14 text-base placeholder:text-ink/50 focus:border-ink focus:bg-white/40 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((current) => !current)}
              aria-controls="confirmPassword"
              aria-pressed={showConfirmPassword}
              className="absolute inset-y-0 right-0 flex items-center px-1 text-sm font-semibold underline underline-offset-2 focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink"
            >
              {showConfirmPassword ? 'Hide' : 'Show'}
            </button>
          </div>
        </div>

        <button
          type="submit"
          className="w-full border-2 border-ink bg-marker px-4 py-3.5 text-base font-semibold text-ink transition hover:bg-ink hover:text-marker focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          Create account
        </button>
      </form>

      <p className="mt-6 text-sm">
        Already have an account?{' '}
        <Link to="/" className="font-semibold underline underline-offset-2">
          Sign in
        </Link>
      </p>
    </>
  )
}

export default RegisterForm
