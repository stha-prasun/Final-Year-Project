import { useEffect, useRef, useState } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'
import BrandStylePanel from '../components/Navbar/BrandStylePanel.jsx'
import ItemList from '../components/Navbar/ItemList.jsx'
import NavbarPreview from '../components/Navbar/NavbarPreview.jsx'
import Sidebar from '../components/shared/Sidebar.jsx'

const INITIAL_SETTINGS = {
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

const normalize = (data) => ({
  ...data,
  items: data.items.map((item, index) => ({
    ...item,
    id: index + 1,
    sortOrder: item.sortOrder ?? index,
  })),
})

const Navbar = () => {
  const API_ENDPOINT = import.meta.env.VITE_API_ENDPOINT
  const [navbar, setNavbar] = useState(INITIAL_SETTINGS)
  const [originalNavbar, setOriginalNavbar] = useState(null)
  const [saving, setSaving] = useState(false)
  const nextId = useRef(6)

  useEffect(() => {
    let active = true

    const loadNavbar = async () => {
      try {
        const res = await axios.get(`${API_ENDPOINT}/navbar`)
        if (!active || !res.data?.success) return

        const data = normalize(res.data.navbar)
        setNavbar(data)
        setOriginalNavbar(data)
        nextId.current = data.items.length + 1
      } catch (error) {
        toast.error(error.response?.data?.message || 'Could not load navbar')
      }
    }

    loadNavbar()

    return () => {
      active = false
    }
  }, [API_ENDPOINT])

  const saveNavbar = async () => {
    const orders = navbar.items.map((item) => item.sortOrder)

    if (new Set(orders).size !== orders.length) {
      toast.error('Sort order values must be unique')
      return
    }

    setSaving(true)

    try {
      const res = await axios.put(`${API_ENDPOINT}/navbar`, navbar, {
        headers: { 'Content-Type': 'application/json' },
        withCredentials: true,
      })

      if (res.data.success) {
        toast.success(res.data.message)
        setOriginalNavbar(navbar)
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not save navbar')
    } finally {
      setSaving(false)
    }
  }

  const uploadLogo = async (file) => {
    const formData = new FormData()
    formData.append('file', file)

    const res = await axios.post(`${API_ENDPOINT}/uploads/image`, formData, {
      withCredentials: true,
    })

    return res.data.url
  }

  const updateSettings = (patch) =>
    setNavbar((current) => ({ ...current, ...patch }))

  const updateItem = (id, patch) =>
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

  const deleteItem = (id) =>
    setNavbar((current) => ({
      ...current,
      items: current.items.filter((item) => item.id !== id),
    }))

  const addItem = () => {
    const maxOrder = navbar.items.reduce(
      (max, item) => Math.max(max, item.sortOrder ?? 0),
      -1,
    )

    const item = {
      id: nextId.current,
      type: 'link',
      label: 'New link',
      url: '#',
      sortOrder: maxOrder + 1,
    }
    nextId.current += 1

    setNavbar((current) => ({ ...current, items: [...current.items, item] }))
  }

  const updateKid = (itemId, index, patch) =>
    setNavbar((current) => ({
      ...current,
      items: current.items.map((item) =>
        item.id === itemId
          ? {
              ...item,
              kids: item.kids.map((kid, kidIndex) =>
                kidIndex === index ? { ...kid, ...patch } : kid,
              ),
            }
          : item,
      ),
    }))

  const addKid = (itemId) =>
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

  const removeKid = (itemId, index) =>
    setNavbar((current) => ({
      ...current,
      items: current.items.map((item) =>
        item.id === itemId
          ? {
              ...item,
              kids: item.kids.filter((_, kidIndex) => kidIndex !== index),
            }
          : item,
      ),
    }))

  return (
    <div className="flex min-h-screen flex-col bg-sage font-hind text-ink antialiased lg:flex-row">
      <Sidebar />

      <main className="min-w-0 flex-1 px-6 py-8 sm:px-10 lg:py-12">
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
      </main>
    </div>
  )
}

export default Navbar
