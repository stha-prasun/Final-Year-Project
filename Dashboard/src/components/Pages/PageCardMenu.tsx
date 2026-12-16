import { useEffect, useRef, useState } from 'react'

type PageCardMenuProps = {
  pageTitle: string
  onEditDetails: () => void
  onDelete: () => void
}

const PageCardMenu = ({
  pageTitle,
  onEditDetails,
  onDelete,
}: PageCardMenuProps) => {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return

    const handlePointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-label={`More actions for ${pageTitle}`}
        aria-haspopup="menu"
        aria-expanded={open}
        className="grid h-9 w-9 place-items-center border-2 border-ink/20 bg-white/50 transition hover:border-ink hover:bg-white focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      >
        <svg
          width="4"
          height="18"
          viewBox="0 0 4 18"
          fill="currentColor"
          aria-hidden="true"
        >
          <circle cx="2" cy="2" r="1.7" />
          <circle cx="2" cy="9" r="1.7" />
          <circle cx="2" cy="16" r="1.7" />
        </svg>
      </button>

      {open ? (
        <div
          role="menu"
          aria-label={`Actions for ${pageTitle}`}
          className="absolute right-0 top-full z-20 mt-1 w-44 border border-ink/20 bg-paper"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false)
              onEditDetails()
            }}
            className="block w-full px-3 py-2 text-left text-sm font-semibold transition hover:bg-ink/5 focus:bg-ink/5 focus:outline-none"
          >
            Edit details
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false)
              onDelete()
            }}
            className="block w-full border-t border-ink/10 px-3 py-2 text-left text-sm font-semibold text-danger transition hover:bg-ink/5 focus:bg-ink/5 focus:outline-none"
          >
            Delete
          </button>
        </div>
      ) : null}
    </div>
  )
}

export default PageCardMenu
