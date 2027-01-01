import { Link, useLocation } from 'react-router-dom'

const NAV_ITEMS = [
  { label: 'Home', to: '/dashboard' },
  { label: 'Pages', to: '/pages', matches: ['/pages', '/page-builder'] },
  { label: 'Navbar', to: '/navbar' },
  { label: 'Content', to: '/content', matches: ['/content'] },
  { label: 'Backup', to: '/backup' },
  { label: 'Domain', to: '/domain' },
  { label: 'Settings' },
]

const activeClass =
  'nav-active flex items-center gap-3 whitespace-nowrap px-3 py-2 font-semibold text-marker'
const idleClass =
  'px-3 py-2 font-medium hover:text-white focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-marker'

const Sidebar = () => {
  const { pathname } = useLocation()

  return (
    <div className="flex flex-col lg:sticky lg:top-0 lg:h-screen lg:flex-row">
      <aside className="flex flex-col bg-ink text-sage lg:w-60">
        <div className="flex items-baseline gap-3 px-6 pt-6 lg:block lg:pt-8">
          <span
            lang="sa"
            className="font-display text-5xl leading-[1.25] text-marker lg:text-6xl"
          >
            त्वष्टा
          </span>
          <span className="text-sm font-semibold text-white lg:mt-1 lg:block">
            Tvashta
          </span>
        </div>

        <nav
          aria-label="Main"
          className="flex gap-1 overflow-x-auto px-4 py-4 lg:mt-6 lg:flex-1 lg:flex-col lg:overflow-visible lg:px-3"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = item.matches
              ? item.matches.some((path) => pathname.startsWith(path))
              : item.to === pathname
            const className = isActive ? activeClass : idleClass

            if (item.to) {
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  aria-current={isActive ? 'page' : undefined}
                  className={className}
                >
                  {item.label}
                </Link>
              )
            }

            return (
              <a key={item.label} href="#" className={className}>
                {item.label}
              </a>
            )
          })}
        </nav>

        <div className="hidden items-center gap-3 border-t border-sage/30 px-6 py-5 lg:flex">
          <span
            className="grid h-9 w-9 place-items-center bg-marker font-bold text-ink"
            aria-hidden="true"
          >
            P
          </span>
          <div className="leading-tight">
            <p className="font-semibold text-white">Prasun</p>
            <p className="text-sm">Owner</p>
          </div>
        </div>
      </aside>
      <div className="h-1.5 bg-marker lg:h-auto lg:w-1.5" aria-hidden="true" />
    </div>
  )
}

export default Sidebar
