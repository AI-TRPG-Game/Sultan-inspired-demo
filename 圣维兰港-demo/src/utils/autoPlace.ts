import { useGameStore } from '../store/useGameStore'
import { EVENT_MAP } from '../data/events'

/**
 * 备选放置通道：双击手牌卡
 * 自动寻找第一个类型匹配的空槽放入，绕过拖拽
 */
export function autoPlaceCard(cardId: string): boolean {
  const s = useGameStore.getState()
  if (!s.consoleEventId) {
    return false
  }
  const inst = s.events.find((e) => e.id === s.consoleEventId)
  if (!inst) return false
  const def = EVENT_MAP[inst.defId]
  const card = s.hand.find((c) => c.id === cardId)
  if (!card) return false

  for (const slot of def.slots) {
    if (slot.state === 'none') continue
    if (slot.kind === 'char' && card.kind === 'character') {
      for (let i = 0; i < (slot.charCount ?? 1); i++) {
        const key = `${slot.id}:${i}`
        if (!s.consoleSlots[key]) return placeAndClose(cardId, `slot-${key}`)
      }
    }
    if (slot.kind === 'rumor' && card.kind === 'rumor' && !s.consoleSlots[slot.id]) {
      return placeAndClose(cardId, `slot-${slot.id}`)
    }
    if (slot.kind === 'special' && card.kind === 'special' && !s.consoleSlots[slot.id]) {
      return placeAndClose(cardId, `slot-${slot.id}`)
    }
    if (slot.kind === 'fund' && card.kind === 'fund') {
      // 已投入时再次双击 = 取回
      return placeAndClose(cardId, `slot-${slot.id}`)
    }
  }
  s.addNotice('该事件没有可以放置这张卡的空槽。', 'warn')
  return false
}

/** 放置成功后随手关闭详情弹窗（双击的第一击会打开详情） */
function placeAndClose(cardId: string, slotKey: string): boolean {
  const ok = useGameStore.getState().placeCard(cardId, slotKey)
  if (ok) useGameStore.getState().selectCard(null)
  return ok
}
