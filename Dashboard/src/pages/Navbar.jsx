import { useEffect, useRef, useState } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'
import AddPanel from '../components/Navbar/AddPanel.jsx'
import BrandStylePanel from '../components/Navbar/BrandStylePanel.jsx'
import Inspector from '../components/Navbar/Inspector.jsx'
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
    { id: 1, type: 'link', label: 'Home', url: '/' },
    {
      id: 2,
      type: 'drop',
      label: 'Menu',
      kids: [
        { label: 'Coffee', url: '/menu/coffee' },
        { label: 'Pastries', url: '/menu/pastries' },
      ],
    },
    { id: 3, type: 'link', label: 'About', url: '/about' },
    { id: 4, type: 'link', label: 'Gallery', url: '/gallery' },
    { id: 5, type: 'btn', label: 'Contact', url: '/contact' },
  ],
}

const normalize = (data) => ({
  ...data,
  items: data.items.map((item, index) => ({ ...item, id: index + 1 })),
})

const Navbar = () => {
  const API_ENDPOINT = import.meta.env.VITE_API_ENDPOINT
  const [navbar, setNavbar] = useState(INITIAL_SETTINGS)
  const [originalNavbar, setOriginalNavbar] = useState(null)
  const [selectedId, setSelectedId] = useState(null)
  const [drag, setDrag] = useState(null)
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

  const selectedItem =
    navbar.items.find((item) => item.id === selectedId) ?? null

  const updateSettings = (patch) =>
    setNavbar((current) => ({ ...current, ...patch }))

  const updateItem = (patch) => {
    setNavbar((current) => ({
      ...current,
      items: current.items.map((item) =>
        item.id === selectedId ? { ...item, ...patch } : item,
      ),
    }))
  }

  const updateKid = (index, patch) => {
    setNavbar((current) => ({
      ...current,
      items: current.items.map((item) =>
        item.id === selectedId
          ? {
              ...item,
              kids: item.kids.map((kid, kidIndex) =>
                kidIndex === index ? { ...kid, ...patch } : kid,
              ),
            }
          : item,
      ),
    }))
  }

  const addKid = () => {
    setNavbar((current) => ({
      ...current,
      items: current.items.map((item) =>
        item.id === selectedId
          ? { ...item, kids: [...item.kids, { label: 'New item', url: '#' }] }
          : item,
      ),
    }))
  }

  const removeKid = (index) => {
    setNavbar((current) => ({
      ...current,
      items: current.items.map((item) =>
        item.id === selectedId
          ? {
              ...item,
              kids: item.kids.filter((_, kidIndex) => kidIndex !== index),
            }
          : item,
      ),
    }))
  }

  const addItem = (type, at = navbar.items.length) => {
    const id = nextId.current
    nextId.current += 1

    const item = {
      id,
      type,
      label: { link: 'New link', drop: 'New menu', btn: 'Sign up' }[type],
    }
    if (type === 'drop') {
      item.kids = [{ label: 'First item', url: '#' }]
    } else {
      item.url = '#'
    }

    setNavbar((current) => {
      const items = [...current.items]
      const index = Math.min(Math.max(at, 0), items.length)
      items.splice(index, 0, item)
      return { ...current, items }
    })
    setSelectedId(id)
  }

  const moveSelected = (delta) => {
    setNavbar((current) => {
      const index = current.items.findIndex((item) => item.id === selectedId)
      const to = index + delta
      if (index === -1 || to < 0 || to >= current.items.length) return current

      const items = [...current.items]
      const [moved] = items.splice(index, 1)
      items.splice(to, 0, moved)
      return { ...current, items }
    })
  }

  const deleteSelected = () => {
    setNavbar((current) => ({
      ...current,
      items: current.items.filter((item) => item.id !== selectedId),
    }))
    setSelectedId(null)
  }

  const handleDrop = (at) => {
    if (!drag) return

    if (drag.type) {
      addItem(drag.type, at)
    } else {
      setNavbar((current) => {
        const from = current.items.findIndex((item) => item.id === drag.id)
        if (from === -1) return current

        const items = [...current.items]
        const [moved] = items.splice(from, 1)
        items.splice(from < at ? at - 1 : at, 0, moved)
        return { ...current, items }
      })
    }

    setDrag(null)
  }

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

        <div className="mt-10 grid gap-10 xl:grid-cols-[19rem_minmax(0,1fr)]">
          <NavbarPreview
            settings={navbar}
            selectedId={selectedId}
            drag={drag}
            onSelect={setSelectedId}
            onDragStartItem={(id) => setDrag({ id })}
            onDragEnd={() => setDrag(null)}
            onDrop={handleDrop}
          />

          <div className="min-w-0 space-y-6 xl:order-first">
            <AddPanel
              onAdd={(type) => addItem(type)}
              onDragStart={setDrag}
              onDragEnd={() => setDrag(null)}
            />

            <Inspector
              item={selectedItem}
              onUpdate={updateItem}
              onUpdateKid={updateKid}
              onAddKid={addKid}
              onRemoveKid={removeKid}
              onMove={moveSelected}
              onDelete={deleteSelected}
            />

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
