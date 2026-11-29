import { useState } from 'react'

// Affichage (value décimale) ou saisie (onChange) d'une note sur 5
export function Stars({ value = 0, size = 16 }) {
  return (
    <span className="stars" style={{ fontSize: size }} aria-label={`${value} sur 5`}>
      <span className="stars-bg">★★★★★</span>
      <span className="stars-fg" style={{ width: `${(value / 5) * 100}%` }}>★★★★★</span>
    </span>
  )
}

export function StarInput({ value, onChange }) {
  const [hover, setHover] = useState(0)
  return (
    <span className="starin" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map(n => (
        <button type="button" key={n} aria-label={`${n} étoile${n > 1 ? 's' : ''}`} onMouseEnter={() => setHover(n)} onClick={() => onChange(n)}
          style={{ color: n <= (hover || value) ? '#F5A623' : '#C9D6EE' }}>★</button>
      ))}
    </span>
  )
}
