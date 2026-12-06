import { useGameStore, DEMO_MAX_DAYS } from '../store/useGameStore'
import { EVENT_MAP } from '../data/events'

/**
 * 右下角圆形时间推进按钮：
 * - 第 1-2 天若地图上还有未处理的事件（地点除外），禁止进入下一天
 * - 第12天点击则结束 demo
 */
export function AdvanceButton() {
  const advanceTime = useGameStore((s) => s.advanceDay)
  const day = useGameStore((s) => s.day)
  const events = useGameStore((s) => s.events)
  const last = day >= DEMO_MAX_DAYS

  const pending = (day <= 2 ? events : []).filter(
    (e) => e.status === 'open' && EVENT_MAP[e.defId]?.kind !== 'location',
  )
  const blocked = pending.length > 0
  const pendingNames = pending.map((e) => EVENT_MAP[e.defId]?.title ?? e.defId).join('、')

  return (
    <div className="advance-wrap">
      <button
        type="button"
        className={`advance-btn ${blocked ? 'is-blocked' : ''}`}
        onClick={() => !blocked && advanceTime()}
        disabled={blocked}
        title={
          blocked
            ? `还有未处理的事件：${pendingNames}`
            : last
              ? '本Demo到第12天为止：点击进入结束界面'
              : '进入下一天（统一结算）'
        }
      >
        <i className="advance-icon" />
        <span>{last ? '迎向黎明' : '进入下一天'}</span>
      </button>
      {blocked && (
        <span className="advance-note">
          还有未处理的事件
          <br />
          「{pendingNames}」
        </span>
      )}
    </div>
  )
}
