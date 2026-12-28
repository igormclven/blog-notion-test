import Link from 'next/link'
import { siteConfig } from '@/site.config'
import { NavLinks } from './nav-links'
import styles from './site-header.module.css'

export function SiteHeader() {
  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <Link href="/" className={styles.brand} aria-label={siteConfig.name}>
          {siteConfig.name}
        </Link>
        <nav aria-label="Navegación principal">
          <NavLinks items={siteConfig.navigation} />
        </nav>
      </div>
    </header>
  )
}
