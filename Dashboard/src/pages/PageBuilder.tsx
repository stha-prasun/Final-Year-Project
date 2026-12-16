import { useEffect, useRef, useState } from 'react'
import type {
  DragEvent as ReactDragEvent,
  PointerEvent as ReactPointerEvent,
} from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import axios from 'axios'
import toast from 'react-hot-toast'
import ColorPanel from '../components/PageBuilder/ColorPanel.tsx'
import PageCanvas from '../components/PageBuilder/PageCanvas.tsx'
import useGetContentTypes from '../hooks/useGetContentTypes.ts'
import useGetPage from '../hooks/useGetPage'
import { useAppDispatch, useAppSelector } from '../redux/hooks'
import { setPage as setStoredPage } from '../redux/slices/pageSlice'
import type { CanvasElement, PageElementType } from '../redux/types'

type BuilderPage = {
  id: string | null
  title: string
  canvasWidth: number
  canvasHeight: number
  canvasBackground: string
  elements: CanvasElement[]
}

type GeometryKey =
  | 'x'
  | 'y'
  | 'width'
  | 'height'
  | 'mobileX'
  | 'mobileY'
  | 'mobileWidth'
  | 'mobileHeight'

const API_ENDPOINT = import.meta.env.VITE_API_ENDPOINT

const PAGE_WIDTH = 1280
const MOBILE_CANVAS_WIDTH = 390
const MOBILE_VIEW_ZOOM = 2
const MIN_PAGE_HEIGHT = 600
const DEFAULT_PAGE_HEIGHT = 1100
const MAX_PAGE_HEIGHT = 10000
const CANVAS_BACKGROUND = '#FFFFFF'

const ELEMENT_TYPES: { type: PageElementType; label: string }[] = [
  { type: 'heading', label: 'Heading' },
  { type: 'text', label: 'Text' },
  { type: 'button', label: 'Button' },
  { type: 'box', label: 'Container' },
  { type: 'image', label: 'Image placeholder' },
  { type: 'collection', label: 'Collection ★' },
]

const NAMES = {
  heading: 'Heading',
  text: 'Text',
  button: 'Button',
  box: 'Container',
  image: 'Image',
  collection: 'Collection',
}

const ELEMENT_DEFAULTS = {
  heading: { text: 'New heading', width: 420, height: 70 },
  text: { text: 'Add your text here', width: 360, height: 40 },
  button: { text: 'Click me', width: 160, height: 52 },
  box: { text: 'Container', width: 320, height: 180 },
  image: { text: 'Image placeholder', width: 360, height: 240 },
  collection: { text: '', width: 860, height: 400 },
}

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
const CHIP_NEW =
  'cursor-grab border-2 border-solid border-ink bg-ink px-2.5 py-1 font-semibold text-marker transition hover:bg-marker hover:text-ink focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink'

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value))

const isFiniteNumber = (value: number | null | undefined): value is number =>
  typeof value === 'number' && Number.isFinite(value)

const toApiElement = (element: CanvasElement) => ({
  type: element.type,
  text: element.text ?? '',
  x: Math.round(element.x),
  y: Math.round(element.y),
  width: Math.max(1, Math.round(element.width)),
  height: Math.max(1, Math.round(element.height)),
  mobileX: isFiniteNumber(element.mobileX) ? Math.round(element.mobileX) : null,
  mobileY: isFiniteNumber(element.mobileY) ? Math.round(element.mobileY) : null,
  mobileWidth: isFiniteNumber(element.mobileWidth)
    ? Math.max(1, Math.round(element.mobileWidth))
    : null,
  mobileHeight: isFiniteNumber(element.mobileHeight)
    ? Math.max(1, Math.round(element.mobileHeight))
    : null,
  backgroundColor: element.backgroundColor ?? null,
  textColor: element.textColor ?? null,
  borderColor: element.borderColor ?? null,
  borderWidth: isFiniteNumber(element.borderWidth)
    ? clamp(Math.round(element.borderWidth), 0, 24)
    : null,
  cornerRadius: isFiniteNumber(element.cornerRadius)
    ? clamp(Math.round(element.cornerRadius), 0, 200)
    : null,
  src: element.src || null,
  alt: element.alt || null,
  href: element.href || null,
  contentTypeId: element.contentTypeId ?? null,
  layout: element.layout ?? null,
  columns: element.columns ?? null,
  limit: element.limit ?? null,
})

