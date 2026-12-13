import { getImageUrl } from '@/api/imageUrl'

function resolveImagePath(value) {
  if (!value) return null
  if (typeof value === 'string') return value
  if (typeof value === 'object') {
    return value.url || value.path || value.secure_url || null
  }
  return null
}

/**
 * Normalize a service returned by the API into the shape used by the CMS UI.
 * The backend stores the image as a relative `/uploads/...` path.
 */
export function normalizeService(rawService) {
  const service = rawService || {}
  const image = resolveImagePath(service.image)

  return {
    id: service._id || service.id || null,
    name: service.name || '',
    description: service.description || '',
    image,
    imageUrl: image ? getImageUrl(image) : null,
    createdAt: service.createdAt || null,
    updatedAt: service.updatedAt || null,
  }
}
