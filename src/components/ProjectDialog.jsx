import { useEffect, useState } from 'react'
import { mediaSrc } from '../lib/media'
import { parseProjectText } from '../lib/projectText'

export default function ProjectDialog({ project, onClose }) {
  const photos = [project.cover, ...(project.photos || [])]
  const [index, setIndex] = useState(0)
  const [failed, setFailed] = useState(false)
  const { facts, body } = parseProjectText(project.text)

  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'ArrowRight') step(1)
      if (event.key === 'ArrowLeft') step(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose, photos.length])

  function step(delta) {
    setFailed(false)
    setIndex((current) => (current + delta + photos.length) % photos.length)
  }

  const src = failed ? mediaSrc(project.cover) : mediaSrc(photos[index])

  return (
    <div className="overlay" onClick={onClose}>
      <div
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="dialog-bar">
          <h1 id="project-title">{project.code}</h1>
          <button className="close" onClick={onClose} aria-label="Sluiten">
            ×
          </button>
        </div>
        <figure>
          <img
            src={src}
            alt={project.code}
            onError={() => setFailed(true)}
            onClick={() => photos.length > 1 && step(1)}
          />
        </figure>
        {photos.length > 1 && (
          <div className="pager">
            <button onClick={() => step(-1)} aria-label="Vorige foto">
              ←
            </button>
            <span>
              {failed ? 'Foto niet beschikbaar' : `${index + 1} / ${photos.length}`}
            </span>
            <button onClick={() => step(1)} aria-label="Volgende foto">
              →
            </button>
          </div>
        )}
        <p className="cats">{project.cat.join(' · ')}</p>
        {facts.length > 0 && (
          <dl className="facts">
            {facts.map((fact) => (
              <div key={fact.key}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
        )}
        {body && <article>{body}</article>}
      </div>
    </div>
  )
}
