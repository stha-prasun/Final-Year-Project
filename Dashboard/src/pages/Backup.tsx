import Footer from '../components/shared/Footer.tsx'
import Mandala from '../components/shared/Mandala.tsx'
import Sidebar from '../components/shared/Sidebar.tsx'

const INCLUDED = [
  { id: 'pages', name: 'Pages', detail: '5 pages' },
  { id: 'content', name: 'Content', detail: '2 content types, 12 entries' },
  { id: 'navbar', name: 'Navbar', detail: '5 menu items' },
]

const Backup = () => {
  return (
    <div className="flex min-h-screen flex-col bg-sage font-hind text-ink antialiased lg:flex-row">
      <Sidebar />

      <main className="flex min-w-0 flex-1 flex-col px-6 pt-8 pb-2 sm:px-10 lg:pt-12 lg:pb-2">
        <header>
          <h1 className="font-display text-5xl leading-tight sm:text-6xl">
            Backup and restore
          </h1>
          <p className="mt-2 max-w-lg">
            Keep a copy of your site in one file, and bring it back whenever you
            need it.
          </p>
        </header>

        <section
          aria-label="Backup status"
          className="mt-8 border-2 border-ink bg-white px-6 py-5"
        >
          <div>
            <p className="text-sm font-semibold">Last backup</p>
            <p className="font-display text-3xl leading-tight">Never</p>
            <p className="mt-1 text-sm">
              You haven&rsquo;t made a backup yet. It&rsquo;s a good idea to
              make one before big changes.
            </p>
          </div>
        </section>

        <div className="mt-6 grid gap-6 xl:grid-cols-2">
          <section aria-labelledby="backup-h" className="bg-blush p-6 sm:p-8">
            <h2 id="backup-h" className="font-display text-3xl leading-tight">
              Back up your site
            </h2>
            <p className="mt-2">
              You get one file with everything you tick below. Keep it somewhere
              safe, like your computer or a cloud drive.
            </p>

            <ul className="mt-5 border-t-2 border-ink/20">
              {INCLUDED.map((part) => (
                <li
                  key={part.id}
                  className="flex items-start gap-3 border-b-2 border-ink/20 py-3"
                >
                  <input
                    type="checkbox"
                    id={`inc-${part.id}`}
                    defaultChecked
                    className="mt-1 h-5 w-5 shrink-0 accent-ink"
                  />
                  <label htmlFor={`inc-${part.id}`} className="min-w-0 flex-1">
                    <span className="block font-semibold">{part.name}</span>
                    <span className="text-sm">{part.detail}</span>
                  </label>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              <button type="button" className="btn btn-pri">
                Download backup
              </button>
              <span className="text-sm">About 1.2 MB</span>
            </div>
          </section>

          <section
            aria-labelledby="restore-h"
            className="border-2 border-ink bg-white p-6 sm:p-8"
          >
            <h2 id="restore-h" className="font-display text-3xl leading-tight">
              Restore from a backup
            </h2>
            <p className="mt-2">
              Choose a backup file you made earlier. You&rsquo;ll see
              what&rsquo;s inside before anything changes.
            </p>

            <div className="relative mt-5 overflow-hidden border-2 border-dashed border-ink px-6 py-10 text-center">
              <Mandala className="pointer-events-none absolute -bottom-20 -right-20 w-52" />
              <div className="relative">
                <p className="font-semibold">Drop a backup file here</p>
                <p className="my-1 text-sm">or</p>
                <label className="btn btn-dark inline-block cursor-pointer focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ink">
                  Choose a file
                  <input
                    type="file"
                    accept=".json,application/json"
                    className="sr-only"
                  />
                </label>
              </div>
            </div>
          </section>
        </div>

        <Footer />
      </main>
    </div>
  )
}

export default Backup
