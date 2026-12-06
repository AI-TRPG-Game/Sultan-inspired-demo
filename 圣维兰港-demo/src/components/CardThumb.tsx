import type { HandCard } from '../data/types'
import { useGameStore } from '../store/useGameStore'
import { PORTRAITS } from '../assets/portraits'

export const KIND_LABEL: Record<HandCard['kind'], string> = {
  fund: '资金',
  character: '人物',
  equipment: '装备',
  growth: '成长',
  rumor: '风声',
  special: '特殊',
}

/** 缩略卡：手牌只显姓名+形象（人物）或卡名首字+等级角标 */
export function CardThumb({
  card,
  onClick,
  onDoubleClick,
  draggable,
  setNodeRef,
  listeners,
  attributes,
  className,
}: {
  card: HandCard
  onClick?: () => void
  onDoubleClick?: () => void
  draggable?: boolean
  setNodeRef?: (node: HTMLElement | null) => void
  listeners?: Record<string, unknown>
  attributes?: Record<string, unknown>
  className?: string
}) {
  const funds = useGameStore((s) => s.funds)
  const badge = card.kind === 'rumor' && card.level ? ` · ${card.level}级` : ''
  return (
    <article
      ref={setNodeRef}
      className={`card-thumb card--${card.kind} ${draggable ? 'is-draggable' : ''} ${className ?? ''}`}
      onClick={onClick}
      onDoubleClick={onDoubleClick}
      title={card.name}
      {...(attributes ?? {})}
      {...(listeners ?? {})}
    >
      {card.kind === 'fund' ? (
        <div className="thumb-art art--fund">
          <b>{funds}</b>
        </div>
      ) : card.kind === 'character' && card.portrait && PORTRAITS[card.portrait] ? (
        <img
          className="thumb-cover"
          src={PORTRAITS[card.portrait]}
          alt={card.name}
          draggable={false}
        />
      ) : card.kind === 'character' ? (
        <div className="thumb-art art--player">{card.name.slice(0, 1)}</div>
      ) : (
        <div className={`thumb-art art--${card.kind}`}>
          {card.name.replace(/^[^「]*「/, '').slice(0, 1) || card.name.slice(0, 1)}
        </div>
      )}
      <span className={`card-kind kind--${card.kind}`}>
        {KIND_LABEL[card.kind]}
        {badge}
      </span>
      <span className="card-name">{card.name}</span>
    </article>
  )
}
