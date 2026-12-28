import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createPreviewToken, verifyPreviewToken } from '@/lib/preview'

describe('preview tokens', () => {
  beforeEach(() => {
    vi.stubEnv('PREVIEW_SECRET', 'test-secret')
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('crea y valida un token para el slug correcto', () => {
    const { token, expires } = createPreviewToken('hola-mundo')
    expect(verifyPreviewToken('hola-mundo', token, expires)).toBe(true)
  })

  it('rechaza tokens para otro slug', () => {
    const { token, expires } = createPreviewToken('hola-mundo')
    expect(verifyPreviewToken('otro-post', token, expires)).toBe(false)
  })

  it('rechaza tokens expirados', () => {
    const { token } = createPreviewToken('hola-mundo')
    const expired = Math.floor(Date.now() / 1000) - 1
    expect(verifyPreviewToken('hola-mundo', token, expired)).toBe(false)
  })

  it('rechaza tokens alterados', () => {
    const { token, expires } = createPreviewToken('hola-mundo')
    expect(verifyPreviewToken('hola-mundo', `${token}x`, expires)).toBe(false)
  })
})
