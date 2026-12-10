import { useEffect, useRef, useState } from 'react'
import AddElementsPanel from '../components/PageBuilder/AddElementsPanel.jsx'
import ElementInspector from '../components/PageBuilder/ElementInspector.jsx'
import PageCanvas from '../components/PageBuilder/PageCanvas.jsx'
import Sidebar from '../components/shared/Sidebar.jsx'

const MIN_PAGE_HEIGHT = 600
const DEFAULT_PAGE_HEIGHT = 1100
const MAX_PAGE_HEIGHT = 10000
const PAGE_CANVAS = { width: 1280, height: DEFAULT_PAGE_HEIGHT }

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

const ELEMENT_DEFAULTS = {
  heading: { text: 'New heading', width: 420, height: 70 },
  text: { text: 'Add your text here', width: 360, height: 40 },
  button: { text: 'Click me', width: 160, height: 52 },
  box: { text: 'Container', width: 320, height: 180 },
  image: { text: 'Image placeholder', width: 360, height: 240 },
}

const FIELD =
  'w-full border-0 border-b-2 border-ink/40 bg-transparent px-0 py-1.5 text-base font-normal focus:border-ink focus:bg-white/40 focus:outline-none'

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

  const nextId = useRef(SAMPLE_ELEMENTS.length + 1)
  const canvasRef = useRef(null)

  const { elements, name: pageName, canvas } = page

  useEffect(() => {
    setHeightText(String(canvas.height))
  }, [canvas.height])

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

  const selectedElement =
    elements.find((element) => element.id === selectedId) ?? null

  const pointOnCanvas = (event) => {
    const box = canvasRef.current.getBoundingClientRect()
    return {
      x: Math.round(event.clientX - box.left),
      y: Math.round(event.clientY - box.top),
    }
  }

  const addElement = (type, x, y) => {
    const defaults = ELEMENT_DEFAULTS[type]
    const id = nextId.current
    nextId.current += 1

    setElements((list) => [...list, { id, type, ...defaults, x, y }])
    setSelectedId(id)
  }

  const handleDrop = (event) => {
    event.preventDefault()

    const type = event.dataTransfer.getData('new-type')
    const defaults = ELEMENT_DEFAULTS[type]
    if (!defaults) return

    const point = pointOnCanvas(event)
    const x = clamp(point.x, 0, canvas.width - defaults.width)
    const y = Math.max(0, point.y)

    addElement(type, x, y)
  }

  const startMove = (id, event) => {
    const item = elements.find((element) => element.id === id)
    if (!item) return

    event.preventDefault()
    setSelectedId(id)

    const start = pointOnCanvas(event)
    const offsetX = start.x - item.x
    const offsetY = start.y - item.y

    const move = (moveEvent) => {
      const point = pointOnCanvas(moveEvent)
      const x = clamp(point.x - offsetX, 0, canvas.width - item.width)
      const y = Math.max(0, point.y - offsetY)

      setElements((list) =>
        list.map((element) =>
          element.id === id ? { ...element, x, y } : element,
        ),
      )
    }

    const stop = () => {
      document.removeEventListener('mousemove', move)
      document.removeEventListener('mouseup', stop)
    }

    document.addEventListener('mousemove', move)
    document.addEventListener('mouseup', stop)
  }

  const updateSelected = (patch) => {
    setElements((list) =>
      list.map((element) =>
        element.id === selectedId ? { ...element, ...patch } : element,
      ),
    )
  }

  const clampSelected = () => {
    setElements((list) =>
      list.map((element) => {
        if (element.id !== selectedId) return element

        const width = clamp(element.width, 30, canvas.width)
        const height = Math.max(20, element.height)
        const x = clamp(element.x, 0, canvas.width - width)
        const y = Math.max(0, element.y)

        return { ...element, width, height, x, y }
      }),
    )
  }

  const deleteSelected = () => {
    setElements((list) => list.filter((element) => element.id !== selectedId))
    setSelectedId(null)
  }

  const resetSample = () => {
    setPage({
      name: 'Untitled page',
      canvas: PAGE_CANVAS,
      elements: SAMPLE_ELEMENTS.map((element) => ({ ...element })),
    })
    setSelectedId(null)
    nextId.current = SAMPLE_ELEMENTS.length + 1
  }

  return (
    <div className="flex min-h-screen flex-col bg-sage font-hind text-ink antialiased lg:flex-row">
      <Sidebar />

      <main className="min-w-0 flex-1 px-6 py-8 sm:px-10 lg:py-12">
        <header>
          <h1 className="font-display text-5xl leading-tight sm:text-6xl">
            Page editor
          </h1>
          <p className="mt-2 max-w-md">
            Drag elements onto the page and place them exactly where you want
            them.
          </p>
        </header>

        <div className="mt-10 grid gap-10 xl:grid-cols-[19rem_minmax(0,1fr)]">
          <div className="min-w-0">
            <section className="bg-blush p-4">
              <div className="flex flex-wrap items-end gap-3">
                <label className="block min-w-[12rem] flex-1 text-sm font-semibold">
                  Page name
                  <input
                    value={pageName}
                    onChange={(event) => setPageName(event.target.value)}
                    className={FIELD}
                  />
                </label>
                <label className="block w-28 text-sm font-semibold">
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
                    className={FIELD}
                  />
                </label>
                <button
                  type="button"
                  onClick={resetSample}
                  className="border-2 border-ink px-4 py-1.5 font-semibold transition hover:bg-marker focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                  Reset sample
                </button>
              </div>
              <p
                role="status"
                className="mt-2 min-h-[1.5rem] text-sm font-semibold"
              >
                Preview only — changes are not saved.
              </p>
            </section>

            <div className="mt-4 max-h-[72vh] overflow-auto border-2 border-dashed border-ink bg-white/40 p-3">
              <PageCanvas
                canvasRef={canvasRef}
                canvas={canvas}
                elements={elements}
                selectedId={selectedId}
                onSelect={setSelectedId}
                onDeselect={() => setSelectedId(null)}
                onDragOver={(event) => event.preventDefault()}
                onDrop={handleDrop}
                onElementMouseDown={startMove}
              />
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
              <span>
                Select an element, then drag it anywhere on the page. Desktop
                page {canvas.width} × {canvas.height} px.
              </span>
              <span className="font-semibold">
                {elements.length}{' '}
                {elements.length === 1 ? 'element' : 'elements'}
              </span>
            </div>
          </div>

          <div className="min-w-0 space-y-6 xl:order-first">
            <AddElementsPanel />

            <ElementInspector
              element={selectedElement}
              onChange={updateSelected}
              onCommit={clampSelected}
              onDelete={deleteSelected}
            />
          </div>
        </div>
      </main>
    </div>
  )
}

export default PageBuilder
