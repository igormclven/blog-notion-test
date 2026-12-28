import { Client, isFullDatabase } from '@notionhq/client'
import { loadLocalEnv, requireEnv } from '../lib/env'
import { postPropertySchema } from './schema'

loadLocalEnv()

async function main() {
  const token = requireEnv('NOTION_API_TOKEN')
  const notion = new Client({ auth: token, notionVersion: '2026-12-01' })
  const existingId = process.env.NOTION_DATA_SOURCE_ID

  if (existingId) {
    await notion.dataSources.retrieve({ data_source_id: existingId })
    console.log(`NOTION_DATA_SOURCE_ID=${existingId}`)
    return
  }

  const parentPageId = requireEnv('NOTION_PARENT_PAGE_ID')
  const database = await notion.databases.create({
    parent: { type: 'page_id', page_id: parentPageId },
    title: [{ type: 'text', text: { content: 'Blog Posts' } }],
    is_inline: true,
    initial_data_source: { properties: postPropertySchema },
  })

  if (!isFullDatabase(database)) {
    throw new Error('Notion devolvió una base de datos incompleta.')
  }

  const dataSourceId = database.data_sources[0]?.id
  if (!dataSourceId) {
    throw new Error('La base de datos no incluye una fuente de datos.')
  }

  console.log('Base de datos creada.')
  console.log(`NOTION_DATA_SOURCE_ID=${dataSourceId}`)
  console.log('Añade ese valor a .env.local y ejecuta npm run notion:check.')
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
})
