import { useCallback, useEffect, useState } from 'react'
import {
  deleteSave,
  listSaves,
  loadSave,
  type SaveMeta,
} from '../utils/saveDB'
import { useGameStore } from '../store/useGameStore'

/** 存档时间显示格式：MM-dd HH:mm */
function fmtTime(t: number) {
  const d = new Date(t)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/**
 * 存档界面：多局存档列表
 * 新的一局（→ 开局三选一）/ 继续某局 / 删除存档（IndexedDB 本地数据库）
 */
export function SaveScreen() {
  const { setPhase, bindSave, restore } = useGameStore()
  const [saves, setSaves] = useState<SaveMeta[] | null>(null)

  const refresh = useCallback(() => {
    listSaves().then(setSaves).catch(() => setSaves([]))
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  /** 继续一局：载入快照恢复 */
  const handleLoad = async (id: string) => {
    const rec = await loadSave(id)
    if (!rec) {
      refresh()
      return
    }
    restore(rec.snapshot)
    bindSave(rec.id, rec.name)
    setPhase('game')
  }

  /** 删除一局存档 */
  const handleDelete = async (id: string) => {
    await deleteSave(id)
    refresh()
  }

  return (
    <div className="save-screen">
      <section className="save-panel">
        <header className="save-header">
          <h2>存档</h2>
          <p>每一局都是独立的经营记录（保存在本浏览器中）</p>
        </header>

        <div className="save-list">
          {saves === null && <p className="save-empty">正在翻阅档案…</p>}
          {saves !== null && saves.length === 0 && (
            <p className="save-empty">还没有任何一局的记录。从「新的一局」开始。</p>
          )}
          {saves?.map((sv) => (
            <div key={sv.id} className="save-item">
              <div className="save-item-info">
                <b className="save-item-name">{sv.name}</b>
                <span className="save-item-meta">
                  第 {sv.day} 天 · 资金 {sv.funds} · 更新于 {fmtTime(sv.updatedAt)}
                </span>
              </div>
              <button type="button" className="save-btn" onClick={() => handleLoad(sv.id)}>
                继续
              </button>
              <button
                type="button"
                className="save-btn save-btn--danger"
                onClick={() => handleDelete(sv.id)}
                title="删除这一局的存档"
              >
                删除
              </button>
            </div>
          ))}
        </div>

        <footer className="save-actions">
          <button type="button" className="save-new-btn" onClick={() => setPhase('newgame')}>
            新的一局
          </button>
          <button type="button" className="save-back-btn" onClick={() => setPhase('cover')}>
            返回封面
          </button>
        </footer>
      </section>
    </div>
  )
}
