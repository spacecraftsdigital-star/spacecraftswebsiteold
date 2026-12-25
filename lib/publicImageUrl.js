/**
 * Public product image URLs.
 *
 * The secondary Supabase host no longer resolves, so any stored URL that still
 * points at it is rewritten to the primary project. Paths stay the same.
 */

const DEAD_STORAGE_HOST = 'oljzwadmvhtaeurfizan.supabase.co'
const FALLBACK_PRIMARY_URL = 'https://oduvaeykaeabnpmyliut.supabase.co'

function primaryOrigin() {
  const fromEnv = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim().replace(/\/+$/, '')
  return fromEnv || FALLBACK_PRIMARY_URL
}

export function rewritePublicImageUrl(url) {
  if (!url || typeof url !== 'string') return url
  if (!url.includes(DEAD_STORAGE_HOST)) return url

  try {
    const parsed = new URL(url)
    const target = new URL(primaryOrigin())
    parsed.protocol = target.protocol
    parsed.host = target.host
    return parsed.toString()
  } catch {
    return url.split(DEAD_STORAGE_HOST).join(new URL(primaryOrigin()).host)
  }
}

export function rewriteImageEntry(img) {
  if (!img) return img
  if (typeof img === 'string') return rewritePublicImageUrl(img)
  if (typeof img === 'object' && img.url) {
    return { ...img, url: rewritePublicImageUrl(img.url) }
  }
  return img
}

export function rewriteImageList(images) {
  if (!Array.isArray(images)) return images
  return images.map(rewriteImageEntry)
}

export function rewriteProductImages(product) {
  if (!product || typeof product !== 'object') return product
  const next = { ...product }
  if (next.images) next.images = rewriteImageList(next.images)
  if (next.image_url) next.image_url = rewritePublicImageUrl(next.image_url)
  if (next.coverImage) next.coverImage = rewritePublicImageUrl(next.coverImage)
  return next
}
