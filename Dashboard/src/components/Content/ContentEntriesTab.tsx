import { useState } from 'react'
import type { ContentEntry, ContentType } from '../../redux/types'
import Mandala from '../shared/Mandala.tsx'
import StatusChip from './StatusChip.tsx'
import { ago, entryImage, entrySearchText, entrySubtitle } from './helpers.ts'

type ContentEntriesTabProps = {
  type: ContentType
  entries: ContentEntry[]
  onOpenEntry: (entry: ContentEntry) => void
  onNewEntry: () => void
}

type EntryFilter = 'all' | 'draft' | 'published'

const TILE_COLORS = ['bg-sage', 'bg-marker', 'bg-blush']

const tileColor = (name: string) => {
  const sum = Array.from(name).reduce(
    (total, character) => total + character.charCodeAt(0),
    0,
  )
  return TILE_COLORS[sum % TILE_COLORS.length]
}

const ContentEntriesTab = ({
  type,
  entries,
  onOpenEntry,
  onNewEntry,
}: ContentEntriesTabProps) => {
  const [filter, setFilter] = useState<EntryFilter>('all')
  const [search, setSearch] = useState('')

  const counts = {
    all: entries.length,
    draft: entries.filter((entry) => entry.status === 'draft').length,
    published: entries.filter((entry) => entry.status === 'published').length,
  }

  const query = search.trim().toLowerCase()
  const shown = entries
    .filter(
      (entry) =>
        (filter === 'all' || entry.status === filter) &&
        (query === '' || entrySearchText(entry).includes(query)),
    )
    .sort((first, second) => second.updatedAt.localeCompare(first.updatedAt))

  const filterButtons: Array<{
    key: EntryFilter
    label: string
    count: number
  }> = [
    { key: 'all', label: 'All', count: counts.all },
    { key: 'draft', label: 'Drafts', count: counts.draft },
    { key: 'published', label: 'Published', count: counts.published },
  ]

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="flex" role="group" aria-label="Filter by status">
          {filterButtons.map((button) => (
            <button
              key={button.key}
              type="button"
              className="segb"
              aria-pressed={filter === button.key}
              onClick={() => setFilter(button.key)}
            >
              {button.label} {button.count}
            </button>
          ))}
        </div>

        <input
          className="field w-52"
          type="search"
          placeholder="Search entries"
          aria-label="Search entries"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <span className="flex-1" />

        <button type="button" className="btn btn-pri" onClick={onNewEntry}>
          New entry
        </button>
      </div>

      {shown.length === 0 ? (
        <div className="empty">
          <Mandala className="pointer-events-none absolute -bottom-16 -right-16 w-44" />
          <div className="relative">
            <h2 className="font-display text-2xl">
              {entries.length === 0 ? 'No entries yet' : 'No matching entries'}
            </h2>
            <p className="mt-1">
              {entries.length === 0
                ? `Create the first entry for ${type.name}.`
                : 'Try another filter or search.'}
            </p>
          </div>
        </div>
      ) : (
        <div className="-mx-2 border-t-2 border-ink/15">
          {shown.map((entry) => {
            const image = entryImage(type, entry)
            const title = entry.title || 'Untitled'
            const subtitle = entrySubtitle(type, entry)

            return (
              <div
                key={entry.id}
                className="item"
                role="button"
                tabIndex={0}
                onClick={() => onOpenEntry(entry)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    onOpenEntry(entry)
                  }
                }}
              >
                {image ? (
                  <img className="tile object-cover" src={image} alt="" />
                ) : (
                  <span
                    className={`tile ${tileColor(title)}`}
                    aria-hidden="true"
                  >
                    {(title[0] || '?').toUpperCase()}
                  </span>
                )}

                <div className="min-w-0">
                  <b className="block truncate text-lg font-semibold">
                    {title}
                  </b>
                  <span className="block truncate text-sm">
                    {subtitle || '\u00a0'}
                  </span>
                </div>

                <StatusChip status={entry.status} />
                <span className="hidden text-right text-sm sm:block">
                  {ago(entry.updatedAt)}
                </span>
              </div>
            )
          })}
        </div>
      )}
    </>
  )
}

export default ContentEntriesTab
