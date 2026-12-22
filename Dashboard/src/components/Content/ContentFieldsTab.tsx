import { useRef, useState } from 'react'
import toast from 'react-hot-toast'
import type {
  ContentField,
  ContentFieldType,
  ContentType,
} from '../../redux/types'
import {
  DEFAULT_SELECT_OPTIONS,
  FIELD_TYPE_LABELS,
  FIELD_TYPE_OPTIONS,
  isTextGroupType,
} from './helpers.ts'
import type {
  ContentTypeSavePayload,
  FieldDraft,
  FieldPayload,
} from './types.ts'

type ContentFieldsTabProps = {
  type: ContentType
  entriesCount: number
  onSave: (
    typeId: string,
    payload: ContentTypeSavePayload,
  ) => Promise<ContentType | null>
  onDelete: (typeId: string) => Promise<void>
}

type SaveJob = {
  version: number
  fields: FieldDraft[]
  name: string
}

let draftKeySeed = 0
const nextDraftKey = () => `draft-${++draftKeySeed}`

const toFieldDrafts = (
  serverFields: ContentField[],
  localFields: FieldDraft[] = [],
): FieldDraft[] =>
  serverFields.map((field, index) => ({
    key: localFields[index]?.key ?? nextDraftKey(),
    slug: field.slug,
    label: field.label,
    type: field.type,
    required: field.required,
    optionsText: (field.options ?? []).join(', '),
  }))

const buildFieldPayload = (drafts: FieldDraft[]): FieldPayload[] =>
  drafts.map((field, index) => {
    const parsedOptions = Array.from(
      new Set(
        field.optionsText
          .split(',')
          .map((option) => option.trim())
          .filter(Boolean),
      ),
    )
    const options =
      field.type === 'select'
        ? parsedOptions.length > 0
          ? parsedOptions
          : [...DEFAULT_SELECT_OPTIONS]
        : undefined

    return {
      ...(field.slug ? { slug: field.slug } : {}),
      label: field.label.trim() || 'Field',
      type: field.type,
      required: field.required,
      sortOrder: index,
      ...(options ? { options } : {}),
    }
  })

const withCurrentType = (
  options: Array<{ value: ContentFieldType; label: string }>,
  current: ContentFieldType,
) =>
  options.some((option) => option.value === current)
    ? options
    : [{ value: current, label: FIELD_TYPE_LABELS[current] }, ...options]

