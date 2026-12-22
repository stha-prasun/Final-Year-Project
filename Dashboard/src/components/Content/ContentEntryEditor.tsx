import { useState } from 'react'
import type { ReactNode } from 'react'
import type {
  ContentField,
  ContentFieldType,
  ContentType,
} from '../../redux/types'
import ContentImageField from './ContentImageField.tsx'
import RichTextEditor from './RichTextEditor.tsx'
import StatusChip from './StatusChip.tsx'
import {
  ago,
  buildEntryData,
  isFilled,
  toInputValue,
  validateEntry,
} from './helpers.ts'
import { entryToDraft } from './types.ts'
import type {
  EntryDraft,
  EntryStatus,
  SaveEntryInput,
  SaveEntryResult,
} from './types.ts'

type ContentEntryEditorProps = {
  type: ContentType
  initial: EntryDraft
  onBack: () => void
  onSave: (input: SaveEntryInput) => Promise<SaveEntryResult>
  onDelete: (id: string) => Promise<boolean>
}

const isDivWrapper = (type: ContentFieldType) =>
  type === 'boolean' || type === 'image' || type === 'richtext'

const ContentEntryEditor = ({
  type,
  initial,
  onBack,
  onSave,
  onDelete,
}: ContentEntryEditorProps) => {
  const [draft, setDraft] = useState<EntryDraft>(initial)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [railMessage, setRailMessage] = useState('')
  const [saving, setSaving] = useState<EntryStatus | null>(null)
  const [deleteArmed, setDeleteArmed] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const setTitle = (title: string) => {
    setDraft((prev) => ({ ...prev, title }))
    setErrors((prev) => {
      if (!prev.title) return prev
      const next = { ...prev }
      delete next.title
      return next
    })
  }

  const setFieldValue = (slug: string, value: unknown) => {
    setDraft((prev) => ({
      ...prev,
      data: { ...prev.data, [slug]: value },
    }))
    setErrors((prev) => {
      if (!prev[slug]) return prev
      const next = { ...prev }
      delete next[slug]
      return next
    })
  }

  const renderControl = (field: ContentField): ReactNode => {
    const value = draft.data[field.slug]
    const stringValue = toInputValue(value)

    switch (field.type) {
      case 'text':
        return (
          <input
            className="field"
            value={stringValue}
            onChange={(event) => setFieldValue(field.slug, event.target.value)}
          />
        )

      case 'textarea':
        return (
          <textarea
            rows={6}
            className="area"
            value={stringValue}
            onChange={(event) => setFieldValue(field.slug, event.target.value)}
          />
        )

      case 'richtext':
        return (
          <RichTextEditor
            label={field.label}
            value={stringValue}
            onChange={(next) => setFieldValue(field.slug, next)}
          />
        )

      case 'select': {
        const options = field.options ?? []
        const selected = options.includes(stringValue) ? stringValue : ''
        return (
          <select
            className="field"
            value={selected}
            onChange={(event) => setFieldValue(field.slug, event.target.value)}
          >
            <option value="">Choose…</option>
            {options.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        )
      }

      case 'email':
        return (
          <input
            type="email"
            className="field"
            placeholder="name@example.com"
            value={stringValue}
            onChange={(event) => setFieldValue(field.slug, event.target.value)}
          />
        )

      case 'url':
        return (
          <input
            type="url"
            className="field"
            placeholder="https://"
            value={stringValue}
            onChange={(event) => setFieldValue(field.slug, event.target.value)}
          />
        )

      case 'number':
        return (
          <input
            type="number"
            step="any"
            className="field"
            value={stringValue}
            onChange={(event) => setFieldValue(field.slug, event.target.value)}
          />
        )

      case 'date':
        return (
          <input
            type="date"
            className="field"
            value={stringValue}
            onChange={(event) => setFieldValue(field.slug, event.target.value)}
          />
        )

      case 'boolean':
        return (
          <span className="flex items-center gap-2 py-1">
            <input
              type="checkbox"
              className="h-5 w-5 accent-ink"
              checked={value === true}
              onChange={(event) =>
                setFieldValue(field.slug, event.target.checked)
              }
            />
            Yes
          </span>
        )

      case 'image':
        return (
          <ContentImageField
            label={field.label}
            value={stringValue}
            onChange={(url) => setFieldValue(field.slug, url)}
          />
        )

      default:
        return null
    }
  }

  const renderField = (field: ContentField) => {
    const error = errors[field.slug]
    const content = (
      <>
        <span className="lbl-row">
          {field.label}
          <span className={`lbl-m${field.required ? ' req' : ''}`}>
            {field.required ? 'Required' : 'Optional'}
          </span>
        </span>
        {renderControl(field)}
        {error ? <span className="err">{error}</span> : null}
      </>
    )

    if (isDivWrapper(field.type)) {
      return (
        <div key={field.id} className="lbl">
          {content}
        </div>
      )
    }

    return (
      <label key={field.id} className="lbl">
        {content}
      </label>
    )
  }

  const handleSave = async (status: EntryStatus) => {
    if (saving || deleting) return

    setRailMessage('')
    const nextErrors = validateEntry(
      type.fields,
      draft.title,
      draft.data,
      status,
    )

    setErrors(nextErrors.errors)
    if (Object.keys(nextErrors.errors).length > 0) {
      const onlyTitleError =
        Object.keys(nextErrors.errors).length === 1 &&
        Boolean(nextErrors.errors.title)
      const message =
        status === 'published'
          ? nextErrors.hasMissingRequired
            ? 'Some required fields are empty. Fill them in to publish, or save a draft.'
            : 'Fix the highlighted fields to publish.'
          : onlyTitleError
            ? 'Add a title before saving.'
            : 'Fix the highlighted fields to save this draft.'
      setRailMessage(message)
      return
    }

    setSaving(status)
    try {
      const result = await onSave({
        id: draft.id,
        title: draft.title.trim(),
        status,
        data: buildEntryData(type.fields, draft.data),
      })

      if (result.ok) {
        setDraft(entryToDraft(result.entry))
        setErrors({})
        setRailMessage('')
      } else {
        setRailMessage(result.message)
      }
    } finally {
      setSaving(null)
    }
  }

  const handleDelete = async () => {
    if (!draft.id || deleting || saving) return

    if (!deleteArmed) {
      setDeleteArmed(true)
      return
    }

    setDeleting(true)
    try {
      const deleted = await onDelete(draft.id)
      if (!deleted) setDeleteArmed(false)
    } finally {
      setDeleting(false)
    }
  }

  const requiredFields = type.fields.filter((field) => field.required)
  const filledRequired = requiredFields.filter((field) =>
    isFilled(field, draft.data[field.slug]),
  ).length

  return (
    <div>
      <button
        type="button"
        onClick={onBack}
        className="mb-4 text-sm font-semibold underline underline-offset-2 focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink"
      >
        Back to {type.name}
      </button>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_17rem]">
        <div className="border-2 border-ink bg-white p-6 sm:p-10">
          <label className="mb-7 block">
            <span className="lbl-row">
              Title
              <span className="lbl-m req">Required</span>
            </span>
            <input
              className="ttl"
              placeholder="Untitled"
              maxLength={200}
              value={draft.title}
              onChange={(event) => setTitle(event.target.value)}
            />
            {errors.title ? <span className="err">{errors.title}</span> : null}
          </label>

          {type.fields.map(renderField)}

          {type.fields.length === 0 ? (
            <p className="text-sm text-ink/70">
              This content type has no fields yet. Add fields in the Fields tab.
            </p>
          ) : null}
        </div>

        <aside className="lg:sticky lg:top-6 lg:self-start">
          <div className="bg-ink p-5 text-sage">
            <StatusChip status={draft.status} dark />
            <p className="mt-2 text-sm">
              {draft.updatedAt
                ? `Saved ${ago(draft.updatedAt).toLowerCase()}`
                : 'Not saved yet'}
            </p>

            {requiredFields.length > 0 ? (
              <>
                <ul className="mt-4 space-y-1.5 text-sm">
                  {requiredFields.map((field) => {
                    const filled = isFilled(field, draft.data[field.slug])
                    return (
                      <li key={field.id} className="flex items-center gap-2">
                        <span className={`dot${filled ? ' ok' : ''}`} />
                        {field.label}
                      </li>
                    )
                  })}
                </ul>
                <p className="mt-3 text-sm">
                  {filledRequired} of {requiredFields.length} required fields
                  filled.
                </p>
              </>
            ) : (
              <p className="mt-4 text-sm">No required fields.</p>
            )}

            {railMessage ? (
              <p className="mt-3 text-sm font-semibold text-[#FFB3A7]">
                {railMessage}
              </p>
            ) : null}

            <div className="mt-5 space-y-3">
              <button
                type="button"
                className="btn btn-rail-pri w-full"
                disabled={saving !== null || deleting}
                onClick={() => handleSave('published')}
              >
                {saving === 'published'
                  ? 'Saving…'
                  : draft.status === 'published'
                    ? 'Save changes'
                    : 'Publish'}
              </button>
              <button
                type="button"
                className="btn btn-rail w-full"
                disabled={saving !== null || deleting}
                onClick={() => handleSave('draft')}
              >
                {saving === 'draft'
                  ? 'Saving…'
                  : draft.status === 'published'
                    ? 'Unpublish and save as draft'
                    : 'Save draft'}
              </button>
              {draft.id ? (
                <button
                  type="button"
                  className="btn btn-rail-danger w-full"
                  disabled={saving !== null || deleting}
                  onClick={handleDelete}
                >
                  {deleting
                    ? 'Deleting…'
                    : deleteArmed
                      ? 'Click again to delete'
                      : 'Delete entry'}
                </button>
              ) : null}
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}

export default ContentEntryEditor
