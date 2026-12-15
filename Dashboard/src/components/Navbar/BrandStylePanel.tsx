import { useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'
import type { Navbar } from '../../redux/types'

const FIELD =
  'border-0 border-b-2 border-ink/40 bg-transparent px-0 py-1.5 text-base font-normal focus:border-ink focus:bg-white/40 focus:outline-none'

const MAX_LOGO_BYTES = 10 * 1024 * 1024
const LOGO_TYPES = 'image/jpeg,image/png,image/webp'

type BrandStylePanelProps = {
  settings: Navbar
  onChange: (patch: Partial<Navbar>) => void
  onUploadLogo: (file: File) => Promise<string>
}

const BrandStylePanel = ({
  settings,
  onChange,
  onUploadLogo,
}: BrandStylePanelProps) => {
  const fileRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (file.size > MAX_LOGO_BYTES) {
      toast.error('Image must be 10 MB or smaller')
      event.target.value = ''
      return
    }

    setUploading(true)
    try {
      const url = await onUploadLogo(file)
      onChange({ logo: url })
      toast.success('Logo uploaded')
    } catch (error) {
      toast.error(
        axios.isAxiosError(error)
          ? error.response?.data?.message
          : 'Could not upload logo',
      )
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const removeLogo = () => {
    onChange({ logo: '' })
    if (fileRef.current) fileRef.current.value = ''
  }

  return (
    <section className="border-2 border-ink p-5">
      <h2 className="font-display text-xl">Logo and style</h2>

      <label className="mt-3 block text-sm font-semibold">
        Brand name
        <input
          value={settings.brand}
          onChange={(event) => onChange({ brand: event.target.value })}
          className={`w-full ${FIELD}`}
        />
      </label>

      <label className="mt-4 block text-sm font-semibold">
        Logo image
        <input
          ref={fileRef}
          type="file"
          accept={LOGO_TYPES}
          onChange={handleFile}
          disabled={uploading}
          className="mt-1 block w-full text-sm font-normal file:mr-3 file:cursor-pointer file:border-2 file:border-ink file:bg-transparent file:px-3 file:py-1 file:font-semibold file:text-ink hover:file:bg-marker disabled:cursor-not-allowed disabled:opacity-60"
        />
      </label>
      {uploading ? (
        <p role="status" className="mt-2 text-sm font-semibold">
          Uploading…
        </p>
      ) : null}
      <button
        type="button"
        onClick={removeLogo}
        className="mt-2 text-sm font-semibold underline underline-offset-2 focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink"
      >
        Remove image
      </button>

      <label className="mt-4 block text-sm font-semibold">
        Menu position
        <select
          value={settings.align}
          onChange={(event) =>
            onChange({ align: event.target.value as Navbar['align'] })
          }
          className={`mt-1 w-full ${FIELD}`}
        >
          <option value="flex-end">Right</option>
          <option value="center">Center</option>
          <option value="flex-start">Left</option>
        </select>
      </label>

      <div className="mt-4 grid grid-cols-3 gap-3">
        <label className="block text-sm font-semibold">
          Background
          <input
            type="color"
            value={settings.bg}
            onChange={(event) => onChange({ bg: event.target.value })}
            className="mt-1 h-9 w-full cursor-pointer border-2 border-ink bg-transparent p-0.5"
          />
        </label>
        <label className="block text-sm font-semibold">
          Text
          <input
            type="color"
            value={settings.fg}
            onChange={(event) => onChange({ fg: event.target.value })}
            className="mt-1 h-9 w-full cursor-pointer border-2 border-ink bg-transparent p-0.5"
          />
        </label>
        <label className="block text-sm font-semibold">
          Accent
          <input
            type="color"
            value={settings.accent}
            onChange={(event) => onChange({ accent: event.target.value })}
            className="mt-1 h-9 w-full cursor-pointer border-2 border-ink bg-transparent p-0.5"
          />
        </label>
      </div>
    </section>
  )
}

export default BrandStylePanel
