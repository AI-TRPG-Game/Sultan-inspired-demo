import { useState } from 'react'
import { useDraggable, useDroppable } from '@dnd-kit/core'
import { useGameStore, defaultRowFor } from '../store/useGameStore'
import { autoPlaceCard } from '../utils/autoPlace'
import { CardThumb } from './CardThumb'
import type { HandCard } from '../data/types'

/** 行序号（只显示罗马数字，不写汉字标识） */
const ROW_NUMERALS = ['Ⅰ', 'Ⅱ', 'Ⅲ', 'Ⅳ']

/**
 * 手牌区（双态）：
 * - 收起：底部只显示第 Ⅰ 行（单行，卡向右堆叠）
 * - 展开：占据画面中央的大面板，Ⅰ-Ⅳ 四行各自带边框，卡在行框内平铺
 * - 事件处理台打开时自动收起，方便从底部拖卡入槽
 * - 卡可在任意行之间自由拖放；外派人物卡不在手牌区，结算后回归
 */
export function HandArea() {
  const hand = useGameStore((s) => s.hand)
  const selectCard = useGameStore((s) => s.selectCard)
  const consoleOpen = useGameStore((s) => s.consoleEventId !== null)
  const [expandedRaw, setExpandedRaw] = useState(false)
  const expanded = expandedRaw && !consoleOpen

  return (
    <div className={`hand-panel ${expanded ? 'is-open' : ''}`}>
      <button
        type="button"
        className="hp-toggle"
        onClick={() => setExpandedRaw((v) => !v)}
        title={expanded ? '收起手牌' : '展开手牌（Ⅰ-Ⅳ 全部卡牌）'}
      >
        {expanded ? '收起手牌 ▼' : '展开手牌 ▲'}
      </button>
      {[0, 1, 2, 3].map((r) => {
        // 收起态只显示第 Ⅰ 行，其余行展开后才出现
        if (r > 0 && !expanded) return null
        const cards = hand.filter((c) => (c.row ?? defaultRowFor(c.kind)) === r)
        return (
          <HandRow
            key={r}
            row={r}
            cards={cards}
            expanded={expanded}
            onExpand={() => setExpandedRaw(true)}
            onOpenDetail={selectCard}
          />
        )
      })}
    </div>
  )
}

function HandRow({
  row,
  cards,
  expanded,
  onExpand,
  onOpenDetail,
}: {
  row: number
  cards: HandCard[]
  expanded: boolean
  onExpand: () => void
  onOpenDetail: (id: string) => void
}) {
  const { setNodeRef, isOver } = useDroppable({ id: `row-${row}` })
  return (
    <div
      className={`hp-row ${isOver ? 'is-over' : ''}`}
      ref={setNodeRef}
    >
      <button
        type="button"
        className="hp-chip"
        onClick={expanded ? undefined : onExpand}
        title={expanded ? undefined : '点击展开手牌'}
      >
        <b>{ROW_NUMERALS[row]}</b>
        <i>{cards.length}</i>
      </button>
      <div className="hp-cards">
        {cards.length === 0 ? (
          <span className="hp-empty">{expanded ? '此行暂无卡牌 · 可拖卡入内' : ''}</span>
        ) : (
          cards.map((card, i) => (
            <HandRowCard
              key={card.id}
              card={card}
              index={i}
              expanded={expanded}
              onOpenDetail={onOpenDetail}
            />
          ))
        )}
      </div>
    </div>
  )
}

function HandRowCard({
  card,
  index,
  expanded,
  onOpenDetail,
}: {
  card: HandCard
  index: number
  expanded: boolean
  onOpenDetail: (id: string) => void
}) {
  const { setNodeRef, attributes, listeners, isDragging } = useDraggable({ id: card.id })
  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      className={`hp-card ${isDragging ? 'is-dragging' : ''}`}
      style={
        expanded
          ? undefined
          : { marginLeft: index === 0 ? 0 : -50, zIndex: 10 + index }
      }
    >
      <CardThumb
        card={card}
        draggable
        onClick={() => onOpenDetail(card.id)}
        onDoubleClick={() => autoPlaceCard(card.id)}
      />
    </div>
  )
}
