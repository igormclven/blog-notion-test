import { siteConfig } from '@/site.config'
import styles from '../pages.module.css'

export const metadata = {
  title: 'Contacto',
  description: `Contacta con ${siteConfig.author.name}.`,
  alternates: { canonical: '/contacto' },
}

export default function ContactPage() {
  const links = [
    { label: 'Correo electrónico', href: `mailto:${siteConfig.author.email}` },
    ...siteConfig.social.map((item) => ({
      label: item.label,
      href: item.href,
    })),
  ]

  return (
    <div className={`container reading-width ${styles.page}`}>
      <h1>Contacto</h1>
      <p>
        ¿Tienes una pregunta o quieres colaborar? Escríbeme a{' '}
        <a href={`mailto:${siteConfig.author.email}`}>
          {siteConfig.author.email}
        </a>
        .
      </p>
      <ul className={styles.contactList}>
        {links.map((link) => (
          <li key={link.href}>
            <a href={link.href}>
              <span>{link.label}</span>
              <span aria-hidden="true">↗</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
