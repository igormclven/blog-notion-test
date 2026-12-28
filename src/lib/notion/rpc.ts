import {
  API_ENDPOINT,
  NOTION_TOKEN,
  getNotionHeaders,
} from './server-constants'

export default async function rpc(fnName: string, body: any) {
  if (!NOTION_TOKEN) {
    throw new Error('NOTION_TOKEN is not set in env')
  }
  const res = await fetch(`${API_ENDPOINT}/${fnName}`, {
    method: 'POST',
    headers: getNotionHeaders(),
    body: JSON.stringify(body),
  })

  if (res.ok) {
    const data = await res.json()
    return normalizeRecordMap(data)
  } else {
    throw new Error(await getError(res))
  }
}

function normalizeRecordMap(data: any) {
  const recordMap = data?.recordMap
  if (!recordMap || typeof recordMap !== 'object') return data

  for (const table of Object.values(recordMap) as any[]) {
    if (!table || typeof table !== 'object') continue

    for (const [id, entry] of Object.entries(table) as any[]) {
      const value: any = entry
      if (
        value?.value &&
        typeof value.value === 'object' &&
        value.value.value &&
        typeof value.value.value === 'object'
      ) {
        table[id] = { ...value, value: value.value.value }
      }
    }
  }

  return data
}

export async function getError(res: Response) {
  return `Notion API error (${res.status}) \n${getJSONHeaders(
    res
  )}\n ${await getBodyOrNull(res)}`
}

export function getJSONHeaders(res: Response) {
  return JSON.stringify(Object.fromEntries(res.headers.entries()))
}

export function getBodyOrNull(res: Response) {
  try {
    return res.text()
  } catch (err) {
    return null
  }
}

export function values(obj: any) {
  const vals: any = []

  Object.keys(obj).forEach((key) => {
    vals.push(obj[key])
  })
  return vals
}
