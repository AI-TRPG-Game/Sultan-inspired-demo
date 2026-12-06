import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useDraggable, useDroppable } from '@dnd-kit/core'
import { useGameStore, consoleJudgePreview, partyOpenToday } from '../store/useGameStore'
import { EVENT_MAP, PARTY_OPEN_DAYS } from '../data/events'
import { EQUIPMENTS } from '../data/cards'
import { CHAR_MAP } from '../data/characters'
import { CardThumb } from './CardThumb'
import type { HandCard, SlotDef } from '../data/types'

const SLOT_ICONS: Record<string, string> = {
  char: '人',
  rumor: '风',
  fund: '钱',
  special: '物',
}

/**
 * 事件处理台 v2
 * - 通知事件：阅读后确认领取（0AP 即时结算）
 * - 地下黑市：装备买卖（0AP 无判定）
 * - 常规事件：人物/风声/特殊槽（拖拽）+ 资金（点击）+ 多判定槽路线选择与骰池预览
 */
export function EventConsole() {
  const consoleEventId = useGameStore((s) => s.consoleEventId)
  const inst = useGameStore((s) => s.events.find((e) => e.id === s.consoleEventId))
  if (!consoleEventId || !inst) return null
  const def = EVENT_MAP[inst.defId]
  if (!def) return null

  return (
    <AnimatePresence>
      <motion.div
        className="event-console"
        initial={{ opacity: 0, y: 24, x: '-50%' }}
        animate={{ opacity: 1, y: 0, x: '-50%' }}
        exit={{ opacity: 0, y: 24, x: '-50%' }}
        transition={{ duration: 0.18 }}
      >
        {def.kind === 'notice' ? (
          <NoticeBody def={def} instId={inst.id} />
        ) : def.id === 'loc-blackmarket' ? (
          <BlackmarketBody />
        ) : (
          <DispatchBody def={def} />
        )}
      </motion.div>
    </AnimatePresence>
  )
}

/* ---------- 通知事件 ---------- */
function NoticeBody({ def, instId }: { def: (typeof EVENT_MAP)[string]; instId: string }) {
  const confirmNotice = useGameStore((s) => s.confirmNotice)
  const closeConsole = useGameStore((s) => s.closeConsole)
  return (
    <div className="console-info console-full">
      <span className="console-tag">通知 · 0行动点</span>
      <h3 className="console-title">{def.title}</h3>
      <p className="console-loc">{def.locName}</p>
      {def.desc.map((p, i) => (
        <p key={i} className="console-desc">{p}</p>
      ))}
      <div className="console-actions">
        <button type="button" className="btn-cancel" onClick={closeConsole}>
          稍后再看
        </button>
        <button
          type="button"
          className="btn-confirm"
          onClick={() => {
            confirmNotice(instId)
            closeConsole()
          }}
        >
          确认
        </button>
      </div>
    </div>
  )
}

