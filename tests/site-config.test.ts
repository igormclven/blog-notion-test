import { describe, expect, it } from 'vitest'
import { siteConfig } from '@/site.config'

describe('site config', () => {
  it('usa el repositorio correcto y el idioma español', () => {
    expect(siteConfig.repositoryUrl).toBe(
      'https://github.com/igormclven/blog-notion-test'
    )
    expect(siteConfig.locale).toBe('es')
  })

  it('mantiene los créditos a ijjk', () => {
    expect(siteConfig.credits.inspiration).toBe('ijjk')
    expect(siteConfig.credits.contributors).toContain('Guillermo Rauch')
  })
})
