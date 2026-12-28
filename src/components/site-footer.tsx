import { siteConfig } from '@/site.config'
import styles from './site-footer.module.css'

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        <p>
          {siteConfig.name} · {new Date().getFullYear()}
        </p>
      </div>
    </footer>
  )
}
