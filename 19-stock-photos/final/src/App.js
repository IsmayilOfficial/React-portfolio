import React, { useState, useEffect, useRef } from 'react'
import { FaSearch } from 'react-icons/fa'

import Photo from './Photo'
const clientID = `?client_id=${process.env.REACT_APP_ACCESS_KEY}`
const mainUrl = `https://api.unsplash.com/photos/`
const searchUrl = `https://api.unsplash.com/search/photos/`

function App() {
  const [loading, setLoading] = useState(false)
  const [photos, setPhotos] = useState([])
  const [page, setPage] = useState(0)
  const [searchTrigger, setSearchTrigger] = useState(0)
  const [query, setQuery] = useState('')
  const [error, setError] = useState('')
  const loadingRef = useRef(false)

  useEffect(() => {
    loadingRef.current = loading
  }, [loading])

  const fetchImages = async () => {
    setLoading(true)
    setError('')
    let url
    const urlPage = `&page=${page}`
    const urlQuery = `&query=${encodeURIComponent(query)}`
    if (query) {
      url = `${searchUrl}${clientID}${urlPage}${urlQuery}`
    } else {
      url = `${mainUrl}${clientID}${urlPage}`
    }
    try {
      const response = await fetch(url)
      const data = await response.json()
      if (!response.ok || (data && data.errors)) {
        setError(
          Array.isArray(data?.errors)
            ? data.errors.join(', ')
            : 'Unsplash API key required (set REACT_APP_ACCESS_KEY)'
        )
        setLoading(false)
        return
      }
      setPhotos((oldPhotos) => {
        if (query && page === 1) {
          return Array.isArray(data?.results) ? data.results : []
        } else if (query) {
          return [...oldPhotos, ...(Array.isArray(data?.results) ? data.results : [])]
        } else {
          return [...oldPhotos, ...(Array.isArray(data) ? data : [])]
        }
      })
      setLoading(false)
    } catch (error) {
      setError('Unable to load photos')
      setLoading(false)
    }
  }
  useEffect(() => {
    fetchImages()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, searchTrigger])

  useEffect(() => {
    const handleScroll = () => {
      if (
        !loadingRef.current &&
        window.innerHeight + window.scrollY >= document.body.scrollHeight - 2
      ) {
        setPage((oldPage) => oldPage + 1)
      }
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])
  const handleSubmit = (e) => {
    e.preventDefault()
    if (page === 1) {
      setSearchTrigger((c) => c + 1)
    } else {
      setPage(1)
    }
  }
  return (
    <main>
      <section className='search'>
        <form className='search-form' onSubmit={handleSubmit}>
          <input
            type='text'
            aria-label='Search photos'
            placeholder='search'
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className='form-input'
          />
          <button
            type='submit'
            aria-label='Search'
            className='submit-btn'
          >
            <FaSearch />
          </button>
        </form>
      </section>
      <section className='photos'>
        {error && <h3 className='loading'>{error}</h3>}
        <div className='photos-center'>
          {photos.map((image, index) => {
            return <Photo key={index} {...image} />
          })}
        </div>
        {loading && <h2 className='loading'>Loading...</h2>}
      </section>
    </main>
  )
}

export default App
