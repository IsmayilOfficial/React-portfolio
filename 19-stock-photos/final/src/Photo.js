import React from 'react'

const Photo = ({
  urls: { regular },
  alt_description,
  likes,
  user: {
    name,
    portfolio_url,
    profile_image: { medium },
  },
}) => {
  return (
    <article className='photo'>
      <img src={regular} alt={alt_description || name || 'Stock photo'} />
      <div className='photo-info'>
        <div>
          <h4>{name}</h4>
          <p>{likes} likes</p>
        </div>
        <a
          href={portfolio_url || '#'}
          aria-label={name ? `${name} portfolio` : 'Photographer portfolio'}
          target='_blank'
          rel='noreferrer'
        >
          <img src={medium} alt='' className='user-img' />
        </a>
      </div>
    </article>
  )
}

export default Photo
