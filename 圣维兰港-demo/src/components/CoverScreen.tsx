import mapBg from '../assets/art/map-bg-night.jpg'
import { useGameStore } from '../store/useGameStore'

/**
 * 封面页：进入网页后的第一屏
 * 正式游戏风格的开场主视觉 + demo 仅 12 天的醒目说明
 */
export function CoverScreen() {
  const setPhase = useGameStore((s) => s.setPhase)

  return (
    <div className="cover-screen" style={{ backgroundImage: `url(${mapBg})` }}>
      {/* 压暗晕影 + 漂移雾层，突出标题 */}
      <div className="cover-veil" />
      <div className="cover-fog" />

      <div className="cover-content">
        <p className="cover-kicker">现代都市怪谈 · 经营卡牌</p>
        <h1 className="cover-title">圣维兰港</h1>
        <p className="cover-sub">
          行走在夜晚的雨雾之中，它显得有些迷离与神秘。
        </p>

        <span className="cover-demo-badge">
          Demo · 仅含开局 <b>12</b> 天内容 · 仅供展示
        </span>

        <button type="button" className="cover-start-btn" onClick={() => setPhase('saves')}>
          进入游戏
        </button>
      </div>
    </div>
  )
}