/* ---------- 地下黑市 ---------- */
function BlackmarketBody() {
  const funds = useGameStore((s) => s.funds)
  const hand = useGameStore((s) => s.hand)
  const chars = useGameStore((s) => s.chars)
  const statuses = useGameStore((s) => s.statuses)
  const buyEquipment = useGameStore((s) => s.buyEquipment)
  const sellCard = useGameStore((s) => s.sellCard)
  const closeConsole = useGameStore((s) => s.closeConsole)
  const [buyer, setBuyer] = useState('char-player')

  const members = Object.values(chars).filter(
    (c) => c.recruited && !CHAR_MAP[c.defId]?.specialMember,
  )
  const sellable = hand.filter(
    (c) => c.kind === 'special' && c.sellPrice && (!c.sellRequireStatus || statuses.includes(c.sellRequireStatus)),
  )
  const lockedSell = hand.filter(
    (c) => c.kind === 'special' && c.sellPrice && c.sellRequireStatus && !statuses.includes(c.sellRequireStatus),
  )

  return (
    <div className="console-info console-full">
      <span className="console-tag">地下黑市 · 0行动点</span>
      <h3 className="console-title">旧货铺后巷</h3>
      <p className="console-loc">现货与现金，不问来路</p>

      <section className="shop-section">
        <h4>装备</h4>
        <ul className="shop-list">
          {EQUIPMENTS.map((eq) => (
            <li key={eq.id} className="shop-item">
              <div className="shop-item-info">
                <b>{eq.name}</b>
                <span>
                  {eq.attr}判定 +{eq.bonus}骰 · {eq.price} 资金
                </span>
                <em>{eq.desc}</em>
              </div>
              <button
                type="button"
                className="save-btn"
                disabled={funds < eq.price}
                onClick={() => buyEquipment(eq.id, buyer)}
              >
                买入
              </button>
            </li>
          ))}
        </ul>
        <div className="shop-buyer">
          买家：
          <select value={buyer} onChange={(e) => setBuyer(e.target.value)}>
            {members.map((m) => (
              <option key={m.defId} value={m.defId}>
                {CHAR_MAP[m.defId]?.name}
              </option>
            ))}
          </select>
        </div>
      </section>

      {sellable.length > 0 && (
        <section className="shop-section">
          <h4>可以出手的东西</h4>
          <ul className="shop-list">
            {sellable.map((c) => (
              <li key={c.id} className="shop-item">
                <div className="shop-item-info">
                  <b>{c.name}</b>
                  <span>收购价 {c.sellPrice} 资金</span>
                </div>
                <button type="button" className="save-btn" onClick={() => sellCard(c.id)}>
                  卖出
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      {lockedSell.length > 0 && (
        <p className="console-warn">
          西蒙还没有开放收购渠道——等你和他熟起来，有些东西才卖得掉。
        </p>
      )}

      <div className="console-actions">
        <button type="button" className="btn-confirm" onClick={closeConsole}>
          离开黑市
        </button>
      </div>
    </div>
  )
}

/* ---------- 常规派遣 ---------- */
function DispatchBody({ def }: { def: (typeof EVENT_MAP)[string] }) {
  const s = useGameStore()
  const day = s.day
  const closeConsole = s.closeConsole
  const clearConsole = s.clearConsole
  const removeStaged = s.removeStaged
  const toggleFund = s.toggleFund
  const confirmDispatch = s.confirmDispatch
  const addNotice = s.addNotice

  const yachtClosed = def.id === 'loc-yacht' && !partyOpenToday(day)
  const firstParty = def.id === 'loc-yacht' && s.partyAttendance === 0
  const exploreForced =
    def.id === 'loc-explore' && s.lastExploreSuccessDay === day - 1
  const overDeadline = day + def.processDays > 12
  // 全自动路线事件（如 D01 二选一）：选项即卡槽，无需判定预览框
  const isNarrative =
    def.judges.length > 0 && def.judges.every((j) => j.routes.every((r) => r.autoSuccess))

  // 资金额：槽位需求 与 所选直购路线 取大
  let fundAmount = def.slots.find((sl) => sl.kind === 'fund')?.fundAmount ?? 0
  for (const j of def.judges) {
    const route = j.routes.find((r) => r.id === s.consoleRoutes[j.id])
    if (route?.requiresFund) fundAmount = Math.max(fundAmount, route.requiresFund)
  }

  const handleCancel = () => {
    clearConsole()
    closeConsole()
  }

  const canConfirm = (() => {
    if (yachtClosed || overDeadline) return false
    for (const slot of def.slots) {
      if (slot.state !== 'required') continue
      if (slot.kind === 'char') {
        const filled = Object.entries(s.consoleSlots).some(
          ([k, v]) => v && k.startsWith(`${slot.id}:`),
        )
        if (!filled) return false
      }
      if (slot.kind === 'fund' && s.consoleFund === null) return false
      if (slot.kind === 'rumor' && !s.consoleSlots[slot.id]) return false
      if (slot.kind === 'special' && !s.consoleSlots[slot.id]) return false
    }
    // 互斥选择槽：恰好放一张卡
    for (const g of new Set(
      def.slots.filter((sl) => sl.exclusiveGroup).map((sl) => sl.exclusiveGroup!),
    )) {
      const filledCount = def.slots
        .filter((sl) => sl.exclusiveGroup === g)
        .filter((sl) =>
          Object.entries(s.consoleSlots).some(([k, v]) => v && k.startsWith(`${sl.id}:`)),
        ).length
      if (filledCount !== 1) return false
    }
    return true
  })()

  const handleConfirm = () => {
    if (!confirmDispatch()) return
    closeConsole()
  }

  return (
    <>
      {/* 左：卡槽区 */}
      <div className="console-slots">
        <h4 className="slots-caption">行动配置</h4>
        <div className="slot-grid">
          {def.slots.map((slot) =>
            slot.kind === 'char'
              ? Array.from({ length: slot.charCount ?? 1 }, (_, i) => (
                  <CharSlot
                    key={`${slot.id}:${i}`}
                    slot={slot}
                    slotKey={`${slot.id}:${i}`}
                    staged={s.consoleStaged}
                    slots={s.consoleSlots}
                    onRemove={removeStaged}
                  />
                ))
              : slot.kind === 'fund' ? (
                <FundSlot
                  slot={slot}
                  amount={fundAmount}
                  placed={s.consoleFund}
                  funds={s.funds}
                  onToggle={toggleFund}
                />
              ) : (
                <CardSlot
                  key={slot.id}
                  slot={slot}
                  staged={s.consoleStaged}
                  placed={s.consoleSlots[slot.id]}
                  onRemove={removeStaged}
                />
              ),
          )}
        </div>
        {def.slots.some((sl) => sl.kind === 'char') && (
          <p className="slots-hint">把人物卡拖进对应槽位；每人每天只能行动一次。</p>
        )}
      </div>

      {/* 右：事件信息与判定 */}
      <div className="console-info">
        <span className="console-tag">
          {def.kind === 'location' ? '地点入口' : def.kind === 'contact' ? '接触事件' : '委托事件'}
          {' · '}
          {def.apCost === 0 ? '0行动点' : '1行动点'}
        </span>
        <h3 className="console-title">{def.title}</h3>
        <p className="console-loc">{def.locName}</p>

        {def.desc.map((p, i) => (
          <p key={i} className="console-desc">{p}</p>
        ))}

        {yachtClosed && (
          <p className="console-warn">
            游艇已驶离港口。下一次开放日：第 {PARTY_OPEN_DAYS.find((d) => d > day) ?? '—'} 天。
          </p>
        )}
        {overDeadline && (
          <p className="console-warn">
            「{def.title}」需要 {def.processDays} 天处理，将超出本Demo的第 12 天期限，无法派遣。
          </p>
        )}
        {firstParty && !yachtClosed && (
          <div className="judge-box is-close">
            <header>
              <b>初来乍到</b>
            </header>
            <p>
              这是你第一次登上这艘游艇。无论今晚多努力，都不会有人记住你的名字——
              但你会学到些东西（社交 +1）。从第二次开始，才有机会引起别人的注意。
            </p>
          </div>
        )}
        {exploreForced && (
          <div className="judge-box is-close">
            <header>
              <b>命运之手</b>
            </header>
            <p>命运之神并不喜欢眷顾贪婪的人——昨天已经有所收获，今天注定空手而归。</p>
          </div>
        )}

        {!yachtClosed &&
          !firstParty &&
          !isNarrative &&
          def.judges.map((j) => (
            <JudgeBox key={j.id} judgeId={j.id} judgeName={j.name} />
          ))}

        {!yachtClosed && def.id === 'y03' && !Object.values(s.consoleSlots).some(Boolean) && (
          <p className="console-warn">
            不放入人物卡=不接受朱利安加入（他会礼貌地离开）。
          </p>
        )}

        <div className="console-actions">
          <button type="button" className="btn-cancel" onClick={handleCancel}>
            退回
          </button>
          <button
            type="button"
            className={`btn-confirm ${canConfirm ? '' : 'is-disabled'}`}
            disabled={!canConfirm}
            onClick={handleConfirm}
          >
            确认派遣
          </button>
        </div>
        {!canConfirm && (
          <p className="console-warn">
            {yachtClosed
              ? '游艇未开放。'
              : overDeadline
                ? '会超出 Demo 期限。'
                : '尚未完成配置：必填槽位、二选一选项槽或资金。'}
          </p>
        )}
        <button
          type="button"
          className="link-hint"
          onClick={() => addNotice('提示：每人每天可行动1次；投入风声卡后，判定允许重投一次。', 'info')}
        >
          规则速查
        </button>
      </div>
    </>
  )
}

/* ---------- 人物槽 ---------- */
function CharSlot({
  slot,
  slotKey,
  staged,
  slots,
  onRemove,
}: {
  slot: SlotDef
  slotKey: string
  staged: HandCard[]
  slots: Record<string, string | null>
  onRemove: (id: string) => void
}) {
  const { setNodeRef, isOver } = useDroppable({ id: `slot-${slotKey}` })
  const cardId = slots[slotKey] ?? null
  const card = cardId ? (staged.find((c) => c.id === cardId) ?? null) : null
  const drag = useDraggable({ id: `staged-${card?.id ?? slotKey}`, disabled: !card })

  return (
    <div
      className={`slot slot--${slot.state} ${isOver && slot.state !== 'none' ? 'is-over' : ''} slot-char`}
      ref={setNodeRef}
    >
      {card ? (
        <div ref={drag.setNodeRef} {...drag.attributes} {...drag.listeners} className="slot-card">
          <CardThumb card={card} />
        </div>
      ) : (
        <div className="slot-empty">
          <i className="slot-icon">{SLOT_ICONS.char}</i>
          <span>
            {slot.name}
            <em>
              {slot.desc ||
                (slot.onlyPlayer ? '拖入人物卡（须本人）' : '拖入人物卡')}
            </em>
          </span>
        </div>
      )}
      {card && (
        <button type="button" className="slot-takeback" onClick={() => onRemove(card.id)} title="取回">
          ×
        </button>
      )}
    </div>
  )
}

/* ---------- 风声/特殊槽 ---------- */
function CardSlot({
  slot,
  staged,
  placed,
  onRemove,
}: {
  slot: SlotDef
  staged: HandCard[]
  placed: string | null
  onRemove: (id: string) => void
}) {
  const { setNodeRef, isOver } = useDroppable({ id: `slot-${slot.id}` })
  const card = placed ? (staged.find((c) => c.id === placed) ?? null) : null
  const drag = useDraggable({ id: `staged-${card?.id ?? slot.id}`, disabled: !card })

  return (
    <div
      className={`slot slot--${slot.state} ${isOver && slot.state !== 'none' ? 'is-over' : ''}`}
      ref={setNodeRef}
    >
      {card ? (
        <div ref={drag.setNodeRef} {...drag.attributes} {...drag.listeners} className="slot-card">
          <CardThumb card={card} />
        </div>
      ) : (
        <div className="slot-empty">
          <i className="slot-icon">{SLOT_ICONS[slot.kind]}</i>
          <span>
            {slot.name}
            <em>{slot.desc || '拖入对应卡牌'}</em>
          </span>
        </div>
      )}
      {card && (
        <button type="button" className="slot-takeback" onClick={() => onRemove(card.id)} title="取回">
          ×
        </button>
      )}
    </div>
  )
}

/* ---------- 资金槽（拖入资金卡投入 / 点击取回） ---------- */
function FundSlot({
  slot,
  amount,
  placed,
  funds,
  onToggle,
}: {
  slot: SlotDef
  amount: number
  placed: number | null
  funds: number
  onToggle: () => void
}) {
  const { setNodeRef, isOver } = useDroppable({ id: `slot-${slot.id}` })
  if (slot.state === 'none' || amount <= 0) return null
  return (
    <div
      className={`slot slot--${slot.state} slot-fund-slot ${isOver ? 'is-over' : ''} ${placed !== null ? 'is-placed' : ''}`}
      ref={setNodeRef}
    >
      {placed !== null ? (
        <div className="slot-empty is-placed">
          <i className="slot-icon">{SLOT_ICONS.fund}</i>
          <span>
            已投入 <b>{placed}</b>
            <em>再次拖入资金卡或点击取回</em>
          </span>
        </div>
      ) : (
        <div className="slot-empty">
          <i className="slot-icon">{SLOT_ICONS.fund}</i>
          <span>
            {slot.name}
            <em>
              {funds >= amount
                ? `需 ${amount} 资金 · 拖入资金卡`
                : `需 ${amount} 资金 · 资金不足`}
            </em>
          </span>
        </div>
      )}
      {placed !== null && (
        <button
          type="button"
          className="slot-takeback"
          onClick={onToggle}
          title="取回资金"
        >
          ×
        </button>
      )}
    </div>
  )
}

/* ---------- 判定预览框：只显示属性数值的变化，不显示概率 ---------- */
function JudgeBox({ judgeId, judgeName }: { judgeId: string; judgeName: string }) {
  const s = useGameStore()
  const preview = consoleJudgePreview(s, judgeId)
  if (!preview || !preview.route) return null
  const { route, charNames, perChar, dice, threshold, equip, rumorBonus, validRoutes } = preview
  void equip
  const noChar = charNames.length === 0
  const isAuto = !!route.autoSuccess

  return (
    <div
      className={`judge-box ${isAuto || noChar ? 'is-close' : dice >= threshold ? 'is-safe' : 'is-close'}`}
    >
      <header>
        <b>{judgeName}</b>
        <span>
          {route.attrs.join('＋') || '无需判定'}
          {!isAuto && ` ≥ ${threshold}`}
        </span>
      </header>
      <p className="judge-routes">
        {validRoutes.length > 1 &&
          validRoutes.map((r) => (
            <label key={r.id} className={`route-opt ${route.id === r.id ? 'is-on' : ''}`}>
              <input
                type="radio"
                name={`${judgeId}-${r.id}`}
                checked={route.id === r.id}
                onChange={() => s.chooseRoute(judgeId, r.id)}
              />
              {r.name}
            </label>
          ))}
      </p>
      {isAuto ? (
        <p className="judge-route-desc">{route.desc}</p>
      ) : noChar ? (
        <p className="judge-route-desc">投入人物后，这里会显示属性的合计数值。</p>
      ) : (
        <>
          {perChar.map((pc) => (
            <p key={pc.name} className="judge-char-line">
              <b>{pc.name}</b>
              {pc.values.map((v) => (
                <span key={v.attr} className="attr-num">
                  {v.attr} <i>{v.val}</i>
                </span>
              ))}
              {pc.equip.map((eq) => (
                <span key={eq.name} className="bonus-num">
                  {eq.name} +{eq.bonus}
                </span>
              ))}
            </p>
          ))}
          {rumorBonus > 0 && (
            <p className="judge-char-line">
              <b>风声</b>
              <span className="bonus-num">＋{rumorBonus}</span>
            </p>
          )}
          <p className="judge-total">
            合计 <b>{dice}</b> · 门槛 {threshold}
          </p>
        </>
      )}
    </div>
  )
}
