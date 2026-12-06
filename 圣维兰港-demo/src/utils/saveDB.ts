/* ============================================================
   存档数据库（IndexedDB 封装）
   库名 saint-veil-db-v2 / 表 slots：一条记录 = 一局独立存档
   v2 快照结构（新引擎），与旧版不兼容
   ============================================================ */
import type { GameSnapshot } from '../store/useGameStore'

/** 存档元信息（列表展示用，不含快照本体） */
export interface SaveMeta {
  id: string
  name: string
  createdAt: number
  updatedAt: number
  /** 冗余展示字段 */
  day: number
  funds: number
}

/** 存档完整记录 */
export interface SaveRecord extends SaveMeta {
  snapshot: GameSnapshot
}

const DB_NAME = 'saint-veil-db-v2'
const DB_VERSION = 1
const STORE = 'slots'

/** 单例连接（重复 open 会触发版本冲突，缓存 Promise） */
let dbPromise: Promise<IDBDatabase> | null = null

function openDB(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: 'id' })
      }
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
  return dbPromise
}

/** 在 slots 表上跑一次事务请求 */
function runTx<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest): Promise<T> {
  return openDB().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const req = run(db.transaction(STORE, mode).objectStore(STORE))
        req.onsuccess = () => resolve(req.result as T)
        req.onerror = () => reject(req.error)
      }),
  )
}

/** 全部存档元信息（按最近更新在前） */
export async function listSaves(): Promise<SaveMeta[]> {
  const all = await runTx<SaveRecord[]>('readonly', (s) => s.getAll())
  return all
    .map((r) => ({
      id: r.id,
      name: r.name,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
      day: r.day,
      funds: r.funds,
    }))
    .sort((a, b) => b.updatedAt - a.updatedAt)
}

/** 新建一局存档（快照由调用方先用 newGame 归零后生成） */
export async function createSave(name: string, snapshot: GameSnapshot): Promise<SaveRecord> {
  const now = Date.now()
  const rec: SaveRecord = {
    id: `save-${now}-${Math.floor(Math.random() * 1e6)}`,
    name,
    createdAt: now,
    updatedAt: now,
    day: snapshot.day,
    funds: snapshot.funds,
    snapshot,
  }
  await runTx('readwrite', (s) => s.put(rec))
  return rec
}

/** 覆盖保存（对局自动存档） */
export async function updateSave(id: string, name: string, snapshot: GameSnapshot): Promise<void> {
  const prev = await runTx<SaveRecord | undefined>('readonly', (s) => s.get(id))
  if (!prev) return
  const rec: SaveRecord = {
    ...prev,
    name,
    snapshot,
    updatedAt: Date.now(),
    day: snapshot.day,
    funds: snapshot.funds,
  }
  await runTx('readwrite', (s) => s.put(rec))
}

/** 读取一局存档 */
export async function loadSave(id: string): Promise<SaveRecord | null> {
  const rec = await runTx<SaveRecord | undefined>('readonly', (s) => s.get(id))
  return rec ?? null
}

/** 删除一局存档 */
export async function deleteSave(id: string): Promise<void> {
  await runTx('readwrite', (s) => s.delete(id))
}
