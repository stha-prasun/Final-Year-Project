import { useState } from 'react'

const safeUrl = (value) =>
  /^\s*(javascript|data|vbscript):/i.test(value || '') ? '#' : value

const readable = (hex) => {
  const value = Number.parseInt(hex.slice(1), 16)
  const r = (value >> 16) & 255
  const g = (value >> 8) & 255
  const b = value & 255
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.6 ? '#1F2B26' : '#ffffff'
}

const buildCss = ({ bg, fg, accent, align }) => `
.nb-preview .nb{display:flex;flex-wrap:wrap;align-items:center;gap:20px;padding:14px 20px;background:${bg};color:${fg};font:15px system-ui,sans-serif}
.nb-preview .nb a,.nb-preview .nb summary{color:inherit;text-decoration:none;cursor:pointer;display:block;padding:6px 4px}
.nb-preview .nb .nb-brand{display:flex;align-items:center;gap:8px;font-weight:700;font-size:18px}
.nb-preview .nb img{height:32px}
.nb-preview .nb ul{display:flex;flex:1;flex-wrap:wrap;align-items:center;justify-content:${align};gap:16px;list-style:none;margin:0;padding:0}
.nb-preview .nb summary{list-style:none}
.nb-preview .nb details{position:relative}
.nb-preview .nb details div{position:absolute;right:0;min-width:170px;background:${bg};box-shadow:0 8px 24px #0003;border-radius:8px;padding:6px 12px;z-index:5}
.nb-preview .nb .nb-btn{background:${accent};color:${readable(accent)};padding:8px 14px;border-radius:7px}
.nb-preview .nb a:hover,.nb-preview .nb summary:hover{text-decoration:underline}
`

const NavbarPreview = ({
  settings,
  selectedId,
  drag,
  onSelect,
  onDragStartItem,
  onDragEnd,
  onDrop,
}) => {
  const [over, setOver] = useState(false)

  const handleDrop = (event) => {
    event.preventDefault()
    setOver(false)
    if (!drag) return

    const li = event.target.closest('li[data-id]')
    let at = settings.items.length
    if (li) {
      const rect = li.getBoundingClientRect()
      const index = settings.items.findIndex(
        (item) => item.id === Number(li.dataset.id),
      )
      at = index + (event.clientX > rect.left + rect.width / 2 ? 1 : 0)
    }

    onDrop(at)
  }

  return (
    <div className="min-w-0">
      <style>{buildCss(settings)}</style>
      <p className="text-sm">
        Click an item to edit it. Drag items to reorder them.
      </p>

      <div
        className={`nb-preview mx-auto mt-4 min-h-[22rem] border-2 bg-white/40 ${
          over ? 'border-solid bg-marker/35' : 'border-dashed border-ink'
        }`}
        onDragOver={(event) => {
          if (drag) {
            event.preventDefault()
            setOver(true)
          }
        }}
        onDragLeave={() => setOver(false)}
        onDrop={handleDrop}
      >
        <nav className="nb">
          <a
            className="nb-brand"
            href="#"
            onClick={(event) => event.preventDefault()}
          >
            {settings.logo ? <img src={settings.logo} alt="" /> : null}
            <span>{settings.brand}</span>
          </a>

          <ul>
            {settings.items.map((item) => (
              <li
                key={item.id}
                data-id={item.id}
                draggable
                onClick={() => onSelect(item.id)}
                onDragStart={(event) => {
                  event.dataTransfer.setData('text', 'x')
                  onDragStartItem(item.id)
                }}
                onDragEnd={onDragEnd}
                className={`cursor-grab rounded-md border border-dashed ${
                  selectedId === item.id
                    ? 'border-ink'
                    : 'border-transparent hover:border-ink/40'
                }`}
              >
                {item.type === 'drop' ? (
                  <details>
                    <summary>{item.label} ▾</summary>
                    <div>
                      {item.kids.map((kid, index) => (
                        <a
                          key={index}
                          href={safeUrl(kid.url)}
                          onClick={(event) => event.preventDefault()}
                        >
                          {kid.label}
                        </a>
                      ))}
                    </div>
                  </details>
                ) : (
                  <a
                    className={item.type === 'btn' ? 'nb-btn' : undefined}
                    href={safeUrl(item.url)}
                    onClick={(event) => event.preventDefault()}
                  >
                    {item.label}
                  </a>
                )}
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  )
}

export default NavbarPreview