const ContentFieldsTab = ({
  type,
  entriesCount,
  onSave,
  onDelete,
}: ContentFieldsTabProps) => {
  const [name, setName] = useState(type.name)
  const [fields, setFields] = useState<FieldDraft[]>(() =>
    toFieldDrafts(type.fields),
  )
  const [saving, setSaving] = useState(false)
  const [armedFieldKey, setArmedFieldKey] = useState<string | null>(null)
  const [deleteArmed, setDeleteArmed] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const queueRef = useRef<SaveJob[]>([])
  const drainingRef = useRef(false)
  const editVersionRef = useRef(0)
  const savedFieldsRef = useRef<ContentField[]>(type.fields)
  const savedNameRef = useRef(type.name)

  const drainQueue = async () => {
    if (drainingRef.current) return
    drainingRef.current = true
    setSaving(true)

    try {
      while (queueRef.current.length > 0) {
        const job = queueRef.current.shift()
        if (!job) break

        const updated = await onSave(type.id, {
          name: job.name.trim() || savedNameRef.current || type.name,
          fields: buildFieldPayload(job.fields),
        })

        if (!updated) continue

        savedFieldsRef.current = updated.fields
        savedNameRef.current = updated.name

        if (job.version === editVersionRef.current) {
          setFields(toFieldDrafts(updated.fields, job.fields))
          setName(updated.name)
        }
      }
    } finally {
      drainingRef.current = false
      setSaving(false)
    }
  }

  const enqueueSave = (nextFields: FieldDraft[], nextName: string) => {
    queueRef.current.push({
      version: editVersionRef.current,
      fields: nextFields,
      name: nextName,
    })
    void drainQueue()
  }

  const updateFieldDraft = (key: string, patch: Partial<FieldDraft>) => {
    setFields(
      fields.map((field) =>
        field.key === key ? { ...field, ...patch } : field,
      ),
    )
    editVersionRef.current += 1
  }

  const handleNameChange = (value: string) => {
    setName(value)
    editVersionRef.current += 1
  }

  const commitName = () => {
    const trimmed = name.trim()

    if (!trimmed) {
      toast.error('Content type name is required.')
      setName(savedNameRef.current)
      editVersionRef.current += 1
      return
    }

    if (trimmed === savedNameRef.current) {
      if (name !== trimmed) {
        setName(trimmed)
        editVersionRef.current += 1
      }
      return
    }

    setName(trimmed)
    editVersionRef.current += 1
    enqueueSave(fields, trimmed)
  }

  const commitLabel = (key: string) => {
    const field = fields.find((item) => item.key === key)
    if (!field) return

    const trimmed = field.label.trim()
    if (!trimmed) {
      toast.error('Field name is required.')
      const saved = field.slug
        ? savedFieldsRef.current.find((item) => item.slug === field.slug)
        : undefined
      const label = saved?.label ?? 'Field'
      setFields(
        fields.map((item) => (item.key === key ? { ...item, label } : item)),
      )
      editVersionRef.current += 1
      return
    }

    const saved = field.slug
      ? savedFieldsRef.current.find((item) => item.slug === field.slug)
      : undefined

    if (field.label === trimmed && saved?.label === trimmed) return

    const next = fields.map((item) =>
      item.key === key ? { ...item, label: trimmed } : item,
    )
    setFields(next)
    editVersionRef.current += 1

    if (!saved || saved.label !== trimmed) {
      enqueueSave(next, name)
    }
  }

  const commitOptions = (key: string) => {
    const field = fields.find((item) => item.key === key)
    if (!field || field.type !== 'select') return

    const parsed = Array.from(
      new Set(
        field.optionsText
          .split(',')
          .map((option) => option.trim())
          .filter(Boolean),
      ),
    )

    if (parsed.length === 0) {
      toast.error('Add at least one option for this dropdown.')
      const saved = field.slug
        ? savedFieldsRef.current.find((item) => item.slug === field.slug)
        : undefined
      const optionsText = (
        saved?.options?.length ? saved.options : DEFAULT_SELECT_OPTIONS
      ).join(', ')
      setFields(
        fields.map((item) =>
          item.key === key ? { ...item, optionsText } : item,
        ),
      )
      editVersionRef.current += 1
      return
    }

    const normalizedText = parsed.join(', ')
    const saved = field.slug
      ? savedFieldsRef.current.find((item) => item.slug === field.slug)
      : undefined
    const savedOptions = saved?.options ?? []
    const sameOptions =
      savedOptions.length === parsed.length &&
      savedOptions.every((option, index) => option === parsed[index])

    if (field.slug && sameOptions) {
      if (normalizedText !== field.optionsText) {
        setFields(
          fields.map((item) =>
            item.key === key ? { ...item, optionsText: normalizedText } : item,
          ),
        )
        editVersionRef.current += 1
      }
      return
    }

    const next = fields.map((item) =>
      item.key === key ? { ...item, optionsText: normalizedText } : item,
    )
    setFields(next)
    editVersionRef.current += 1
    enqueueSave(next, name)
  }

  const handleTypeChange = (key: string, nextType: ContentFieldType) => {
    const field = fields.find((item) => item.key === key)
    if (!field || field.type === nextType) return

    setArmedFieldKey(null)
    const next = fields.map((item) => {
      if (item.key !== key) return item
      const optionsText =
        nextType === 'select' && item.optionsText.trim() === ''
          ? DEFAULT_SELECT_OPTIONS.join(', ')
          : item.optionsText
      return { ...item, type: nextType, optionsText }
    })
    setFields(next)
    editVersionRef.current += 1
    enqueueSave(next, name)
  }

  const toggleRequired = (key: string, checked: boolean) => {
    setArmedFieldKey(null)
    const next = fields.map((item) =>
      item.key === key ? { ...item, required: checked } : item,
    )
    setFields(next)
    editVersionRef.current += 1
    enqueueSave(next, name)
  }

  const addField = () => {
    if (fields.length >= 50) {
      toast.error('A content type can have at most 50 fields.')
      return
    }

    setArmedFieldKey(null)
    const next: FieldDraft[] = [
      ...fields,
      {
        key: nextDraftKey(),
        label: 'New field',
        type: 'text',
        required: false,
        optionsText: '',
      },
    ]
    setFields(next)
    editVersionRef.current += 1
    enqueueSave(next, name)
  }

  const moveField = (key: string, delta: number) => {
    const index = fields.findIndex((item) => item.key === key)
    const target = index + delta
    if (index < 0 || target < 0 || target >= fields.length) return

    setArmedFieldKey(null)
    const next = [...fields]
    const [moved] = next.splice(index, 1)
    next.splice(target, 0, moved)
    setFields(next)
    editVersionRef.current += 1
    enqueueSave(next, name)
  }

  const removeField = (key: string) => {
    if (armedFieldKey !== key) {
      setArmedFieldKey(key)
      return
    }

    setArmedFieldKey(null)
    const next = fields.filter((item) => item.key !== key)
    setFields(next)
    editVersionRef.current += 1
    enqueueSave(next, name)
  }

  const handleDeleteType = async () => {
    if (deleting) return

    if (!deleteArmed) {
      setDeleteArmed(true)
      return
    }

    setDeleting(true)
    try {
      await onDelete(type.id)
    } finally {
      setDeleting(false)
      setDeleteArmed(false)
    }
  }

  const locked = entriesCount > 0

  return (
    <>
      <label className="lbl max-w-md">
        <span className="lbl-row">Content type name</span>
        <input
          className="field"
          maxLength={80}
          value={name}
          onChange={(event) => handleNameChange(event.target.value)}
          onBlur={commitName}
        />
      </label>

      <h3 className="font-display text-2xl">Fields</h3>
      <p className="mb-3 text-sm">
        Each entry in {type.name} will have these fields.
      </p>

      <div className="border-t-2 border-ink/15">
        {fields.map((field, index) => {
          const typeOptions = withCurrentType(
            locked
              ? isTextGroupType(field.type)
                ? FIELD_TYPE_OPTIONS.filter((option) =>
                    isTextGroupType(option.value),
                  )
                : FIELD_TYPE_OPTIONS.filter(
                    (option) => option.value === field.type,
                  )
              : FIELD_TYPE_OPTIONS,
            field.type,
          )
          const typeLocked = locked && !isTextGroupType(field.type)

          return (
            <div key={field.key} className="fld">
              <span
                className="grid h-8 w-8 place-items-center bg-marker text-sm font-semibold"
                aria-hidden="true"
              >
                {index + 1}
              </span>

              <input
                className="field"
                maxLength={80}
                aria-label="Field name"
                value={field.label}
                onChange={(event) =>
                  updateFieldDraft(field.key, { label: event.target.value })
                }
                onBlur={() => commitLabel(field.key)}
              />

              <select
                className="field"
                aria-label="Field type"
                value={field.type}
                disabled={typeLocked}
                title={
                  typeLocked
                    ? 'This type can’t change while entries exist'
                    : undefined
                }
                onChange={(event) =>
                  handleTypeChange(
                    field.key,
                    event.target.value as ContentFieldType,
                  )
                }
              >
                {typeOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label ?? FIELD_TYPE_LABELS[option.value]}
                  </option>
                ))}
              </select>

              <label className="flex items-center gap-2 whitespace-nowrap text-sm font-semibold">
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-ink"
                  checked={field.required}
                  onChange={(event) =>
                    toggleRequired(field.key, event.target.checked)
                  }
                />
                Required
              </label>

              <span className="flex gap-2">
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => moveField(field.key, -1)}
                >
                  Up
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => moveField(field.key, 1)}
                >
                  Down
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-danger"
                  onClick={() => removeField(field.key)}
                >
                  {armedFieldKey === field.key ? 'Delete?' : 'Remove'}
                </button>
              </span>

              {field.type === 'select' ? (
                <input
                  className="field sm:col-span-4 sm:col-start-2"
                  placeholder="Options, separated by commas"
                  aria-label="Dropdown options"
                  value={field.optionsText}
                  onChange={(event) =>
                    updateFieldDraft(field.key, {
                      optionsText: event.target.value,
                    })
                  }
                  onBlur={() => commitOptions(field.key)}
                />
              ) : null}
            </div>
          )
        })}
      </div>

      <div className="mt-4">
        <button type="button" className="add" onClick={addField}>
          Add field
        </button>
      </div>

      <p className="mt-2 text-sm text-ink/70" role="status">
        {saving ? 'Saving…' : 'Changes save automatically.'}
      </p>

      {locked ? (
        <p className="mt-4 text-sm">
          This type has entries, so text-based fields can only switch between
          text, long text, rich text, dropdown, email and link. Number, date,
          yes / no and image fields keep their type to protect existing data
          (they appear greyed out).
        </p>
      ) : null}

      <div className="mt-8 border-t-2 border-ink/15 pt-6">
        <button
          type="button"
          className="btn btn-danger"
          disabled={deleting}
          onClick={handleDeleteType}
        >
          {deleting
            ? 'Deleting…'
            : deleteArmed
              ? 'Click again to delete this type and all its entries'
              : 'Delete content type'}
        </button>
      </div>
    </>
  )
}

export default ContentFieldsTab
