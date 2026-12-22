import React from 'react'

import { useGlobalContext } from './context'

const Stories = () => {
  const { isLoading, error, hits, removeStory } = useGlobalContext()

  if (isLoading) {
    return <div className='loading'></div>
  }
  if (error) {
    return (
      <section className='stories'>
        <p className='info'>{error}</p>
      </section>
    )
  }
  if (hits.length === 0) {
    return (
      <section className='stories'>
        <p className='info'>No stories matched your search.</p>
      </section>
    )
  }
  return (
    <section className='stories'>
      {hits.map((story) => {
        const { objectID, title, num_comments, url, points, author } = story
        return (
          <article key={objectID} className='story'>
            <h4 className='title'>{title}</h4>
            <p className='info'>
              {points} points by <span>{author} | </span> {num_comments}{' '}
              comments
            </p>
            <div>
              <a
                href={url}
                className='read-link'
                target='_blank'
                rel='noopener noreferrer'
              >
                read more
              </a>
              <button
                className='remove-btn'
                onClick={() => removeStory(objectID)}
              >
                remove
              </button>
            </div>
          </article>
        )
      })}
    </section>
  )
}

export default Stories
