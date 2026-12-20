import projects from '../data/projects.json'
import { PAGES } from '../content'

export const DEFAULT_THEME = {
  ink: '#1c1c1c',
  muted: '#6b6b6b',
  line: '#e4e2de',
  paper: '#f6f5f2',
  white: '#ffffff',
  overlay: '#121212',
}

export function defaultSite() {
  return {
    theme: { ...DEFAULT_THEME },
    logo: '/logo.png',
    footer: {
      name: 'MCd architectuur',
      address: 'Hofveld 8a, 1730 Asse',
      phone: '02 453 16 88',
      phoneHref: 'tel:+3224531688',
      email: 'arch.coppens@telenet.be',
    },
    pages: structuredClone(PAGES),
    projects: structuredClone(projects),
  }
}

export function applyTheme(theme) {
  const root = document.documentElement
  const next = { ...DEFAULT_THEME, ...(theme || {}) }
  for (const [key, value] of Object.entries(next)) {
    if (value) root.style.setProperty(`--${key}`, value)
  }
}
