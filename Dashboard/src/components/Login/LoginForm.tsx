import { useState } from 'react'
import type { FormEvent } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'
import { useAppDispatch } from '../../redux/hooks'
import { setLoggedInUser } from '../../redux/slices/userSlice'
import { Link, useNavigate } from 'react-router-dom'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const LoginForm = () => {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const API_ENDPOINT = import.meta.env.VITE_API_ENDPOINT

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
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

    try {
      const res = await axios.post(
        `${API_ENDPOINT}/auth/login`,
        { email: email.trim(), password },
        {
          headers: { 'Content-Type': 'application/json' },
          withCredentials: true,
        },
      )

      if (res.data.success) {
        setPassword('')
        toast.success(res.data.message)
        dispatch(setLoggedInUser(res.data.loggedInUser))
        navigate('/dashboard')
      }
    } catch (error) {
      toast.error(
        axios.isAxiosError(error)
          ? error.response?.data?.message
          : 'Login failed',
      )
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

        <div className="flex justify-end">
          <Link
            to="/forgot-password"
            className="text-sm font-semibold underline underline-offset-2"
          >
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          className="w-full border-2 border-ink bg-marker px-4 py-3.5 text-base font-semibold text-ink transition hover:bg-ink hover:text-marker focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          Sign in
        </button>
      </form>

      <p className="mt-6 text-sm">
        New here?{' '}
        <Link
          to="/register"
          className="font-semibold underline underline-offset-2"
        >
          Create account
        </Link>
      </p>
    </>
  )
}

export default LoginForm
