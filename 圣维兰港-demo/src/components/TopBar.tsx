import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useGameStore } from '../store/useGameStore'
import { CHAR_MAP } from '../data/characters'

/** 顶栏：日期 / 整顿令倒计时（第7天起）/ 资金 / 三声望 / 派遣名额 / 诊所 / 存档入口 */
export function TopBar() {
  const day = useGameStore((s) => s.day)
  const reputations = useGameStore((s) => s.reputations)
  const statuses = useGameStore((s) => s.statuses)
  const chars = useGameStore((s) => s.chars)
  const setPhase = useGameStore((s) => s.setPhase)

  const crackdown = statuses.includes('status-crackdown')
  const crackdownLeft = crackdown ? Math.max(0, 73 - (day - 7)) : null

  const members = Object.values(chars).filter(
    (c) => c.recruited && !CHAR_MAP[c.defId]?.specialMember,
  )
  const used = members.filter((c) => c.usedToday || c.busy).length

  return (
    <header className="topbar">
      <div className="topbar-left">
        <span className="date-chip">
          第 <b>{day}</b> 天
        </span>
        {crackdownLeft !== null && (
          <span className="deadline-chip">
            整顿令 · 剩余 <b>{crackdownLeft}</b> 天
          </span>
        )}
        <span className="quota-chip" title="今日已用派遣名额 / 总名额">
          名额 <b>{used}</b>/{members.length}
        </span>
        <span className="demo-chip" title="本Demo仅包含开局12天内容，仅供展示">
          Demo · 共12天
        </span>
      </div>

      <h1 className="topbar-title">圣维兰港</h1>

      <div className="topbar-right">
        <ClinicButton />
        <div className="rep-group">
          <RepBar label="街区口碑" value={reputations.street} color="teal" />
          <RepBar label="怪名" value={reputations.weird} color="violet" />
          <RepBar label="声望" value={reputations.fame} color="amber" />
        </div>
        <button
          type="button"
          className="archive-btn archive-icon-btn"
          onClick={() => setPhase('saves')}
          title="档案 · 存档 / 退出本局（当前进度已自动保存）"
        >
          <svg viewBox="0 0 26 26" width="27" height="27" aria-hidden>
            <circle cx="13" cy="13" r="11.4" fill="rgba(10,14,20,0.92)" stroke="#d9a24a" strokeWidth="1.1" />
            <circle cx="8.2" cy="8.4" r="1.05" fill="#f4e3b2" />
            <rect x="10.6" y="7.7" width="7.4" height="1.5" rx="0.75" fill="#d9a24a" />
            <circle cx="8.2" cy="13" r="1.05" fill="#f4e3b2" />
            <rect x="10.6" y="12.3" width="7.4" height="1.5" rx="0.75" fill="#d9a24a" />
            <circle cx="8.2" cy="17.6" r="1.05" fill="#f4e3b2" />
            <rect x="10.6" y="16.9" width="7.4" height="1.5" rx="0.75" fill="#d9a24a" />
          </svg>
          <span>档案</span>
        </button>
      </div>
    </header>
  )
}

/* ---------- 地下诊所（罗莎，N04B 后开放） ---------- */
function ClinicButton() {
  const statuses = useGameStore((s) => s.statuses)
  const chars = useGameStore((s) => s.chars)
  const funds = useGameStore((s) => s.funds)
  const useClinic = useGameStore((s) => s.useClinic)
  const [open, setOpen] = useState(false)
  if (!statuses.includes('status-rosa-clinic')) return null

  const wounded = Object.values(chars).filter((c) => c.recruited && c.hp < 3)

  return (
    <div className="clinic-wrap">
      <button
        type="button"
        className="archive-btn clinic-btn"
        onClick={() => setOpen((v) => !v)}
        title="罗莎的地下诊所：付 1 资金，HP +1"
      >
        诊所
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            className="clinic-pop"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
          >
            <p className="clinic-title">罗莎的诊所 · 1 资金 / HP +1</p>
            {wounded.length === 0 ? (
              <p className="clinic-empty">没有人受伤。她看起来有点失望。</p>
            ) : (
              wounded.map((c) => (
                <button
                  key={c.defId}
                  type="button"
                  className="clinic-row"
                  disabled={funds < 1}
                  onClick={() => useClinic(c.defId)}
                >
                  {CHAR_MAP[c.defId]?.name} · HP {c.hp}/3 —— 治疗
                </button>
              ))
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/** 单条声望：名称 + 微型进度条 */
function RepBar({
  label,
  value,
  color,
}: {
  label: string
  value: number
  color: 'teal' | 'violet' | 'amber'
}) {
  return (
    <div className={`rep rep--${color}`} title={`${label}：${value}`}>
      <span className="rep-label">{label}</span>
      <span className="rep-track">
        <i style={{ width: `${Math.min(100, (value / 20) * 100)}%` }} />
      </span>
      <b className="rep-value">{value}</b>
    </div>
  )
}
