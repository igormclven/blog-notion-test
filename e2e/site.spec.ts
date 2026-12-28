import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test('rutas públicas y contenido demo', async ({ page }) => {
  await page.goto('/')
  await expect(
    page.getByRole('heading', { name: 'Mi Blog Notion' })
  ).toBeVisible()

  await page.goto('/blog')
  await expect(page.getByRole('heading', { name: 'Hola Mundo' })).toBeVisible()

  await page.goto('/blog/hola-mundo')
  await expect(
    page
      .getByRole('main')
      .getByRole('heading', { name: 'Hola Mundo', level: 1 })
  ).toBeVisible()
  await expect(page.getByText('post de demostración')).toBeVisible()

  await page.goto('/sobre-mi')
  await expect(page.getByRole('heading', { name: 'Sobre mí' })).toBeVisible()

  await page.goto('/contacto')
  await expect(page.getByRole('heading', { name: 'Contacto' })).toBeVisible()
})

test('navbar navega y no muestra créditos', async ({ page }) => {
  await page.goto('/')
  const blogLink = page.getByRole('link', { name: 'Blog', exact: true })
  await expect(blogLink).toBeVisible()
  await expect(page.locator('header nav ul')).toHaveCSS(
    'list-style-type',
    'none'
  )
  await blogLink.click()
  await expect(page).toHaveURL(/\/blog$/)

  const contactLink = page.getByRole('link', { name: 'Contacto', exact: true })
  await contactLink.click()
  await expect(page).toHaveURL(/\/contacto$/)
  await expect(page.getByText(/Inspirado en ijjk/)).toHaveCount(0)
})

test('redirección, 404 y endpoints', async ({ page, request }) => {
  await page.goto('/contact')
  await expect(page).toHaveURL(/\/contacto$/)

  await page.goto('/no-existe')
  await expect(
    page.getByRole('heading', { name: 'Página no encontrada' })
  ).toBeVisible()

  const preview = await request.get('/api/preview')
  expect(preview.status()).toBe(401)

  const asset = await request.get('/api/asset?url=https://example.com/a.png')
  expect(asset.status()).toBe(400)
})

test('Atom, sitemap y robots', async ({ request }) => {
  const atom = await request.get('/atom')
  expect(atom.status()).toBe(200)
  expect(await atom.text()).toContain('<feed')

  const sitemap = await request.get('/sitemap.xml')
  expect(sitemap.status()).toBe(200)
  expect(await sitemap.text()).toContain('/blog/hola-mundo')

  const robots = await request.get('/robots.txt')
  expect(robots.status()).toBe(200)
  expect(await robots.text()).toContain('Sitemap:')
})

test('accesibilidad básica', async ({ page }) => {
  await page.goto('/')
  expect(await new AxeBuilder({ page }).analyze()).toMatchObject({
    violations: [],
  })
})

test('capturas de escritorio y móvil', async ({ page }, testInfo) => {
  await page.goto('/')
  await page.screenshot({
    path: testInfo.outputPath('home.png'),
    fullPage: true,
  })
  await page.goto('/blog')
  await page.screenshot({
    path: testInfo.outputPath('blog.png'),
    fullPage: true,
  })
  await page.goto('/blog/hola-mundo')
  await page.screenshot({
    path: testInfo.outputPath('post.png'),
    fullPage: true,
  })
})
