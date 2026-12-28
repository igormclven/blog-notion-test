import Link from 'next/link'
import Image from 'next/image'
import { formatDate, toAssetUrl } from '@/lib/format'
import type { PostSummary } from '@/lib/types'
import styles from './post-card.module.css'

export function PostCard({ post }: { post: PostSummary }) {
  return (
    <article className={styles.card}>
      {post.coverUrl && (
        <Link href={`/blog/${post.slug}`} tabIndex={-1} aria-hidden="true">
          <Image
            className={styles.cover}
            src={toAssetUrl(post.coverUrl)}
            alt=""
            width={1200}
            height={675}
            loading="lazy"
          />
        </Link>
      )}
      <div className={styles.content}>
        <div className={styles.meta}>
          {post.publishedAt && <time>{formatDate(post.publishedAt)}</time>}
          {post.source === 'demo' && <span>Demo</span>}
        </div>
        <h2>
          <Link href={`/blog/${post.slug}`}>{post.title}</Link>
        </h2>
        {post.excerpt && <p>{post.excerpt}</p>}
        {post.authors.length > 0 && (
          <p className={styles.authors}>
            Por {post.authors.map((author) => author.name).join(', ')}
          </p>
        )}
      </div>
    </article>
  )
}
