import { listPosts } from '@/lib/content'
import { siteConfig } from '@/site.config'

export const revalidate = 300

function escapeXml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

export async function GET() {
  const posts = await listPosts()
  const entries = posts
    .map((post) => {
      const url = `${siteConfig.url}/blog/${post.slug}`
      const updated = post.publishedAt || new Date(0).toISOString()
      return `<entry>
  <id>${escapeXml(url)}</id>
  <title>${escapeXml(post.title)}</title>
  <link href="${escapeXml(url)}"/>
  <updated>${escapeXml(updated)}</updated>
  <summary>${escapeXml(post.excerpt)}</summary>
  ${post.authors.map((author) => `<author><name>${escapeXml(author.name)}</name></author>`).join('')}
</entry>`
    })
    .join('\n')

  const feed = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>${escapeXml(siteConfig.title)}</title>
  <subtitle>${escapeXml(siteConfig.description)}</subtitle>
  <link href="${escapeXml(`${siteConfig.url}/atom`)}" rel="self" type="application/atom+xml"/>
  <link href="${escapeXml(siteConfig.url)}"/>
  <updated>${escapeXml(new Date().toISOString())}</updated>
  <id>${escapeXml(siteConfig.url)}</id>
  ${entries}
</feed>`

  return new Response(feed, {
    headers: {
      'Content-Type': 'application/atom+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=300, stale-while-revalidate=600',
    },
  })
}
