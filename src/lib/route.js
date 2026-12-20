import { FILTERS } from '../content'
import { SORTS } from './sort'

const SORT_IDS = SORTS.map((item) => item.id)

export function readRoute() {
  const params = new URLSearchParams(window.location.search)
  const requested = params.get('filter')
  const filter = FILTERS.includes(requested) ? requested : 'alles'
  const requestedSort = params.get('sort')
  const sort = SORT_IDS.includes(requestedSort) ? requestedSort : 'alfabetisch'
  const from = params.get('from') === 'home' ? 'home' : 'projecten'
  const path = window.location.pathname.replace(/\/+$/, '') || '/'

  if (path.startsWith('/project/')) {
    return {
      page: 'project',
      code: decodeURIComponent(path.slice('/project/'.length)),
      filter,
      sort,
      from,
    }
  }

  if (path === '/') return { page: 'home', filter, sort, from: 'home' }

  const page = path.slice(1)
  if (page === 'projecten') return { page: 'projecten', filter, sort, from: 'projecten' }
  if (page === 'bureau' || page === 'team' || page === 'vacature' || page === 'contact' || page === 'beheer' || page === 'login') {
    return { page: page === 'login' ? 'beheer' : page, filter, sort, from }
  }

  return { page: 'home', filter, sort, from: 'home' }
}

export function hrefFor(page, filter = 'alles', code, sort = 'alfabetisch', from = 'projecten') {
  const params = new URLSearchParams()
  if (filter && filter !== 'alles') params.set('filter', filter)
  if (sort && sort !== 'alfabetisch') params.set('sort', sort)
  if (page === 'project' && from === 'home') params.set('from', 'home')
  const query = params.toString() ? `?${params.toString()}` : ''

  if (page === 'project') return `/project/${encodeURIComponent(code)}${query}`
  if (page === 'home') return `/${query}`
  if (page === 'projecten') return `/projecten${query}`
  return `/${page}`
}
