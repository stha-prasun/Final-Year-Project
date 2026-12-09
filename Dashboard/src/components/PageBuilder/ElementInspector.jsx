const FIELD =
  'w-full border-0 border-b-2 border-ink/40 bg-transparent px-0 py-1.5 text-base font-normal focus:border-ink focus:bg-white/40 focus:outline-none'

const NAMES = {
  heading: 'Heading',
  text: 'Text',
  button: 'Button',
  box: 'Container',
  image: 'Image placeholder',
}

const ElementInspector = ({ element, onChange, onCommit, onDelete }) => {
  if (!element) {
    return (
      <section className="bg-blush p-5">
        <h2 className="font-display text-xl">Properties</h2>
        <p className="mt-1 text-sm">
          Select an element on the page to edit it.
        </p>
      </section>
    )
  }

  const updateNumber = (key) => (event) => {
    onChange({ [key]: Number(event.target.value) || 0 })
  }

  return (
    <section className="bg-blush p-5">
      <h2 className="font-display text-xl">{NAMES[element.type]}</h2>

      <label className="mt-3 block text-sm font-semibold">
        Text
        <input
          value={element.text}
          onChange={(event) => onChange({ text: event.target.value })}
          className={FIELD}
        />
      </label>

      <div className="mt-4 grid grid-cols-2 gap-4">
        <label className="block text-sm font-semibold">
          X position
          <input
            type="number"
            value={element.x}
            onChange={updateNumber('x')}
            onBlur={onCommit}
            className={FIELD}
          />
        </label>
        <label className="block text-sm font-semibold">
          Y position
          <input
            type="number"
            value={element.y}
            onChange={updateNumber('y')}
            onBlur={onCommit}
            className={FIELD}
          />
        </label>
        <label className="block text-sm font-semibold">
          Width
          <input
            type="number"
            value={element.width}
            onChange={updateNumber('width')}
            onBlur={onCommit}
            className={FIELD}
          />
        </label>
        <label className="block text-sm font-semibold">
          Height
          <input
            type="number"
            value={element.height}
            onChange={updateNumber('height')}
            onBlur={onCommit}
            className={FIELD}
          />
        </label>
      </div>

      <button
        type="button"
        onClick={onDelete}
        className="mt-5 border-2 border-[#8A1C1C] px-3 py-1.5 font-semibold text-[#8A1C1C] transition hover:bg-[#8A1C1C] hover:text-white focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A1C1C]"
      >
        Delete element
      </button>
    </section>
  )
}

export default ElementInspector
