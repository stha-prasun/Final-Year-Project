import { useCallback, useEffect, useState } from 'react'
import axios from 'axios'
import type { BackupStatus } from '../redux/types'

const API_ENDPOINT = import.meta.env.VITE_API_ENDPOINT

const requestBackupStatus = async (): Promise<BackupStatus | null> => {
  try {
    const response = await axios.get<{
      success: boolean
      status: BackupStatus
    }>(`${API_ENDPOINT}/backup/status`, {
      withCredentials: true,
    })

    if (response.data?.success) {
      return response.data.status ?? null
    }
  } catch (error) {
    console.error('Error fetching backup status:', error)
  }

  return null
}

const useGetBackupStatus = () => {
  const [status, setStatus] = useState<BackupStatus | null>(null)
  const [loading, setLoading] = useState(true)

  const refetch = useCallback(async () => {
    const nextStatus = await requestBackupStatus()
    if (nextStatus) setStatus(nextStatus)
    setLoading(false)
  }, [])

  useEffect(() => {
    let active = true

    const fetchStatus = async () => {
      const nextStatus = await requestBackupStatus()

      if (!active) return
      if (nextStatus) setStatus(nextStatus)
      setLoading(false)
    }

    fetchStatus()

    return () => {
      active = false
    }
  }, [])

  return { status, loading, refetch }
}

export default useGetBackupStatus
