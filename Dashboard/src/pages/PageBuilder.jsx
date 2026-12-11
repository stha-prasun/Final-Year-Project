import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import ColorPanel from '../components/PageBuilder/ColorPanel.jsx'
import PageCanvas from '../components/PageBuilder/PageCanvas.jsx'

const PAGE_WIDTH = 1280
const MIN_PAGE_HEIGHT = 600
const DEFAULT_PAGE_HEIGHT = 1100
const MAX_PAGE_HEIGHT = 10000
const PAGE_CANVAS = {
  width: PAGE_WIDTH,
  height: DEFAULT_PAGE_HEIGHT,
  background: '#FFFFFF',
}

const ELEMENT_TYPES = [
  { type: 'heading', label: 'Heading' },
  { type: 'text', label: 'Text' },
  { type: 'button', label: 'Button' },
  { type: 'box', label: 'Container' },
  { type: 'image', label: 'Image placeholder' },
]

const NAMES = {
  heading: 'Heading',
  text: 'Text',
  button: 'Button',
  box: 'Container',
  image: 'Image',
}

const ELEMENT_DEFAULTS = {
  heading: { text: 'New heading', width: 420, height: 70 },
  text: { text: 'Add your text here', width: 360, height: 40 },
  button: { text: 'Click me', width: 160, height: 52 },
  box: { text: 'Container', width: 320, height: 180 },
  image: { text: 'Image placeholder', width: 360, height: 240 },
}

const SAMPLE_ELEMENTS = [
  {
    id: 1,
    type: 'heading',
    text: 'Slow coffee, made by hand.',
    x: 120,
    y: 100,
    width: 540,
    height: 120,
  },
  {
    id: 2,
    type: 'text',
    text: 'Small-batch roasts from our harbor-side roastery.',
    x: 120,
    y: 250,
    width: 520,
    height: 40,
  },
  {
    id: 3,
    type: 'button',
    text: 'See the menu',
    x: 120,
    y: 320,
    width: 180,
    height: 52,
  },
  {
    id: 4,
    type: 'box',
    text: 'Open every day, 7am to 4pm',
    x: 120,
    y: 430,
    width: 420,
    height: 90,
  },
  {
    id: 5,
    type: 'image',
    text: 'Image placeholder',
    x: 740,
    y: 100,
    width: 420,
    height: 420,
  },
  {
    id: 6,
    type: 'heading',
    text: 'Our menu',
    x: 120,
    y: 700,
    width: 400,
    height: 70,
  },
  {
    id: 7,
    type: 'box',
    text: 'Cold brew',
    x: 120,
    y: 790,
    width: 330,
    height: 220,
  },
  {
    id: 8,
    type: 'box',
    text: 'Flat white',
    x: 475,
    y: 790,
    width: 330,
    height: 220,
  },
  {
    id: 9,
    type: 'box',
    text: 'Cardamom bun',
    x: 830,
    y: 790,
    width: 330,
    height: 220,
  },
]

const TOPBAR_FIELD =
  'w-44 border-0 border-b-2 border-sage/50 bg-transparent px-1 py-0.5 text-base font-normal text-white focus:border-marker focus:outline-none'
const TOPBAR_NUMBER =
  'w-20 border-0 border-b-2 border-sage/50 bg-transparent px-1 py-0.5 text-base font-normal text-white focus:border-marker focus:outline-none'
const BAR_FIELD =
  'w-full border-0 border-b-2 border-ink/40 bg-transparent px-0 py-1 text-base font-normal focus:border-ink focus:bg-white/40 focus:outline-none placeholder:text-ink/50 disabled:opacity-50'
const BAR_NUMBER =
  'w-16 border-0 border-b-2 border-ink/40 bg-transparent px-0 py-1 text-base font-normal focus:border-ink focus:bg-white/40 focus:outline-none disabled:opacity-50'
const TOPBAR_BUTTON =
  'border-2 border-sage/60 px-3 py-0.5 font-semibold text-sage transition hover:bg-sage hover:text-ink focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marker'
