const ELEMENTS = [
  { type: 'heading', label: 'Heading' },
  { type: 'text', label: 'Text' },
  { type: 'button', label: 'Button' },
  { type: 'box', label: 'Container' },
  { type: 'image', label: 'Image placeholder' },
]

const AddElementsPanel = () => {
  return (
    <section className="bg-blush p-5">
      <h2 className="font-display text-xl">Add elements</h2>
      <p className="mt-1 text-sm">Drag an element onto the page.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {ELEMENTS.map((item) => (
          <button
            key={item.type}
            type="button"
            draggable
            onDragStart={(event) =>
              event.dataTransfer.setData('new-type', item.type)
            }
            className="cursor-grab border-2 border-dashed border-ink px-3 py-1.5 font-semibold transition hover:bg-marker focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            {item.label}
          </button>
        ))}
      </div>
    </section>
  )
}

export default AddElementsPanel
