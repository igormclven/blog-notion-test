import { NextResponse } from 'next/server'
import { draftMode } from 'next/headers'
import { verifyPreviewToken } from '@/lib/preview'
import { siteConfig } from '@/site.config'

export async function GET(request: Request) {
  if (!siteConfig.features.preview) {
    return NextResponse.json(
      { message: 'Preview no disponible.' },
      { status: 404 }
    )
  }

  const url = new URL(request.url)
  const slug = url.searchParams.get('slug')
  const token = url.searchParams.get('token')
  const expires = Number(url.searchParams.get('expires'))

  if (!slug || !token || !verifyPreviewToken(slug, token, expires)) {
    return NextResponse.json({ message: 'Enlace no válido.' }, { status: 401 })
  }

  const draft = await draftMode()
  draft.enable()
  return NextResponse.redirect(
    new URL(`/blog/${encodeURIComponent(slug)}`, request.url)
  )
}
