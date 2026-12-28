import { z } from 'zod'

const siteConfigSchema = z.object({
  name: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
  url: z.string().url(),
  locale: z.string().default('es'),
  navigation: z.array(
    z.object({
      label: z.string().min(1),
      href: z.string().min(1),
    })
  ),
  author: z.object({
    name: z.string().min(1),
    email: z.string().email(),
    role: z.string().optional(),
  }),
  social: z.array(
    z.object({
      label: z.string().min(1),
      href: z.string().url(),
      icon: z.enum(['github', 'twitter', 'linkedin', 'email']),
    })
  ),
  repositoryUrl: z.string().url(),
  features: z.object({
    demo: z.boolean().default(true),
    preview: z.boolean().default(true),
    rss: z.boolean().default(true),
  }),
  credits: z.object({
    inspiration: z.string().min(1),
    inspirationUrl: z.string().url(),
    contributors: z.array(z.string()),
  }),
})

export type SiteConfig = z.infer<typeof siteConfigSchema>

export const siteConfig = siteConfigSchema.parse({
  name: 'Mi Blog Notion',
  title: 'Mi Blog Notion',
  description:
    'Plantilla de blog moderna creada con Next.js y alimentada desde Notion.',
  url: process.env.SITE_URL || 'http://localhost:3000',
  locale: 'es',
  navigation: [
    { label: 'Inicio', href: '/' },
    { label: 'Blog', href: '/blog' },
    { label: 'Sobre mí', href: '/sobre-mi' },
    { label: 'Contacto', href: '/contacto' },
  ],
  author: {
    name: 'Tu nombre',
    email: 'tu@email.com',
    role: 'Escribe aquí una breve descripción.',
  },
  social: [
    {
      label: 'GitHub',
      href: 'https://github.com/igormclven/blog-notion-test',
      icon: 'github',
    },
  ],
  repositoryUrl: 'https://github.com/igormclven/blog-notion-test',
  features: {
    demo: true,
    preview: true,
    rss: true,
  },
  credits: {
    inspiration: 'ijjk',
    inspirationUrl: 'https://github.com/ijjk',
    contributors: ['Guillermo Rauch', 'Shu Ding', 'Luis Alvarez'],
  },
})
