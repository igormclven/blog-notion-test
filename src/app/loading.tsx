import styles from './app.module.css'

export default function Loading() {
  return (
    <section
      className={`container reading-width ${styles.loading}`}
      aria-busy="true"
    >
      <p className="muted">Cargando…</p>
    </section>
  )
}
