export function formatDate(value: string | null) {
  if (!value) return ''
  return new Intl.DateTimeFormat('es', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(new Date(value))
}

export function toAssetUrl(url: string) {
  return `/api/asset?url=${encodeURIComponent(url)}`
}
