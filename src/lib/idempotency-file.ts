// File-backed idempotency store (moved from previous implementation)
import fs from 'fs'
import path from 'path'

const DATA_DIR = path.resolve(process.cwd(), '.data')
const STORE_FILE = path.join(DATA_DIR, 'idempotency.json')
const TTL_MS = 1000 * 60 * 60 * 24 // 24 hours

type Entry = {
  status: 'pending' | 'completed' | 'failed'
  response: any
  createdAt: number
}

async function ensureDir(){
  try {
    await fs.promises.mkdir(DATA_DIR, { recursive: true })
  } catch (err) {
    // ignore
  }
}

async function readStore(): Promise<Record<string, Entry>>{
  try {
    await ensureDir()
    const raw = await fs.promises.readFile(STORE_FILE, 'utf-8')
    return JSON.parse(raw)
  } catch (err) {
    return {}
  }
}

async function writeStore(s: Record<string, Entry>){
  await ensureDir()
  const tmp = STORE_FILE + '.tmp'
  await fs.promises.writeFile(tmp, JSON.stringify(s), 'utf-8')
  await fs.promises.rename(tmp, STORE_FILE)
}

export async function idempotencyGetFile(key: string){
  const store = await readStore()
  const entry = store[key]
  if (!entry) return null
  if (Date.now() - entry.createdAt > TTL_MS) {
    // expired
    delete store[key]
    await writeStore(store)
    return null
  }
  return entry
}

export async function idempotencySetFile(key:string, entry: Entry){
  const store = await readStore()
  store[key] = { ...entry, createdAt: Date.now() }
  await writeStore(store)
}
