import ReactMarkdown from 'react-markdown'
import rehypeHighlight from 'rehype-highlight'
import rehypeKatex from 'rehype-katex'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import { toAssetUrl } from '@/lib/format'
import styles from './markdown-content.module.css'

export function MarkdownContent({ markdown }: { markdown: string }) {
  return (
    <div className={styles.prose}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[
          [rehypeKatex, { output: 'htmlAndMathml' }],
          rehypeHighlight,
        ]}
        components={{
          h1: ({ children }) => <h2>{children}</h2>,
          a: ({ href, children }) => {
            const isExternal = href?.startsWith('http')
            return (
              <a
                href={href}
                target={isExternal ? '_blank' : undefined}
                rel={isExternal ? 'noreferrer' : undefined}
              >
                {children}
              </a>
            )
          },
          img: ({ src, alt }) =>
            typeof src === 'string' ? (
              // Las dimensiones son desconocidas hasta renderizar el Markdown.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={toAssetUrl(src)} alt={alt || ''} loading="lazy" />
            ) : null,
        }}
      >
        {markdown}
      </ReactMarkdown>
    </div>
  )
}
