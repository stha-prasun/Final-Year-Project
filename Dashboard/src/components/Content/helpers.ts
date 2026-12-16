import axios from 'axios'
import type {
  ContentEntry,
  ContentField,
  ContentFieldType,
  ContentType,
} from '../../redux/types'
import type { EntryStatus } from './types'

export const EMAIL_PATTERN = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/
export const URL_PATTERN = /^https?:\/\/[^\s]+$/i
export const SAFE_LINK_PATTERN = /^(https?:|mailto:|\/|#)/i

export const DEFAULT_SELECT_OPTIONS = ['Option 1', 'Option 2']

export const FIELD_TYPE_OPTIONS: Array<{
  value: ContentFieldType
  label: string
}> = [
  { value: 'text', label: 'Short text' },
  { value: 'textarea', label: 'Long text' },
  { value: 'richtext', label: 'Rich text' },
  { value: 'number', label: 'Number' },
  { value: 'date', label: 'Date' },
  { value: 'boolean', label: 'Yes / No' },
  { value: 'url', label: 'Link (URL)' },
  { value: 'image', label: 'Image' },
]

export const FIELD_TYPE_LABELS: Record<ContentFieldType, string> = {
  text: 'Short text',
  textarea: 'Long text',
  richtext: 'Rich text',
  number: 'Number',
  date: 'Date',
  boolean: 'Yes / No',
  select: 'Dropdown',
  email: 'Email',
  url: 'Link (URL)',
  image: 'Image',
}

const TEXT_GROUP_TYPES: ContentFieldType[] = [
  'text',
  'textarea',
  'richtext',
  'select',
  'email',
  'url',
]

export const isTextGroupType = (type: ContentFieldType) =>
  TEXT_GROUP_TYPES.includes(type)

export const extractErrorMessage = (
  error: unknown,
  fallback: string,
): string => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: unknown } | undefined
    const message = data?.message

    if (Array.isArray(message)) {
      const joined = message
        .filter((item): item is string => typeof item === 'string')
        .join(' ')
      if (joined) return joined
    } else if (typeof message === 'string' && message.trim() !== '') {
      return message
    }
  }

  return fallback
}

const ALLOWED_TAGS = new Set([
  'P',
  'BR',
  'STRONG',
  'B',
  'EM',
  'I',
  'U',
  'H2',
  'H3',
  'BLOCKQUOTE',
  'UL',
  'OL',
  'LI',
  'A',
  'SPAN',
  'DIV',
])

export const sanitizeHtml = (html: string): string => {
  const doc = new DOMParser().parseFromString(html || '', 'text/html')

  const walk = (node: Node) => {
    Array.from(node.childNodes).forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) return

      if (child.nodeType !== Node.ELEMENT_NODE) {
        child.remove()
        return
      }

      const element = child as HTMLElement
      walk(element)

      if (!ALLOWED_TAGS.has(element.tagName)) {
        element.replaceWith(...Array.from(element.childNodes))
        return
      }

      Array.from(element.attributes).forEach((attribute) => {
        const keep =
          element.tagName === 'A' &&
          attribute.name === 'href' &&
          SAFE_LINK_PATTERN.test(attribute.value)
        if (!keep) element.removeAttribute(attribute.name)
      })

      if (element.tagName === 'A') {
        element.setAttribute('rel', 'noopener')
      }
    })
  }

  walk(doc.body)
  return doc.body.innerHTML.trim()
}

export const stripHtml = (value: string): string =>
  value
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

export const toInputValue = (value: unknown): string => {
  if (value === null || value === undefined) return ''
  if (typeof value === 'object') return ''
  return String(value)
}

export const isFilled = (
  field: Pick<ContentField, 'type'>,
  value: unknown,
): boolean => {
  if (field.type === 'boolean') return true
  if (value === undefined || value === null) return false

  if (typeof value === 'string') {
    if (field.type === 'richtext') {
      return value.replace(/<[^>]*>/g, '').trim() !== ''
    }
    return value.trim() !== ''
  }

  return true
}

