import { useRef } from 'react'

const FIELD =
  'border-0 border-b-2 border-ink/40 bg-transparent px-0 py-1.5 text-base font-normal focus:border-ink focus:bg-white/40 focus:outline-none'

const BrandStylePanel = ({ settings, onChange }) => {
  const fileRef = useRef(null)

  const handleFile = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => onChange({ logo: reader.result })
    reader.readAsDataURL(file)
  }

  const removeLogo = () => {
    onChange({ logo: '' })
    if (fileRef.current) fileRef.current.value = ''
  }

  return (
    <section className="bg-blush p-5">
      <h2 className="font-display text-xl">Logo and style</h2>

      <label className="mt-3 block text-sm font-semibold">
        Brand name
        <input
          value={settings.brand}
          onChange={(event) => onChange({ brand: event.target.value })}
          className={`w-full ${FIELD}`}
        />
      </label>

      <label className="mt-4 block text-sm font-semibold">
        Logo image
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={handleFile}
          className="mt-1 block w-full text-sm font-normal file:mr-3 file:cursor-pointer file:border-2 file:border-ink file:bg-transparent file:px-3 file:py-1 file:font-semibold file:text-ink hover:file:bg-marker"
        />
      </label>
      <button
        type="button"
        onClick={removeLogo}
        className="mt-2 text-sm font-semibold underline underline-offset-2 focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink"
      >
        Remove image
      </button>

      <label className="mt-4 block text-sm font-semibold">
        Menu position
        <select
          value={settings.align}
          onChange={(event) => onChange({ align: event.target.value })}
          className={`mt-1 w-full ${FIELD}`}
        >
          <option value="flex-end">Right</option>
          <option value="center">Center</option>
          <option value="flex-start">Left</option>
        </select>
      </label>

      <div className="mt-4 grid grid-cols-3 gap-3">
        <label className="block text-sm font-semibold">
          Background
          <input
            type="color"
            value={settings.bg}
            onChange={(event) => onChange({ bg: event.target.value })}
            className="mt-1 h-9 w-full cursor-pointer border-2 border-ink bg-transparent p-0.5"
          />
        </label>
        <label className="block text-sm font-semibold">
          Text
          <input
            type="color"
            value={settings.fg}
            onChange={(event) => onChange({ fg: event.target.value })}
            className="mt-1 h-9 w-full cursor-pointer border-2 border-ink bg-transparent p-0.5"
          />
        </label>
        <label className="block text-sm font-semibold">
          Accent
          <input
            type="color"
            value={settings.accent}
            onChange={(event) => onChange({ accent: event.target.value })}
            className="mt-1 h-9 w-full cursor-pointer border-2 border-ink bg-transparent p-0.5"
          />
        </label>
      </div>
    </section>
  )
}

export default BrandStylePanel
