import Mandala from '../shared/Mandala.jsx'

const ContinueCard = () => {
  return (
    <section
      aria-labelledby="continue-h"
      className="relative overflow-hidden bg-blush p-6 sm:p-8"
    >
      <Mandala className="pointer-events-none absolute -bottom-24 -right-24 w-72" />

      <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
        <div
          className="hidden w-44 shrink-0 border-2 border-ink bg-white p-2 sm:block"
          aria-hidden="true"
        >
          <div className="h-2 w-1/3 bg-ink" />
          <div className="mt-2 h-14 bg-sage" />
          <div className="mt-2 h-2 w-3/4 bg-ink/70" />
          <div className="mt-1 h-2 w-1/2 bg-ink/30" />
          <div className="mt-2 grid grid-cols-3 gap-1">
            <div className="h-8 bg-marker" />
            <div className="h-8 bg-blush" />
            <div className="h-8 bg-sage" />
          </div>
        </div>

        <div>
          <h2 id="continue-h" className="font-display text-3xl leading-tight">
            Pick up where you left off
          </h2>
          <p className="mt-2 text-lg font-semibold">your site</p>
          <p className="max-w-sm">
            You last edited your site 2 hours ago. Jump back into the editor or
            update your content.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a
              href="#"
              className="border-2 border-ink bg-ink px-4 py-2.5 font-semibold text-marker transition hover:bg-marker hover:text-ink focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              Open editor
            </a>
            <a
              href="#"
              className="border-2 border-ink px-4 py-2.5 font-semibold transition hover:bg-marker focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              Edit content
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

export default ContinueCard
