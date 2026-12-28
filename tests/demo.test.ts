import { describe, expect, it } from 'vitest'
import { DemoNotionClient } from '@/lib/notion/demo'

describe('DemoNotionClient', () => {
  const client = new DemoNotionClient()

  it('devuelve un post de demostración', async () => {
    const posts = await client.listPosts()
    expect(posts).toHaveLength(1)
    expect(posts[0]).toMatchObject({
      slug: 'hola-mundo',
      source: 'demo',
    })
  })

  it('obtiene el Markdown del post', async () => {
    const post = await client.getPostBySlug('hola-mundo')
    expect(post?.contentMarkdown).toContain('# Hola Mundo')
  })

  it('devuelve null para slugs inexistentes', async () => {
    await expect(client.getPostBySlug('no-existe')).resolves.toBeNull()
  })
})
