import type { ContentEntry, ContentFieldType } from '../../redux/types'

export type EntryStatus = 'draft' | 'published'

export type EntryDraft = {
  id: string | null
  title: string
  status: EntryStatus
  data: Record<string, unknown>
  updatedAt: string | null
}

export type SaveEntryInput = {
  id: string | null
  title: string
  status: EntryStatus
  data: Record<string, unknown>
}

export type SaveEntryResult =
  | { ok: true; entry: ContentEntry }
  | { ok: false; message: string }

export type FieldPayload = {
  slug?: string
  label: string
  type: ContentFieldType
  required: boolean
  sortOrder: number
  options?: string[]
}

export type FieldDraft = {
  key: string
  slug?: string
  label: string
  type: ContentFieldType
  required: boolean
  optionsText: string
}

export type ContentTypeSavePayload = {
  name: string
  fields: FieldPayload[]
}

export const entryToDraft = (entry: ContentEntry): EntryDraft => ({
  id: entry.id,
  title: entry.title,
  status: entry.status,
  data: { ...entry.data },
  updatedAt: entry.updatedAt,
})
