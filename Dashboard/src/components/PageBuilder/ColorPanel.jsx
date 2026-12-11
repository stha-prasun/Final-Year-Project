const PALETTE = [
  '#1F2B26',
  '#AEC4B8',
  '#FAC461',
  '#FBC498',
  '#FFFFFF',
  '#8A1C1C',
  '#3E6B53',
]

const DEFAULT_BG = {
  heading: '#FFFFFF',
  text: '#FFFFFF',
  button: '#FAC461',
  box: '#FBC498',
  image: '#AEC4B8',
}

const DEFAULT_BORDER_WIDTH = {
  heading: 0,
  text: 0,
  button: 2,
  box: 2,
  image: 2,
}

const NUMBER_FIELD =
  'w-full border-0 border-b-2 border-ink/40 bg-transparent px-0 py-1 text-base font-normal focus:border-ink focus:bg-white/40 focus:outline-none'

const ColorField = ({
  label,
  value,
  fallback,
  onChange,
  allowTransparent = false,
}) => {
  const safeValue = /^#[0-9a-f]{6}$/i.test(value || '') ? value : fallback

  return (
    <div className="mt-3">
      <span className="text-sm font-semibold">{label}</span>

      <div className="mt-1.5 flex items-center gap-2">
        <input
          type="color"
          value={safeValue}
          onChange={(event) => onChange(event.target.value)}
          className="h-9 w-11 shrink-0 cursor-pointer border-2 border-ink/25 bg-transparent p-0.5"
          aria-label={`${label} colour`}
        />
        <input
          type="text"
          value={value || ''}
          onChange={(event) => onChange(event.target.value)}
          placeholder={fallback}
          className="w-full border-0 border-b-2 border-ink/35 bg-transparent px-0 py-1.5 font-mono text-sm focus:border-ink focus:bg-white/40 focus:outline-none"
          aria-label={`${label} hex value`}
        />
      </div>

      <div className="mt-2 flex flex-wrap gap-1.5">
        {PALETTE.map((color) => (
          <button
            key={color}
            type="button"
            onClick={() => onChange(color)}
            className="h-6 w-6 border-2 border-ink/25 transition hover:-translate-y-0.5 hover:border-ink"
            style={{ backgroundColor: color }}
            title={color}
            aria-label={color}
          />
        ))}
        {allowTransparent ? (
          <button
            type="button"
            onClick={() => onChange('transparent')}
            className="h-6 w-6 border-2 border-ink/25 transition hover:-translate-y-0.5 hover:border-ink"
            style={{
              background:
                'linear-gradient(135deg,#fff 44%,#8A1C1C 44%,#8A1C1C 56%,#fff 56%)',
            }}
            title="Transparent"
            aria-label="Transparent"
          />
        ) : null}
      </div>
    </div>
  )
}

const ColorPanel = ({ element, onChange }) => {
  const style = element.style || {}
  const defaultBg = DEFAULT_BG[element.type] || '#FFFFFF'
  const defaultBorderWidth = DEFAULT_BORDER_WIDTH[element.type] ?? 0
  const borderWidth = style.borderWidth ?? defaultBorderWidth
  const radius = style.radius ?? 0

  const setStyle = (patch) => {
    onChange({ style: { ...style, ...patch } })
  }

  return (
    <div>
      <ColorField
        label="Background"
        value={style.bg || ''}
        fallback={defaultBg}
        onChange={(value) => setStyle({ bg: value })}
        allowTransparent
      />

      <ColorField
        label="Text"
        value={style.color || ''}
        fallback="#1F2B26"
        onChange={(value) => setStyle({ color: value })}
      />

      <ColorField
        label="Border"
        value={style.borderColor || ''}
        fallback="#1F2B26"
        onChange={(value) => setStyle({ borderColor: value })}
        allowTransparent
      />

      <div className="mt-4 grid grid-cols-2 gap-4">
        <label className="block text-sm font-semibold">
          Border width
          <input
            type="number"
            min="0"
            max="24"
            value={borderWidth}
            onChange={(event) =>
              setStyle({ borderWidth: Number(event.target.value) || 0 })
            }
            className={NUMBER_FIELD}
          />
        </label>
        <label className="block text-sm font-semibold">
          Corner radius
          <input
            type="number"
            min="0"
            max="200"
            value={radius}
            onChange={(event) =>
              setStyle({ radius: Number(event.target.value) || 0 })
            }
            className={NUMBER_FIELD}
          />
        </label>
      </div>

      <button
        type="button"
        onClick={() => onChange({ style: {} })}
        className="mt-4 text-xs font-semibold text-ink/60 underline underline-offset-2 transition hover:text-ink"
      >
        Reset colours
      </button>
    </div>
  )
}

export default ColorPanel
