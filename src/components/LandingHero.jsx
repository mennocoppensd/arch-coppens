import { useEffect, useMemo, useRef, useState } from 'react'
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

function pickRandom(pool, avoid, seen) {
  if (!pool.length) return null
  let unused = pool.filter((photo) => photo !== avoid && !seen.has(photo))
  if (!unused.length) {
    seen.clear()
    unused = pool.filter((photo) => photo !== avoid)
  }
  const choices = unused.length ? unused : pool
  const next = choices[Math.floor(Math.random() * choices.length)]
  seen.add(next)
  return next
}

function startShow(pool) {
  const seen = new Set()
  const current = pickRandom(pool, null, seen)
  const upcoming = pickRandom(pool, current, seen)
  return { previous: null, current, upcoming, seen }
}

export default function LandingHero({ projects, title }) {
  const [uploads, setUploads] = useState([])
  const pool = useMemo(() => [...new Set([...heroPhotos, ...uploads])], [uploads])
  const show = useRef(startShow(heroPhotos))
  const [frame, setFrame] = useState(show.current)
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
    show.current = startShow(pool)
    setFrame(show.current)
  }, [pool])

  useEffect(() => {
    const cue = window.setTimeout(() => setShowCue(true), 3000)
    return () => window.clearTimeout(cue)
  }, [])

  useEffect(() => {
    if (pool.length < 2) return undefined
    const timer = window.setInterval(() => {
      const seen = show.current.seen
      const current = show.current.upcoming
      const upcoming = pickRandom(pool, current, seen)
      show.current = {
        previous: show.current.current,
        current,
        upcoming,
        seen,
      }
      setFrame(show.current)
    }, 5500)
    return () => window.clearInterval(timer)
  }, [pool])

  function scrollDown() {
    document.getElementById('projecten')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section className="hero" aria-label="Selectie uit het projectarchief">
      {[...new Set([frame.previous, frame.current, frame.upcoming].filter(Boolean))].map((slide) => (
        <img
          key={slide}
          className={slide === frame.current ? 'on' : ''}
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
