import React from 'react'
import { useGlobalContext } from './context'

const Buttons = () => {
  const { isLoading, page, nbPages, handlePage } = useGlobalContext()

  return (
    <div className='btn-container'>
      <button
        disabled={isLoading || nbPages === 0}
        onClick={() => handlePage('dec')}
      >
        prev
      </button>
      <p>
        {nbPages === 0 ? 0 : page + 1} of {nbPages}
      </p>
      <button
        disabled={isLoading || nbPages === 0}
        onClick={() => handlePage('inc')}
      >
        next
      </button>
    </div>
  )
}

export default Buttons
