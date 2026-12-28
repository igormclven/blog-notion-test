import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { draftMode } from 'next/headers'
import { MarkdownContent } from '@/components/markdown-content'
import { PreviewBar } from '@/components/preview-bar'
import { getPostBySlug, listPosts } from '@/lib/content'
import { formatDate, toAssetUrl } from '@/lib/format'
import styles from '../../pages.module.css'

export const revalidate = 300
export const dynamicParams = true

type BlogPostPageProps = {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  const posts = await listPosts()
  return posts.map((post) => ({ slug: post.slug }))
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params
  const { isEnabled } = await draftMode()
  const post = await getPostBySlug(slug, { includeDrafts: isEnabled })

  if (!post) return { title: 'Post no encontrado' }

  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: 'article',
      title: post.title,
      description: post.excerpt,
      publishedTime: post.publishedAt || undefined,
      authors: post.authors.map((author) => author.name),
      images: post.coverUrl ? [toAssetUrl(post.coverUrl)] : ['/og-image.png'],
    },
  }
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params
  const { isEnabled } = await draftMode()
  const post = await getPostBySlug(slug, { includeDrafts: isEnabled })
  if (!post) notFound()

  const contentMarkdown = post.contentMarkdown.replace(
    new RegExp(
      `^#\\s+${post.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*\\n?`
    ),
    ''
  )

  return (
    <>
      {isEnabled && <PreviewBar />}
      <article className={`container reading-width ${styles.page}`}>
        <header className={styles.postHeader}>
          <h1>{post.title}</h1>
          <div className={styles.postMeta}>
            {post.publishedAt && <time>{formatDate(post.publishedAt)}</time>}
            {post.authors.length > 0 && (
              <span>
                Por {post.authors.map((author) => author.name).join(', ')}
              </span>
            )}
            {post.source === 'demo' && <span>Demo</span>}
          </div>
        </header>
        {post.coverUrl && (
          <Image
            className={styles.postCover}
            src={toAssetUrl(post.coverUrl)}
            alt=""
            width={1200}
            height={675}
          />
        )}
        <MarkdownContent markdown={contentMarkdown} />
        {post.tags.length > 0 && (
          <div className={styles.tags} aria-label="Etiquetas">
            {post.tags.map((tag) => (
              <span key={tag} className={styles.tag}>
                {tag}
              </span>
            ))}
          </div>
        )}
      </article>
    </>
  )
}
