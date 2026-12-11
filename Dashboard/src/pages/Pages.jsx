import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import CreatePageModal from '../components/Pages/CreatePageModal.jsx'
import Mandala from '../components/shared/Mandala.jsx'
import Sidebar from '../components/shared/Sidebar.jsx'

const INITIAL_PAGES = [
  {
    id: 'home',
    title: 'Home',
    slug: '/',
    description: 'The front door of the site.',
    metaTitle: 'Home',
    metaDescription: '',
    status: 'published',
    noindex: false,
  },
]

let pagesCache = INITIAL_PAGES

const Pages = () => {
  const navigate = useNavigate()
  const [pages, setPages] = useState(pagesCache)
  const [creating, setCreating] = useState(false)

  const commit = (next) => {
    pagesCache = next
    setPages(next)
  }

  const handleCreate = (metadata) => {
    const page = {
      id: `page-${Date.now()}`,
      ...metadata,
    }

    commit([page, ...pages])
    setCreating(false)
    navigate('/page-builder')
  }

  const handleDelete = (page) => {
    if (!window.confirm(`Delete “${page.title}”? This can’t be undone.`)) {
      return
    }

    commit(pages.filter((item) => item.id !== page.id))
    toast.success('Page deleted')
  }

  const countText =
    pages.length === 0
      ? 'You haven’t made any pages yet.'
      : pages.length === 1
        ? 'You have 1 page.'
        : `You have ${pages.length} pages.`

  return (
    <div className="flex min-h-screen flex-col bg-sage font-hind text-ink antialiased lg:flex-row">
      <Sidebar />

      <main className="min-w-0 flex-1 px-6 py-8 sm:px-10 lg:py-12">
        <header className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h1 className="font-display text-5xl leading-tight sm:text-6xl">
              Pages
            </h1>
            <p role="status" className="mt-2">
              {countText}
            </p>
          </div>

          {pages.length > 0 ? (
            <button
              type="button"
              onClick={() => setCreating(true)}
              className="border-2 border-ink bg-marker px-5 py-3 font-semibold transition hover:bg-ink hover:text-marker focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              Create new page
            </button>
          ) : null}
        </header>

        {pages.length === 0 ? (
          <section className="relative mt-10 overflow-hidden bg-blush p-8 sm:p-10">
            <Mandala className="pointer-events-none absolute -bottom-24 -right-24 w-72" />
            <div className="relative max-w-md">
              <h2 className="font-display text-3xl leading-tight">
                No pages yet
              </h2>
              <p className="mt-2">Every page you make will show up here.</p>
              <button
                type="button"
                onClick={() => setCreating(true)}
                className="mt-6 border-2 border-ink bg-ink px-5 py-3 font-semibold text-marker transition hover:bg-marker hover:text-ink focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                Create your first page
              </button>
            </div>
          </section>
        ) : (
          <ul className="mt-10 grid gap-6 sm:grid-cols-2 2xl:grid-cols-3">
            {pages.map((page) => (
              <li key={page.id} className="flex flex-col bg-blush p-4">
                <Link
                  to="/page-builder"
                  aria-label={`Edit ${page.title}`}
                  className="block focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                  <div className="relative grid aspect-[16/10] place-items-center overflow-hidden border-2 border-ink/10 bg-paper">
                    <span className="font-display text-6xl text-ink/20">
                      {(page.title || 'Page').charAt(0).toUpperCase()}
                    </span>
                    <span className="absolute bottom-2.5 right-3 text-[0.6rem] font-bold uppercase tracking-[0.2em] text-ink/35">
                      Page
                    </span>
                  </div>
                </Link>

                <h2 className="mt-4 truncate text-xl font-semibold">
                  {page.title}
                </h2>

                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
                  <Link
                    to="/page-builder"
                    className="border-2 border-ink bg-ink px-4 py-1.5 font-semibold text-marker transition hover:bg-marker hover:text-ink focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                  >
                    Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(page)}
                    className="font-semibold text-[#8A1C1C] underline underline-offset-2 focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#8A1C1C]"
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>

      {creating ? (
        <CreatePageModal
          pages={pages}
          onClose={() => setCreating(false)}
          onCreate={handleCreate}
        />
      ) : null}
    </div>
  )
}

export default Pages
