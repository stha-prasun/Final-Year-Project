import { useCallback, useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'
import RestoreConfirmModal from '../components/Backup/RestoreConfirmModal.tsx'
import Footer from '../components/shared/Footer.tsx'
import Mandala from '../components/shared/Mandala.tsx'
import Sidebar from '../components/shared/Sidebar.tsx'
import useGetBackupStatus from '../hooks/useGetBackupStatus'
import type { BackupRestoreSummary } from '../redux/types'

const API_ENDPOINT = import.meta.env.VITE_API_ENDPOINT
const FALLBACK_BACKUP_FILENAME = 'tvashta-backup.json'
const MAX_BACKUP_FILE_SIZE_BYTES = 10 * 1024 * 1024

type IncludedPart = {
  id: 'pages' | 'content' | 'navbar'
  name: string
  detail: string
}

const INCLUDED: IncludedPart[] = [
  { id: 'pages', name: 'Pages', detail: 'All pages and their page elements' },
  {
    id: 'content',
    name: 'Content',
    detail: 'All content types, fields, and entries',
  },
  {
    id: 'navbar',
    name: 'Navbar',
    detail: 'Navbar, menu items, and child links',
  },
]

const formatLastBackup = (value: string | null) => {
  if (!value) return 'Never'

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Unknown'

  return date.toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const extractBackupError = (error: unknown, fallback: string) => {
  if (axios.isAxiosError(error)) {
    const data: unknown = error.response?.data

    if (data && typeof data === 'object' && 'message' in data) {
      const message = data.message
      if (typeof message === 'string' && message.trim() !== '') {
        return message
      }
    }
  }

  return fallback
}

const getBackupFilename = (header: unknown) => {
  if (typeof header !== 'string') return FALLBACK_BACKUP_FILENAME

  const match = header.match(/filename="?([^";]+)"?/i)
  return match?.[1] ?? FALLBACK_BACKUP_FILENAME
}

const Backup = () => {
  const { status, loading, refetch } = useGetBackupStatus()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [downloading, setDownloading] = useState(false)
  const [restoring, setRestoring] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  const counts = status?.counts
  const countText = counts
    ? {
        pages: `Total: ${counts.pages}`,
        content: `Types: ${counts.contentTypes} · Entries: ${counts.contentEntries}`,
        navbar: `Items: ${counts.navbarItems}`,
      }
    : null
  const lastBackup = loading
    ? 'Loading...'
    : formatLastBackup(status?.lastBackupAt ?? null)

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null

    if (!file) {
      setSelectedFile(null)
      return
    }

    if (file.size > MAX_BACKUP_FILE_SIZE_BYTES) {
      toast.error('Backup file must be 10 MB or smaller.')
      setSelectedFile(null)
      event.target.value = ''
      return
    }

    setSelectedFile(file)
  }

  const handleDownload = async () => {
    setDownloading(true)

    try {
      const response = await axios.get<Blob>(`${API_ENDPOINT}/backup`, {
        withCredentials: true,
        responseType: 'blob',
      })

      const filename = getBackupFilename(
        response.headers['content-disposition'],
      )
      const url = URL.createObjectURL(response.data)
      const link = document.createElement('a')

      link.href = url
      link.download = filename
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)

      toast.success('Backup downloaded.')
      await refetch()
    } catch (error) {
      toast.error(extractBackupError(error, 'Could not download backup.'))
    } finally {
      setDownloading(false)
    }
  }

  const closeRestoreConfirm = useCallback(() => setConfirmOpen(false), [])

  const handleRestore = () => {
    if (!selectedFile) return
    setConfirmOpen(true)
  }

  const confirmRestore = async () => {
    if (!selectedFile) return

    setConfirmOpen(false)

    const formData = new FormData()
    formData.append('file', selectedFile)

    setRestoring(true)

    try {
      const response = await axios.post<{
        success: boolean
        message?: string
        restored?: BackupRestoreSummary
      }>(`${API_ENDPOINT}/backup/restore`, formData, {
        withCredentials: true,
      })

      if (response.data?.success) {
        toast.success(response.data.message ?? 'Backup restored successfully.')
        setSelectedFile(null)
        if (fileInputRef.current) {
          fileInputRef.current.value = ''
        }
        await refetch()
      }
    } catch (error) {
      toast.error(extractBackupError(error, 'Could not restore backup.'))
    } finally {
      setRestoring(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-sage font-hind text-ink antialiased lg:flex-row">
      <Sidebar />

      <main className="flex min-w-0 flex-1 flex-col px-6 pt-8 pb-2 sm:px-10 lg:pt-12 lg:pb-2">
        <header>
          <h1 className="font-display text-5xl leading-tight sm:text-6xl">
            Backup and restore
          </h1>
          <p className="mt-2 max-w-lg">
            Keep a copy of your site in one file, and bring it back whenever you
            need it.
          </p>
        </header>

        <section
          aria-label="Backup status"
          className="mt-8 border-2 border-ink bg-white px-6 py-5"
        >
          <div>
            <p className="text-sm font-semibold">Last backup</p>
            <p className="font-display text-3xl leading-tight">{lastBackup}</p>
            <p className="mt-1 text-sm">
              {loading
                ? 'Checking your backup status.'
                : status?.lastBackupAt
                  ? 'Your latest backup was downloaded on this date.'
                  : 'You haven’t made a backup yet. It’s a good idea to make one before big changes.'}
            </p>
          </div>
        </section>

        <div className="mt-6 grid gap-6 xl:grid-cols-2">
          <section aria-labelledby="backup-h" className="bg-blush p-6 sm:p-8">
            <h2 id="backup-h" className="font-display text-3xl leading-tight">
              Back up your site
            </h2>
            <p className="mt-2">
              You get one file with all of the data below. Keep it somewhere
              safe, like your computer or a cloud drive.
            </p>

            <ul className="mt-5 border-t-2 border-ink/20">
              {INCLUDED.map((part) => (
                <li
                  key={part.id}
                  className="flex items-start gap-3 border-b-2 border-ink/20 py-3"
                >
                  <span
                    aria-hidden="true"
                    className="mt-2 h-2.5 w-2.5 shrink-0 rotate-45 bg-ink"
                  />
                  <div className="min-w-0 flex-1">
                    <span className="block font-semibold">
                      {part.name}
                      {countText ? (
                        <span className="ml-2 text-xs font-semibold text-ink/65">
                          {countText[part.id]}
                        </span>
                      ) : (
                        <span className="ml-2 text-xs font-normal text-ink/55">
                          {loading ? 'Loading counts...' : 'Counts unavailable'}
                        </span>
                      )}
                    </span>
                    <span className="text-sm">{part.detail}</span>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              <button
                type="button"
                className="btn btn-pri disabled:cursor-not-allowed disabled:opacity-60"
                onClick={handleDownload}
                disabled={downloading}
              >
                {downloading ? 'Preparing backup...' : 'Download backup'}
              </button>
            </div>
          </section>

          <section
            aria-labelledby="restore-h"
            className="border-2 border-ink bg-white p-6 sm:p-8"
          >
            <h2 id="restore-h" className="font-display text-3xl leading-tight">
              Restore from a backup
            </h2>
            <p className="mt-2">
              Choose a backup file you made earlier. Restoring replaces all
              current pages, content, and navbar.
            </p>

            <div className="relative mt-5 overflow-hidden border-2 border-dashed border-ink px-6 py-10 text-center">
              <Mandala className="pointer-events-none absolute -bottom-20 -right-20 w-52" />
              <div className="relative">
                <p className="break-all font-semibold">
                  {selectedFile ? selectedFile.name : 'No backup file selected'}
                </p>
                <p className="my-1 text-sm">
                  {selectedFile
                    ? 'Ready to restore'
                    : 'Choose a .json backup file up to 10 MB'}
                </p>
                <label
                  className={`btn btn-dark inline-block cursor-pointer focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ink ${
                    restoring ? 'pointer-events-none opacity-60' : ''
                  }`}
                >
                  {restoring ? 'Restoring...' : 'Choose a file'}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json,application/json"
                    disabled={restoring}
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>

            <button
              type="button"
              className="btn btn-danger mt-5 disabled:cursor-not-allowed disabled:opacity-60"
              onClick={handleRestore}
              disabled={!selectedFile || restoring}
            >
              {restoring ? 'Restoring...' : 'Restore backup'}
            </button>
          </section>
        </div>

        <Footer />
      </main>

      {confirmOpen && selectedFile ? (
        <RestoreConfirmModal
          fileName={selectedFile.name}
          onCancel={closeRestoreConfirm}
          onConfirm={confirmRestore}
        />
      ) : null}
    </div>
  )
}

export default Backup
