import { useEffect, useMemo, useState } from 'react'
import heroPhotos from '../data/hero.json'
import { isHeroQuality, isUploadedPhoto, measurePhoto } from '../lib/hero'
import { mediaSrc } from '../lib/media'

function collectUploads(projects) {
  const photos = []
  for (const project of projects) {
    if (project.cover && isUploadedPhoto(project.cover)) photos.push(project.cover)
    for (const photo of project.photos || []) {
      if (isUploadedPhoto(photo)) photos.push(photo)
    }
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
  const [uploads, setUploads] = useState([])
  const slides = useMemo(
    () => shuffle([...heroPhotos, ...uploads]).slice(0, 24),
    [uploads],
  )
  const [index, setIndex] = useState(0)
  const [showCue, setShowCue] = useState(false)

  useEffect(() => {
    let cancelled = false
    const sources = collectUploads(projects).map(mediaSrc)
    Promise.all(sources.map(measurePhoto)).then((measured) => {
      if (cancelled) return
      setUploads(
        measured
          .filter((photo) => photo && isHeroQuality(photo.width, photo.height))
          .map((photo) => photo.src),
      )
    })
    return () => {
      cancelled = true
    }
  }, [projects])

  useEffect(() => {
    const cue = window.setTimeout(() => setShowCue(true), 3000)
    return () => window.clearTimeout(cue)
  }, [])

  useEffect(() => {
    setIndex(0)
  }, [slides])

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

  const current = slides[index]
  const previous = slides.length > 1 ? slides[(index - 1 + slides.length) % slides.length] : null
  const upcoming = slides.length > 1 ? slides[(index + 1) % slides.length] : null

  return (
    <section className="hero" aria-label="Selectie uit het projectarchief">
      {[...new Set([previous, current, upcoming].filter(Boolean))].map((slide) => (
        <img
          key={slide}
          className={slide === current ? 'on' : ''}
          src={mediaSrc(slide)}
          alt=""
        />
      ))}
      <div className="hero-copy">
        <h1>{title}</h1>
      </div>
      <button
        className={`scroll-cue${showCue ? ' show' : ''}`}
        onClick={scrollDown}
        aria-label="Scroll naar de projecten"
      >
        <span />
      </button>
    </section>
  )
}
