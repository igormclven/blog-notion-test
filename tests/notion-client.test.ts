// @vitest-environment node

import { http, HttpResponse } from 'msw'
import { setupServer } from 'msw/node'
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from 'vitest'

const dataSourceId = '11111111-1111-1111-1111-111111111111'
const pageId = '22222222-2222-2222-2222-222222222222'
const userId = '33333333-3333-3333-3333-333333333333'

const page = {
  object: 'page',
  id: pageId,
  url: `https://www.notion.so/${pageId}`,
  cover: null,
  properties: {
    Title: {
      id: 'title',
      type: 'title',
      title: [{ plain_text: 'Hola Mundo' }],
    },
    Slug: {
      id: 'slug',
      type: 'rich_text',
      rich_text: [{ plain_text: 'hola-mundo' }],
    },
    Published: { id: 'published', type: 'checkbox', checkbox: true },
    Date: { id: 'date', type: 'date', date: { start: '2026-12-28' } },
    Authors: {
      id: 'authors',
      type: 'people',
      people: [{ object: 'user', id: userId }],
    },
    Excerpt: {
      id: 'excerpt',
      type: 'rich_text',
      rich_text: [{ plain_text: 'Resumen de prueba' }],
    },
    Tags: { id: 'tags', type: 'multi_select', multi_select: [] },
  },
}

const server = setupServer(
  http.get(`https://api.notion.com/v1/data_sources/${dataSourceId}`, () =>
    HttpResponse.json({
      object: 'data_source',
      id: dataSourceId,
      title: [],
      properties: {
        Title: { id: 'title', name: 'Title', type: 'title' },
        Slug: { id: 'slug', name: 'Slug', type: 'rich_text' },
        Published: { id: 'published', name: 'Published', type: 'checkbox' },
        Date: { id: 'date', name: 'Date', type: 'date' },
        Authors: { id: 'authors', name: 'Authors', type: 'people' },
        Excerpt: { id: 'excerpt', name: 'Excerpt', type: 'rich_text' },
        Tags: { id: 'tags', name: 'Tags', type: 'multi_select' },
      },
    })
  ),
  http.post(
    `https://api.notion.com/v1/data_sources/${dataSourceId}/query`,
    () =>
      HttpResponse.json({
        object: 'list',
        results: [page],
        next_cursor: null,
        has_more: false,
      })
  ),
  http.get(`https://api.notion.com/v1/users/${userId}`, () =>
    HttpResponse.json({
      object: 'user',
      id: userId,
      type: 'person',
      name: 'Autora de prueba',
      avatar_url: null,
    })
  ),
  http.get(`https://api.notion.com/v1/pages/${pageId}/markdown`, () =>
    HttpResponse.json({
      object: 'page_markdown',
      id: pageId,
      markdown: '# Hola Mundo\n\nContenido desde Notion.',
      truncated: false,
      unknown_block_ids: [],
    })
  )
)

beforeAll(() => server.listen())
afterEach(() => server.resetHandlers())
afterAll(() => server.close())

describe('OfficialNotionClient', () => {
  it('consulta posts, resuelve autores y obtiene Markdown', async () => {
    vi.stubEnv('NOTION_API_TOKEN', 'test-token')
    vi.stubEnv('NOTION_DATA_SOURCE_ID', dataSourceId)
    vi.resetModules()

    const { OfficialNotionClient } = await import('@/lib/notion/client')
    const client = new OfficialNotionClient()

    const posts = await client.listPosts()
    expect(posts).toEqual([
      expect.objectContaining({
        id: pageId,
        slug: 'hola-mundo',
        title: 'Hola Mundo',
        excerpt: 'Resumen de prueba',
        authors: [{ id: userId, name: 'Autora de prueba', avatarUrl: null }],
      }),
    ])

    const post = await client.getPostBySlug('hola-mundo')
    expect(post?.contentMarkdown).toContain('Contenido desde Notion.')
    vi.unstubAllEnvs()
  })
})
