import React, { useState, useEffect } from 'react'
import Loading from './Loading'
import Tours from './Tours'
// ATTENTION!!!!!!!!!!
// I SWITCHED TO PERMANENT DOMAIN
const url = '/api/course-api/react-tours-project'

function App() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tours, setTours] = useState([])

  const removeTour = (id) => {
    const newTours = tours.filter((tour) => tour.id !== id)
    setTours(newTours)
  }

  const fetchTours = async () => {
    setLoading(true)
    setError('')
    try {
      const response = await fetch(url)
      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`)
      }
      const tours = await response.json()
      if (!Array.isArray(tours)) {
        throw new Error('Unexpected tours payload')
      }
      setLoading(false)
      setTours(tours)
    } catch (err) {
      setLoading(false)
      setError('Unable to load tours. Please try again.')
    }
  }
  useEffect(() => {
    fetchTours()
  }, [])
  if (loading) {
    return (
      <main>
        <Loading />
      </main>
    )
  }
  if (error) {
    return (
      <main>
        <div className='title'>
          <h2>{error}</h2>
          <button className='btn' onClick={() => fetchTours()}>
            try again
          </button>
        </div>
      </main>
    )
  }
  if (tours.length === 0) {
    return (
      <main>
        <div className='title'>
          <h2>no tours left</h2>
          <button className='btn' onClick={() => fetchTours()}>
            refresh
          </button>
        </div>
      </main>
    )
  }
  return (
    <main>
      <Tours tours={tours} removeTour={removeTour} />
    </main>
  )
}

export default App
