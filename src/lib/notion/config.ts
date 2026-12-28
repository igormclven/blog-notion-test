import { z } from 'zod'

const notionConfigSchema = z.object({
  token: z.string().min(1).optional(),
  dataSourceId: z.string().min(1).optional(),
  parentPageId: z.string().min(1).optional(),
  previewSecret: z.string().min(1).optional(),
  demoMode: z.enum(['auto', 'true', 'false']).default('auto'),
})

const emptyToUndefined = (value: string | undefined) =>
  value?.trim() ? value.trim() : undefined

export const notionConfig = notionConfigSchema.parse({
  token: emptyToUndefined(process.env.NOTION_API_TOKEN),
  dataSourceId: emptyToUndefined(process.env.NOTION_DATA_SOURCE_ID),
  parentPageId: emptyToUndefined(process.env.NOTION_PARENT_PAGE_ID),
  previewSecret: emptyToUndefined(process.env.PREVIEW_SECRET),
  demoMode: emptyToUndefined(process.env.DEMO_MODE) || 'auto',
})

export const hasOfficialNotionConfig = Boolean(
  notionConfig.token && notionConfig.dataSourceId
)

export const shouldUseDemoContent =
  notionConfig.demoMode === 'true' ||
  (notionConfig.demoMode === 'auto' && !hasOfficialNotionConfig)

export function getOfficialNotionConfig() {
  if (!notionConfig.token || !notionConfig.dataSourceId) {
    throw new Error(
      'Faltan NOTION_API_TOKEN o NOTION_DATA_SOURCE_ID en el entorno.'
    )
  }

  return {
    token: notionConfig.token,
    dataSourceId: notionConfig.dataSourceId,
  }
}
