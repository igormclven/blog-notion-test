'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import styles from './nav-links.module.css'

type NavLink = {
  label: string
  href: string
}

export function NavLinks({ items }: { items: NavLink[] }) {
  const pathname = usePathname() || '/'

  return (
    <ul className={styles.navLinks}>
      {items.map((item) => {
        const isActive =
          item.href === '/'
            ? pathname === '/'
            : pathname === item.href || pathname.startsWith(`${item.href}/`)

        return (
          <li key={item.href}>
            <Link
              href={item.href}
              className={
                isActive ? `${styles.navLink} ${styles.active}` : styles.navLink
              }
              aria-current={isActive ? 'page' : undefined}
            >
              {item.label}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
