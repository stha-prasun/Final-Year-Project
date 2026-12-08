import Mandala from '../shared/Mandala.jsx'

const ADD_ITEMS = [
  { type: 'link', label: 'Link' },
  { type: 'drop', label: 'Dropdown' },
  { type: 'btn', label: 'Button' },
]

const AddPanel = ({ onAdd, onDragStart, onDragEnd }) => {
  return (
    <section className="relative overflow-hidden bg-blush p-5">
      <Mandala className="pointer-events-none absolute -bottom-14 -right-14 w-44" />
      <div className="relative">
        <h2 className="font-display text-xl">Add to navbar</h2>
        <p className="mt-1 text-sm">Drag onto the preview, or click.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {ADD_ITEMS.map((item) => (
            <button
              key={item.type}
              type="button"
              draggable
              onClick={() => onAdd(item.type)}
              onDragStart={(event) => {
                event.dataTransfer.setData('text', 'x')
                onDragStart({ type: item.type })
              }}
              onDragEnd={onDragEnd}
              className="cursor-grab border-2 border-dashed border-ink bg-blush px-3 py-1.5 font-semibold transition hover:bg-marker focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}

export default AddPanel
