export const HERO_MIN_WIDTH = 1600
export const HERO_MIN_HEIGHT = 900

export function isHeroQuality(width, height) {
  return width >= HERO_MIN_WIDTH && height >= HERO_MIN_HEIGHT && width >= height
}

export function isUploadedPhoto(path) {
  return /^(https?:)?\/\//.test(path) || path.startsWith('/uploads/') || path.startsWith('uploads/')
}

export function measurePhoto(src) {
  return new Promise((resolve) => {
    const image = new Image()
    image.onload = () => resolve({ src, width: image.naturalWidth, height: image.naturalHeight })
    image.onerror = () => resolve(null)
    image.src = src
  })
}
