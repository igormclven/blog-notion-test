import Link from 'next/link'
import { draftMode } from 'next/headers'
import { PostCard } from '@/components/post-card'
import { PreviewBar } from '@/components/preview-bar'
import { listPosts } from '@/lib/content'
import styles from '../pages.module.css'

export const revalidate = 300

export const metadata = {
  title: 'Blog',
  description: 'Posts publicados desde Notion.',
  alternates: { canonical: '/blog' },
}

export default async function BlogPage() {
  const { isEnabled } = await draftMode()
  const posts = await listPosts({ includeDrafts: isEnabled })

  return (
    <>
      {isEnabled && <PreviewBar />}
      <div className={`container reading-width ${styles.page}`}>
        <header className={styles.sectionHeader}>
          <h1>Blog</h1>
          <span className="muted">{posts.length} post(s)</span>
        </header>
        {posts.length === 0 ? (
          <p className={styles.empty}>
            Todavía no hay posts publicados. Vuelve pronto.
          </p>
        ) : (
          posts.map((post) => <PostCard key={post.id} post={post} />)
        )}
        <p className="muted">
          ¿Quieres publicar? <Link href="/contacto">Ponte en contacto</Link>.
        </p>
      </div>
    </>
  )
}
