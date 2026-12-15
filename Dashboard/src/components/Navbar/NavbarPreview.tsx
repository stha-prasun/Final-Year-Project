import type { Navbar } from '../../redux/types'

const readable = (hex: string) => {
  const value = Number.parseInt(hex.slice(1), 16)
  const r = (value >> 16) & 255
  const g = (value >> 8) & 255
  const b = value & 255
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.6 ? '#1F2B26' : '#ffffff'
}

const buildCss = ({ bg, fg, accent, align }: Navbar) => `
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

const NavbarPreview = ({ settings }: { settings: Navbar }) => {
  const items = [...settings.items].sort(
    (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0),
  )

  return (
    <div className="min-w-0">
      <style>{buildCss(settings)}</style>

      <div className="nb-preview border-2 border-ink bg-white">
        <nav className="nb">
          <a className="nb-brand" onClick={(event) => event.preventDefault()}>
            {settings.logo ? <img src={settings.logo} alt="" /> : null}
            <span>{settings.brand}</span>
          </a>

          <ul>
            {items.map((item) => (
              <li key={item.id}>
                {item.type === 'drop' ? (
                  <details>
                    <summary>{item.label} ▾</summary>
                    <div>
                      {(item.kids ?? []).map((kid, index) => (
                        <a
                          key={index}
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
