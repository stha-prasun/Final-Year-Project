import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import type {
  PageCreateInput,
  PageListItem,
  PageStatus,
} from '../../redux/types'

const slugify = (value: unknown) =>
  String(value ?? '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

const FIELD =
  'mt-1.5 w-full border-2 border-ink/25 bg-white/60 px-3 py-2.5 text-base focus:border-ink focus:bg-white focus:outline-none'
const LABEL = 'block text-sm font-semibold'
const ERROR = 'mt-1 text-sm font-semibold text-danger'

type PageDetailsModalProps = {
  pages: PageListItem[]
  page?: PageListItem
  onClose: () => void
  onCreate?: (metadata: PageCreateInput) => void
  onUpdate?: (metadata: PageCreateInput) => void
}

type FormErrors = {
  title?: string
  slug?: string
}

const PageDetailsModal = ({
  pages,
  page,
  onClose,
  onCreate,
  onUpdate,
}: PageDetailsModalProps) => {
  const isEditing = Boolean(page)
  const [step, setStep] = useState(1)
  const [title, setTitle] = useState(page?.title ?? '')
  const [slug, setSlug] = useState((page?.slug ?? '').replace(/^\/+/, ''))
  const [slugTouched, setSlugTouched] = useState(isEditing)
  const [description, setDescription] = useState(page?.description ?? '')
  const [metaTitle, setMetaTitle] = useState(page?.metaTitle ?? '')
  const [metaDescription, setMetaDescription] = useState(
    page?.metaDescription ?? '',
  )
  const [status, setStatus] = useState<PageStatus>(page?.status ?? 'draft')
  const [noindex, setNoindex] = useState(page?.noindex ?? false)
  const [errors, setErrors] = useState<FormErrors>({})
  const titleRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    titleRef.current?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }

    document.addEventListener('keydown', onKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [onClose])

  const handleTitleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value
    setTitle(value)
    if (!slugTouched) setSlug(slugify(value))
    if (errors.title) setErrors((current) => ({ ...current, title: undefined }))
  }

  const handleSlugChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSlugTouched(true)
    setSlug(slugify(event.target.value))
    if (errors.slug) setErrors((current) => ({ ...current, slug: undefined }))
  }

  const targetSlug = '/' + slug.trim()
  const slugIsUsed = pages.some(
    (item) =>
      item.id !== page?.id &&
      (item.slug || '').toLowerCase() === targetSlug.toLowerCase(),
  )

  const validate = () => {
    const nextErrors: FormErrors = {}

    if (!title.trim()) nextErrors.title = 'Give your page a title.'
    if (slugIsUsed) nextErrors.slug = 'Another page already uses this slug.'

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const goNext = () => {
    if (!validate()) return

    if (!isEditing) {
      if (!metaTitle) setMetaTitle(title.trim())
      if (!metaDescription) setMetaDescription(description.trim())
    }
    setStep(2)
  }

  const handleSubmit = () => {
    if (!validate()) {
      setStep(1)
      return
    }

    const metadata: PageCreateInput = {
      title: title.trim(),
      slug: targetSlug,
      description: description.trim(),
      metaTitle: isEditing
        ? metaTitle.trim()
        : metaTitle.trim() || title.trim(),
      metaDescription: isEditing
        ? metaDescription.trim()
        : metaDescription.trim() || description.trim(),
      status,
      noindex,
    }

    if (isEditing) {
      onUpdate?.(metadata)
    } else {
      onCreate?.(metadata)
    }
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div
        className="fixed inset-0 bg-ink/60 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="page-details-title"
        className="relative mx-auto my-6 w-[min(38rem,92vw)] border-2 border-ink bg-blush shadow-[8px_8px_0_#1F2B26] sm:my-10"
      >
        <header className="flex items-start justify-between gap-4 border-b-2 border-ink/20 px-6 py-5">
          <div>
            <p className="text-[0.65rem] font-bold uppercase tracking-[0.2em] text-ink/55">
              {isEditing ? 'Page details' : 'New page'} · Step {step} of 2
            </p>
            <h2
              id="page-details-title"
              className="mt-1 font-display text-3xl leading-tight"
            >
              {step === 1
                ? isEditing
                  ? 'Edit the basics'
                  : 'Set the basics'
                : 'Make it findable'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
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

        <div className="flex items-center gap-2 border-b-2 border-ink/15 px-6 py-3 text-xs font-semibold">
          <span
            className={
              step === 1
                ? 'grid h-7 w-7 place-items-center bg-ink text-marker'
                : 'grid h-7 w-7 place-items-center bg-marker text-ink'
            }
          >
            1
          </span>
          <span className={step === 1 ? 'text-ink' : 'text-ink/55'}>
            Basics
          </span>
          <span className="mx-1 h-px flex-1 bg-ink/15" aria-hidden="true" />
          <span
            className={
              step === 2
                ? 'grid h-7 w-7 place-items-center bg-ink text-marker'
                : 'grid h-7 w-7 place-items-center border-2 border-ink/25 text-ink/55'
            }
          >
            2
          </span>
          <span className={step === 2 ? 'text-ink' : 'text-ink/55'}>
            Search &amp; visibility
          </span>
        </div>

        <div className="space-y-5 px-6 py-6">
          {step === 1 ? (
            <>
              <label className={LABEL}>
                <span className="flex items-baseline justify-between gap-2">
                  Page title{' '}
                  <span className="text-xs font-normal text-ink/55">
                    Required
                  </span>
                </span>
                <input
                  ref={titleRef}
                  type="text"
                  value={title}
                  onChange={handleTitleChange}
                  maxLength={80}
                  placeholder="e.g. About the studio"
                  autoComplete="off"
                  className={FIELD}
                />
                {errors.title ? (
                  <span className={ERROR}>{errors.title}</span>
                ) : null}
              </label>

              <label className={LABEL}>
                <span className="flex items-baseline justify-between gap-2">
                  Slug{' '}
                  <span className="text-xs font-normal text-ink/55">
                    Page address
                  </span>
                </span>
                <span className="mt-1.5 flex border-2 border-ink/25 bg-white/60 focus-within:border-ink focus-within:bg-white">
                  <span className="flex items-center whitespace-nowrap border-r-2 border-ink/15 px-3 text-xs font-semibold text-ink/50">
                    yoursite.com/
                  </span>
                  <input
                    type="text"
                    value={slug}
                    onChange={handleSlugChange}
                    placeholder="about"
                    autoComplete="off"
                    spellCheck="false"
                    className="min-w-0 flex-1 border-0 bg-transparent px-3 py-2.5 focus:outline-none"
                  />
                </span>
                {errors.slug ? (
                  <span className={ERROR}>{errors.slug}</span>
                ) : (
                  <span className="mt-1 block text-xs text-ink/55">
                    Lowercase letters, numbers and hyphens. Leave blank for the
                    homepage.
                  </span>
                )}
              </label>

              <label className={LABEL}>
                <span className="flex items-baseline justify-between gap-2">
                  Description{' '}
                  <span className="text-xs font-normal text-ink/55">
                    Optional
                  </span>
                </span>
                <textarea
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  maxLength={160}
                  rows={2}
                  placeholder="A short note about what this page is for…"
                  className={`${FIELD} resize-none`}
                />
              </label>
            </>
          ) : (
            <>
              <label className={LABEL}>
                <span className="flex items-baseline justify-between gap-2">
                  Meta title{' '}
                  <span className="text-xs font-normal text-ink/55">
                    {metaTitle.length} / 60
                  </span>
                </span>
                <input
                  type="text"
                  value={metaTitle}
                  onChange={(event) => setMetaTitle(event.target.value)}
                  maxLength={60}
                  placeholder="Shown in search results and browser tabs"
                  className={FIELD}
                />
              </label>

              <label className={LABEL}>
                <span className="flex items-baseline justify-between gap-2">
                  Meta description{' '}
                  <span className="text-xs font-normal text-ink/55">
                    {metaDescription.length} / 160
                  </span>
                </span>
                <textarea
                  value={metaDescription}
                  onChange={(event) => setMetaDescription(event.target.value)}
                  maxLength={160}
                  rows={3}
                  placeholder="A sentence that earns the click…"
                  className={`${FIELD} resize-none`}
                />
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className={LABEL}>
                  Visibility
                  <select
                    value={status}
                    onChange={(event) =>
                      setStatus(event.target.value as PageStatus)
                    }
                    className={FIELD}
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </label>

                <label className="flex cursor-pointer items-start gap-3 self-end border-2 border-ink/20 bg-white/45 p-3 text-sm">
                  <input
                    type="checkbox"
                    checked={noindex}
                    onChange={(event) => setNoindex(event.target.checked)}
                    className="mt-0.5 accent-[#1F2B26]"
                  />
                  <span>
                    <span className="block font-semibold">
                      Hide from search
                    </span>
                    <span className="block text-xs text-ink/55">
                      Adds a noindex tag
                    </span>
                  </span>
                </label>
              </div>
            </>
          )}
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-ink/20 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="text-sm font-semibold text-ink/60 underline underline-offset-2 transition hover:text-ink"
          >
            Cancel
          </button>

          <div className="flex items-center gap-3">
            {step === 2 ? (
              <button
                type="button"
                onClick={() => setStep(1)}
                className="border-2 border-ink/30 px-4 py-2 font-semibold transition hover:border-ink hover:bg-white/50 focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                Back
              </button>
            ) : null}

            {step === 1 ? (
              <button
                type="button"
                onClick={goNext}
                className="inline-flex items-center gap-2 border-2 border-ink bg-ink px-5 py-2 font-semibold text-marker transition hover:bg-marker hover:text-ink focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                Continue
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  aria-hidden="true"
                >
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                className="inline-flex items-center gap-2 border-2 border-ink bg-marker px-5 py-2 font-semibold transition hover:bg-ink hover:text-marker focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  aria-hidden="true"
                >
                  {isEditing ? (
                    <path d="M5 12l5 5L20 7" />
                  ) : (
                    <path d="M12 20V4M6 10l6-6 6 6" />
                  )}
                </svg>
                {isEditing ? 'Save changes' : 'Create page'}
              </button>
            )}
          </div>
        </footer>
      </div>
    </div>
  )
}

export default PageDetailsModal
