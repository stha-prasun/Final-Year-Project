import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import toast from 'react-hot-toast'
import PageCardMenu from '../components/Pages/PageCardMenu.tsx'
import PageDetailsModal from '../components/Pages/PageDetailsModal.tsx'
import Footer from '../components/shared/Footer.tsx'
import Mandala from '../components/shared/Mandala.tsx'
import Sidebar from '../components/shared/Sidebar.tsx'
import useGetAllPages from '../hooks/useGetAllPages'
import { useAppDispatch, useAppSelector } from '../redux/hooks'
import { setPages } from '../redux/slices/pagesSlice'
import type { PageCreateInput, PageListItem } from '../redux/types'

const API_ENDPOINT = import.meta.env.VITE_API_ENDPOINT

const Pages = () => {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const pages = useAppSelector((state) => state.pages.pages)
  const [creating, setCreating] = useState(false)
  const [editingPage, setEditingPage] = useState<PageListItem | null>(null)

  useGetAllPages()

  const handleCreate = async (metadata: PageCreateInput) => {
    try {
      const response = await axios.post(
        `${API_ENDPOINT}/pages/admin`,
        metadata,
        {
          withCredentials: true,
        },
      )

      if (response.data?.success) {
        const page = response.data.page
        dispatch(setPages([page, ...pages]))
        setCreating(false)
        toast.success(response.data.message)
        navigate(`/page-builder/${page.id}`)
      }
    } catch (error) {
      toast.error(
        axios.isAxiosError(error)
          ? error.response?.data?.message
          : 'Could not create page',
      )
    }
  }

  const handleUpdate = async (metadata: PageCreateInput) => {
    if (!editingPage) return

    try {
      const response = await axios.patch(
        `${API_ENDPOINT}/pages/admin/${editingPage.id}`,
        metadata,
        {
          withCredentials: true,
        },
      )

      if (response.data?.success) {
        const updated = response.data.page
        dispatch(
          setPages(
            pages.map((item) => (item.id === updated.id ? updated : item)),
          ),
        )
        setEditingPage(null)
        toast.success(response.data.message)
      }
    } catch (error) {
      toast.error(
        axios.isAxiosError(error)
          ? error.response?.data?.message
          : 'Could not update page',
      )
    }
  }

  const handleDelete = async (page: PageListItem) => {
    if (!window.confirm(`Delete “${page.title}”? This can’t be undone.`)) {
      return
    }

    try {
      const response = await axios.delete(
        `${API_ENDPOINT}/pages/admin/${page.id}`,
        {
          withCredentials: true,
        },
      )

      if (response.data?.success) {
        dispatch(setPages(pages.filter((item) => item.id !== page.id)))
        toast.success(response.data.message)
      }
    } catch (error) {
      toast.error(
        axios.isAxiosError(error)
          ? error.response?.data?.message
          : 'Could not delete page',
      )
    }
  }

  const countText =
    pages.length === 0
      ? 'You haven’t made any pages yet.'
      : pages.length === 1
        ? 'You have 1 page.'
        : `You have ${pages.length} pages.`

  return (
    <div className="flex min-h-screen flex-col bg-sage font-hind text-ink antialiased lg:flex-row">
      <Sidebar />

      <main className="flex min-w-0 flex-1 flex-col px-6 pt-8 pb-2 sm:px-10 lg:pt-12 lg:pb-2">
        <header className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h1 className="font-display text-5xl leading-tight sm:text-6xl">
              Pages
            </h1>
            <p role="status" className="mt-2">
              {countText}
            </p>
          </div>

          {pages.length > 0 ? (
            <button
              type="button"
              onClick={() => setCreating(true)}
              className="border-2 border-ink bg-marker px-5 py-3 font-semibold transition hover:bg-ink hover:text-marker focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              Create new page
            </button>
          ) : null}
        </header>

        {pages.length === 0 ? (
          <section className="relative mt-10 overflow-hidden bg-blush p-8 sm:p-10">
            <Mandala className="pointer-events-none absolute -bottom-24 -right-24 w-72" />
            <div className="relative max-w-md">
              <h2 className="font-display text-3xl leading-tight">
                No pages yet
              </h2>
              <p className="mt-2">Every page you make will show up here.</p>
              <button
                type="button"
                onClick={() => setCreating(true)}
                className="mt-6 border-2 border-ink bg-ink px-5 py-3 font-semibold text-marker transition hover:bg-marker hover:text-ink focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                Create your first page
              </button>
            </div>
          </section>
        ) : (
          <ul className="mt-10 grid gap-6 sm:grid-cols-2 2xl:grid-cols-3">
            {pages.map((page) => (
              <li key={page.id} className="flex flex-col bg-blush p-4">
                <Link
                  to={`/page-builder/${page.id}`}
                  aria-label={`Edit ${page.title}`}
                  className="block focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                  <div className="relative grid aspect-[16/10] place-items-center overflow-hidden border-2 border-ink/10 bg-paper">
                    <span className="font-display text-6xl text-ink/20">
                      {(page.title || 'Page').charAt(0).toUpperCase()}
                    </span>
                    <span className="absolute bottom-2.5 right-3 text-[0.6rem] font-bold uppercase tracking-[0.2em] text-ink/35">
                      Page
                    </span>
                  </div>
                </Link>

                <div className="mt-4 flex items-start justify-between gap-2">
                  <h2 className="min-w-0 truncate text-xl font-semibold">
                    {page.title}
                  </h2>
                  <PageCardMenu
                    pageTitle={page.title}
                    onEditDetails={() => setEditingPage(page)}
                    onDelete={() => handleDelete(page)}
                  />
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
                  <Link
                    to={`/page-builder/${page.id}`}
                    className="border-2 border-ink bg-ink px-4 py-1.5 font-semibold text-marker transition hover:bg-marker hover:text-ink focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                  >
                    Edit
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}

        <Footer />
      </main>

      {creating ? (
        <PageDetailsModal
          pages={pages}
          onClose={() => setCreating(false)}
          onCreate={handleCreate}
        />
      ) : editingPage ? (
        <PageDetailsModal
          pages={pages}
          page={editingPage}
          onClose={() => setEditingPage(null)}
          onUpdate={handleUpdate}
        />
      ) : null}
    </div>
  )
}

export default Pages
