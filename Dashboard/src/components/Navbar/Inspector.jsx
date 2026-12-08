const FIELD =
  'w-full border-0 border-b-2 border-ink/40 bg-transparent px-0 py-1.5 text-base font-normal focus:border-ink focus:bg-white/40 focus:outline-none'
const BUTTON =
  'border-2 border-ink px-3 py-1.5 font-semibold transition hover:bg-marker focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink'

const NAMES = { link: 'link', drop: 'dropdown', btn: 'button' }

const Inspector = ({
  item,
  onUpdate,
  onUpdateKid,
  onAddKid,
  onRemoveKid,
  onMove,
  onDelete,
}) => {
  if (!item) {
    return (
      <section className="bg-blush p-5">
        <h2 className="font-display text-xl">Selected item</h2>
        <p className="mt-1 text-sm">Click an item in the navbar to edit it.</p>
      </section>
    )
  }

  return (
    <section className="bg-blush p-5">
      <h2 className="font-display text-xl">Edit {NAMES[item.type]}</h2>

      <label className="mt-3 block text-sm font-semibold">
        Label
        <input
          value={item.label}
          onChange={(event) => onUpdate({ label: event.target.value })}
          className={FIELD}
        />
      </label>

      {item.type === 'drop' ? (
        <>
          <p className="mt-4 text-sm font-semibold">Sub-links</p>
          {item.kids.map((kid, index) => (
            <div key={index} className="mt-2 flex items-center gap-2">
              <input
                value={kid.label}
                onChange={(event) =>
                  onUpdateKid(index, { label: event.target.value })
                }
                aria-label="Sub-link label"
                className={`min-w-0 flex-1 ${FIELD}`}
              />
              <input
                value={kid.url}
                onChange={(event) =>
                  onUpdateKid(index, { url: event.target.value })
                }
                aria-label="Sub-link URL"
                className={`min-w-0 flex-1 ${FIELD}`}
              />
              <button
                type="button"
                onClick={() => onRemoveKid(index)}
                aria-label="Remove sub-link"
                className="px-2 text-xl font-semibold leading-none hover:text-[#8A1C1C] focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink"
              >
                ×
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={onAddKid}
            className="mt-3 text-sm font-semibold underline underline-offset-2 focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink"
          >
            Add sub-link
          </button>
        </>
      ) : (
        <label className="mt-4 block text-sm font-semibold">
          URL
          <input
            value={item.url}
            onChange={(event) => onUpdate({ url: event.target.value })}
            className={FIELD}
          />
        </label>
      )}

      <div className="mt-5 flex flex-wrap gap-2">
        <button type="button" onClick={() => onMove(-1)} className={BUTTON}>
          Move left
        </button>
        <button type="button" onClick={() => onMove(1)} className={BUTTON}>
          Move right
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="border-2 border-[#8A1C1C] px-3 py-1.5 font-semibold text-[#8A1C1C] transition hover:bg-[#8A1C1C] hover:text-white focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A1C1C]"
        >
          Delete
        </button>
      </div>
    </section>
  )
}

export default Inspector
