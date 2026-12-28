import Link from 'next/link'
import styles from './app.module.css'

export default function NotFound() {
  return (
    <section className={`container reading-width ${styles.notFound}`}>
      <p className="muted">Error 404</p>
      <h1>Página no encontrada</h1>
      <p>La página que buscas no existe o fue movida.</p>
      <Link href="/" className="button">
        Volver al inicio
      </Link>
    </section>
  )
}
