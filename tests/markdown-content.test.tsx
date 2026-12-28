import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { MarkdownContent } from '@/components/markdown-content'

describe('MarkdownContent', () => {
  it('renderiza encabezados, código y enlaces', () => {
    render(
      <MarkdownContent
        markdown={
          '# Título\n\n```ts\nconst x = 1\n```\n\n[Ver](https://example.com)'
        }
      />
    )

    expect(screen.getByRole('heading', { name: 'Título' })).toBeInTheDocument()
    expect(document.querySelector('code')?.textContent).toContain('const x = 1')
    expect(screen.getByRole('link', { name: 'Ver' })).toHaveAttribute(
      'target',
      '_blank'
    )
  })

  it('proxy imágenes a través del endpoint de assets', () => {
    render(<MarkdownContent markdown="![Alt](https://example.com/image.png)" />)
    expect(screen.getByRole('img', { name: 'Alt' })).toHaveAttribute(
      'src',
      '/api/asset?url=https%3A%2F%2Fexample.com%2Fimage.png'
    )
  })
})
