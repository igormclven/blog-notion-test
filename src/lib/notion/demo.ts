import type { NotionClient } from '@/lib/types'

const demoSummary = {
  id: 'demo-hola-mundo',
  slug: 'hola-mundo',
  title: 'Hola Mundo',
  excerpt:
    'Este es un post de demostración para comprobar la plantilla sin configurar Notion.',
  publishedAt: '2026-12-28T00:00:00.000Z',
  authors: [{ id: 'demo-author', name: 'Tu nombre' }],
  coverUrl: null,
  tags: ['demo'],
  source: 'demo' as const,
}

const demoPost = {
  ...demoSummary,
  contentMarkdown: `# Hola Mundo\n\nEste es un **post de demostración** incluido con la plantilla.\n\nPuedes reemplazarlo conectando tu propia base de datos de Notion.\n\n\`\`\`ts\nconst saludo = 'Hola desde la demo'\nconsole.log(saludo)\n\`\`\`\n`,
}

export class DemoNotionClient implements NotionClient {
  async listPosts() {
    return [demoSummary]
  }

  async getPostBySlug(slug: string) {
    return slug === demoPost.slug ? { ...demoPost } : null
  }
}
