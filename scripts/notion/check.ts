import { Client, isFullDataSource } from '@notionhq/client'
import { loadLocalEnv, requireEnv } from '../lib/env'
import { postPropertyNames } from './schema'

loadLocalEnv()

async function main() {
  const notion = new Client({
    auth: requireEnv('NOTION_API_TOKEN'),
    notionVersion: '2026-12-01',
  })
  const dataSourceId = requireEnv('NOTION_DATA_SOURCE_ID')
  const dataSource = await notion.dataSources.retrieve({
    data_source_id: dataSourceId,
  })

  if (!isFullDataSource(dataSource)) {
    throw new Error('Notion devolvió una fuente de datos incompleta.')
  }

  const missing = postPropertyNames.filter(
    (name) => !dataSource.properties[name]
  )
  if (missing.length > 0) {
    throw new Error(`Faltan propiedades: ${missing.join(', ')}.`)
  }

  const response = await notion.dataSources.query({
    data_source_id: dataSourceId,
    page_size: 1,
    filter_properties: postPropertyNames.map(
      (name) => dataSource.properties[name]!.id
    ),
  })

  console.log('Conexión con Notion correcta.')
  console.log(`Fuente de datos: ${dataSourceId}`)
  console.log(`Propiedades verificadas: ${postPropertyNames.join(', ')}`)
  console.log(`Filas encontradas: ${response.results.length}`)
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
})
