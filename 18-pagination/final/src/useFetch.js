import { useState, useEffect } from 'react'
import paginate from './utils'
const url = 'https://api.github.com/users/john-smilga/followers?per_page=100'

export const useFetch = () => {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [data, setData] = useState([])

  const getProducts = async () => {
    setLoading(true)
    setError('')
    try {
      const response = await fetch(url)
      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`)
      }
      const result = await response.json()
      if (!Array.isArray(result)) {
        throw new Error('Unexpected followers payload')
      }
      setData(paginate(result))
    } catch (err) {
      setError('Unable to load followers. Please try again later.')
      setData([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    getProducts()
  }, [])
  return { loading, error, data }
}
