import { Client, isFullPage, type PageObjectResponse } from '@notionhq/client'
import { loadLocalEnv, requireEnv } from '../lib/env'
import { loadLegacyPosts, type LegacyPost } from './legacy'

loadLocalEnv()

function propertiesFor(post: LegacyPost) {
  return {
    Title: {
      title: [{ type: 'text' as const, text: { content: post.title } }],
    },
    Slug: {
      rich_text: [{ type: 'text' as const, text: { content: post.slug } }],
    },
    Published: { checkbox: post.published },
    Date: { date: post.date ? { start: post.date } : null },
    Authors: { people: post.authorIds.map((id) => ({ id })) },
    Excerpt: {
      rich_text: [
        {
          type: 'text' as const,
          text: {
            content:
              post.markdown.split('\n')[0]?.slice(0, 280) || 'Sin resumen.',
          },
        },
      ],
    },
    Tags: { multi_select: post.tags.map((name) => ({ name })) },
  }
}

async function main() {
  const legacyToken = requireEnv('NOTION_TOKEN')
  const legacyIndexId = requireEnv('BLOG_INDEX_ID')
  const notion = new Client({
    auth: requireEnv('NOTION_API_TOKEN'),
    notionVersion: '2026-12-01',
  })
  const dataSourceId = requireEnv('NOTION_DATA_SOURCE_ID')
  const posts = await loadLegacyPosts(legacyToken, legacyIndexId)

  const existingPages: PageObjectResponse[] = []
  let cursor: string | null = null
  do {
    const response = await notion.dataSources.query({
      data_source_id: dataSourceId,
      page_size: 100,
      start_cursor: cursor,
    })
    for (const result of response.results) {
      if (isFullPage(result)) existingPages.push(result)
    }
    cursor = response.has_more ? response.next_cursor : null
  } while (cursor)

  for (const post of posts) {
    const existing = existingPages.find((page) => {
      const slug = page.properties.Slug
      return (
        slug?.type === 'rich_text' &&
        slug.rich_text.map((item) => item.plain_text).join('') === post.slug
      )
    })

    const page = existing
      ? await notion.pages.update({
          page_id: existing.id,
          properties: propertiesFor(post),
        })
      : await notion.pages.create({
          parent: { data_source_id: dataSourceId },
          properties: propertiesFor(post),
        })

    if (!isFullPage(page)) {
      throw new Error(`No se pudo migrar el post ${post.slug}.`)
    }

    await notion.pages.updateMarkdown({
      page_id: page.id,
      markdown_version: 'v2',
      type: 'replace_content',
      replace_content: {
        new_str: post.markdown,
        allow_deleting_content: true,
      },
    })

    console.log(`${existing ? 'Actualizado' : 'Creado'}: ${post.slug}`)
  }

  console.log(`Migración completada: ${posts.length} post(s).`)
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
})
