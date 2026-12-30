import { useEffect, useState } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'
import ContentEntriesTab from '../components/Content/ContentEntriesTab.tsx'
import ContentEntryEditor from '../components/Content/ContentEntryEditor.tsx'
import ContentFieldsTab from '../components/Content/ContentFieldsTab.tsx'
import { extractErrorMessage } from '../components/Content/helpers.ts'
import { entryToDraft } from '../components/Content/types.ts'
import type {
  ContentTypeSavePayload,
  EntryDraft,
  SaveEntryInput,
  SaveEntryResult,
} from '../components/Content/types.ts'
import Footer from '../components/shared/Footer.tsx'
import Mandala from '../components/shared/Mandala.tsx'
import Sidebar from '../components/shared/Sidebar.tsx'
import type { ContentEntry, ContentType } from '../redux/types'

const API_ENDPOINT = import.meta.env.VITE_API_ENDPOINT

type ContentTab = 'entries' | 'schema'

const slugify = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'item'

const uniqueTypeName = (existing: ContentType[]) => {
  const names = new Set(existing.map((type) => type.name.trim().toLowerCase()))
  const slugs = new Set(existing.map((type) => type.slug))

  for (let index = 1; index <= 999; index += 1) {
    const name = index === 1 ? 'New content type' : `New content type ${index}`
    if (!names.has(name.toLowerCase()) && !slugs.has(slugify(name))) {
      return name
    }
  }

  return `New content type ${Date.now()}`
}

