import { useEffect, useState } from 'react'
import './App.css'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  pointerWithin,
  rectIntersection,
  type CollisionDetection,
  type DragEndEvent,
} from '@dnd-kit/core'
import { TopBar } from './components/TopBar'
import { MapPanel } from './components/MapPanel'
import { NoticeFeed } from './components/NoticeFeed'
import { HandArea } from './components/HandArea'
import { AdvanceButton } from './components/AdvanceButton'
import { EventConsole } from './components/EventConsole'
import { ResultPanel } from './components/ResultPanel'
import { CardDetailOverlay } from './components/CardDetailOverlay'
import { InterludeModal } from './components/InterludeModal'
import { ToastStack } from './components/ToastStack'
import { CoverScreen } from './components/CoverScreen'
import { SaveScreen } from './components/SaveScreen'
import { NewGameScreen } from './components/NewGameScreen'
import { EndScreen } from './components/EndScreen'
import { useGameStore } from './store/useGameStore'
import { updateSave } from './utils/saveDB'
import type { HandCard } from './data/types'

/** 碰撞检测：优先指针命中（卡槽小目标），否则矩形相交（手牌区） */
const collisionDetection: CollisionDetection = (args) => {
  const pointer = pointerWithin(args)
  return pointer.length > 0 ? pointer : rectIntersection(args)
}

/** 主运营台（dnd 拖拽路由：手牌 → 卡槽 / 槽内 → 手牌或换槽） */
export default function App() {
  const [activeCard, setActiveCard] = useState<HandCard | null>(null)
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }))
  const phase = useGameStore((s) => s.phase)

  /* 对局中自动存档：状态变化后去抖写入存档槽（IndexedDB） */
  useEffect(() => {
    let timer: number | undefined
    const unsub = useGameStore.subscribe((s) => {
      if (s.phase !== 'game' || !s.currentSaveId) return
      window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        const st = useGameStore.getState()
        if (st.phase === 'game' && st.currentSaveId) {
          void updateSave(st.currentSaveId, st.currentSaveName, st.snapshot())
        }
      }, 800)
    })
    return () => {
      unsub()
      window.clearTimeout(timer)
    }
  }, [])

  const handleDragStart = (id: string) => {
    const s = useGameStore.getState()
    const cardId = id.startsWith('staged-') ? id.slice(7) : id
    const card =
      s.hand.find((c) => c.id === cardId) ?? s.consoleStaged.find((c) => c.id === cardId)
    setActiveCard(card ?? null)
  }

  const handleDragEnd = (e: DragEndEvent) => {
    const { active, over } = e
    setActiveCard(null)
    if (!over) return
    const activeId = String(active.id)
    const overId = String(over.id)
    const s = useGameStore.getState()

    /* 槽内卡 → 换槽 / 回手牌任意行 */
    if (activeId.startsWith('staged-')) {
      const cardId = activeId.slice(7)
      if (overId.startsWith('slot-')) {
        const card = s.consoleStaged.find((c) => c.id === cardId)
        s.removeStaged(cardId)
        if (card) s.placeCard(card.id, overId)
      } else if (overId.startsWith('row-')) {
        const row = Number(overId.slice(4))
        s.removeStaged(cardId)
        s.setCardRow(cardId, row)
      }
      return
    }

    /* 手牌卡 → 卡槽 / 跨行移动 */
    if (overId.startsWith('slot-')) {
      s.placeCard(activeId, overId)
      return
    }
    if (overId.startsWith('row-')) {
      s.setCardRow(activeId, Number(overId.slice(4)))
      return
    }
  }

  /* 流程页面（对局外不挂 dnd） */
  if (phase === 'cover') return <CoverScreen />
  if (phase === 'saves') return <SaveScreen />
  if (phase === 'newgame') return <NewGameScreen />
  if (phase === 'end') return <EndScreen />

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={collisionDetection}
      onDragStart={(e) => handleDragStart(String(e.active.id))}
      onDragEnd={handleDragEnd}
    >
      <div className="app-shell">
        <TopBar />
        <ToastStack />
        <main className="stage">
          <MapPanel />
          <NoticeFeed />
          <div className="hand-bar" />
          <HandArea />
          <AdvanceButton />
          <EventConsole />
          <CardDetailOverlay />
          <ResultPanel />
          <InterludeModal />
        </main>
      </div>
      <DragOverlay dropAnimation={{ duration: 180 }}>
        {activeCard && <div className="drag-ghost"><CardGhost card={activeCard} /></div>}
      </DragOverlay>
    </DndContext>
  )
}

/** 拖拽浮影里的缩略卡（避免 hooks 与 dnd 上下文冲突的纯展示） */
import { CardThumb } from './components/CardThumb'
function CardGhost({ card }: { card: HandCard }) {
  return <CardThumb card={card} />
}
