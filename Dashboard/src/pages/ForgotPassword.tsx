import BrandPanel from '../components/Login/BrandPanel.tsx'
import ForgotPasswordForm from '../components/Login/ForgotPasswordForm.tsx'

const ForgotPassword = () => {
  return (
    <div className="min-h-screen bg-blush font-sans text-ink antialiased lg:flex">
      <BrandPanel />

      <div
        className="border-band hidden w-7 shrink-0 lg:block"
        aria-hidden="true"
      />

      <main className="flex items-center justify-center px-6 py-12 sm:px-12 lg:w-[30rem] lg:shrink-0">
        <div className="w-full max-w-sm">
          <ForgotPasswordForm />
        </div>
      </main>
    </div>
  )
}

export default ForgotPassword
