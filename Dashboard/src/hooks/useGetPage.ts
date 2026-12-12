import { useCallback, useEffect } from 'react'
import axios from 'axios'
import { useAppDispatch } from '../redux/hooks'
import { setPage } from '../redux/slices/pageSlice'

const API_ENDPOINT = import.meta.env.VITE_API_ENDPOINT

const useGetPage = (id: string | undefined) => {
  const dispatch = useAppDispatch()

  const fetchPage = useCallback(async () => {
    try {
      const response = await axios.get(`${API_ENDPOINT}/pages/admin/${id}`, {
        withCredentials: true,
      })

      if (response.data?.success) {
        dispatch(setPage(response.data.page))
      }
    } catch (error) {
      console.error('Error fetching page:', error)
    }
  }, [id, dispatch])

  useEffect(() => {
    if (id) {
      fetchPage()
    }
  }, [id, fetchPage])

  return fetchPage
}

export default useGetPage
