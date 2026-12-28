'use client'

import { useEffect } from 'react'
import styles from './app.module.css'

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <section className={`container reading-width ${styles.notFound}`}>
      <p className="muted">Error inesperado</p>
      <h1>No pudimos cargar esta página</h1>
      <p>Intenta nuevamente en unos momentos.</p>
      <button type="button" className="button" onClick={reset}>
        Reintentar
      </button>
    </section>
  )
}
