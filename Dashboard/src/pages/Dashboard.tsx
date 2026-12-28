import { Link } from 'react-router-dom'
import ContinueCard from '../components/Dashboard/ContinueCard.tsx'
import Footer from '../components/shared/Footer.tsx'
import Sidebar from '../components/shared/Sidebar.tsx'

const PAGES = [
  { name: 'Home', status: 'Published', edited: '2 days ago' },
  { name: 'Menu', status: 'Draft', edited: '2 hours ago' },
  { name: 'About', status: 'Draft', edited: '5 hours ago' },
  { name: 'Gallery', status: 'Draft', edited: 'Yesterday' },
  { name: 'Contact', status: 'Published', edited: '3 hours ago' },
]

const COLLECTIONS = [
  { name: 'Blog posts', count: '12 entries' },
  { name: 'Menu items', count: '34 entries' },
  { name: 'Team members', count: '6 entries' },
]

const Dashboard = () => {
  const today = new Date().toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })

  return (
    <div className="flex min-h-screen flex-col bg-sage font-hind text-ink antialiased lg:flex-row">
      <Sidebar />

      <main className="flex min-w-0 flex-1 flex-col px-6 pt-8 pb-2 sm:px-10 lg:pt-12 lg:pb-2">
        <header className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-sm font-medium">{today}</p>
            <h1 className="mt-1 font-display text-5xl leading-tight sm:text-6xl">
              Namaste, Prasun
            </h1>
            <p className="mt-2 max-w-md">
              Your pages and content, all in one place.
            </p>
          </div>
          <Link
            to="/pages"
            className="border-2 border-ink bg-marker px-5 py-3 font-semibold transition hover:bg-ink hover:text-marker focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            Add a page
          </Link>
        </header>

        <div className="mt-10 grid gap-10 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
          <div className="min-w-0 space-y-12">
            <ContinueCard />

            <section aria-labelledby="pages-h">
              <div className="flex items-baseline justify-between border-b-4 border-ink pb-2">
                <h2 id="pages-h" className="font-display text-2xl">
                  Pages
                </h2>
                <Link
                  to="/pages"
                  className="font-semibold underline underline-offset-2"
                >
                  See all pages
                </Link>
              </div>

              <div className="hidden gap-4 border-b-2 border-ink/20 py-2 text-sm font-semibold sm:grid sm:grid-cols-[1fr_7rem_7rem]">
                <span>Page</span>
                <span>Status</span>
                <span>Last edited</span>
              </div>

              <ul>
                {PAGES.map((page) => (
                  <li key={page.name}>
                    <a
                      href="#"
                      className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b-2 border-ink/20 py-4 hover:bg-white/30 sm:grid sm:grid-cols-[1fr_7rem_7rem]"
                    >
                      <span className="font-semibold">{page.name}</span>
                      <span
                        className={
                          page.status === 'Published'
                            ? 'w-fit bg-ink px-2.5 py-0.5 text-sm font-semibold text-marker'
                            : 'w-fit border-2 border-ink px-2 py-px text-sm font-semibold'
                        }
                      >
                        {page.status}
                      </span>
                      <span>{page.edited}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="collections-h">
              <div className="flex items-baseline justify-between border-b-4 border-ink pb-2">
                <h2 id="collections-h" className="font-display text-2xl">
                  Content collections
                </h2>
                <a
                  href="#"
                  className="font-semibold underline underline-offset-2"
                >
                  Open content
                </a>
              </div>

              <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {COLLECTIONS.map((collection) => (
                  <li key={collection.name}>
                    <a
                      href="#"
                      className="block border-2 border-ink p-4 transition hover:bg-marker focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                    >
                      <span className="block font-semibold">
                        {collection.name}
                      </span>
                      <span className="text-sm">{collection.count}</span>
                    </a>
                  </li>
                ))}
                <li>
                  <a
                    href="#"
                    className="block border-2 border-dashed border-ink p-4 transition hover:bg-marker focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                  >
                    <span className="block font-semibold">New collection</span>
                    <span className="text-sm">Define your own fields</span>
                  </a>
                </li>
              </ul>
            </section>
          </div>

          <div className="min-w-0 space-y-12">
            <section
              aria-labelledby="attention-h"
              className="bg-ink p-6 text-sage"
            >
              <h2
                id="attention-h"
                className="font-display text-2xl text-marker"
              >
                Needs your attention
              </h2>
              <ul className="mt-4">
                <li className="border-t border-sage/30 py-4">
                  <p className="font-semibold text-white">
                    3 pages are still drafts
                  </p>
                  <p className="text-sm">Menu, About, Gallery</p>
                  <a
                    href="#"
                    className="mt-1 inline-block font-semibold text-marker underline underline-offset-2"
                  >
                    Review drafts
                  </a>
                </li>
                <li className="border-t border-sage/30 py-4">
                  <p className="font-semibold text-white">
                    Aarav asked to edit Menu items
                  </p>
                  <p className="text-sm">He needs access to the collection.</p>
                  <a
                    href="#"
                    className="mt-1 inline-block font-semibold text-marker underline underline-offset-2"
                  >
                    Manage access
                  </a>
                </li>
              </ul>
            </section>

            <section aria-labelledby="activity-h">
              <div className="border-b-4 border-ink pb-2">
                <h2 id="activity-h" className="font-display text-2xl">
                  Recent activity
                </h2>
              </div>
              <ul>
                <li className="flex gap-3 border-b-2 border-ink/20 py-3">
                  <span
                    className="mt-2 h-2 w-2 shrink-0 rotate-45 bg-ink"
                    aria-hidden="true"
                  />
                  <p className="flex-1">
                    <span className="font-semibold">Aarav</span> edited “Winter
                    menu” in Blog posts
                  </p>
                  <time className="shrink-0 text-sm">1h ago</time>
                </li>
                <li className="flex gap-3 border-b-2 border-ink/20 py-3">
                  <span
                    className="mt-2 h-2 w-2 shrink-0 rotate-45 bg-ink"
                    aria-hidden="true"
                  />
                  <p className="flex-1">
                    <span className="font-semibold">You</span> published the
                    Contact page
                  </p>
                  <time className="shrink-0 text-sm">3h ago</time>
                </li>
                <li className="flex gap-3 border-b-2 border-ink/20 py-3">
                  <span
                    className="mt-2 h-2 w-2 shrink-0 rotate-45 bg-ink"
                    aria-hidden="true"
                  />
                  <p className="flex-1">
                    <span className="font-semibold">Meera</span> added 4 items
                    to Menu items
                  </p>
                  <time className="shrink-0 text-sm">Yesterday</time>
                </li>
                <li className="flex gap-3 py-3">
                  <span
                    className="mt-2 h-2 w-2 shrink-0 rotate-45 bg-ink"
                    aria-hidden="true"
                  />
                  <p className="flex-1">Your contact form got 7 new messages</p>
                  <time className="shrink-0 text-sm">Yesterday</time>
                </li>
              </ul>
            </section>
          </div>
        </div>

        <Footer />
      </main>
    </div>
  )
}

export default Dashboard
