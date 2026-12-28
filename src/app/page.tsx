import Link from 'next/link'
import { siteConfig } from '@/site.config'
import styles from './pages.module.css'

const features = [
  {
    title: 'Contenido desde Notion',
    description: 'Escribe y publica sin tocar el código.',
  },
  {
    title: 'Next.js moderno',
    description: 'App Router, Server Components y metadatos.',
  },
  {
    title: 'Modo demo',
    description: 'Prueba la plantilla antes de conectar Notion.',
  },
  {
    title: 'Reusable',
    description: 'Personaliza marca, navegación y contacto.',
  },
]

export default function HomePage() {
  return (
    <div className={`container ${styles.page}`}>
      <section className={styles.hero}>
        <div>
          <h1>{siteConfig.title}</h1>
          <p>{siteConfig.description}</p>
          <div className={styles.actions}>
            <Link href="/blog" className="button">
              Leer el blog
            </Link>
            <Link href="/contacto" className="button button-secondary">
              Contacto
            </Link>
          </div>
        </div>
      </section>
      <ul className={styles.features}>
        {features.map((feature) => (
          <li key={feature.title} className={styles.feature}>
            <h2>{feature.title}</h2>
            <p>{feature.description}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}
