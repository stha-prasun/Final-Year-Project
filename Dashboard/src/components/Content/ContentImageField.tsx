import { useState } from 'react'
import type { ChangeEvent } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'
import { extractErrorMessage } from './helpers'

const API_ENDPOINT = import.meta.env.VITE_API_ENDPOINT

type ContentImageFieldProps = {
  label: string
  value: string
  onChange: (url: string) => void
}

const ContentImageField = ({
  label,
  value,
  onChange,
}: ContentImageFieldProps) => {
  const [uploading, setUploading] = useState(false)

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) return

    const formData = new FormData()
    formData.append('file', file)

    setUploading(true)
    try {
      const response = await axios.post(
        `${API_ENDPOINT}/uploads/image`,
        formData,
        { withCredentials: true },
      )

      if (response.data?.success && typeof response.data.url === 'string') {
        onChange(response.data.url)
        toast.success('Image uploaded.')
      } else {
        toast.error('Could not upload image.')
      }
    } catch (error) {
      toast.error(extractErrorMessage(error, 'Could not upload image.'))
    } finally {
      setUploading(false)
      input.value = ''
    }
  }

  return (
    <div>
      {value ? (
        <>
          <img
            src={value}
            alt=""
            className="my-2 max-h-56 max-w-full border-2 border-ink"
          />
          <button
            type="button"
            className="btn btn-sm mb-2"
            onClick={() => onChange('')}
          >
            Remove image
          </button>
          <br />
        </>
      ) : null}
      <input
        type="file"
        accept="image/*"
        disabled={uploading}
        aria-label={`Choose image for ${label}`}
        onChange={handleFile}
        className="block w-full max-w-full text-sm font-normal file:mr-3 file:cursor-pointer file:border-2 file:border-ink file:bg-transparent file:px-3 file:py-1 file:font-semibold file:text-ink hover:file:bg-marker"
      />
      {uploading ? (
        <span role="status" className="mt-1 block text-sm text-ink/70">
          Uploading…
        </span>
      ) : null}
    </div>
  )
}

export default ContentImageField
