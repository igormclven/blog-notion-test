import { siteConfig } from '@/site.config'
import styles from '../pages.module.css'

export const metadata = {
  title: 'Sobre mí',
  description: `Acerca de ${siteConfig.author.name}.`,
  alternates: { canonical: '/sobre-mi' },
}

export default function AboutPage() {
  return (
    <div className={`container reading-width ${styles.page}`}>
      <h1>Sobre mí</h1>
      <p>{siteConfig.author.role}</p>
      <p>
        Este sitio es una plantilla reusable creada con Next.js y Notion.
        Personaliza este texto desde <code>site.config.ts</code>.
      </p>
      <h2>Créditos</h2>
      <p>
        Inspirado en el trabajo de {siteConfig.credits.inspiration}. Créditos
        originales: {siteConfig.credits.contributors.join(', ')}.
      </p>
    </div>
  )
}
