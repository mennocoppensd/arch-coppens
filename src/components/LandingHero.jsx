import { useEffect, useMemo, useState } from 'react'
import { mediaSrc } from '../lib/media'

function collectPhotos(projects) {
  const photos = []
  for (const project of projects) {
    if (project.cover) photos.push(project.cover)
    for (const photo of project.photos || []) photos.push(photo)
  }
  return [...new Set(photos)]
}

function shuffle(items) {
  const next = [...items]
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[next[i], next[j]] = [next[j], next[i]]
  }
  return next
}

export default function LandingHero({ projects, title }) {
  const slides = useMemo(() => shuffle(collectPhotos(projects)).slice(0, 24), [projects])
  const [index, setIndex] = useState(0)
  const [showCue, setShowCue] = useState(false)

  useEffect(() => {
    const cue = window.setTimeout(() => setShowCue(true), 3000)
    return () => window.clearTimeout(cue)
  }, [])

  useEffect(() => {
    if (slides.length < 2) return undefined
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % slides.length)
    }, 5500)
    return () => window.clearInterval(timer)
  }, [slides.length])

  function scrollDown() {
    document.getElementById('projecten')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section className="hero" aria-label="Selectie uit het projectarchief">
      {slides.map((slide, slideIndex) => (
        <img
          key={slide}
          className={slideIndex === index ? 'on' : ''}
          src={mediaSrc(slide)}
          alt=""
        />
      ))}
      <div className="hero-copy">
        <h1>{title}</h1>
        <button
          className={`scroll-cue${showCue ? ' show' : ''}`}
          onClick={scrollDown}
          aria-label="Scroll naar de projecten"
        >
          <span />
        </button>
      </div>
    </section>
  )
}
