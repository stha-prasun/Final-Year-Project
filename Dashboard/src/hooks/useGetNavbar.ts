import { useCallback, useEffect } from 'react'
import axios from 'axios'
import { useAppDispatch } from '../redux/hooks'
import { setNavbar } from '../redux/slices/navbarSlice'

const API_ENDPOINT = import.meta.env.VITE_API_ENDPOINT

const useGetNavbar = () => {
  const dispatch = useAppDispatch()

  const fetchNavbar = useCallback(async () => {
    try {
      const response = await axios.get(`${API_ENDPOINT}/navbar`, {
        withCredentials: true,
      })

      if (response.data?.success) {
        dispatch(setNavbar(response.data.navbar))
      }
    } catch (error) {
      console.error('Error fetching navbar:', error)
    }
  }, [dispatch])

  useEffect(() => {
    fetchNavbar()
  }, [fetchNavbar])

  return fetchNavbar
}

export default useGetNavbar
