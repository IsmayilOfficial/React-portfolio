import React, { useState, useEffect } from 'react'
import {
  FaEnvelopeOpen,
  FaUser,
  FaCalendarTimes,
  FaMap,
  FaPhone,
  FaLock,
} from 'react-icons/fa'
const url = 'https://randomuser.me/api/'
const defaultImage = 'https://randomuser.me/api/portraits/men/75.jpg'
function App() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [person, setPerson] = useState(null)
  const [value, setValue] = useState('random person')
  const [title, setTitle] = useState('name')
  const getPerson = async () => {
    setLoading(true)
    setError('')
    try {
      const response = await fetch(url)
      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`)
      }
      const data = await response.json()
      const personData = data?.results?.[0]
      if (!personData) {
        throw new Error('No user returned')
      }
      const { phone, email } = personData
      const { large: image } = personData.picture
      const { password } = personData.login
      const { first, last } = personData.name
      const {
        dob: { age },
      } = personData
      const {
        street: { number, name },
      } = personData.location

      const newPerson = {
        image,
        phone,
        email,
        password,
        age,
        street: `${number} ${name}`,
        name: `${first} ${last}`,
      }
      setPerson(newPerson)
      setTitle('name')
      setValue(newPerson.name)
    } catch (err) {
      setError('Unable to load user profile.')
      setValue('unavailable')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    getPerson()
  }, [])
  const handleValue = (e) => {
    const newValue = e.currentTarget.dataset.label
    if (!newValue || !person) return
    setTitle(newValue)
    setValue(person[newValue])
  }
  return (
    <main>
      <div className='block bcg-black'></div>
      <div className='block'>
        <div className='container'>
          <img
            src={(person && person.image) || defaultImage}
            alt='random user'
            className='user-img'
          />
          <p className='user-title'>My {title} is</p>
          <p className='user-value'>{error || value}</p>
          <div className='values-list'>
            <button
              className={`icon ${title === 'name' ? 'active' : ''}`}
              data-label='name'
              aria-label='Show name'
              aria-pressed={title === 'name'}
              onMouseOver={handleValue}
              onFocus={handleValue}
              onClick={handleValue}
            >
              <FaUser />
            </button>
            <button
              className={`icon ${title === 'email' ? 'active' : ''}`}
              data-label='email'
              aria-label='Show email'
              aria-pressed={title === 'email'}
              onMouseOver={handleValue}
              onFocus={handleValue}
              onClick={handleValue}
            >
              <FaEnvelopeOpen />
            </button>
            <button
              className={`icon ${title === 'age' ? 'active' : ''}`}
              data-label='age'
              aria-label='Show age'
              aria-pressed={title === 'age'}
              onMouseOver={handleValue}
              onFocus={handleValue}
              onClick={handleValue}
            >
              <FaCalendarTimes />
            </button>
            <button
              className={`icon ${title === 'street' ? 'active' : ''}`}
              data-label='street'
              aria-label='Show street'
              aria-pressed={title === 'street'}
              onMouseOver={handleValue}
              onFocus={handleValue}
              onClick={handleValue}
            >
              <FaMap />
            </button>
            <button
              className={`icon ${title === 'phone' ? 'active' : ''}`}
              data-label='phone'
              aria-label='Show phone'
              aria-pressed={title === 'phone'}
              onMouseOver={handleValue}
              onFocus={handleValue}
              onClick={handleValue}
            >
              <FaPhone />
            </button>
            <button
              className={`icon ${title === 'password' ? 'active' : ''}`}
              data-label='password'
              aria-label='Show password'
              aria-pressed={title === 'password'}
              onMouseOver={handleValue}
              onFocus={handleValue}
              onClick={handleValue}
            >
              <FaLock />
            </button>
          </div>
          <button className='btn' type='button' onClick={getPerson}>
            {loading ? 'loading...' : 'random user'}
          </button>
        </div>
      </div>
    </main>
  )
}

export default App
