import { NextResponse } from 'next/server'

const allowedHostnames = new Set([
  'secure.notion-static.com',
  'prod-files-secure.s3.us-west-2.amazonaws.com',
  'prod-files-secure.s3.amazonaws.com',
  'file.notion.so',
  'www.notion.so',
  'notion.so',
])

function isAllowedUrl(value: string) {
  try {
    const url = new URL(value)
    if (url.protocol !== 'https:') return false
    return (
      allowedHostnames.has(url.hostname) ||
      url.hostname.endsWith('.notion.so') ||
      url.hostname.endsWith('.notion-static.com')
    )
  } catch {
    return false
  }
}

async function fetchAsset(initialUrl: string) {
  let currentUrl = initialUrl

  for (let redirects = 0; redirects < 4; redirects += 1) {
    const response = await fetch(currentUrl, { redirect: 'manual' })
    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get('location')
      if (!location) return response
      currentUrl = new URL(location, currentUrl).toString()
      if (!isAllowedUrl(currentUrl)) {
        throw new Error('Redirección de asset no permitida.')
      }
      continue
    }
    return response
  }

  throw new Error('Demasiadas redirecciones al cargar el asset.')
}

export async function GET(request: Request) {
  const url = new URL(request.url)
  const assetUrl = url.searchParams.get('url')

  if (!assetUrl || !isAllowedUrl(assetUrl)) {
    return NextResponse.json(
      { message: 'URL de asset no válida.' },
      { status: 400 }
    )
  }

  try {
    const response = await fetchAsset(assetUrl)
    if (!response.ok) {
      return NextResponse.json(
        { message: 'No se pudo cargar el asset.' },
        { status: response.status }
      )
    }

    const buffer = await response.arrayBuffer()
    if (buffer.byteLength > 20 * 1024 * 1024) {
      return NextResponse.json(
        { message: 'El asset supera el límite permitido.' },
        { status: 413 }
      )
    }

    return new Response(buffer, {
      headers: {
        'Content-Type':
          response.headers.get('content-type') || 'application/octet-stream',
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch {
    return NextResponse.json(
      { message: 'No se pudo cargar el asset.' },
      { status: 502 }
    )
  }
}
