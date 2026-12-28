import { createHmac, timingSafeEqual } from 'node:crypto'

const tokenLifetimeSeconds = 15 * 60

function getSecret() {
  const secret = process.env.PREVIEW_SECRET
  if (!secret) {
    throw new Error('PREVIEW_SECRET no está configurado.')
  }
  return secret
}

function sign(payload: string) {
  return createHmac('sha256', getSecret()).update(payload).digest('base64url')
}

export function createPreviewToken(slug: string) {
  const expires = Math.floor(Date.now() / 1000) + tokenLifetimeSeconds
  const payload = `${slug}.${expires}`
  return { token: sign(payload), expires }
}

export function verifyPreviewToken(
  slug: string,
  token: string,
  expires: number
) {
  if (!Number.isFinite(expires)) return false
  if (expires < Math.floor(Date.now() / 1000)) return false

  const expected = sign(`${slug}.${expires}`)
  const providedBuffer = Buffer.from(token)
  const expectedBuffer = Buffer.from(expected)

  return (
    providedBuffer.length === expectedBuffer.length &&
    timingSafeEqual(providedBuffer, expectedBuffer)
  )
}
