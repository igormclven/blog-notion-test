import { describe, expect, it } from 'vitest'
import { formatDate, toAssetUrl } from '@/lib/format'

describe('format helpers', () => {
  it('formatea fechas en español', () => {
    expect(formatDate('2026-12-28')).toContain('2026')
    expect(formatDate('2026-12-28')).toContain('diciembre')
  })

  it('codifica URLs de assets', () => {
    expect(toAssetUrl('https://example.com/a.png?x=1')).toBe(
      '/api/asset?url=https%3A%2F%2Fexample.com%2Fa.png%3Fx%3D1'
    )
  })
})
