import type { CanvasElement, PageElementType } from '../../redux/types'

const PALETTE = [
  '#1F2B26',
  '#AEC4B8',
  '#FAC461',
  '#FBC498',
  '#FFFFFF',
  '#8A1C1C',
  '#3E6B53',
]

const DEFAULT_BG: Record<PageElementType, string> = {
  heading: '#FFFFFF',
  text: '#FFFFFF',
  button: '#FAC461',
  box: '#FBC498',
  image: '#AEC4B8',
  collection: '#F3EEE3',
}

const DEFAULT_BORDER_WIDTH: Record<PageElementType, number> = {
  heading: 0,
  text: 0,
  button: 2,
  box: 2,
  image: 2,
  collection: 2,
}

const NUMBER_FIELD =
  'w-full border-0 border-b-2 border-ink/40 bg-transparent px-0 py-1 text-base font-normal focus:border-ink focus:bg-white/40 focus:outline-none'

type ColorFieldProps = {
  label: string
  value: string
  fallback: string
  onChange: (value: string) => void
  allowTransparent?: boolean
}

const ColorField = ({
  label,
  value,
  fallback,
  onChange,
  allowTransparent = false,
}: ColorFieldProps) => {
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

type ColorPanelProps = {
  element: CanvasElement
  onChange: (patch: Partial<CanvasElement>) => void
}

const ColorPanel = ({ element, onChange }: ColorPanelProps) => {
  const defaultBg = DEFAULT_BG[element.type] || '#FFFFFF'
  const defaultBorderWidth = DEFAULT_BORDER_WIDTH[element.type] ?? 0
  const borderWidth = element.borderWidth ?? defaultBorderWidth
  const radius = element.cornerRadius ?? 0

  return (
    <div>
      <ColorField
        label="Background"
        value={element.backgroundColor || ''}
        fallback={defaultBg}
        onChange={(value) => onChange({ backgroundColor: value || null })}
        allowTransparent
      />

      <ColorField
        label="Text"
        value={element.textColor || ''}
        fallback="#1F2B26"
        onChange={(value) => onChange({ textColor: value || null })}
      />

      <ColorField
        label="Border"
        value={element.borderColor || ''}
        fallback="#1F2B26"
        onChange={(value) => onChange({ borderColor: value || null })}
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
              onChange({ borderWidth: Number(event.target.value) || 0 })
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
              onChange({ cornerRadius: Number(event.target.value) || 0 })
            }
            className={NUMBER_FIELD}
          />
        </label>
      </div>

      <button
        type="button"
        onClick={() =>
          onChange({
            backgroundColor: null,
            textColor: null,
            borderColor: null,
            borderWidth: null,
            cornerRadius: null,
          })
        }
        className="mt-4 text-xs font-semibold text-ink/60 underline underline-offset-2 transition hover:text-ink"
      >
        Reset colours
      </button>
    </div>
  )
}

export default ColorPanel
