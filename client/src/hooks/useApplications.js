import { useCallback, useState } from 'react'
import { fetchApplications } from '../api/applications'

export default function useApplications() {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async (filters = {}) => {
    setLoading(true)
    setError('')
    try {
      const response = await fetchApplications({ ...filters, limit: 100 })
      setApplications(response.data)
    } catch {
      setError('Could not load applications.')
    } finally {
      setLoading(false)
    }
  }, [])

  return { applications, loading, error, setError, load }
}
