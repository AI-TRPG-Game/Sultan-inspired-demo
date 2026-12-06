import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useGameStore } from '../store/useGameStore'
import { CHAR_MAP } from '../data/characters'
import { EQUIPMENT_MAP } from '../data/cards'
import { ATTR_KEYS } from '../data/types'
import { KIND_LABEL } from './CardThumb'
import { PORTRAITS } from '../assets/portraits'

/**
 * 卡牌详情 v2
 * - 人物：七维属性 / HP / SAN / 标签 / 档案全文 / 装备
 * - 成长物品：选择人物研读（永久+属性，消耗）
 * - 装备/风声/特殊：说明与持有者
 */
export function CardDetailOverlay() {
  const hand = useGameStore((s) => s.hand)
  const consoleStaged = useGameStore((s) => s.consoleStaged)
  const selectedCardId = useGameStore((s) => s.selectedCardId)
  const selectCard = useGameStore((s) => s.selectCard)
  const card =
    [...hand, ...consoleStaged].find((c) => c.id === selectedCardId) ?? null
  if (!card) return null

  return (
    <AnimatePresence>
      <motion.div
        className="detail-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.16 }}
        onClick={() => selectCard(null)}
      >
        <motion.article
          className={`detail-card detail--${card.kind}`}
          initial={{ scale: 0.92, opacity: 0, y: 10 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.94, opacity: 0, y: 10 }}
          transition={{ duration: 0.18 }}
          onClick={(e) => e.stopPropagation()}
        >
          <button type="button" className="detail-close" onClick={() => selectCard(null)} aria-label="关闭">×</button>

          {card.kind === 'character' && card.defId ? (
            <CharDetail defId={card.defId} />
          ) : (
            <ItemDetail card={card} />
          )}
        </motion.article>
      </motion.div>
    </AnimatePresence>
  )
}

/* ---------- 人物详情 ---------- */
function CharDetail({ defId }: { defId: string }) {
  const c = useGameStore((s) => s.chars[defId])
  const def = CHAR_MAP[defId]
  if (!c || !def) return null
  return (
    <>
      <div className="detail-left">
        <header className="detail-head">
          <span className="detail-kind kind--character">{KIND_LABEL.character}</span>
          <h3 className="detail-name">{def.fullName}</h3>
          <p className="detail-subtitle">{def.subtitle}</p>
        </header>

        <section className="detail-section">
          <h4>七维属性</h4>
          <div className="detail-attrs">
            {ATTR_KEYS.map((k) => (
              <span key={k} className="attr-cell">
                <i>{k}</i>
                <b>{c.attrs[k]}</b>
              </span>
            ))}
          </div>
        </section>

        <section className="detail-section">
          <h4>状态</h4>
          <div className="detail-attrs">
            <span className="attr-cell"><i>HP</i><b>{c.hp}</b></span>
            <span className="attr-cell"><i>SAN</i><b>{c.san}</b></span>
            <span className="attr-cell is-wide">
              <i>今日</i>
              <b>{c.busy ? '外派中' : c.usedToday ? '已行动' : '可派遣'}</b>
            </span>
          </div>
        </section>

        {c.equipmentIds.length > 0 && (
          <section className="detail-section">
            <h4>装备</h4>
            <div className="detail-attrs">
              {c.equipmentIds.map((eqId) => {
                const eq = EQUIPMENT_MAP[eqId]
                if (!eq) return null
                return (
                  <span key={eqId} className="attr-cell is-wide">
                    <i>{eq.name}</i>
                    <b>{eq.attr}+{eq.bonus}骰</b>
                  </span>
                )
              })}
            </div>
          </section>
        )}

        <section className="detail-section">
          <h4>档案</h4>
          <p className="detail-desc">{def.desc}</p>
        </section>

        <footer className="detail-tags">{def.tags.join(' · ')}</footer>
      </div>

      <div className="detail-right">
        {def.portrait && PORTRAITS[def.portrait] ? (
          <img src={PORTRAITS[def.portrait]} alt={def.name} />
        ) : (
          <span>{def.name.slice(0, 1)}</span>
        )}
      </div>
    </>
  )
}

/* ---------- 非人物卡详情 ---------- */
function ItemDetail({ card }: { card: NonNullable<ReturnType<typeof useGameStore.getState>['hand'][number]> }) {
  const chars = useGameStore((s) => s.chars)
  const useGrowth = useGameStore((s) => s.useGrowth)
  const selectCard = useGameStore((s) => s.selectCard)
  const [target, setTarget] = useState('char-player')

  const members = Object.values(chars).filter(
    (c) => c.recruited && !CHAR_MAP[c.defId]?.specialMember,
  )

  return (
    <>
      <div className="detail-left">
        <header className="detail-head">
          <span className={`detail-kind kind--${card.kind}`}>{KIND_LABEL[card.kind]}</span>
          <h3 className="detail-name">{card.name}</h3>
          <p className="detail-subtitle">{card.subtitle}</p>
        </header>

        {card.growth && (
          <section className="detail-section">
            <h4>研读（消耗 · 永久成长）</h4>
            <div className="detail-attrs">
              <span className="attr-cell">
                <i>{card.growth.attr}</i>
                <b>+{card.growth.bonus}</b>
              </span>
            </div>
            <div className="growth-target">
              <select value={target} onChange={(e) => setTarget(e.target.value)}>
                {members.map((m) => (
                  <option key={m.defId} value={m.defId}>{CHAR_MAP[m.defId]?.name}</option>
                ))}
              </select>
              <button
                type="button"
                className="detail-place-btn"
                onClick={() => {
                  useGrowth(card.id, target)
                  selectCard(null)
                }}
              >
                研读
              </button>
            </div>
          </section>
        )}

        {card.equipBonus && (
          <section className="detail-section">
            <h4>装备效果</h4>
            <div className="detail-attrs">
              <span className="attr-cell">
                <i>{card.equipBonus.attr}判定</i>
                <b>+{card.equipBonus.bonus}骰</b>
              </span>
            </div>
            <p className="detail-desc">装备购入时已指定持有者，随其参与的判定生效。</p>
          </section>
        )}

        {card.combo && (
          <section className="detail-section">
            <h4>适用判定</h4>
            <div className="detail-attrs">
              <span className="attr-cell">
                <i>{card.combo.join(' ＋ ')}</i>
                <b>{card.level}级</b>
              </span>
            </div>
          </section>
        )}

        {card.desc && (
          <section className="detail-section">
            <h4>档案备注</h4>
            <p className="detail-desc">{card.desc}</p>
          </section>
        )}

        {card.usage && (
          <section className="detail-section">
            <h4>用途</h4>
            <p className="detail-desc">{card.usage}</p>
          </section>
        )}

        <footer className="detail-tags">{KIND_LABEL[card.kind]} · {card.subtitle}</footer>
      </div>

      <div className={`detail-right art--${card.kind}`}>
        <span>{card.name.replace(/^[^「]*「/, '').slice(0, 1) || card.name.slice(0, 1)}</span>
      </div>
    </>
  )
}
