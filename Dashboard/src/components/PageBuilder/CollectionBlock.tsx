import { useEffect, useState } from 'react'
import axios from 'axios'
import type {
  CanvasElement,
  ContentEntry,
  ContentField,
  ContentType,
} from '../../redux/types'

const API_ENDPOINT = import.meta.env.VITE_API_ENDPOINT

type CollectionBlockProps = {
  element: CanvasElement
  contentTypes: ContentType[]
}

const TILE_COLORS = ['bg-sage', 'bg-marker', 'bg-blush']

const stripHtml = (value: string) =>
  value
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const formatValue = (value: unknown, type: ContentField['type']): string => {
  if (value === null || value === undefined || value === '') return ''
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'
  if (typeof value === 'string' && type === 'richtext') return stripHtml(value)
  if (typeof value === 'string' || typeof value === 'number') {
    return type === 'richtext' ? stripHtml(String(value)) : String(value)
  }
  return ''
}

const pickImage = (entry: ContentEntry, fields: ContentField[]) => {
  const field = fields.find((item) => {
    if (item.type !== 'image') return false
    const value = entry.data[item.slug]
    return typeof value === 'string' && value.trim() !== ''
  })

  return field ? String(entry.data[field.slug]) : null
}

const pickSummary = (entry: ContentEntry, fields: ContentField[]) => {
  const field = fields.find((item) => {
    if (item.type === 'image') return false
    const value = entry.data[item.slug]
    if (value === null || value === undefined || value === '') return false
    return formatValue(value, item.type) !== ''
  })

  if (!field) return ''
  return formatValue(entry.data[field.slug], field.type)
}

const tileColor = (name: string) => {
  const sum = Array.from(name).reduce(
    (total, character) => total + character.charCodeAt(0),
    0,
  )
  return TILE_COLORS[sum % TILE_COLORS.length]
}

const EntryThumb = ({
  entry,
  fields,
  className,
}: {
  entry: ContentEntry
  fields: ContentField[]
  className: string
}) => {
  const image = pickImage(entry, fields)
  const title = entry.title || 'Untitled'

  if (image) {
    return (
      <img
        src={image}
        alt=""
        draggable={false}
        className={`${className} object-cover`}
      />
    )
  }

  return (
    <div
      className={`${className} grid place-items-center font-display text-2xl ${tileColor(title)}`}
      aria-hidden="true"
    >
      {(title[0] || '?').toUpperCase()}
    </div>
  )
}

const EntryCard = ({
  entry,
  fields,
}: {
  entry: ContentEntry
  fields: ContentField[]
}) => {
  const summary = pickSummary(entry, fields)
  const title = entry.title || 'Untitled'

  return (
    <article className="flex min-w-0 flex-col overflow-hidden border-2 border-ink bg-white">
      <EntryThumb
        entry={entry}
        fields={fields}
        className="aspect-[16/9] w-full border-b-2 border-ink"
      />
      <div className="p-3">
        <p className="line-clamp-2 font-display text-base leading-tight">
          {title}
        </p>
        {summary ? (
          <p className="mt-1 line-clamp-2 text-xs text-ink/65">{summary}</p>
        ) : null}
      </div>
    </article>
  )
}

const EntryRow = ({
  entry,
  fields,
}: {
  entry: ContentEntry
  fields: ContentField[]
}) => {
  const summary = pickSummary(entry, fields)
  const title = entry.title || 'Untitled'

  return (
    <article className="flex min-w-0 items-center gap-3 border-b-2 border-ink/15 py-2.5 first:pt-0 last:border-b-0">
      <EntryThumb
        entry={entry}
        fields={fields}
        className="h-12 w-16 shrink-0 border-2 border-ink text-lg"
      />
      <div className="min-w-0">
        <p className="truncate font-display text-base leading-tight">{title}</p>
        {summary ? (
          <p className="truncate text-xs text-ink/65">{summary}</p>
        ) : null}
      </div>
    </article>
  )
}

const LoadingGrid = ({
  columns,
  count,
}: {
  columns: number
  count: number
}) => (
  <div
    className="grid gap-3"
    style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
  >
    {Array.from({ length: count }).map((_, index) => (
      <div
        key={index}
        className="overflow-hidden border-2 border-ink/15 bg-paper/60"
      >
        <div className="aspect-[16/9] border-b-2 border-ink/15" />
        <div className="space-y-2 p-3">
          <div className="h-3 w-3/4 bg-ink/10" />
          <div className="h-2 w-1/2 bg-ink/10" />
        </div>
      </div>
    ))}
  </div>
)

const CollectionBlock = ({ element, contentTypes }: CollectionBlockProps) => {
  const contentType =
    contentTypes.find((type) => type.id === element.contentTypeId) ?? null
  const [entries, setEntries] = useState<ContentEntry[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)

  const typeId = contentType?.id ?? null
  const limit = element.limit ?? 3
  const layout = element.layout === 'list' ? 'list' : 'grid'
  const columns = element.columns === 2 ? 2 : 3

  useEffect(() => {
    if (!typeId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setEntries([])
      setError(false)
      setLoading(false)
      return
    }

    let active = true
    setLoading(true)
    setError(false)

    const fetchEntries = async () => {
      try {
        const response = await axios.get(
          `${API_ENDPOINT}/content/entries/admin`,
          {
            params: { typeId, status: 'published' },
            withCredentials: true,
          },
        )

        if (!active) return

        if (response.data?.success) {
          setEntries((response.data.entries ?? []).slice(0, limit))
        } else {
          setError(true)
        }
      } catch (err) {
        console.error('Error fetching collection entries:', err)
        if (active) setError(true)
      } finally {
        if (active) setLoading(false)
      }
    }

    fetchEntries()

    return () => {
      active = false
    }
  }, [typeId, limit])

  if (!contentType) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-1 bg-paper/60 px-6 text-center">
        <p className="font-display text-lg">Collection</p>
        <p className="text-xs text-ink/60">
          Choose a content type in the properties bar.
        </p>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="h-full w-full overflow-hidden p-4">
        <LoadingGrid columns={columns} count={Math.min(limit, 3)} />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-paper/60 px-6 text-center text-xs font-semibold text-danger">
        Could not load entries.
      </div>
    )
  }

  if (entries.length === 0) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-1 bg-paper/60 px-6 text-center">
        <p className="font-display text-lg">Nothing published yet</p>
        <p className="text-xs text-ink/60">
          Publish an entry in {contentType.name} to show it here.
        </p>
      </div>
    )
  }

  if (layout === 'list') {
    return (
      <div className="flex h-full w-full flex-col overflow-hidden p-4">
        {entries.map((entry) => (
          <EntryRow key={entry.id} entry={entry} fields={contentType.fields} />
        ))}
      </div>
    )
  }

  return (
    <div
      className="grid h-full w-full content-start gap-3 overflow-hidden p-4"
      style={{
        gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
      }}
    >
      {entries.map((entry) => (
        <EntryCard key={entry.id} entry={entry} fields={contentType.fields} />
      ))}
    </div>
  )
}

export default CollectionBlock
