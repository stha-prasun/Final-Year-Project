import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import axios from 'axios'
import toast from 'react-hot-toast'
import ColorPanel from '../components/PageBuilder/ColorPanel.jsx'
import PageCanvas from '../components/PageBuilder/PageCanvas.jsx'
import useGetPage from '../hooks/useGetPage'
import { useAppDispatch, useAppSelector } from '../redux/hooks'
import { setPage as setStoredPage } from '../redux/slices/pageSlice'

const API_ENDPOINT = import.meta.env.VITE_API_ENDPOINT

const PAGE_WIDTH = 1280
const MIN_PAGE_HEIGHT = 600
const DEFAULT_PAGE_HEIGHT = 1100
const MAX_PAGE_HEIGHT = 10000
const CANVAS_BACKGROUND = '#FFFFFF'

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

const COLOR_PATTERN = /^(#[0-9a-f]{6}|transparent)$/i

const TOPBAR_FIELD =
  'w-44 border-0 border-b-2 border-sage/50 bg-transparent px-1 py-0.5 text-base font-normal text-white focus:border-marker focus:outline-none'
const TOPBAR_NUMBER =
  'w-20 border-0 border-b-2 border-sage/50 bg-transparent px-1 py-0.5 text-base font-normal text-white focus:border-marker focus:outline-none'
const BAR_FIELD =
  'w-full border-0 border-b-2 border-ink/40 bg-transparent px-0 py-1 text-base font-normal focus:border-ink focus:bg-white/40 focus:outline-none placeholder:text-ink/50 disabled:opacity-50'
const BAR_NUMBER =
  'w-16 border-0 border-b-2 border-ink/40 bg-transparent px-0 py-1 text-base font-normal focus:border-ink focus:bg-white/40 focus:outline-none disabled:opacity-50'
const TOPBAR_BUTTON =
  'border-2 border-sage/60 px-3 py-0.5 font-semibold text-sage transition hover:bg-sage hover:text-ink focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marker disabled:cursor-not-allowed disabled:opacity-50'
const CHIP =
  'cursor-grab border-2 border-dashed border-ink px-2.5 py-1 font-semibold transition hover:bg-marker focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink'

const clamp = (value, min, max) => Math.max(min, Math.min(max, value))

const safeColor = (value) => (COLOR_PATTERN.test(value || '') ? value : null)

const toApiElement = (element) => ({
  type: element.type,
  text: element.text ?? '',
  x: Math.round(element.x),
  y: Math.round(element.y),
  width: Math.max(1, Math.round(element.width)),
  height: Math.max(1, Math.round(element.height)),
  backgroundColor: safeColor(element.backgroundColor),
  textColor: safeColor(element.textColor),
  borderColor: safeColor(element.borderColor),
  borderWidth: Number.isFinite(element.borderWidth)
    ? clamp(Math.round(element.borderWidth), 0, 24)
    : null,
  cornerRadius: Number.isFinite(element.cornerRadius)
    ? clamp(Math.round(element.cornerRadius), 0, 200)
    : null,
  src: element.src || null,
  alt: element.alt || null,
  href: element.href || null,
})

const PageBuilder = () => {
  const { id: pageId } = useParams()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const storedPage = useAppSelector((state) => state.page.page)

  useGetPage(pageId)

  const [page, setPage] = useState({
    id: pageId ?? null,
    title: 'Untitled page',
    canvasWidth: PAGE_WIDTH,
    canvasHeight: DEFAULT_PAGE_HEIGHT,
    canvasBackground: CANVAS_BACKGROUND,
    elements: [],
  })
  const [selectedId, setSelectedId] = useState(null)
  const [saving, setSaving] = useState(false)
  const [heightText, setHeightText] = useState(String(DEFAULT_PAGE_HEIGHT))
  const [menuOpen, setMenuOpen] = useState(false)
  const [colorsOpen, setColorsOpen] = useState(false)

  const canvasRef = useRef(null)
  const viewportRef = useRef(null)

  const { elements } = page
  const selectedElement =
    elements.find((element) => element.id === selectedId) ?? null

  useEffect(() => {
    if (!pageId) navigate('/pages', { replace: true })
  }, [pageId, navigate])

  useEffect(() => {
    setHeightText(String(page.canvasHeight))
  }, [page.canvasHeight])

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

  useEffect(() => {
    if (!storedPage || storedPage.id !== pageId) return

    setPage({
      id: storedPage.id,
      title: storedPage.title,
      canvasWidth: storedPage.canvasWidth,
      canvasHeight: storedPage.canvasHeight,
      canvasBackground: storedPage.canvasBackground,
      elements: storedPage.elements.map((element) => ({ ...element })),
    })
    setSelectedId(null)
  }, [storedPage, pageId])

  const setPageTitle = (title) => {
    setPage((previous) => ({ ...previous, title }))
  }

  const setPageHeight = (value) => {
    const height = clamp(
      Number(value) || DEFAULT_PAGE_HEIGHT,
      MIN_PAGE_HEIGHT,
      MAX_PAGE_HEIGHT,
    )

    setPage((previous) => ({ ...previous, canvasHeight: height }))
  }

  const setPageBackground = (canvasBackground) => {
    setPage((previous) => ({ ...previous, canvasBackground }))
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

    const element = {
      id: crypto.randomUUID(),
      type,
      text: defaults.text,
      x: clamp(Math.round(x), 0, page.canvasWidth - defaults.width),
      y: Math.max(0, Math.round(y)),
      width: defaults.width,
      height: defaults.height,
    }

    setPage((previous) => ({
      ...previous,
      elements: [...previous.elements, element],
      canvasHeight: Math.max(
        previous.canvasHeight,
        element.y + element.height + 80,
      ),
    }))

    setSelectedId(element.id)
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

  const updateElement = (id, changes) => {
    setPage((previous) => ({
      ...previous,
      elements: previous.elements.map((element) =>
        element.id === id ? { ...element, ...changes } : element,
      ),
    }))
  }

  const startMove = (element, event) => {
    if (event.button !== 0) return

    event.preventDefault()
    setSelectedId(element.id)

    const rect = canvasRef.current.getBoundingClientRect()
    const offsetX = event.clientX - rect.left - element.x
    const offsetY = event.clientY - rect.top - element.y

    const move = (moveEvent) => {
      const box = canvasRef.current.getBoundingClientRect()

      updateElement(element.id, {
        x: clamp(
          Math.round(moveEvent.clientX - box.left - offsetX),
          0,
          page.canvasWidth - element.width,
        ),
        y: Math.max(0, Math.round(moveEvent.clientY - box.top - offsetY)),
      })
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

  const updateSelected = (changes) => {
    if (selectedId) updateElement(selectedId, changes)
  }

  const updateNumberField = (key) => (event) => {
    const raw = Math.max(0, Number(event.target.value) || 0)

    if (key === 'width') {
      updateSelected({ width: clamp(raw, 30, page.canvasWidth) })
    } else {
      updateSelected({ [key]: raw })
    }
  }

  const deleteElement = (id) => {
    setPage((previous) => ({
      ...previous,
      elements: previous.elements.filter((element) => element.id !== id),
    }))

    setSelectedId(null)
  }

  const deleteSelected = () => {
    if (selectedId) deleteElement(selectedId)
  }

  const savePage = async () => {
    if (!page.id) return

    setSaving(true)

    try {
      const response = await axios.patch(
        `${API_ENDPOINT}/pages/${page.id}`,
        {
          title: page.title.trim() || 'Untitled page',
          canvasWidth: Math.round(page.canvasWidth),
          canvasHeight: Math.round(
            clamp(
              Number(heightText) || page.canvasHeight,
              MIN_PAGE_HEIGHT,
              MAX_PAGE_HEIGHT,
            ),
          ),
          canvasBackground: page.canvasBackground,
          elements: page.elements.map(toApiElement),
        },
        { withCredentials: true },
      )

      if (response.data?.success) {
        dispatch(setStoredPage(response.data.page))
        toast.success(response.data.message)
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not save page')
    } finally {
      setSaving(false)
    }
  }

  const backgroundIsHex = /^#[0-9a-f]{6}$/i.test(page.canvasBackground || '')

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
            value={page.title}
            onChange={(event) => setPageTitle(event.target.value)}
            maxLength={80}
            className={TOPBAR_FIELD}
          />
        </label>

        <label className="flex items-center gap-2 text-sm font-semibold">
          Page height
          <input
            type="number"
            min={MIN_PAGE_HEIGHT}
            max={MAX_PAGE_HEIGHT}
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
            value={backgroundIsHex ? page.canvasBackground : CANVAS_BACKGROUND}
            onChange={(event) => setPageBackground(event.target.value)}
            className="h-7 w-9 cursor-pointer border-2 border-sage/50 bg-transparent p-0.5"
            aria-label="Page background colour"
          />
        </label>

        <div className="ml-auto flex items-center gap-4 text-sm">
          <span className="hidden lg:inline">
            Desktop page {page.canvasWidth} × {page.canvasHeight} px
          </span>
          <span className="font-semibold text-white">
            {elements.length} {elements.length === 1 ? 'element' : 'elements'}
          </span>
          <button
            type="button"
            onClick={savePage}
            disabled={saving || !page.id}
            className={TOPBAR_BUTTON}
          >
            {saving ? 'Saving…' : 'Save page'}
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
            width={page.canvasWidth}
            height={page.canvasHeight}
            background={page.canvasBackground}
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
