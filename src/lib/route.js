import { FILTERS } from '../content'

export function readRoute() {
  const params = new URLSearchParams(window.location.search)
  const requested = params.get('filter')
  const filter = FILTERS.includes(requested) ? requested : 'alles'
  const path = window.location.pathname.replace(/\/+$/, '') || '/'

  if (path.startsWith('/project/')) {
    return {
      page: 'project',
      code: decodeURIComponent(path.slice('/project/'.length)),
      filter,
    }
  }

  const page = path === '/' ? 'projecten' : path.slice(1)
  if (page === 'bureau' || page === 'team' || page === 'vacature' || page === 'contact' || page === 'beheer' || page === 'login') {
    return { page: page === 'login' ? 'beheer' : page, filter }
  }

  return { page: 'projecten', filter }
}

export function hrefFor(page, filter = 'alles', code) {
  const query = filter && filter !== 'alles' ? `?filter=${encodeURIComponent(filter)}` : ''
  if (page === 'project') return `/project/${encodeURIComponent(code)}${query}`
  if (page === 'projecten') return `/${query}`
  return `/${page}${query}`
}
