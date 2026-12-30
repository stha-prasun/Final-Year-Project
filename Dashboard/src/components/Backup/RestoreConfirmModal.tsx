import { useEffect, useRef } from 'react'

type RestoreConfirmModalProps = {
  fileName: string
  onCancel: () => void
  onConfirm: () => void
}

const RestoreConfirmModal = ({
  fileName,
  onCancel,
  onConfirm,
}: RestoreConfirmModalProps) => {
  const cancelRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    cancelRef.current?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel()
    }

    document.addEventListener('keydown', onKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [onCancel])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4">
      <div
        className="fixed inset-0 bg-ink/60 backdrop-blur-[2px]"
        onClick={onCancel}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="restore-confirm-title"
        aria-describedby="restore-confirm-description"
        className="relative max-h-[calc(100vh-2rem)] w-[min(32rem,100%)] overflow-y-auto border-2 border-ink bg-paper shadow-[8px_8px_0_#1F2B26]"
      >
        <header className="flex items-start justify-between gap-4 border-b-2 border-ink/20 px-6 py-5">
          <div>
            <p className="text-[0.65rem] font-bold uppercase tracking-[0.2em] text-ink/55">
              Restore backup
            </p>
            <h2
              id="restore-confirm-title"
              className="mt-1 font-display text-3xl leading-tight"
            >
              Restore this backup?
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="grid h-9 w-9 shrink-0 place-items-center border-2 border-ink/25 transition hover:border-ink hover:bg-white/50 focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            aria-label="Close"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              aria-hidden="true"
            >
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </header>

        <div className="px-6 py-5 text-sm">
          <p id="restore-confirm-description">
            This will replace all current pages, content, and navbar with the
            data from:
          </p>
          <p className="mt-3 break-all border-2 border-ink/20 bg-white px-3 py-2 font-semibold">
            {fileName}
          </p>
          <p className="mt-3 font-semibold text-danger">
            This action cannot be undone.
          </p>
        </div>

        <footer className="flex flex-wrap items-center justify-end gap-3 border-t-2 border-ink/20 px-6 py-4">
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            className="border-2 border-ink/30 px-4 py-2 font-semibold transition hover:border-ink hover:bg-white/50 focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            Cancel
          </button>
          <button type="button" onClick={onConfirm} className="btn btn-danger">
            Restore backup
          </button>
        </footer>
      </div>
    </div>
  )
}

export default RestoreConfirmModal