const PageBuilder = () => {
  const { id: pageId } = useParams()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const storedPage = useAppSelector((state) => state.page.page)

  useGetPage(pageId)
  const { contentTypes } = useGetContentTypes()

  const [page, setPage] = useState<BuilderPage>({
    id: pageId ?? null,
    title: 'Untitled page',
    canvasWidth: PAGE_WIDTH,
    canvasHeight: DEFAULT_PAGE_HEIGHT,
    canvasBackground: CANVAS_BACKGROUND,
    elements: [],
  })
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop')
  const [saving, setSaving] = useState(false)
  const [heightText, setHeightText] = useState(String(DEFAULT_PAGE_HEIGHT))
  const [menuOpen, setMenuOpen] = useState(false)
  const [colorsOpen, setColorsOpen] = useState(false)
  const [collectionOpen, setCollectionOpen] = useState(false)

  const canvasRef = useRef<HTMLDivElement>(null)
  const viewportRef = useRef<HTMLDivElement>(null)

  const { elements } = page
  const selectedElement =
    elements.find((element) => element.id === selectedId) ?? null

  const mobileScale = MOBILE_CANVAS_WIDTH / (page.canvasWidth || PAGE_WIDTH)
  const deviceZoom = device === 'mobile' ? MOBILE_VIEW_ZOOM : 1

  const geometryKeys = (
    device === 'mobile'
      ? {
          x: 'mobileX',
          y: 'mobileY',
          width: 'mobileWidth',
          height: 'mobileHeight',
        }
      : { x: 'x', y: 'y', width: 'width', height: 'height' }
  ) as Record<'x' | 'y' | 'width' | 'height', GeometryKey>

  const deriveMobileGeometry = (
    element: CanvasElement,
    desktopWidth: number,
  ) => {
    const scale = MOBILE_CANVAS_WIDTH / (desktopWidth || PAGE_WIDTH)
    const mobileWidth = Math.max(1, Math.round(element.width * scale))
    const mobileHeight = Math.max(1, Math.round(element.height * scale))

    return {
      mobileX: clamp(
        Math.round(element.x * scale),
        0,
        MOBILE_CANVAS_WIDTH - mobileWidth,
      ),
      mobileY: Math.round(element.y * scale),
      mobileWidth,
      mobileHeight,
    }
  }

  const mobileGeometry = (element: CanvasElement) => ({
    x: element.mobileX ?? Math.round(element.x * mobileScale),
    y: element.mobileY ?? Math.round(element.y * mobileScale),
    width:
      element.mobileWidth ??
      Math.max(1, Math.round(element.width * mobileScale)),
    height:
      element.mobileHeight ??
      Math.max(1, Math.round(element.height * mobileScale)),
  })

  const activeGeometry = (element: CanvasElement) => {
    if (device === 'mobile') return mobileGeometry(element)
    return {
      x: element.x,
      y: element.y,
      width: element.width,
      height: element.height,
    }
  }

  const mobileCanvasHeight = Math.max(
    Math.round(page.canvasHeight * mobileScale),
    0,
    ...elements.map((element) => {
      const geometry = mobileGeometry(element)
      return geometry.y + geometry.height
    }),
  )

  const canvasWidth =
    device === 'mobile' ? MOBILE_CANVAS_WIDTH : page.canvasWidth
  const canvasHeight =
    device === 'mobile' ? mobileCanvasHeight : page.canvasHeight
  const selectedGeometry = selectedElement
    ? activeGeometry(selectedElement)
    : null

  useEffect(() => {
    if (device !== 'mobile') return

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPage((previous) => {
      let changed = false

      const nextElements = previous.elements.map((element) => {
        if (
          element.mobileX != null &&
          element.mobileY != null &&
          element.mobileWidth != null &&
          element.mobileHeight != null
        ) {
          return element
        }

        changed = true
        const derived = deriveMobileGeometry(element, previous.canvasWidth)

        return {
          ...element,
          mobileX: element.mobileX ?? derived.mobileX,
          mobileY: element.mobileY ?? derived.mobileY,
          mobileWidth: element.mobileWidth ?? derived.mobileWidth,
          mobileHeight: element.mobileHeight ?? derived.mobileHeight,
        }
      })

      return changed ? { ...previous, elements: nextElements } : previous
    })
  }, [device])

  useEffect(() => {
    if (!pageId) navigate('/pages', { replace: true })
  }, [pageId, navigate])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHeightText(String(page.canvasHeight))
  }, [page.canvasHeight])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setColorsOpen(false)
    setCollectionOpen(false)
  }, [selectedElement?.id])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        setColorsOpen(false)
        setCollectionOpen(false)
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

    // eslint-disable-next-line react-hooks/set-state-in-effect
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

  const setPageTitle = (title: string) => {
    setPage((previous) => ({ ...previous, title }))
  }

  const setPageHeight = (value: string | number) => {
    const height = clamp(
      Number(value) || DEFAULT_PAGE_HEIGHT,
      MIN_PAGE_HEIGHT,
      MAX_PAGE_HEIGHT,
    )

    setPage((previous) => ({ ...previous, canvasHeight: height }))
  }

  const setPageBackground = (canvasBackground: string) => {
    setPage((previous) => ({ ...previous, canvasBackground }))
  }

  const pointOnCanvas = (clientX: number, clientY: number) => {
    const box = canvasRef.current!.getBoundingClientRect()
    return {
      x: (clientX - box.left) / deviceZoom,
      y: (clientY - box.top) / deviceZoom,
    }
  }

  const toDesktopPoint = (x: number, y: number) =>
    device === 'mobile' ? { x: x / mobileScale, y: y / mobileScale } : { x, y }

  const addElement = (type: PageElementType, x: number, y: number) => {
    const defaults = ELEMENT_DEFAULTS[type]
    if (!defaults) return

    const base: CanvasElement = {
      id: crypto.randomUUID(),
      type,
      text: defaults.text,
      x: Math.round(x),
      y: Math.round(y),
      width: defaults.width,
      height: defaults.height,
      ...(type === 'collection'
        ? {
            contentTypeId: contentTypes[0]?.id ?? null,
            layout: 'grid',
            columns: 3,
            limit: 3,
          }
        : {}),
    }
    const element: CanvasElement = {
      ...base,
      ...deriveMobileGeometry(base, page.canvasWidth),
    }

    setPage((previous) => ({
      ...previous,
      elements: [...previous.elements, element],
    }))

    setSelectedId(element.id)
  }

  const addAtCenter = (type: PageElementType) => {
    const viewport = viewportRef.current
    if (!viewport) return

    const rect = viewport.getBoundingClientRect()
    const point = pointOnCanvas(
      rect.left + rect.width / 2,
      rect.top + rect.height / 2,
    )
    const defaults = ELEMENT_DEFAULTS[type]
    const desktopPoint = toDesktopPoint(point.x, point.y)

    addElement(
      type,
      desktopPoint.x - defaults.width / 2,
      desktopPoint.y - defaults.height / 2,
    )
  }

  const handleDrop = (event: ReactDragEvent) => {
    event.preventDefault()

    const type = event.dataTransfer.getData('new-type') as PageElementType
    if (!type || !ELEMENT_DEFAULTS[type]) return

    const point = pointOnCanvas(event.clientX, event.clientY)
    const desktopPoint = toDesktopPoint(point.x, point.y)
    addElement(type, desktopPoint.x, desktopPoint.y)
  }

  const updateElement = (id: string, changes: Partial<CanvasElement>) => {
    setPage((previous) => ({
      ...previous,
      elements: previous.elements.map((element) =>
        element.id === id ? { ...element, ...changes } : element,
      ),
    }))
  }

  const startMove = (element: CanvasElement, event: ReactPointerEvent) => {
    event.preventDefault()
    setSelectedId(element.id)

    const rect = canvasRef.current!.getBoundingClientRect()
    const geometry = activeGeometry(element)
    const offsetX = (event.clientX - rect.left) / deviceZoom - geometry.x
    const offsetY = (event.clientY - rect.top) / deviceZoom - geometry.y

    const move = (moveEvent: PointerEvent) => {
      const box = canvasRef.current!.getBoundingClientRect()

      updateElement(element.id, {
        [geometryKeys.x]: Math.max(
          0,
          Math.round((moveEvent.clientX - box.left) / deviceZoom - offsetX),
        ),
        [geometryKeys.y]: Math.max(
          0,
          Math.round((moveEvent.clientY - box.top) / deviceZoom - offsetY),
        ),
      } as Partial<CanvasElement>)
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

  const updateSelected = (changes: Partial<CanvasElement>) => {
    if (selectedId) updateElement(selectedId, changes)
  }

  const deleteElement = (id: string) => {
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
        `${API_ENDPOINT}/pages/admin/${page.id}`,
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
      toast.error(
        axios.isAxiosError(error)
          ? error.response?.data?.message
          : 'Could not save page',
      )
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
          <div
            className="flex items-center gap-1"
            role="group"
            aria-label="Canvas device"
          >
            <button
              type="button"
              onClick={() => setDevice('desktop')}
              aria-pressed={device === 'desktop'}
              className={TOPBAR_BUTTON}
              style={
                device === 'desktop'
                  ? { backgroundColor: '#aec4b8', color: '#1f2b26' }
                  : undefined
              }
            >
              Desktop
            </button>
            <button
              type="button"
              onClick={() => setDevice('mobile')}
              aria-pressed={device === 'mobile'}
              className={TOPBAR_BUTTON}
              style={
                device === 'mobile'
                  ? { backgroundColor: '#aec4b8', color: '#1f2b26' }
                  : undefined
              }
            >
              Mobile
            </button>
          </div>
          <span className="hidden lg:inline">
            {device === 'mobile'
              ? `Mobile canvas ${MOBILE_CANVAS_WIDTH} px`
              : `Desktop page ${page.canvasWidth} × ${page.canvasHeight} px`}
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
              className={item.type === 'collection' ? CHIP_NEW : CHIP}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-2 border-ink/25 xl:border-l-2 xl:pl-5">
          <h2 className="w-28 shrink-0 truncate whitespace-nowrap font-display text-xl">
            {selectedElement ? NAMES[selectedElement.type] : 'Properties'}
          </h2>

          {selectedElement?.type === 'collection' ? (
            <button
              type="button"
              onClick={() => {
                setCollectionOpen((current) => !current)
                setColorsOpen(false)
              }}
              aria-expanded={collectionOpen}
              aria-haspopup="dialog"
              className="flex max-w-56 items-center gap-1.5 border-2 border-ink bg-marker px-3 py-1 font-semibold transition hover:bg-ink hover:text-marker focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              <span className="shrink-0">Content</span>
              <span className="truncate font-normal">
                {contentTypes.find(
                  (type) => type.id === selectedElement.contentTypeId,
                )?.name ?? 'None'}
              </span>
              <span aria-hidden="true" className="text-xs">
                ▾
              </span>
            </button>
          ) : (
            <label className="flex min-w-[8rem] flex-1 items-center gap-1.5 text-sm font-semibold">
              Text
              <input
                value={selectedElement?.text ?? ''}
                onChange={(event) =>
                  updateSelected({ text: event.target.value })
                }
                disabled={!selectedElement}
                placeholder="Select an element"
                className={BAR_FIELD}
              />
            </label>
          )}

          <label className="flex items-center gap-1.5 text-sm font-semibold">
            X
            <input
              type="number"
              value={selectedGeometry?.x ?? ''}
              onChange={(event) =>
                updateSelected({
                  [geometryKeys.x]: Math.max(
                    0,
                    Number(event.target.value) || 0,
                  ),
                } as Partial<CanvasElement>)
              }
              disabled={!selectedElement}
              className={BAR_NUMBER}
            />
          </label>

          <label className="flex items-center gap-1.5 text-sm font-semibold">
            Y
            <input
              type="number"
              value={selectedGeometry?.y ?? ''}
              onChange={(event) =>
                updateSelected({
                  [geometryKeys.y]: Math.max(
                    0,
                    Number(event.target.value) || 0,
                  ),
                } as Partial<CanvasElement>)
              }
              disabled={!selectedElement}
              className={BAR_NUMBER}
            />
          </label>

          <label className="flex items-center gap-1.5 text-sm font-semibold">
            W
            <input
              type="number"
              value={selectedGeometry?.width ?? ''}
              onChange={(event) =>
                updateSelected({
                  [geometryKeys.width]: clamp(
                    Math.max(0, Number(event.target.value) || 0),
                    30,
                    canvasWidth,
                  ),
                } as Partial<CanvasElement>)
              }
              disabled={!selectedElement}
              className={BAR_NUMBER}
            />
          </label>

          <label className="flex items-center gap-1.5 text-sm font-semibold">
            H
            <input
              type="number"
              value={selectedGeometry?.height ?? ''}
              onChange={(event) =>
                updateSelected({
                  [geometryKeys.height]: Math.max(
                    0,
                    Number(event.target.value) || 0,
                  ),
                } as Partial<CanvasElement>)
              }
              disabled={!selectedElement}
              className={BAR_NUMBER}
            />
          </label>

          <button
            type="button"
            onClick={() => {
              setColorsOpen((current) => !current)
              setCollectionOpen(false)
            }}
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

        {collectionOpen && selectedElement?.type === 'collection' ? (
          <div className="absolute right-4 top-full z-20 mt-1 w-[min(26rem,92vw)] border-2 border-ink bg-blush p-4 shadow-[6px_6px_0_#1F2B26]">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h3 className="font-display text-xl">Collection content</h3>
              <button
                type="button"
                onClick={() => setCollectionOpen(false)}
                className="text-xs font-semibold text-ink/60 underline underline-offset-2 transition hover:text-ink"
              >
                Close
              </button>
            </div>

            <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className="mb-1 block text-sm font-semibold">Type</span>
                <select
                  value={selectedElement.contentTypeId ?? ''}
                  onChange={(event) =>
                    updateSelected({
                      contentTypeId: event.target.value || null,
                    })
                  }
                  disabled={contentTypes.length === 0}
                  className="field"
                >
                  <option value="">Select type</option>
                  {contentTypes.map((type) => (
                    <option key={type.id} value={type.id}>
                      {type.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="mb-1 block text-sm font-semibold">Layout</span>
                <select
                  value={selectedElement.layout ?? 'grid'}
                  onChange={(event) =>
                    updateSelected({ layout: event.target.value })
                  }
                  className="field"
                >
                  <option value="grid">Grid</option>
                  <option value="list">List</option>
                </select>
              </label>

              <label className="block">
                <span className="mb-1 block text-sm font-semibold">
                  Columns
                </span>
                <select
                  value={selectedElement.columns ?? 3}
                  onChange={(event) =>
                    updateSelected({ columns: Number(event.target.value) })
                  }
                  className="field"
                >
                  <option value={2}>2</option>
                  <option value={3}>3</option>
                </select>
              </label>

              <label className="block">
                <span className="mb-1 block text-sm font-semibold">Limit</span>
                <select
                  value={selectedElement.limit ?? 3}
                  onChange={(event) =>
                    updateSelected({ limit: Number(event.target.value) })
                  }
                  className="field"
                >
                  <option value={3}>3</option>
                  <option value={6}>6</option>
                </select>
              </label>
            </div>
          </div>
        ) : null}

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
            device={device}
            scale={device === 'mobile' ? mobileScale : 1}
            zoom={deviceZoom}
            width={canvasWidth}
            height={canvasHeight}
            background={page.canvasBackground}
            elements={elements}
            contentTypes={contentTypes}
            selectedId={selectedId}
            onSelect={setSelectedId}
            onDeselect={() => {
              setSelectedId(null)
              setColorsOpen(false)
              setCollectionOpen(false)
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
              <Link
                to="/content"
                className="px-3 py-2 font-medium hover:text-white focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-marker"
              >
                Content
              </Link>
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
