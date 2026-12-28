import { useEffect, useState } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'
import BrandStylePanel from '../components/Navbar/BrandStylePanel.tsx'
import ItemList from '../components/Navbar/ItemList.tsx'
import Footer from '../components/shared/Footer.tsx'
import NavbarPreview from '../components/Navbar/NavbarPreview.tsx'
import Sidebar from '../components/shared/Sidebar.tsx'
import useGetNavbar from '../hooks/useGetNavbar'
import { useAppDispatch, useAppSelector } from '../redux/hooks'
import { setNavbar as setStoredNavbar } from '../redux/slices/navbarSlice'
import type {
  Navbar as NavbarSettings,
  NavbarItem,
  NavbarKid,
} from '../redux/types'

const API_ENDPOINT = import.meta.env.VITE_API_ENDPOINT

const INITIAL_SETTINGS: NavbarSettings = {
  brand: 'Tvashta',
  logo: '',
  align: 'flex-end',
  bg: '#ffffff',
  fg: '#1F2B26',
  accent: '#FAC461',
  items: [
    { id: 1, type: 'link', label: 'Home', url: '/', sortOrder: 0 },
    {
      id: 2,
      type: 'drop',
      label: 'Menu',
      sortOrder: 1,
      kids: [
        { label: 'Coffee', url: '/menu/coffee' },
        { label: 'Pastries', url: '/menu/pastries' },
      ],
    },
    { id: 3, type: 'link', label: 'About', url: '/about', sortOrder: 2 },
    { id: 4, type: 'link', label: 'Gallery', url: '/gallery', sortOrder: 3 },
    { id: 5, type: 'btn', label: 'Contact', url: '/contact', sortOrder: 4 },
  ],
}

const Navbar = () => {
  const dispatch = useAppDispatch()
  const storedNavbar = useAppSelector((state) => state.navbar.navbar)
  const [navbar, setNavbar] = useState<NavbarSettings>(INITIAL_SETTINGS)
  const [saving, setSaving] = useState(false)

  useGetNavbar()

  useEffect(() => {
    if (!storedNavbar) return

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNavbar({
      ...storedNavbar,
      items: storedNavbar.items.map((item, index) => ({
        ...item,
        id: item.id ?? index + 1,
        sortOrder: item.sortOrder ?? index,
      })),
    })
  }, [storedNavbar])

  const saveNavbar = async () => {
    setSaving(true)

    try {
      const res = await axios.put(`${API_ENDPOINT}/navbar`, navbar, {
        headers: { 'Content-Type': 'application/json' },
        withCredentials: true,
      })

      if (res.data.success) {
        toast.success(res.data.message)
        dispatch(setStoredNavbar(navbar))
      }
    } catch (error) {
      toast.error(
        axios.isAxiosError(error)
          ? error.response?.data?.message
          : 'Could not save navbar',
      )
    } finally {
      setSaving(false)
    }
  }

  const uploadLogo = async (file: File) => {
    const formData = new FormData()
    formData.append('file', file)

    const res = await axios.post(`${API_ENDPOINT}/uploads/image`, formData, {
      withCredentials: true,
    })

    return res.data.url
  }

  const updateSettings = (patch: Partial<NavbarSettings>) =>
    setNavbar((current) => ({ ...current, ...patch }))

  const updateItem = (id: number, patch: Partial<NavbarItem>) =>
    setNavbar((current) => ({
      ...current,
      items: current.items.map((item) => {
        if (item.id !== id) return item
        const next = { ...item, ...patch }
        if (next.type === 'drop' && !next.kids) {
          next.kids = [{ label: 'New item', url: '#' }]
        }
        return next
      }),
    }))

  const deleteItem = (id: number) =>
    setNavbar((current) => ({
      ...current,
      items: current.items.filter((item) => item.id !== id),
    }))

  const addItem = () => {
    const nextId = Math.max(0, ...navbar.items.map((item) => item.id)) + 1
    const nextOrder =
      Math.max(-1, ...navbar.items.map((item) => item.sortOrder)) + 1

    const item: NavbarItem = {
      id: nextId,
      type: 'link',
      label: 'New link',
      url: '#',
      sortOrder: nextOrder,
    }

    setNavbar((current) => ({ ...current, items: [...current.items, item] }))
  }

  const updateKid = (
    itemId: number,
    index: number,
    patch: Partial<NavbarKid>,
  ) =>
    setNavbar((current) => ({
      ...current,
      items: current.items.map((item) =>
        item.id === itemId
          ? {
              ...item,
              kids: (item.kids ?? []).map((kid, kidIndex) =>
                kidIndex === index ? { ...kid, ...patch } : kid,
              ),
            }
          : item,
      ),
    }))

  const addKid = (itemId: number) =>
    setNavbar((current) => ({
      ...current,
      items: current.items.map((item) =>
        item.id === itemId
          ? {
              ...item,
              kids: [...(item.kids ?? []), { label: 'New item', url: '#' }],
            }
          : item,
      ),
    }))

  const removeKid = (itemId: number, index: number) =>
    setNavbar((current) => ({
      ...current,
      items: current.items.map((item) =>
        item.id === itemId
          ? {
              ...item,
              kids: (item.kids ?? []).filter(
                (_, kidIndex) => kidIndex !== index,
              ),
            }
          : item,
      ),
    }))

  return (
    <div className="flex min-h-screen flex-col bg-sage font-hind text-ink antialiased lg:flex-row">
      <Sidebar />

      <main className="flex min-w-0 flex-1 flex-col px-6 pt-8 pb-2 sm:px-10 lg:pt-12 lg:pb-2">
        <header className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h1 className="font-display text-5xl leading-tight sm:text-6xl">
              Navbar
            </h1>
            <p className="mt-2 max-w-md">
              Build the menu at the top of every page. Changes preview live.
            </p>
          </div>
          <button
            type="button"
            onClick={saveNavbar}
            disabled={saving}
            className="border-2 border-ink bg-marker px-5 py-3 font-semibold transition hover:bg-ink hover:text-marker focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? 'Saving…' : 'Save navbar'}
          </button>
        </header>

        <section aria-labelledby="preview-h" className="mt-10">
          <div className="flex items-baseline justify-between border-b-4 border-ink pb-2">
            <h2 id="preview-h" className="font-display text-2xl">
              Preview
            </h2>
            <span className="text-sm">
              {navbar.items.length}{' '}
              {navbar.items.length === 1 ? 'item' : 'items'}
            </span>
          </div>
          <div className="mt-4">
            <NavbarPreview settings={navbar} />
          </div>
        </section>

        <div className="mt-12 grid gap-10 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
          <div className="min-w-0">
            <ItemList
              items={navbar.items}
              onAdd={addItem}
              onUpdate={updateItem}
              onDelete={deleteItem}
              onUpdateKid={updateKid}
              onAddKid={addKid}
              onRemoveKid={removeKid}
            />
          </div>

          <div className="min-w-0">
            <BrandStylePanel
              settings={navbar}
              onChange={updateSettings}
              onUploadLogo={uploadLogo}
            />
          </div>
        </div>

        <Footer />
      </main>
    </div>
  )
}

export default Navbar
