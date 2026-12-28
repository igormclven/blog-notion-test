import type { PropertyConfigurationRequest } from '@notionhq/client'

export const postPropertyNames = [
  'Title',
  'Slug',
  'Published',
  'Date',
  'Authors',
  'Excerpt',
  'Tags',
] as const

export const postPropertySchema: Record<string, PropertyConfigurationRequest> =
  {
    Title: { title: {} },
    Slug: { rich_text: {} },
    Published: { checkbox: {} },
    Date: { date: {} },
    Authors: { people: {} },
    Excerpt: { rich_text: {} },
    Tags: { multi_select: { options: [] } },
  }
