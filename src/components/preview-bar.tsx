import Link from 'next/link'
import styles from './preview-bar.module.css'

export function PreviewBar() {
  return (
    <aside className={styles.bar} aria-label="Modo vista previa">
      <span>Estás viendo un borrador.</span>
      <Link href="/api/clear-preview">Salir de la vista previa</Link>
    </aside>
  )
}
