import { useEffect, useState } from 'react'
import { useGameStore } from '../store/useGameStore'
import { createSave, listSaves } from '../utils/saveDB'
import { PLAYER_OPENING_CHOICES } from '../data/characters'

/**
 * 开局三选一：你是一位怎样的人？
 * 选择后应用属性加成 → 建立存档 → 进入第 1 天
 */
export function NewGameScreen() {
  const newGame = useGameStore((s) => s.newGame)
  const setPhase = useGameStore((s) => s.setPhase)
  const [pending, setPending] = useState<string | null>(null)
  const [name, setName] = useState('新的一局')

  useEffect(() => {
    listSaves()
      .then((saves) => setName(`第 ${saves.length + 1} 局`))
      .catch(() => {})
  }, [])

  const start = async (choiceId: string) => {
    if (pending) return
    setPending(choiceId)
    newGame(choiceId)
    const snap = useGameStore.getState().snapshot()
    const rec = await createSave(name || '新的一局', snap)
    useGameStore.getState().bindSave(rec.id, rec.name)
    setPhase('game')
  }

  return (
    <div className="save-screen newgame-screen">
      <section className="save-panel newgame-panel">
        <header className="save-header">
          <h2>你是一位怎样的人？</h2>
          <p>选择将决定你初到圣维兰港时的长处（两项属性各 +2）。存档名：{name}</p>
        </header>

        <div className="choice-list">
          {PLAYER_OPENING_CHOICES.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`choice-item ${pending === c.id ? 'is-pending' : ''}`}
              disabled={!!pending}
              onClick={() => start(c.id)}
            >
              <b>{c.name}</b>
              <span>{c.desc}</span>
            </button>
          ))}
        </div>

        <footer className="save-actions">
          <button type="button" className="save-back-btn" onClick={() => setPhase('saves')}>
            返回存档
          </button>
        </footer>
      </section>
    </div>
  )
}
