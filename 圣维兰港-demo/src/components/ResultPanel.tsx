import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useGameStore, gradeLabel, type ResultPayload } from '../store/useGameStore'

/**
 * 结算界面 v2
 * - 左：各判定槽掷骰详情（骰数/命中/阈值）+ 四档印章（大成功/成功/勉强成功/失败）
 * - 投入风声卡可重投一次
 * - 右：结算叙事；确认后应用反馈（资金/声望/卡牌/成长/状态）
 */
export function ResultPanel() {
  const resultQueue = useGameStore((s) => s.resultQueue)
  const payload = resultQueue[0]
  if (!payload) return null
  return <ResultCard key={payload.id} payload={payload} />
}

function ResultCard({ payload }: { payload: ResultPayload }) {
  const applyResult = useGameStore((s) => s.applyResult)
  const rerollPayload = useGameStore((s) => s.rerollPayload)
  const hasDice = payload.rolls.some((r) => !r.auto)
  const [phase, setPhase] = useState<'ready' | 'rolling' | 'result'>(hasDice ? 'ready' : 'result')
  const [display, setDisplay] = useState(1)

  /* 掷骰动画：数字跳动 1s 后定格 */
  useEffect(() => {
    if (phase !== 'rolling') return
    const timer = setInterval(() => setDisplay(1 + Math.floor(Math.random() * 6)), 80)
    const done = setTimeout(() => {
      clearInterval(timer)
      setPhase('result')
    }, 1000)
    return () => {
      clearInterval(timer)
      clearTimeout(done)
    }
  }, [phase])

  const grade = payload.grade
  const pass = grade !== 'fail'
  const sealClass =
    grade === 'great' ? 'is-great' : grade === 'bare' ? 'is-bare' : pass ? 'is-success' : 'is-fail'

  return (
    <AnimatePresence>
      <motion.div
        className="result-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.article
          className="result-card"
          initial={{ scale: 0.94, y: 12 }}
          animate={{ scale: 1, y: 0 }}
          transition={{ duration: 0.18 }}
        >
          {/* 左：判定与反馈 */}
          <div className="result-left">
            <h4 className="result-caption">判定结果</h4>

            {payload.rolls
              .filter((r) => !r.notTaken)
              .map((r) => (
                <div key={r.judgeId} className="roll-line">
                  {r.judgeName && <b>{r.judgeName}</b>}
                  <span>
                    {r.charNames.length ? `${r.charNames.join('、')} · ` : ''}
                    {r.routeName}
                  </span>
                  {!r.auto && r.dice > 0 && (
                    <span className="roll-nums">
                      <span className="dice-row">
                        {Array.from({ length: r.dice }, (_, i) => (
                          <i
                            key={i}
                            className={`die ${
                              phase === 'result'
                                ? r.faces[i] >= 4
                                  ? 'is-hit'
                                  : 'is-miss'
                                : phase === 'rolling'
                                  ? 'is-rolling'
                                  : 'is-idle'
                            }`}
                          >
                            {phase === 'result'
                              ? r.faces[i]
                              : phase === 'rolling'
                                ? ((display + i) % 6) + 1
                                : '·'}
                          </i>
                        ))}
                      </span>
                      {phase === 'result' && (
                        <em className="hit-count">
                          命中 {r.hits} ／ 门槛 {r.threshold}
                          {r.note && <i className="roll-note">{r.note}</i>}
                        </em>
                      )}
                    </span>
                  )}
                </div>
              ))}
            {!payload.rolls.length && <p className="no-judge">本事件无需判定，直接结算。</p>}

            {phase === 'ready' && hasDice && (
              <motion.button
                type="button"
                className="roll-btn"
                onClick={() => setPhase('rolling')}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
              >
                投 掷
              </motion.button>
            )}
            {phase === 'rolling' && <p className="roll-hint">骰子还在桌上转……</p>}

            {phase === 'result' && (
              <>
                <motion.div
                  className={`result-seal ${sealClass}`}
                  initial={{ opacity: 0, scale: 1.14 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, ease: 'easeOut' }}
                >
                  {gradeLabel(grade)}
                </motion.div>

                {payload.rerollAvailable && !payload.rerollUsed && (
                  <button
                    type="button"
                    className="reroll-btn"
                    onClick={() => rerollPayload(payload.id)}
                    title="投入的风声卡给了你一次重投机会"
                  >
                    风声重投（仅1次）
                  </button>
                )}

                <button
                  type="button"
                  className="collect-btn"
                  onClick={() => applyResult(payload.id)}
                >
                  确定
                </button>
              </>
            )}
          </div>

          {/* 右：结算叙事 */}
          <div className="result-right">
            <span className="result-tag">
              {gradeLabel(grade)} · 结算
            </span>
            <h3 className="result-title">{payload.title}</h3>
            <p className="result-loc">{payload.locName}</p>
            <p className="result-narrative">
              {phase === 'result' || !hasDice ? payload.text : '结果尚未揭晓。'}
            </p>
            {(phase === 'result' || !hasDice) && payload.feedback.length > 0 && (
              <ul className="result-feedback">
                {payload.feedback.map((f, i) => (
                  <li key={i}>{f}</li>
                ))}
              </ul>
            )}
            {phase === 'result' && payload.rewards.funds ? (
              <p className="result-fund-hint">
                资金 {payload.rewards.funds > 0 ? '+' : ''}
                {payload.rewards.funds}
              </p>
            ) : null}
          </div>
        </motion.article>
      </motion.div>
    </AnimatePresence>
  )
}
