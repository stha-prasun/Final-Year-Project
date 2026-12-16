import { useEffect, useState } from 'react'
import axios from 'axios'
import type { ContentType } from '../redux/types'

const API_ENDPOINT = import.meta.env.VITE_API_ENDPOINT

const useGetContentTypes = () => {
  const [contentTypes, setContentTypes] = useState<ContentType[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    const fetchTypes = async () => {
      try {
        const response = await axios.get(
          `${API_ENDPOINT}/content/types/admin`,
          { withCredentials: true },
        )

        if (active && response.data?.success) {
          setContentTypes(response.data.types ?? [])
        }
      } catch (error) {
        console.error('Error fetching content types:', error)
      } finally {
        if (active) setLoading(false)
      }
    }

    fetchTypes()

    return () => {
      active = false
    }
  }, [])

  return { contentTypes, loading }
}

export default useGetContentTypes
