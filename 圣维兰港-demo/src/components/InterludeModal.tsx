import { AnimatePresence, motion } from 'framer-motion'
import { useGameStore } from '../store/useGameStore'
import { INTERLUDES } from '../data/events'

/**
 * 都市插曲（第 4 天起每日 1 件，0行动点即时选择）
 * 选择后呈现结算反馈（叙事 + 实际反馈清单），确认后关闭
 */
export function InterludeModal() {
  const activeInterludeId = useGameStore((s) => s.activeInterludeId)
  const resultQueue = useGameStore((s) => s.resultQueue)
  const interludeResult = useGameStore((s) => s.interludeResult)
  const resolveInterlude = useGameStore((s) => s.resolveInterlude)
  const dismissInterludeResult = useGameStore((s) => s.dismissInterludeResult)
  const itl = INTERLUDES.find((i) => i.id === activeInterludeId)

  if (interludeResult) {
    return (
      <AnimatePresence>
        <motion.div
          className="result-backdrop interlude-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.article
            className="interlude-card"
            initial={{ scale: 0.92, y: 14 }}
            animate={{ scale: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            <span className="result-tag">都市插曲 · 后续</span>
            <h3 className="interlude-title">{interludeResult.title}</h3>
            <p className="interlude-desc">{interludeResult.text}</p>
            {interludeResult.feedback.length > 0 && (
              <ul className="interlude-feedback">
                {interludeResult.feedback.map((f, i) => (
                  <li key={i}>{f}</li>
                ))}
              </ul>
            )}
            <button type="button" className="collect-btn" onClick={dismissInterludeResult}>
              确定
            </button>
          </motion.article>
        </motion.div>
      </AnimatePresence>
    )
  }

  if (!itl || resultQueue.length > 0) return null

  return (
    <AnimatePresence>
      <motion.div
        className="result-backdrop interlude-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.article
          className="interlude-card"
          initial={{ scale: 0.92, y: 14 }}
          animate={{ scale: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          <span className="result-tag">都市插曲</span>
          <h3 className="interlude-title">{itl.title}</h3>
          <p className="interlude-desc">{itl.desc}</p>
          <div className="interlude-options">
            {itl.options.map((o) => (
              <button
                key={o.id}
                type="button"
                className="interlude-opt"
                onClick={() => resolveInterlude(o.id)}
              >
                {o.text}
              </button>
            ))}
          </div>
        </motion.article>
      </motion.div>
    </AnimatePresence>
  )
}
