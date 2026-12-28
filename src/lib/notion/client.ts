import {
  Client,
  isFullPage,
  isFullUser,
  type PageObjectResponse,
  type UserObjectResponse,
} from '@notionhq/client'
import GithubSlugger from 'github-slugger'
import type {
  Author,
  GetPostOptions,
  ListPostsOptions,
  NotionClient,
  Post,
  PostSummary,
} from '@/lib/types'
import { getOfficialNotionConfig } from './config'

const propertyNames = [
  'Title',
  'Slug',
  'Published',
  'Date',
  'Authors',
  'Excerpt',
  'Tags',
] as const

type NotionProperty = PageObjectResponse['properties'][string]

function plainText(property: NotionProperty | undefined) {
  if (!property) return ''

  if (property.type === 'title') {
    return property.title
      .map((item) => item.plain_text)
      .join('')
      .trim()
  }

  if (property.type === 'rich_text') {
    return property.rich_text
      .map((item) => item.plain_text)
      .join('')
      .trim()
  }

  return ''
}

function coverUrl(page: PageObjectResponse) {
  if (!page.cover) return null
  return page.cover.type === 'file'
    ? page.cover.file.url
    : page.cover.external.url
}

function normalizeSlug(value: string) {
  return value.trim().replace(/^\/+|\/+$/g, '')
}

export class OfficialNotionClient implements NotionClient {
  private readonly notion: Client
  private readonly dataSourceId: string

  constructor() {
    const config = getOfficialNotionConfig()
    this.dataSourceId = config.dataSourceId
    this.notion = new Client({
      auth: config.token,
      notionVersion: '2026-12-01',
    })
  }

  async listPosts(options: ListPostsOptions = {}): Promise<PostSummary[]> {
    const dataSource = await this.notion.dataSources.retrieve({
      data_source_id: this.dataSourceId,
    })
    const propertyIds = propertyNames
      .map((name) => dataSource.properties[name]?.id)
      .filter((id): id is string => Boolean(id))

    const pages: PageObjectResponse[] = []
    let cursor: string | null = null

    do {
      const response = await this.notion.dataSources.query({
        data_source_id: this.dataSourceId,
        page_size: 100,
        start_cursor: cursor,
        filter_properties: propertyIds,
        sorts: [{ property: 'Date', direction: 'descending' }],
        filter: options.includeDrafts
          ? undefined
          : { property: 'Published', checkbox: { equals: true } },
      })

      for (const result of response.results) {
        if (isFullPage(result)) pages.push(result)
      }

      cursor = response.has_more ? response.next_cursor : null
    } while (cursor)

    const posts = await Promise.all(
      pages.map((page) => this.toPostSummary(page))
    )

    return posts.filter((post): post is PostSummary => Boolean(post.slug))
  }

  async getPostBySlug(
    slug: string,
    options: GetPostOptions = {}
  ): Promise<Post | null> {
    const posts = await this.listPosts({ includeDrafts: options.includeDrafts })
    const summary = posts.find((post) => post.slug === slug)
    if (!summary) return null

    const response = await this.notion.pages.retrieveMarkdown({
      page_id: summary.id,
      markdown_version: 'v2',
    })

    if (response.truncated) {
      console.warn(
        `El Markdown del post ${summary.id} fue truncado por Notion.`
      )
    }

    return { ...summary, contentMarkdown: response.markdown }
  }

  private async toPostSummary(page: PageObjectResponse): Promise<PostSummary> {
    const title = plainText(page.properties.Title)
    const slugger = new GithubSlugger()
    const slug = normalizeSlug(
      plainText(page.properties.Slug) || slugger.slug(title)
    )
    const date = page.properties.Date
    const excerpt = page.properties.Excerpt
    const tags = page.properties.Tags

    return {
      id: page.id,
      slug,
      title,
      excerpt: plainText(excerpt),
      publishedAt:
        date?.type === 'date' && date.date?.start ? date.date.start : null,
      authors: await this.resolveAuthors(page.properties.Authors),
      coverUrl: coverUrl(page),
      tags:
        tags?.type === 'multi_select'
          ? tags.multi_select.map((tag) => tag.name)
          : [],
      source: 'notion',
    }
  }

  private async resolveAuthors(
    property: NotionProperty | undefined
  ): Promise<Author[]> {
    if (property?.type !== 'people') return []

    const authors = await Promise.all(
      property.people.map(async (person) => {
        const user: UserObjectResponse = await this.notion.users.retrieve({
          user_id: person.id,
        })
        if (!isFullUser(user)) {
          return { id: person.id, name: 'Autor' }
        }

        return {
          id: user.id,
          name: user.name || 'Autor',
          avatarUrl: user.avatar_url,
        }
      })
    )

    return authors
  }
}
