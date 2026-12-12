import { useEffect } from 'react'
import axios from 'axios'
import { useAppDispatch, useAppSelector } from '../redux/hooks'
import { setPages } from '../redux/slices/pagesSlice'

const API_ENDPOINT = import.meta.env.VITE_API_ENDPOINT

const useGetAllPages = () => {
  const dispatch = useAppDispatch()
  const user = useAppSelector((state) => state.user.loggedInUser)

  useEffect(() => {
    const fetchPages = async () => {
      try {
        const res = await axios.get(`${API_ENDPOINT}/pages/admin`, {
          withCredentials: true,
        })

        dispatch(setPages(res.data.pages || []))
      } catch (error) {
        console.log('Failed to fetch pages:', error)
      }
    }

    if (user?.id) {
      fetchPages()
    }
  }, [user?.id, dispatch])
}

export default useGetAllPages
