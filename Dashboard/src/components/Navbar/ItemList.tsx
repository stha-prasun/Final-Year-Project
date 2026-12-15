import type { PropsWithChildren } from 'react'
import type { NavbarItem, NavbarKid } from '../../redux/types'

const FIELD =
  'w-full border-0 border-b-2 border-ink/40 bg-transparent px-0 py-1.5 text-base font-normal focus:border-ink focus:bg-white/40 focus:outline-none'

const ROW_GRID =
  'grid gap-3 sm:grid-cols-[8rem_minmax(0,1fr)_minmax(0,1fr)_5rem_4.5rem] sm:items-center sm:gap-4'

const KID_GRID =
  'grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_2rem] sm:items-center'

const TYPES: { value: NavbarItem['type']; label: string }[] = [
  { value: 'link', label: 'Link' },
  { value: 'drop', label: 'Dropdown' },
  { value: 'btn', label: 'Button' },
]

const FieldLabel = ({ children }: PropsWithChildren) => (
  <span className="mb-1 block text-xs font-semibold sm:hidden">{children}</span>
)

type ItemListProps = {
  items: NavbarItem[]
  onAdd: () => void
  onUpdate: (id: number, patch: Partial<NavbarItem>) => void
  onDelete: (id: number) => void
  onUpdateKid: (
    itemId: number,
    index: number,
    patch: Partial<NavbarKid>,
  ) => void
  onAddKid: (itemId: number) => void
  onRemoveKid: (itemId: number, index: number) => void
}

const ItemList = ({
  items,
  onAdd,
  onUpdate,
  onDelete,
  onUpdateKid,
  onAddKid,
  onRemoveKid,
}: ItemListProps) => {
  return (
    <section aria-labelledby="items-h">
      <div className="flex items-baseline justify-between gap-4 border-b-4 border-ink pb-2">
        <h2 id="items-h" className="font-display text-2xl">
          Nav items
        </h2>
        <button
          type="button"
          onClick={onAdd}
          className="border-2 border-ink bg-marker px-4 py-1.5 font-semibold transition hover:bg-ink hover:text-marker focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          Add item
        </button>
      </div>

      <p className="mt-2 text-sm">
        Order values must be unique. Lower numbers appear first.
      </p>

      <div
        className="hidden border-b-2 border-ink/20 py-2 text-sm font-semibold sm:grid sm:grid-cols-[8rem_minmax(0,1fr)_minmax(0,1fr)_5rem_4.5rem] sm:gap-4"
        aria-hidden="true"
      >
        <span>Type</span>
        <span>Label</span>
        <span>URL</span>
        <span>Sort</span>
        <span className="text-right">Actions</span>
      </div>

      {items.length === 0 ? (
        <p className="border-b-2 border-ink/20 py-4 text-sm">
          No items yet. Use “Add item”.
        </p>
      ) : null}

      <ul>
        {items.map((item) => (
          <li key={item.id} className="border-b-2 border-ink/20 py-4">
            <div className={ROW_GRID}>
              <label className="min-w-0">
                <FieldLabel>Type</FieldLabel>
                <select
                  value={item.type}
                  onChange={(event) =>
                    onUpdate(item.id, {
                      type: event.target.value as NavbarItem['type'],
                    })
                  }
                  className={FIELD}
                >
                  {TYPES.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="min-w-0">
                <FieldLabel>Label</FieldLabel>
                <input
                  value={item.label}
                  onChange={(event) =>
                    onUpdate(item.id, { label: event.target.value })
                  }
                  className={FIELD}
                />
              </label>

              {item.type === 'drop' ? (
                <span className="self-end pb-1.5 text-sm text-ink/50">
                  Dropdown
                </span>
              ) : (
                <label className="min-w-0">
                  <FieldLabel>URL</FieldLabel>
                  <input
                    value={item.url ?? ''}
                    onChange={(event) =>
                      onUpdate(item.id, { url: event.target.value })
                    }
                    className={FIELD}
                  />
                </label>
              )}

              <label className="min-w-0">
                <FieldLabel>Sort</FieldLabel>
                <input
                  type="number"
                  min="0"
                  value={item.sortOrder}
                  onChange={(event) =>
                    onUpdate(item.id, {
                      sortOrder:
                        event.target.value === ''
                          ? 0
                          : Number.parseInt(event.target.value, 10),
                    })
                  }
                  className={FIELD}
                />
              </label>

              <button
                type="button"
                onClick={() => onDelete(item.id)}
                className="justify-self-start pb-1 text-sm font-semibold text-[#8A1C1C] underline underline-offset-2 hover:text-ink focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink sm:justify-self-end"
              >
                Delete
              </button>
            </div>

            {item.type === 'drop' ? (
              <div className="mt-3 border-l-2 border-ink/20 pl-4">
                <p className="text-sm font-semibold">Sub-links</p>
                <ul className="mt-2 space-y-2">
                  {(item.kids ?? []).map((kid, index) => (
                    <li key={index} className={KID_GRID}>
                      <input
                        value={kid.label}
                        onChange={(event) =>
                          onUpdateKid(item.id, index, {
                            label: event.target.value,
                          })
                        }
                        aria-label="Sub-link label"
                        className={`min-w-0 ${FIELD}`}
                      />
                      <input
                        value={kid.url}
                        onChange={(event) =>
                          onUpdateKid(item.id, index, {
                            url: event.target.value,
                          })
                        }
                        aria-label="Sub-link URL"
                        className={`min-w-0 ${FIELD}`}
                      />
                      <button
                        type="button"
                        onClick={() => onRemoveKid(item.id, index)}
                        aria-label="Remove sub-link"
                        className="justify-self-start px-2 text-xl font-semibold leading-none hover:text-[#8A1C1C] focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink sm:justify-self-center"
                      >
                        ×
                      </button>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => onAddKid(item.id)}
                  className="mt-2 text-sm font-semibold underline underline-offset-2 focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink"
                >
                  Add sub-link
                </button>
              </div>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  )
}

export default ItemList