export const plainValue = (
  field: Pick<ContentField, 'type'>,
  value: unknown,
): string => {
  if (value === null || value === undefined) return ''
  if (field.type === 'richtext') return stripHtml(String(value))
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'
  return String(value).trim()
}

export const entrySubtitle = (
  type: ContentType,
  entry: ContentEntry,
): string => {
  const field = type.fields.find(
    (item) =>
      (item.type === 'text' ||
        item.type === 'textarea' ||
        item.type === 'richtext') &&
      plainValue(item, entry.data[item.slug]) !== '',
  )

  return field ? plainValue(field, entry.data[field.slug]) : ''
}

export const entryImage = (type: ContentType, entry: ContentEntry): string => {
  const imageField = type.fields.find((field) => field.type === 'image')
  if (!imageField) return ''

  const value = entry.data[imageField.slug]
  return typeof value === 'string' ? value.trim() : ''
}

export const entrySearchText = (entry: ContentEntry): string => {
  const values = Object.values(entry.data).map((value) =>
    typeof value === 'string'
      ? value.replace(/<[^>]*>/g, ' ')
      : String(value ?? ''),
  )
  return `${entry.title} ${entry.slug} ${values.join(' ')}`.toLowerCase()
}

export const ago = (iso: string): string => {
  const days = (Date.now() - new Date(iso).getTime()) / 864e5
  if (days < 1) return 'Today'
  if (days < 2) return 'Yesterday'
  if (days < 30) return `${Math.floor(days)} days ago`
  return new Date(iso).toLocaleDateString()
}

export const buildEntryData = (
  fields: ContentField[],
  data: Record<string, unknown>,
): Record<string, unknown> => {
  const result: Record<string, unknown> = {}

  fields.forEach((field) => {
    const value = data[field.slug]

    if (field.type === 'boolean') {
      result[field.slug] = value === true
      return
    }

    if (field.type === 'number') {
      const raw = toInputValue(value).trim()
      if (raw === '') {
        result[field.slug] = ''
        return
      }
      const parsed = Number(raw)
      result[field.slug] = Number.isFinite(parsed) ? parsed : raw
      return
    }

    if (field.type === 'richtext') {
      result[field.slug] = typeof value === 'string' ? sanitizeHtml(value) : ''
      return
    }

    if (field.type === 'select') {
      const next = toInputValue(value)
      const options = field.options ?? []
      result[field.slug] = next !== '' && options.includes(next) ? next : ''
      return
    }

    result[field.slug] = toInputValue(value)
  })

  return result
}

export type EntryValidationResult = {
  errors: Record<string, string>
  hasMissingRequired: boolean
}

export const validateEntry = (
  fields: ContentField[],
  title: string,
  data: Record<string, unknown>,
  status: EntryStatus,
): EntryValidationResult => {
  const errors: Record<string, string> = {}
  let hasMissingRequired = false

  if (title.trim() === '') {
    errors.title = 'Add a title before saving.'
  }

  fields.forEach((field) => {
    const value = data[field.slug]
    const filled = isFilled(field, value)

    if (status === 'published' && field.required && !filled) {
      errors[field.slug] = 'Fill this in to publish.'
      hasMissingRequired = true
      return
    }

    if (!filled) return

    if (field.type === 'email') {
      const email = toInputValue(value).trim()
      if (!EMAIL_PATTERN.test(email)) {
        errors[field.slug] = 'Enter a valid email address.'
      }
      return
    }

    if (field.type === 'url') {
      const url = toInputValue(value).trim()
      if (!URL_PATTERN.test(url)) {
        errors[field.slug] =
          'Enter a full link starting with http:// or https://.'
      }
      return
    }

    if (field.type === 'number') {
      const raw = toInputValue(value).trim()
      if (raw !== '' && !Number.isFinite(Number(raw))) {
        errors[field.slug] = 'Enter a valid number.'
      }
    }
  })

  return { errors, hasMissingRequired }
}
