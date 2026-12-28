export type ContentSource = 'notion' | 'demo'

export type Author = {
  id: string
  name: string
  avatarUrl?: string | null
}

export type PostSummary = {
  id: string
  slug: string
  title: string
  excerpt: string
  publishedAt: string | null
  authors: Author[]
  coverUrl: string | null
  tags: string[]
  source: ContentSource
}

export type Post = PostSummary & {
  contentMarkdown: string
}

export type ListPostsOptions = {
  includeDrafts?: boolean
}

export type GetPostOptions = {
  includeDrafts?: boolean
}

export interface NotionClient {
  listPosts(options?: ListPostsOptions): Promise<PostSummary[]>
  getPostBySlug(slug: string, options?: GetPostOptions): Promise<Post | null>
}
