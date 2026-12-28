import { cache } from 'react'
import { DemoNotionClient } from '@/lib/notion/demo'
import { OfficialNotionClient } from '@/lib/notion/client'
import { shouldUseDemoContent } from '@/lib/notion/config'
import type {
  GetPostOptions,
  ListPostsOptions,
  NotionClient,
  Post,
  PostSummary,
} from '@/lib/types'

let client: NotionClient | null = null

function getClient() {
  if (!client) {
    client = shouldUseDemoContent
      ? new DemoNotionClient()
      : new OfficialNotionClient()
  }
  return client
}

export const listPosts = cache(
  async (options: ListPostsOptions = {}): Promise<PostSummary[]> =>
    getClient().listPosts(options)
)

export const getPostBySlug = cache(
  async (slug: string, options: GetPostOptions = {}): Promise<Post | null> =>
    getClient().getPostBySlug(slug, options)
)
