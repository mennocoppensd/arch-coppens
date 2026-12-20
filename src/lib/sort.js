export const SORTS = [
  { id: 'alfabetisch', label: 'alfabetisch' },
  { id: 'recent', label: 'meest recent' },
  { id: 'oud', label: 'minst recent' },
]

export function projectYears(project) {
  const fromField = project.bouwjaar || ''
  const fromText = (project.text || '').match(/bouwjaar:\s*([^\n]+)/i)?.[1] || ''
  const raw = fromField || fromText
  return [...raw.matchAll(/\d{4}/g)].map((item) => Number(item[0]))
}

function compareCode(a, b) {
  return a.code.localeCompare(b.code, 'nl', { numeric: true, sensitivity: 'base' })
}

export function sortProjects(projects, sort) {
  const list = [...projects]
  if (sort === 'recent' || sort === 'oud') {
    list.sort((a, b) => {
      const yearsA = projectYears(a)
      const yearsB = projectYears(b)
      if (!yearsA.length && !yearsB.length) return compareCode(a, b)
      if (!yearsA.length) return 1
      if (!yearsB.length) return -1
      const yearA = sort === 'recent' ? Math.max(...yearsA) : Math.min(...yearsA)
      const yearB = sort === 'recent' ? Math.max(...yearsB) : Math.min(...yearsB)
      if (yearA !== yearB) return sort === 'recent' ? yearB - yearA : yearA - yearB
      return compareCode(a, b)
    })
    return list
  }

  list.sort(compareCode)
  return list
}
