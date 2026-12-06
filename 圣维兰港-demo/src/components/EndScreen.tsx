import mapBg from '../assets/art/map-bg-night.jpg'
import { useGameStore } from '../store/useGameStore'

/**
 * 结束界面：第 12 天结束后点击"进入下一天"进入
 * 说明本 demo 仅 12 天，提供返回存档/封面入口
 */
export function EndScreen() {
  const { setPhase, day, funds, reputations } = useGameStore()

  return (
    <div className="end-screen" style={{ backgroundImage: `url(${mapBg})` }}>
      <div className="cover-veil" />
      <section className="end-card">
        <p className="end-kicker">第 {day} 天 · 黎明</p>
        <h2 className="end-title">十二天，到此为止</h2>
        <p className="end-text">
          整顿令的红色印章还压在公告栏上，港口的传闻也远未到尽头。
          但这个演示世界的门，只为你开到这里。
        </p>

        <div className="end-stats">
          <span>第 <b>{day}</b> 天</span>
          <span>资金 <b>{funds}</b></span>
          <span>街区口碑 <b>{reputations.street}</b></span>
          <span>怪名 <b>{reputations.weird}</b></span>
          <span>声望 <b>{reputations.fame}</b></span>
        </div>

        <span className="cover-demo-badge">
          本 Demo 仅包含开局 <b>12</b> 天内容 · 仅供展示
        </span>

        <div className="end-actions">
          <button type="button" className="save-new-btn" onClick={() => setPhase('saves')}>
            返回存档界面
          </button>
          <button type="button" className="save-back-btn" onClick={() => setPhase('cover')}>
            回到封面
          </button>
        </div>
      </section>
    </div>
  )
}
