import { loadLocalEnv, requireEnv } from './lib/env'
import { createPreviewToken } from '../src/lib/preview'

loadLocalEnv()

const slug = process.argv[2]
if (!slug) {
  throw new Error('Uso: npm run preview:link -- <slug>')
}

requireEnv('PREVIEW_SECRET')
const { token, expires } = createPreviewToken(slug)
const baseUrl = process.env.SITE_URL || 'http://localhost:3000'
const url = new URL('/api/preview', baseUrl)
url.searchParams.set('slug', slug)
url.searchParams.set('token', token)
url.searchParams.set('expires', String(expires))

console.log(url.toString())
