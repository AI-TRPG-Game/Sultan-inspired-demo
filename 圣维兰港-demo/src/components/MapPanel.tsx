import { useMemo } from 'react'
import { useGameStore } from '../store/useGameStore'
import { EVENT_MAP, PARTY_OPEN_DAYS } from '../data/events'
import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch'
import { motion } from 'framer-motion'
import mapBg from '../assets/art/map-bg-night.jpg'

/**
 * 中央：城市地图（地点层 + 事件节点层）
 * - 地点（第 4 天起随解锁出现）：常驻入口，金点
 * - 池/剧情/通知事件：事件名 + 剩余天数，脉冲金点
 * - 处理中：青点，不可点击
 */
export function MapPanel() {
  const events = useGameStore((s) => s.events)
  const openConsole = useGameStore((s) => s.openConsole)
  const day = useGameStore((s) => s.day)

  const locations = events.filter((e) => EVENT_MAP[e.defId]?.kind === 'location')
  const stories = events.filter((e) => EVENT_MAP[e.defId]?.kind !== 'location')

  /**
   * 事件节点防重叠：按定义坐标就近下移错开
   * 同一横排（x 相近）且 y 相近的节点，依次向下让位
   */
  const storyPins = useMemo(() => {
    const placed: { x: number; y: number }[] = []
    return [...stories]
      .sort((a, b) => (EVENT_MAP[a.defId]?.y ?? 0) - (EVENT_MAP[b.defId]?.y ?? 0))
      .map((ev) => {
        const def = EVENT_MAP[ev.defId]
        const x = def?.x ?? 50
        let y = def?.y ?? 50
        for (let guard = 0; guard < 12; guard++) {
          const clash = placed.some((p) => Math.abs(p.x - x) < 14 && Math.abs(p.y - y) < 9)
          if (!clash) break
          y += 9
        }
        y = Math.min(y, 92)
        placed.push({ x, y })
        return { ev, yAdj: y }
      })
  }, [stories])

  return (
    <section className="map-panel">
      <TransformWrapper
        minScale={0.6}
        maxScale={2.6}
        centerOnInit
        doubleClick={{ disabled: true }}
        wheel={{ step: 0.0015 }}
      >
        <TransformComponent wrapperClass="map-wrapper" contentClass="map-content">
          <div className="map-canvas" style={{ backgroundImage: `url(${mapBg})` }}>
            {locations.map((ev) => (
              <EventPin
                key={ev.id}
                ev={ev}
                isLocation
                day={day}
                onOpen={() => openConsole(ev.id)}
              />
            ))}
            {storyPins.map(({ ev, yAdj }) => (
              <EventPin
                key={ev.id}
                ev={ev}
                day={day}
                yAdj={yAdj}
                onOpen={() => openConsole(ev.id)}
              />
            ))}
          </div>
        </TransformComponent>
      </TransformWrapper>

      <div className="map-legend">
        <span><i className="dot dot-fixed" />地点入口</span>
        <span><i className="dot dot-story" />事件</span>
        <span><i className="dot dot-processing" />处理中</span>
        <em className="map-hint">滚轮缩放 · 拖拽平移</em>
      </div>
    </section>
  )
}

function EventPin({
  ev,
  day,
  isLocation,
  yAdj,
  onOpen,
}: {
  ev: ReturnType<typeof useGameStore.getState>['events'][number]
  day: number
  isLocation?: boolean
  yAdj?: number
  onOpen: () => void
}) {
  const def = EVENT_MAP[ev.defId]
  if (!def) return null
  const processing = ev.status === 'processing'
  const urgent =
    !processing &&
    ev.status === 'open' &&
    ev.remainDays !== null &&
    ev.remainDays <= 1
  const yachtClosed = def.id === 'loc-yacht' && !PARTY_OPEN_DAYS.includes(day)
  // 今日新生成的事件：入场脉冲动画
  const isNew = !isLocation && ev.createdDay === day && ev.status === 'open'

  return (
    <motion.button
      type="button"
      className={`map-pin pin--${processing ? 'processing' : isLocation ? 'fixed' : 'story'} ${urgent ? 'is-urgent' : ''} ${isNew ? 'is-new' : ''}`}
      style={{ left: `${def.x}%`, top: `${yAdj ?? def.y}%` }}
      onClick={() => !processing && onOpen()}
      title={processing ? '处理中，不可再次派遣' : def.title}
      initial={isNew ? { scale: 0.4, opacity: 0 } : false}
      animate={{ scale: 1, opacity: 1 }}
      transition={isNew ? { type: 'spring', stiffness: 200, damping: 18, delay: 0.15 } : { duration: 0 }}
    >
      <i className="pin-core">{processing ? '⌛' : ''}</i>
      <span className="pin-label">{def.title}</span>
      {processing && <span className="pin-deadline is-processing">处理中</span>}
      {!processing && isLocation && yachtClosed && (
        <span className="pin-deadline">未开放</span>
      )}
      {!processing && !isLocation && ev.remainDays !== null && (
        <span className={`pin-deadline ${urgent ? 'is-urgent' : ''}`}>剩 {ev.remainDays} 天</span>
      )}
    </motion.button>
  )
}
