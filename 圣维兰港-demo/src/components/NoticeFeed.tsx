import { AnimatePresence, motion } from 'framer-motion'
import { useGameStore } from '../store/useGameStore'

/**
 * 右侧通知抽屉：默认隐藏，贴地图右缘的竖排页签展开
 * （参考《苏丹的游戏》：地图区默认不被侧栏占据）
 */
export function NoticeFeed() {
  const notices = useGameStore((s) => s.notices)
  const open = useGameStore((s) => s.noticesOpen)
  const toggle = useGameStore((s) => s.toggleNotices)

  return (
    <div className={`feed-wrap ${open ? 'is-open' : ''}`}>
      <button type="button" className="feed-tab" onClick={toggle} title="城市动态">
        {open ? '收起 ⟩' : '⟨ 城市动态'}
      </button>

      <AnimatePresence>
        {open && (
          <motion.aside
            className="notice-drawer"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
          >
            <h2 className="panel-caption">城市动态</h2>
            <div className="notice-scroll">
              <AnimatePresence initial={false}>
                {notices.map((n) => (
                  <motion.article
                    key={n.id}
                    className={`notice notice--${n.tone}`}
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.22 }}
                  >
                    <header>
                      <span className="notice-tag">{n.tag}</span>
                      <time className="notice-stamp">{n.stamp}</time>
                    </header>
                    <p>{n.text}</p>
                  </motion.article>
                ))}
              </AnimatePresence>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  )
}