const Content = () => {
  const [types, setTypes] = useState<ContentType[]>([])
  const [entriesByType, setEntriesByType] = useState<
    Record<string, ContentEntry[]>
  >({})
  const [selectedTypeId, setSelectedTypeId] = useState<string | null>(null)
  const [tab, setTab] = useState<ContentTab>('entries')
  const [loading, setLoading] = useState(true)
  const [creatingType, setCreatingType] = useState(false)
  const [editorSeed, setEditorSeed] = useState<{
    key: string
    initial: EntryDraft
  } | null>(null)

  useEffect(() => {
    let active = true

    const fetchAll = async () => {
      try {
        const typesResponse = await axios.get(
          `${API_ENDPOINT}/content/types/admin`,
          { withCredentials: true },
        )
        const fetchedTypes: ContentType[] = typesResponse.data?.success
          ? (typesResponse.data.types ?? [])
          : []

        const entryLists = await Promise.all(
          fetchedTypes.map(async (type) => {
            try {
              const entriesResponse = await axios.get(
                `${API_ENDPOINT}/content/entries/admin`,
                {
                  params: { typeId: type.id },
                  withCredentials: true,
                },
              )
              const entries: ContentEntry[] = entriesResponse.data?.success
                ? (entriesResponse.data.entries ?? [])
                : []
              return [type.id, entries] as const
            } catch (error) {
              console.error('Error fetching content entries:', error)
              return [type.id, []] as const
            }
          }),
        )

        if (!active) return

        setTypes(fetchedTypes)
        setEntriesByType(Object.fromEntries(entryLists))
        setSelectedTypeId((current) => {
          if (current && fetchedTypes.some((type) => type.id === current)) {
            return current
          }
          return fetchedTypes[0]?.id ?? null
        })
      } catch (error) {
        console.error('Error fetching content types:', error)
        if (active) {
          toast.error(extractErrorMessage(error, 'Could not load content.'))
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    fetchAll()

    return () => {
      active = false
    }
  }, [])

  const selectedType = types.find((type) => type.id === selectedTypeId) ?? null
  const selectedEntries = selectedType
    ? (entriesByType[selectedType.id] ?? [])
    : []

  const handleSelectType = (typeId: string) => {
    setSelectedTypeId(typeId)
    setTab('entries')
    setEditorSeed(null)
  }

  const handleCreateType = async () => {
    if (creatingType) return

    setCreatingType(true)
    try {
      const name = uniqueTypeName(types)
      const response = await axios.post(
        `${API_ENDPOINT}/content/types/admin`,
        { name, fields: [] },
        { withCredentials: true },
      )

      if (response.data?.success && response.data.type) {
        const created: ContentType = response.data.type
        setTypes((prev) => [created, ...prev])
        setEntriesByType((prev) => ({ ...prev, [created.id]: [] }))
        setSelectedTypeId(created.id)
        setTab('schema')
        setEditorSeed(null)
        toast.success(response.data.message ?? 'Content type created.')
      }
    } catch (error) {
      toast.error(extractErrorMessage(error, 'Could not create content type.'))
    } finally {
      setCreatingType(false)
    }
  }

  const saveType = async (
    typeId: string,
    payload: ContentTypeSavePayload,
  ): Promise<ContentType | null> => {
    try {
      const response = await axios.patch(
        `${API_ENDPOINT}/content/types/admin/${typeId}`,
        payload,
        { withCredentials: true },
      )

      if (response.data?.success && response.data.type) {
        const updated: ContentType = response.data.type
        setTypes((prev) =>
          prev.map((type) => (type.id === updated.id ? updated : type)),
        )
        return updated
      }

      toast.error('Could not save content type.')
      return null
    } catch (error) {
      toast.error(extractErrorMessage(error, 'Could not save content type.'))
      return null
    }
  }

  const handleDeleteType = async (typeId: string): Promise<void> => {
    try {
      const response = await axios.delete(
        `${API_ENDPOINT}/content/types/admin/${typeId}`,
        { withCredentials: true },
      )

      if (response.data?.success) {
        const remaining = types.filter((type) => type.id !== typeId)
        setTypes(remaining)
        if (selectedTypeId === typeId) {
          setSelectedTypeId(remaining[0]?.id ?? null)
        }
        setEntriesByType((prev) => {
          const next = { ...prev }
          delete next[typeId]
          return next
        })
        setTab('entries')
        setEditorSeed(null)
        toast.success(response.data.message ?? 'Content type deleted.')
      }
    } catch (error) {
      toast.error(extractErrorMessage(error, 'Could not delete content type.'))
    }
  }

  const handleNewEntry = () => {
    setEditorSeed({
      key: 'new',
      initial: {
        id: null,
        title: '',
        status: 'draft',
        data: {},
        updatedAt: null,
      },
    })
  }

  const handleOpenEntry = (entry: ContentEntry) => {
    setEditorSeed({ key: entry.id, initial: entryToDraft(entry) })
  }

  const handleBack = () => setEditorSeed(null)

  const handleSaveEntry = async (
    input: SaveEntryInput,
  ): Promise<SaveEntryResult> => {
    if (!selectedType) {
      const message = 'Content type not found.'
      toast.error(message)
      return { ok: false, message }
    }

    const body = {
      title: input.title,
      status: input.status,
      data: input.data,
    }

    try {
      const response = input.id
        ? await axios.patch(
            `${API_ENDPOINT}/content/entries/admin/${input.id}`,
            body,
            { withCredentials: true },
          )
        : await axios.post(
            `${API_ENDPOINT}/content/entries/admin`,
            { ...body, contentTypeId: selectedType.id },
            { withCredentials: true },
          )

      if (response.data?.success && response.data.entry) {
        const saved: ContentEntry = response.data.entry
        setEntriesByType((prev) => {
          const current = prev[selectedType.id] ?? []
          const exists = current.some((entry) => entry.id === saved.id)
          const nextEntries = exists
            ? current.map((entry) => (entry.id === saved.id ? saved : entry))
            : [saved, ...current]
          return { ...prev, [selectedType.id]: nextEntries }
        })
        toast.success(response.data.message ?? 'Entry saved.')
        return { ok: true, entry: saved }
      }

      const message = 'Could not save entry.'
      toast.error(message)
      return { ok: false, message }
    } catch (error) {
      const message = extractErrorMessage(error, 'Could not save entry.')
      toast.error(message)
      return { ok: false, message }
    }
  }

  const handleDeleteEntry = async (id: string): Promise<boolean> => {
    try {
      const response = await axios.delete(
        `${API_ENDPOINT}/content/entries/admin/${id}`,
        { withCredentials: true },
      )

      if (response.data?.success) {
        if (selectedTypeId) {
          setEntriesByType((prev) => ({
            ...prev,
            [selectedTypeId]: (prev[selectedTypeId] ?? []).filter(
              (entry) => entry.id !== id,
            ),
          }))
        }
        setEditorSeed(null)
        toast.success(response.data.message ?? 'Entry deleted.')
        return true
      }

      toast.error('Could not delete entry.')
      return false
    } catch (error) {
      toast.error(extractErrorMessage(error, 'Could not delete entry.'))
      return false
    }
  }

  const filterButtons: Array<{ key: ContentTab; label: string }> = [
    { key: 'entries', label: 'Entries' },
    { key: 'schema', label: 'Fields' },
  ]

  return (
    <div className="flex min-h-screen flex-col bg-sage font-hind text-ink antialiased lg:flex-row">
      <Sidebar />

      <main className="flex min-w-0 flex-1 flex-col px-6 pt-8 pb-2 sm:px-10 lg:pt-12 lg:pb-2">
        {editorSeed && selectedType ? (
          <ContentEntryEditor
            key={editorSeed.key}
            type={selectedType}
            initial={editorSeed.initial}
            onBack={handleBack}
            onSave={handleSaveEntry}
            onDelete={handleDeleteEntry}
          />
        ) : (
          <>
            <header>
              <h1 className="font-display text-5xl leading-tight sm:text-6xl">
                Content
              </h1>
              <p className="mt-2 max-w-md">
                The words, images and details that fill your pages.
              </p>
            </header>

            <div className="mt-8 grid gap-6 lg:grid-cols-[15rem_minmax(0,1fr)]">
              <aside className="bg-blush p-3 lg:sticky lg:top-6 lg:self-start">
                <h2 className="px-2 pb-2 font-display text-xl">
                  Content types
                </h2>
                <nav
                  aria-label="Content types"
                  className="flex flex-wrap gap-2 lg:flex-col lg:gap-1"
                >
                  {types.map((type) => (
                    <button
                      key={type.id}
                      type="button"
                      className="trow"
                      aria-current={type.id === selectedTypeId}
                      onClick={() => handleSelectType(type.id)}
                    >
                      <span className="tn">{type.name}</span>
                      <span className="n">
                        {(entriesByType[type.id] ?? []).length}
                      </span>
                    </button>
                  ))}
                  <button
                    type="button"
                    className="trow trow-new"
                    disabled={creatingType}
                    onClick={handleCreateType}
                  >
                    New content type
                  </button>
                </nav>
              </aside>

              {loading ? (
                <section className="min-w-0 border-2 border-ink bg-white p-6 sm:p-8">
                  <p role="status">Loading content…</p>
                </section>
              ) : !selectedType ? (
                <section className="border-2 border-ink bg-white p-6">
                  <div className="empty">
                    <Mandala className="pointer-events-none absolute -bottom-20 -right-20 w-56" />
                    <div className="relative">
                      <h2 className="font-display text-3xl">
                        Start with a content type
                      </h2>
                      <p className="mx-auto mt-2 max-w-md">
                        A content type is a kind of content, like Blog posts or
                        Menu items. Create one to choose which fields it has.
                      </p>
                    </div>
                  </div>
                </section>
              ) : (
                <section className="min-w-0 border-2 border-ink bg-white">
                  <div className="px-6 pt-6 sm:px-8 sm:pt-8">
                    <h2
                      id="typeTitle"
                      className="font-display text-4xl leading-tight"
                    >
                      {selectedType.name}
                    </h2>
                    <p className="mt-1 text-sm">
                      {selectedEntries.length}{' '}
                      {selectedEntries.length === 1 ? 'entry' : 'entries'},{' '}
                      {selectedType.fields.length}{' '}
                      {selectedType.fields.length === 1 ? 'field' : 'fields'}
                    </p>
                    <div
                      className="mt-5 flex gap-6 border-b-2 border-ink/20"
                      role="tablist"
                    >
                      {filterButtons.map((button) => (
                        <button
                          key={button.key}
                          type="button"
                          role="tab"
                          className="tab"
                          aria-selected={tab === button.key}
                          onClick={() => setTab(button.key)}
                        >
                          {button.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="p-6 sm:p-8">
                    {tab === 'schema' ? (
                      <ContentFieldsTab
                        key={selectedType.id}
                        type={selectedType}
                        entriesCount={selectedEntries.length}
                        onSave={saveType}
                        onDelete={handleDeleteType}
                      />
                    ) : (
                      <ContentEntriesTab
                        key={selectedType.id}
                        type={selectedType}
                        entries={selectedEntries}
                        onOpenEntry={handleOpenEntry}
                        onNewEntry={handleNewEntry}
                      />
                    )}
                  </div>
                </section>
              )}
            </div>
          </>
        )}

        <Footer />
      </main>
    </div>
  )
}

export default Content
