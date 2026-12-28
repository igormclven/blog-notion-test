import { NextResponse } from 'next/server'
import { draftMode } from 'next/headers'

export async function GET(request: Request) {
  const url = new URL(request.url)
  const slug = url.searchParams.get('slug')
  const draft = await draftMode()
  draft.disable()
  return NextResponse.redirect(
    new URL(slug ? `/blog/${encodeURIComponent(slug)}` : '/blog', request.url)
  )
}
