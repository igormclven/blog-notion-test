type LegacyBlock = {
  id: string
  type: string
  properties?: Record<string, unknown>
  format?: Record<string, unknown>
}

type LegacyEntry = {
  value?: {
    value?: LegacyBlock
  }
}

type LegacyRecordMap = {
  block?: Record<string, LegacyEntry>
}

export type LegacyPost = {
  id: string
  title: string
  slug: string
  published: boolean
  date: string | null
  authorIds: string[]
  tags: string[]
  markdown: string
}

const legacyHeaders = (token: string) => ({
  cookie: `token_v2=${token}`,
  'content-type': 'application/json',
  'user-agent':
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
})

function unwrapBlock(entry: LegacyEntry | undefined) {
  return entry?.value?.value || null
}

function richText(value: unknown): string {
  if (!Array.isArray(value)) return ''
  return value
    .map((item) =>
      Array.isArray(item) && typeof item[0] === 'string' ? item[0] : ''
    )
    .join('')
    .trim()
}

function firstText(value: unknown): string {
  if (!Array.isArray(value) || !Array.isArray(value[0])) return ''
  return typeof value[0][0] === 'string' ? value[0][0] : ''
}

function legacyUserId(value: unknown): string | null {
  if (!Array.isArray(value)) return null
  const wrapper = value[1]
  if (!Array.isArray(wrapper)) return null
  const type = wrapper[0]
  if (!Array.isArray(type) || type[0] !== 'u') return null
  return typeof type[1] === 'string' ? type[1] : null
}

function escapeMarkdown(value: string) {
  return value.replace(/([\\`*_[\]<>])/g, '\\$1')
}

function blockToMarkdown(block: LegacyBlock): string {
  const title = richText(block.properties?.title)

  switch (block.type) {
    case 'text':
      return title
    case 'header':
      return `# ${title}`
    case 'sub_header':
      return `## ${title}`
    case 'sub_sub_header':
      return `### ${title}`
    case 'bulleted_list':
      return `- ${title}`
    case 'numbered_list':
      return `1. ${title}`
    case 'quote':
      return title
        .split('\n')
        .map((line) => `> ${line}`)
        .join('\n')
    case 'code':
      return `\`\`\`${firstText(block.properties?.language) || 'text'}\n${title}\n\`\`\``
    case 'divider':
      return '---'
    case 'callout':
      return `> ${title}`
    case 'equation':
      return `$$\n${title}\n$$`
    case 'image': {
      const source = block.format?.display_source
      return typeof source === 'string'
        ? `![${escapeMarkdown(title || 'Imagen')}](${source})`
        : ''
    }
    case 'bookmark': {
      const link = richText(block.properties?.link)
      const bookmarkTitle = richText(block.properties?.title) || link
      return link ? `[${escapeMarkdown(bookmarkTitle)}](${link})` : ''
    }
    default:
      return title
  }
}

async function legacyRpc<T>(
  token: string,
  endpoint: string,
  body: unknown
): Promise<T> {
  const response = await fetch(`https://www.notion.so/api/v3/${endpoint}`, {
    method: 'POST',
    headers: legacyHeaders(token),
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    throw new Error(
      `Notion legacy respondió ${response.status} en ${endpoint}.`
    )
  }

  return (await response.json()) as T
}

function normalizeId(id: string) {
  if (id.length === 36) return id
  if (id.length !== 32)
    throw new Error('BLOG_INDEX_ID debe tener 32 caracteres.')
  return `${id.slice(0, 8)}-${id.slice(8, 12)}-${id.slice(12, 16)}-${id.slice(16, 20)}-${id.slice(20)}`
}

export async function loadLegacyPosts(
  token: string,
  rawIndexId: string
): Promise<LegacyPost[]> {
  const indexId = normalizeId(rawIndexId)
  const indexData = await legacyRpc<{ recordMap: LegacyRecordMap }>(
    token,
    'loadPageChunk',
    {
      pageId: indexId,
      limit: 100,
      cursor: { stack: [] },
      chunkNumber: 0,
      verticalColumns: false,
    }
  )
  const view = Object.values(indexData.recordMap.block || {})
    .map(unwrapBlock)
    .find((block) => block?.type === 'collection_view')

  if (!view) {
    throw new Error('No se encontró la tabla de posts en la página legacy.')
  }

  const collectionId = (view as LegacyBlock & { collection_id: string })
    .collection_id
  const viewIds = (view as LegacyBlock & { view_ids: string[] }).view_ids
  const collectionData = await legacyRpc<{
    recordMap: LegacyRecordMap & {
      collection?: Record<
        string,
        { value?: { schema?: Record<string, { name: string }> } }
      >
    }
  }>(token, 'queryCollection', {
    collectionId,
    collectionViewId: viewIds[0],
    loader: {
      type: 'reducer',
      reducers: {
        collection_group_results: {
          type: 'results',
          limit: 999,
          loadContentCover: true,
        },
        'table:uncategorized:title:count': {
          type: 'aggregation',
          aggregation: { property: 'title', aggregator: 'count' },
        },
      },
      searchQuery: '',
      userTimeZone: 'America/Phoenix',
    },
  })

  const schemaEntry = Object.values(
    collectionData.recordMap.collection || {}
  )[0]
  const schema = schemaEntry?.value?.schema || {}
  const rows = Object.values(collectionData.recordMap.block || {})
    .map(unwrapBlock)
    .filter(
      (block): block is LegacyBlock =>
        Boolean(block) &&
        block?.type === 'page' &&
        (block as LegacyBlock & { parent_id?: string }).parent_id ===
          collectionId
    )

  return Promise.all(
    rows.map(async (row) => {
      const pageData = await legacyRpc<{ recordMap: LegacyRecordMap }>(
        token,
        'loadPageChunk',
        {
          pageId: row.id,
          limit: 100,
          cursor: { stack: [] },
          chunkNumber: 0,
          verticalColumns: false,
        }
      )
      const blocks = Object.values(pageData.recordMap.block || {})
        .map(unwrapBlock)
        .filter(
          (block): block is LegacyBlock =>
            Boolean(block) && !['page', 'collection_view'].includes(block!.type)
        )
      const properties = row.properties || {}
      const values = Object.fromEntries(
        Object.entries(schema).map(([key, property]) => [
          property.name,
          properties[key],
        ])
      )
      const dateValue = values.Date
      const date =
        Array.isArray(dateValue) && Array.isArray(dateValue[0])
          ? dateValue[0][1]?.[0]?.[1]?.start_date || null
          : null
      const authors = values.Authors
      const authorIds =
        Array.isArray(authors) && Array.isArray(authors[0])
          ? (authors[0][1] as unknown[])
              .map(legacyUserId)
              .filter((id: string | null): id is string => Boolean(id))
          : []

      return {
        id: row.id,
        title: richText(values.Page) || richText(properties.title),
        slug: richText(values.Slug),
        published: richText(values.Published) === 'Yes',
        date,
        authorIds,
        tags: [],
        markdown: blocks.map(blockToMarkdown).filter(Boolean).join('\n\n'),
      }
    })
  )
}