const CHIP =
  'cursor-grab border-2 border-dashed border-ink px-2.5 py-1 font-semibold transition hover:bg-marker focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink'

const clamp = (value, min, max) => Math.max(min, Math.min(max, value))

const contentBottom = (elements) =>
  elements.reduce(
    (max, element) => Math.max(max, element.y + element.height),
    0,
  )

const PageBuilder = () => {
  const [page, setPage] = useState({
    name: 'Untitled page',
    canvas: PAGE_CANVAS,
    elements: SAMPLE_ELEMENTS,
  })
  const [selectedId, setSelectedId] = useState(null)
  const [heightText, setHeightText] = useState(String(DEFAULT_PAGE_HEIGHT))
  const [menuOpen, setMenuOpen] = useState(false)
  const [colorsOpen, setColorsOpen] = useState(false)

  const nextId = useRef(SAMPLE_ELEMENTS.length + 1)
  const canvasRef = useRef(null)
  const viewportRef = useRef(null)

  const { elements, name: pageName, canvas } = page
  const selectedElement =
    elements.find((element) => element.id === selectedId) ?? null

  useEffect(() => {
    setHeightText(String(canvas.height))
  }, [canvas.height])

  useEffect(() => {
    if (!selectedElement) setColorsOpen(false)
  }, [selectedElement])

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        setColorsOpen(false)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  useEffect(() => {
    if (!menuOpen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [menuOpen])

  const setElements = (updater) => {
    setPage((current) => {
      const nextElements = updater(current.elements)
      const need = Math.ceil((contentBottom(nextElements) + 80) / 10) * 10
      const height = need > current.canvas.height ? need : current.canvas.height

      return {
        ...current,
        elements: nextElements,
        canvas:
          height === current.canvas.height
            ? current.canvas
            : { ...current.canvas, height },
      }
    })
  }

  const setPageName = (value) => {
    setPage((current) => ({ ...current, name: value }))
  }

  const setPageHeight = (value) => {
    setPage((current) => {
      const requested = clamp(
        Number(value) || DEFAULT_PAGE_HEIGHT,
        MIN_PAGE_HEIGHT,
        MAX_PAGE_HEIGHT,
      )
      const height = Math.max(
        MIN_PAGE_HEIGHT,
        contentBottom(current.elements),
        requested,
      )

      return { ...current, canvas: { ...current.canvas, height } }
    })
  }

  const setPageBackground = (background) => {
    setPage((current) => ({
      ...current,
      canvas: { ...current.canvas, background },
    }))
  }

  const pointOnCanvas = (clientX, clientY) => {
    const box = canvasRef.current.getBoundingClientRect()
    return {
      x: clientX - box.left,
      y: clientY - box.top,
    }
  }

  const addElement = (type, x, y) => {
    const defaults = ELEMENT_DEFAULTS[type]
    if (!defaults) return

    const id = nextId.current
    nextId.current += 1

    setElements((list) => [
      ...list,
      {
        id,
        type,
        ...defaults,
        x: clamp(Math.round(x), 0, PAGE_WIDTH - defaults.width),
        y: Math.max(0, Math.round(y)),
      },
    ])
    setSelectedId(id)
  }

  const addAtCenter = (type) => {
    const viewport = viewportRef.current
    if (!viewport) return

    const rect = viewport.getBoundingClientRect()
    const point = pointOnCanvas(
      rect.left + rect.width / 2,
      rect.top + rect.height / 2,
    )
    const defaults = ELEMENT_DEFAULTS[type]

    addElement(
      type,
      point.x - defaults.width / 2,
      point.y - defaults.height / 2,
    )
  }

  const handleDrop = (event) => {
    event.preventDefault()

    const type = event.dataTransfer.getData('new-type')
    if (!type || !ELEMENT_DEFAULTS[type]) return

    const point = pointOnCanvas(event.clientX, event.clientY)
    addElement(type, point.x, point.y)
  }

  const startMove = (id, event) => {
    if (event.button !== 0) return

    const item = elements.find((element) => element.id === id)
    if (!item) return

    event.preventDefault()
    setSelectedId(id)

    const start = pointOnCanvas(event.clientX, event.clientY)
    const offsetX = start.x - item.x
    const offsetY = start.y - item.y

    const move = (moveEvent) => {
      const point = pointOnCanvas(moveEvent.clientX, moveEvent.clientY)
      const x = clamp(Math.round(point.x - offsetX), 0, PAGE_WIDTH - item.width)
      const y = Math.max(0, Math.round(point.y - offsetY))

      setElements((list) =>
        list.map((element) =>
          element.id === id ? { ...element, x, y } : element,
        ),
      )
    }

    const stop = () => {
      document.removeEventListener('pointermove', move)
      document.removeEventListener('pointerup', stop)
      document.removeEventListener('pointercancel', stop)
    }

    document.addEventListener('pointermove', move)
    document.addEventListener('pointerup', stop)
    document.addEventListener('pointercancel', stop)
  }

  const updateSelected = (patch) => {
    setElements((list) =>
      list.map((element) =>
        element.id === selectedId ? { ...element, ...patch } : element,
      ),
    )
  }

  const updateNumberField = (key) => (event) => {
    const raw = Math.max(0, Number(event.target.value) || 0)

    setElements((list) =>
      list.map((element) => {
        if (element.id !== selectedId) return element

        const next = { ...element }

        if (key === 'width') {
          next.width = clamp(raw, 30, PAGE_WIDTH)
          next.x = Math.min(next.x, PAGE_WIDTH - next.width)
        } else if (key === 'height') {
          next.height = Math.max(20, raw)
        } else if (key === 'x') {
          next.x = clamp(raw, 0, PAGE_WIDTH - next.width)
        } else if (key === 'y') {
          next.y = Math.max(0, raw)
        }

        return next
      }),
    )
  }

  const deleteSelected = () => {
    setElements((list) => list.filter((element) => element.id !== selectedId))
    setSelectedId(null)
  }

  const resetSample = () => {
    if (
      !window.confirm(
        'Replace this page with the sample page? Your current layout will be lost.',
      )
    ) {
      return
    }

    setPage({
      name: 'Untitled page',
      canvas: PAGE_CANVAS,
      elements: SAMPLE_ELEMENTS.map((element) => ({ ...element })),
    })
    setSelectedId(null)
    setHeightText(String(DEFAULT_PAGE_HEIGHT))
    setColorsOpen(false)
    setMenuOpen(false)
    nextId.current = SAMPLE_ELEMENTS.length + 1
    viewportRef.current?.scrollTo(0, 0)
  }

  const backgroundIsHex = /^#[0-9a-f]{6}$/i.test(canvas.background || '')

  return (
    <div className="flex min-h-screen flex-col bg-sage font-hind text-ink antialiased lg:h-screen">
      <header className="flex shrink-0 flex-wrap items-center gap-x-5 gap-y-2 bg-ink px-4 py-2 text-sage">
        <button
          type="button"
          aria-expanded={menuOpen}
          aria-controls="drawer"
          onClick={() => setMenuOpen(true)}
          className="flex items-center gap-2 border-2 border-marker px-3 py-1 font-semibold text-marker transition hover:bg-marker hover:text-ink focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marker"
        >
          <span className="flex w-4 flex-col gap-[3px]" aria-hidden="true">
            <span className="h-0.5 bg-current" />
            <span className="h-0.5 bg-current" />
            <span className="h-0.5 bg-current" />
          </span>
          Menu
        </button>

        <span
          lang="sa"
          className="font-display text-2xl leading-[1.5] text-marker"
        >
          त्वष्टा
        </span>

        <label className="flex items-center gap-2 text-sm font-semibold">
          Page name
          <input
            value={pageName}
            onChange={(event) => setPageName(event.target.value)}
            className={TOPBAR_FIELD}
          />
        </label>

        <label className="flex items-center gap-2 text-sm font-semibold">
          Page height
          <input
            type="number"
            min={MIN_PAGE_HEIGHT}
            step={50}
            value={heightText}
            onChange={(event) => setHeightText(event.target.value)}
            onBlur={() => setPageHeight(heightText)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') event.currentTarget.blur()
            }}
            className={TOPBAR_NUMBER}
          />
        </label>

        <label className="flex items-center gap-2 text-sm font-semibold">
          Page colour
          <input
            type="color"
            value={backgroundIsHex ? canvas.background : '#FFFFFF'}
            onChange={(event) => setPageBackground(event.target.value)}
            className="h-7 w-9 cursor-pointer border-2 border-sage/50 bg-transparent p-0.5"
            aria-label="Page background colour"
          />
        </label>

        <div className="ml-auto flex items-center gap-4 text-sm">
          <span className="hidden lg:inline">
            Desktop page {PAGE_WIDTH} × {canvas.height} px
          </span>
          <span className="font-semibold text-white">
            {elements.length} {elements.length === 1 ? 'element' : 'elements'}
          </span>
          <span role="status" className="font-semibold text-marker">
            Preview only
          </span>
          <button type="button" onClick={resetSample} className={TOPBAR_BUTTON}>
            Reset sample
          </button>
        </div>
      </header>

      <div className="h-1 shrink-0 bg-marker" aria-hidden="true" />

      <div className="relative flex shrink-0 flex-wrap items-center gap-x-6 gap-y-2 bg-blush px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-sm font-semibold">Add</span>
          {ELEMENT_TYPES.map((item) => (
            <button
              key={item.type}
              type="button"
              draggable
              onDragStart={(event) =>
                event.dataTransfer.setData('new-type', item.type)
              }
              onClick={() => addAtCenter(item.type)}
              title="Drag onto the page, or click to add"
              className={CHIP}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-2 border-ink/25 xl:border-l-2 xl:pl-5">
          <h2 className="w-28 shrink-0 truncate whitespace-nowrap font-display text-xl">
            {selectedElement ? NAMES[selectedElement.type] : 'Properties'}
          </h2>

          <label className="flex min-w-[8rem] flex-1 items-center gap-1.5 text-sm font-semibold">
            Text
            <input
              value={selectedElement?.text ?? ''}
              onChange={(event) => updateSelected({ text: event.target.value })}
              disabled={!selectedElement}
              placeholder="Select an element"
              className={BAR_FIELD}
            />
          </label>

          <label className="flex items-center gap-1.5 text-sm font-semibold">
            X
            <input
              type="number"
              value={selectedElement?.x ?? ''}
              onChange={updateNumberField('x')}
              disabled={!selectedElement}
              className={BAR_NUMBER}
            />
          </label>

          <label className="flex items-center gap-1.5 text-sm font-semibold">
            Y
            <input
              type="number"
              value={selectedElement?.y ?? ''}
              onChange={updateNumberField('y')}
              disabled={!selectedElement}
              className={BAR_NUMBER}
            />
          </label>

          <label className="flex items-center gap-1.5 text-sm font-semibold">
            W
            <input
              type="number"
              value={selectedElement?.width ?? ''}
              onChange={updateNumberField('width')}
              disabled={!selectedElement}
              className={BAR_NUMBER}
            />
          </label>

          <label className="flex items-center gap-1.5 text-sm font-semibold">
            H
            <input
              type="number"
              value={selectedElement?.height ?? ''}
              onChange={updateNumberField('height')}
              disabled={!selectedElement}
              className={BAR_NUMBER}
            />
          </label>

          <button
            type="button"
            onClick={() => setColorsOpen((current) => !current)}
            disabled={!selectedElement}
            aria-expanded={colorsOpen}
            className="border-2 border-ink px-3 py-1 font-semibold transition enabled:hover:bg-marker disabled:opacity-50 focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            Colours
          </button>

          <button
            type="button"
            onClick={deleteSelected}
            disabled={!selectedElement}
            className="border-2 border-[#8A1C1C] px-3 py-1 font-semibold text-[#8A1C1C] transition enabled:hover:bg-[#8A1C1C] enabled:hover:text-white disabled:opacity-50 focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A1C1C]"
          >
            Delete
          </button>
        </div>

        {colorsOpen && selectedElement ? (
          <div className="absolute right-4 top-full z-20 mt-1 w-[min(26rem,92vw)] border-2 border-ink bg-blush p-4 shadow-[6px_6px_0_#1F2B26]">
            <div className="mb-1 flex items-center justify-between gap-3">
              <h3 className="font-display text-xl">Colours</h3>
              <button
                type="button"
                onClick={() => setColorsOpen(false)}
                className="text-xs font-semibold text-ink/60 underline underline-offset-2 transition hover:text-ink"
              >
                Close
              </button>
            </div>

            <ColorPanel element={selectedElement} onChange={updateSelected} />
          </div>
        ) : null}
      </div>

      <div
        ref={viewportRef}
        className="min-h-[75vh] flex-1 overflow-auto border-t-2 border-ink bg-white/40 lg:min-h-0"
      >
        <div className="mx-auto w-max p-4">
          <PageCanvas
            canvasRef={canvasRef}
            canvas={canvas}
            elements={elements}
            selectedId={selectedId}
            onSelect={setSelectedId}
            onDeselect={() => {
              setSelectedId(null)
              setColorsOpen(false)
            }}
            onDragOver={(event) => event.preventDefault()}
            onDrop={handleDrop}
            onElementPointerDown={startMove}
          />
        </div>
      </div>

      {menuOpen ? (
        <>
          <div
            className="fixed inset-0 z-40 bg-ink/50"
            onClick={() => setMenuOpen(false)}
            aria-hidden="true"
          />

          <div
            id="drawer"
            role="dialog"
            aria-label="Main menu"
            className="fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-ink text-sage shadow-xl"
          >
            <div className="flex items-start justify-between px-6 pt-6">
              <div>
                <span
                  lang="sa"
                  className="font-display text-6xl leading-[1.25] text-marker"
                >
                  त्वष्टा
                </span>
                <span className="mt-1 block text-sm font-semibold text-white">
                  Tvashta
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="px-1 text-2xl font-semibold leading-none text-sage hover:text-white focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-marker"
                aria-label="Close menu"
              >
                ×
              </button>
            </div>

            <nav
              aria-label="Main"
              className="mt-6 flex flex-1 flex-col gap-1 px-3"
            >
              <Link
                to="/dashboard"
                className="px-3 py-2 font-medium hover:text-white focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-marker"
              >
                Home
              </Link>
              <Link
                to="/pages"
                aria-current="page"
                className="nav-active flex items-center gap-3 whitespace-nowrap px-3 py-2 font-semibold text-marker"
              >
                Pages
              </Link>
              <Link
                to="/navbar"
                className="px-3 py-2 font-medium hover:text-white focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-marker"
              >
                Navbar
              </Link>
              <a
                href="#"
                className="px-3 py-2 font-medium hover:text-white focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-marker"
              >
                Components
              </a>
              <a
                href="#"
                className="px-3 py-2 font-medium hover:text-white focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-marker"
              >
                Content
              </a>
              <a
                href="#"
                className="px-3 py-2 font-medium hover:text-white focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-marker"
              >
                Media
              </a>
              <a
                href="#"
                className="px-3 py-2 font-medium hover:text-white focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-marker"
              >
                Settings
              </a>
            </nav>

            <div className="flex items-center gap-3 border-t border-sage/30 px-6 py-5">
              <span
                className="grid h-9 w-9 place-items-center bg-marker font-bold text-ink"
                aria-hidden="true"
              >
                P
              </span>
              <div className="leading-tight">
                <p className="font-semibold text-white">Prasun</p>
                <p className="text-sm">Owner</p>
              </div>
            </div>
          </div>
        </>
      ) : null}
    </div>
  )
}

export default PageBuilder
