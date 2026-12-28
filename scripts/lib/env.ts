import { existsSync } from 'node:fs'
import { resolve } from 'node:path'

export function loadLocalEnv() {
  const envPath = resolve('.env.local')
  if (existsSync(envPath)) {
    process.loadEnvFile(envPath)
  }
}

export function requireEnv(name: string) {
  const value = process.env[name]
  if (!value) {
    throw new Error(`Falta la variable de entorno ${name}.`)
  }
  return value
}
