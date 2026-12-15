import BrandPanel from '../components/Login/BrandPanel.tsx'
import ResetPasswordForm from '../components/Login/ResetPasswordForm.tsx'

const ResetPassword = () => {
  return (
    <div className="min-h-screen bg-blush font-sans text-ink antialiased lg:flex">
      <BrandPanel />

      <div
        className="border-band hidden w-7 shrink-0 lg:block"
        aria-hidden="true"
      />

      <main className="flex items-center justify-center px-6 py-12 sm:px-12 lg:w-[30rem] lg:shrink-0">
        <div className="w-full max-w-sm">
          <ResetPasswordForm />
        </div>
      </main>
    </div>
  )
}

export default ResetPassword
