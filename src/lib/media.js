export function mediaSrc(path) {
  if (!path) return ''
  if (/^(https?:)?\/\//.test(path) || path.startsWith('/') || path.startsWith('blob:') || path.startsWith('data:')) {
    return path
  }
  return `/${path}`
}
