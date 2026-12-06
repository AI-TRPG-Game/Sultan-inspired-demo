/* ============================================================
   圣维兰港 demo · 对局核心引擎（v2）
   判定：骰池 N=Σ属性＋风声交集加成＋装备，每骰 50% 命中
   四档：大成功(H≥T+3) 成功(H≥T) 勉强成功(H≥T-2) 失败(H<T-2)
   占用制：每名成员每天 1 次派遣资格；物品槽事件额外占用 1 次总名额
   ============================================================ */

import { create } from 'zustand'
import type {
  AttrKey,
  CardLevel,
  EventInstance,
  HandCard,
  JudgeGrade,
  JudgeRoute,
  Rewards,
  InterludeDef,
} from '../data/types'
import { CHAR_MAP, CHARACTERS, PLAYER_OPENING_CHOICES } from '../data/characters'
import {
  EQUIPMENT_MAP,
  GROWTH_MAP,
  SPECIAL_MAP,
  RUMOR_COMBOS,
  RUMOR_LEVEL_BONUS,
  RUMOR_DEFS,
} from '../data/cards'
import {
  EVENT_MAP,
  LOCATION_EVENTS,
  DAILY_FIXED,
  PARTY_OPEN_DAYS,
  PARTY_HINT_TEXT,
  EXPLORE_POOL,
  BAR_POOL,
  PRIORITY_RULES,
  INTERLUDE_START_DAY,
  INTERLUDES,
} from '../data/events'

/** 本 demo 仅包含开局 12 天 */
export const DEMO_MAX_DAYS = 12

/** 界面阶段：封面 → 存档 → 开局三选一 → 对局 → 结束 */
export type Phase = 'cover' | 'saves' | 'newgame' | 'game' | 'end'

/* ---------- 基础运行类型 ---------- */

/** 三项声望 */
export interface Reputations {
  street: number
  weird: number
  fame: number
}

/** 通知流条目 */
export interface NoticeItem {
  id: string
  tag: string
  text: string
  tone: 'info' | 'warn' | 'good'
  stamp: string
}

/** 顶部弹出提示（新事件出现等，短暂停留后自动消失） */
export interface Toast {
  id: string
  text: string
  tone: 'info' | 'warn' | 'good'
}

/** 人物运行态（属性可成长 / 装备 / 占用状态） */
export interface CharState {
  defId: string
  attrs: Record<AttrKey, number>
  hp: number
  san: number
  equipmentIds: string[]
  /** 今日派遣资格已用 */
  usedToday: boolean
  /** 处理事件中（外派） */
  busy: boolean
  recruited: boolean
}

/** 事件实例（扩展：生成日 / 派遣日 / 派对第几次 / 槽位人物映射 / 已消耗卡快照） */
export interface EvInstance extends EventInstance {
  createdDay: number
  /** 本次派遣发起日（地点实例常驻，需按次记录） */
  dispatchDay?: number
  /** 本次为第几次参加游艇派对 */
  attendanceNo?: number
  /** slotKey -> 人物 defId */
  slotChars: Record<string, string>
  /** 已消耗的风声/特殊卡快照（结算与重投需要） */
  usedCardObjs: HandCard[]
}

/* ---------- 结算载荷 ---------- */

export interface SlotRollInfo {
  judgeId: string
  judgeName: string
  charNames: string[]
  routeName: string
  attrText: string
  threshold: number
  dice: number
  hits: number
  /** 每颗骰子的面值（1-6；≥4 为命中）；自动成功/未选择为空 */
  faces: number[]
  auto: boolean
  /** 路线未成立（互斥选择槽未放入对应人物） */
  notTaken?: boolean
  /** 附加说明（必败日等） */
  note?: string
}

/** 结算规格（重投时按此重算） */
interface SettleSpec {
  defId: string
  combine: 'and' | 'or'
  /** 各判定槽：路线/人物/阈值/是否可选 */
  judges: {
    judgeId: string
    judgeName: string
    route: JudgeRoute
    routes: JudgeRoute[]
    charIds: string[]
    optional?: boolean
    note?: string
  }[]
  /** 参与人物（反馈目标） */
  charIds: string[]
  /** 投入的风声卡（骰池加成） */
  rumor?: HandCard | null
  attendanceNo?: number
  createdDay: number
  forcedFail?: boolean
}

export interface ResultPayload {
  id: string
  defId: string
  title: string
  locName: string
  grade: JudgeGrade
  rolls: SlotRollInfo[]
  text: string
  rewards: Rewards
  /** 投入了风声卡：允许重投一次 */
  rerollAvailable: boolean
  rerollUsed: boolean
  /** 参与人物（成长/HP/SAN 归属） */
  charIds: string[]
  spec: SettleSpec
  /** 结算反馈清单（属性成长/获得物品/获得人物/状态变化等） */
  feedback: string[]
  /** 结算时预生成的卡（发放时直接使用，与预告一致） */
  newCards: HandCard[]
}

/* ---------- 快照 ---------- */

export interface GameSnapshot {
  day: number
  funds: number
  reputations: Reputations
  chars: Record<string, CharState>
  hand: HandCard[]
  events: EvInstance[]
  completedDefIds: string[]
  statuses: string[]
  partyAttendance: number
  lastExploreSuccessDay: number | null
  interludeQueue: string[]
  activeInterludeId: string | null
  notices: NoticeItem[]
  resultQueue: ResultPayload[]
}

/* ---------- 状态标注文案 ---------- */

export const STATUS_LABELS: Record<string, string> = {
  'unlock-bar': '记住了 The Blind Eye 的位置',
  'unlock-library': '记住了密卡斯托大学图书馆',
  'unlock-blackmarket': '摸清了地下黑市的门路',
  'status-met-simon': '初识了旧货店老板西蒙',
  'status-met-mara': '初识了工人联合会组织者玛拉',
  'status-met-anna': '初识了互助站的陈安娜',
  'status-met-jack': '初识了港口工人杰克',
  'status-met-oliver': '初识了实习记者奥利弗',
  'status-met-gordon': '初识了出租车司机戈登',
  'status-met-rosa': '初识了地下诊所的罗莎',
  'status-met-amy': '初识了社区的艾米',
  'status-julian-interested': '朱利安对你产生了兴趣',
  'status-julian-familiar': '朱利安熟悉了你的事务所',
  'status-crackdown': '整顿令已颁布',
  'status-survival-window': '开始思考"生存的凭依"',
  'status-rosa-clinic': '罗莎的诊所向万事屋开放',
  'status-boiler-stopped': '旧厂区的锅炉停了下来',
  'status-gordon-routes': '戈登留下了城市路线图',
  'status-amy-community': '艾米把社区的人脉介绍给你',
}

/* ============================================================
   纯函数：判定引擎
   ============================================================ */

export function gradeOf(hits: number, t: number): JudgeGrade {
  if (hits >= t + 3) return 'great'
  if (hits >= t) return 'success'
  if (hits >= t - 2) return 'bare'
  return 'fail'
}

/** 二项分布 P(H≥t)：N 个 50% 骰命中数达到 t 的概率 */
export function successOdds(n: number, t: number): number {
  if (t <= 0) return 1
  if (n < t) return 0
  let p = 0
  let c = 1
  for (let k = 0; k < t; k++) c = (c * (n - k)) / (k + 1)
  for (let k = t; k <= n; k++) {
    p += c
    c = (c * (n - k)) / (k + 1)
  }
  return Math.min(1, p * Math.pow(0.5, n))
}

/** 掷 N 骰（六面，≥4 命中即 50%），返回各骰面值 */
export function rollFaces(n: number): number[] {
  const faces: number[] = []
  for (let i = 0; i < n; i++) faces.push(1 + Math.floor(Math.random() * 6))
  return faces
}
export function hitsOfFaces(faces: number[]): number {
  return faces.filter((f) => f >= 4).length
}

/* ============================================================
   卡牌实例化
   ============================================================ */

const seq = { card: 0, ev: 0, notice: 0, result: 0 }

function nextCardId() {
  return `card-${++seq.card}`
}
function nextEvId() {
  return `ev-${++seq.ev}`
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

/** 图书馆随机书池（植物笔记只能从 N05B 获得） */
const LIBRARY_BOOKS = Object.keys(GROWTH_MAP).filter((id) =>
  (GROWTH_MAP[id].origin ?? '').includes('图书馆'),
)

/** 按模板 id 生成手牌实例；'rumor:random:X' / 'book:random' 为伪发放 */
export function makeCard(defId: string): HandCard | null {
  const c = makeCardInner(defId)
  // 新卡默认入手行（按类型；玩家可自由跨行拖动）
  return c ? { ...c, row: c.row ?? defaultRowFor(c.kind) } : c
}

function makeCardInner(defId: string): HandCard | null {
  // 随机风声：'rumor:random:B' → 随机组合 + 指定等级
  const m = /^rumor:random:([ABCD])$/.exec(defId)
  if (m) {
    const tpl = pick(RUMOR_DEFS.filter((r) => r.level === (m[1] as CardLevel)))
    return rumorCard(tpl.combo, tpl.level)
  }
  if (defId === 'book:random') defId = pick(LIBRARY_BOOKS)

  const rumor = /^rumor-(气势|警觉|身手|门道|眼色)-([ABCD])$/.exec(defId)
  if (rumor) return rumorCard(rumor[1] as never, rumor[2] as CardLevel)

  const eq = EQUIPMENT_MAP[defId]
  if (eq)
    return {
      id: nextCardId(),
      kind: 'equipment',
      name: eq.name,
      subtitle: '装备 · 常驻加骰',
      defId: eq.id,
      desc: eq.desc,
      equipBonus: { attr: eq.attr, bonus: eq.bonus },
    }

  const book = GROWTH_MAP[defId]
  if (book)
    return {
      id: nextCardId(),
      kind: 'growth',
      name: book.name,
      subtitle: `成长物品 · ${book.attr}+${book.bonus}`,
      defId: book.id,
      desc: book.desc,
      growth: { attr: book.attr, bonus: book.bonus },
    }

  const sp = SPECIAL_MAP[defId]
  if (sp)
    return {
      id: nextCardId(),
      kind: 'special',
      name: sp.name,
      subtitle: '特殊物品',
      defId: sp.id,
      desc: sp.desc,
      usage: sp.usage,
      sellPrice: sp.sellPrice,
      sellRequireStatus: sp.sellRequireStatus,
      consumeIn: sp.consumeIn,
    }

  return null
}

function rumorCard(combo: keyof typeof RUMOR_COMBOS, level: CardLevel): HandCard {
  return {
    id: nextCardId(),
    kind: 'rumor',
    name: `风声「${combo}」`,
    subtitle: `一次性 · ${level}级`,
    defId: `rumor-${combo}-${level}`,
    combo: RUMOR_COMBOS[combo].attrs,
    comboName: combo,
    level,
    desc: `${RUMOR_COMBOS[combo].usage}（${level}级：对组合属性判定合计 +${
      RUMOR_LEVEL_BONUS[level] * 2
    } 骰）`,
  }
}

/** 新卡默认入手行（按类型；玩家可自由跨行拖动） */
export function defaultRowFor(kind: HandCard['kind']): number {
  if (kind === 'character' || kind === 'fund') return 0
  if (kind === 'equipment') return 1
  if (kind === 'growth') return 2
  return 3
}

/** 人物卡（手牌中常驻，id 稳定） */
function makeCharCard(defId: string): HandCard | null {
  const def = CHAR_MAP[defId]
  if (!def) return null
  return {
    id: `card-${defId}`,
    kind: 'character',
    row: 0,
    name: def.name,
    subtitle: def.subtitle,
    defId,
    portrait: def.portrait,
  }
}

/** 资金卡（常驻手牌第一行，卡面实时显示持有数额） */
function fundCard(): HandCard {
  return {
    id: 'card-fund',
    kind: 'fund',
    row: 0,
    name: '资金',
    subtitle: '拖入资金槽投入',
  }
}

/* ============================================================
   事件实例
   ============================================================ */

function makeInstance(defId: string, day: number): EvInstance | null {
  const def = EVENT_MAP[defId]
  if (!def) return null
  return {
    id: nextEvId(),
    defId,
    status: 'open',
    remainDays: def.duration,
    processRemain: null,
    assignedChars: [],
    assignedCards: [],
    fundSpent: null,
    chosenRoutes: {},
    rumorRerollUsed: false,
    createdDay: day,
    slotChars: {},
    usedCardObjs: [],
  }
}

/** 地点是否解锁（第 4 天正式运营起） */
export function locationUnlocked(defId: string, day: number, statuses: string[]): boolean {
  if (day < 4) return false
  if (defId === 'loc-bar') return statuses.includes('unlock-bar')
  if (defId === 'loc-library') return statuses.includes('unlock-library')
  if (defId === 'loc-blackmarket') return statuses.includes('unlock-blackmarket')
  return true
}

/** 今日游艇派对是否开放 */
export function partyOpenToday(day: number): boolean {
  return PARTY_OPEN_DAYS.includes(day)
}

/* ============================================================
   Store
   ============================================================ */

interface GameStore extends GameSnapshot {
  /* ---- 视图与存档 ---- */
  phase: Phase
  currentSaveId: string | null
  currentSaveName: string
  consoleEventId: string | null
  /** 槽位 key -> 卡实例 id */
  consoleSlots: Record<string, string | null>
  consoleStaged: HandCard[]
  /** 已投入锁定的资金（null=未投入） */
  consoleFund: number | null
  /** judgeId -> routeId */
  consoleRoutes: Record<string, string>
  selectedCardId: string | null
  noticesOpen: boolean
  /** 顶部弹出提示栈 */
  toasts: Toast[]
  addToast: (text: string, tone?: Toast['tone']) => void
  removeToast: (id: string) => void
  /** 插曲选择后的结算反馈（无判定，直接呈现后关闭） */
  interludeResult: { title: string; text: string; feedback: string[] } | null
  dismissInterludeResult: () => void

  setPhase: (p: Phase) => void
  newGame: (choiceId: string) => void
  bindSave: (id: string, name: string) => void
  snapshot: () => GameSnapshot
  restore: (snap: GameSnapshot) => void

  /* ---- 视图 ---- */
  openConsole: (evId: string) => void
  closeConsole: () => void
  clearConsole: () => void
  selectCard: (id: string | null) => void
  toggleNotices: () => void
  addNotice: (text: string, tone?: NoticeItem['tone'], tag?: string) => void

  /* ---- 卡槽 ---- */
  placeCard: (cardId: string, slotKey: string) => boolean
  removeStaged: (cardId: string) => void
  toggleFund: () => void
  chooseRoute: (judgeId: string, routeId: string) => void
  /** 把手牌移到指定行（0-3，跨行自由摆放） */
  setCardRow: (cardId: string, row: number) => void

  /* ---- 流程 ---- */
  confirmDispatch: () => boolean
  confirmNotice: (evId: string) => void
  advanceDay: () => void
  rerollPayload: (id: string) => void
  applyResult: (id: string) => void
  resolveInterlude: (optionId: string) => void

  /* ---- 商店 / 诊所 / 成长 ---- */
  buyEquipment: (eqId: string, charDefId: string) => void
  sellCard: (cardId: string) => void
  useGrowth: (cardId: string, charDefId: string) => void
  useClinic: (charDefId: string) => void
}

function mkNotice(day: number, tag: string, text: string, tone: NoticeItem['tone']): NoticeItem {
  return { id: `notice-${++seq.notice}`, tag, text, tone, stamp: `第${day}天` }
}

/** 合并多份 Rewards（多槽位判定用） */
function mergeRewards(list: Rewards[]): Rewards {
  const out: Rewards = {}
  for (const r of list) {
    out.funds = (out.funds ?? 0) + (r.funds ?? 0)
    for (const k of ['street', 'weird', 'fame'] as const) {
      const v = r.rep?.[k]
      if (v) out.rep = { ...out.rep, [k]: (out.rep?.[k] ?? 0) + v }
    }
    if (r.grantCards) out.grantCards = [...(out.grantCards ?? []), ...r.grantCards]
    if (r.recruit) out.recruit = r.recruit
    if (r.statuses) out.statuses = [...(out.statuses ?? []), ...r.statuses]
    if (r.removeStatuses)
      out.removeStatuses = [...(out.removeStatuses ?? []), ...r.removeStatuses]
    if (r.hpDelta) out.hpDelta = (out.hpDelta ?? 0) + r.hpDelta
    if (r.sanDelta) out.sanDelta = (out.sanDelta ?? 0) + r.sanDelta
    if (r.attrGrowth) out.attrGrowth = r.attrGrowth
    if (r.unlockEvents) out.unlockEvents = [...(out.unlockEvents ?? []), ...r.unlockEvents]
  }
  if (out.funds === 0) delete out.funds
  return out
}

/** 应用奖励 → 新状态分片 + 反馈文案；presetCards=结算时预生成的卡（保证结算预告与实发一致） */
function grantRewards(
  s: GameSnapshot,
  rewards: Rewards,
  charIds: string[],
  presetCards?: HandCard[],
): {
  funds: number
  reputations: Reputations
  chars: Record<string, CharState>
  hand: HandCard[]
  statuses: string[]
  feedback: string[]
  unlockDefs: string[]
} {
  const funds = s.funds + (rewards.funds ?? 0)
  const reputations: Reputations = {
    street: s.reputations.street + (rewards.rep?.street ?? 0),
    weird: s.reputations.weird + (rewards.rep?.weird ?? 0),
    fame: s.reputations.fame + (rewards.rep?.fame ?? 0),
  }
  const chars = { ...s.chars }
  const hand = [...s.hand]
  const statuses = [...s.statuses]
  const feedback: string[] = []

  if (rewards.funds) feedback.push(`资金 ${rewards.funds > 0 ? '+' : ''}${rewards.funds}`)
  if (rewards.rep?.street) feedback.push(`街区口碑 ${rewards.rep.street > 0 ? '+' : ''}${rewards.rep.street}`)
  if (rewards.rep?.weird) feedback.push(`怪名 ${rewards.rep.weird > 0 ? '+' : ''}${rewards.rep.weird}`)
  if (rewards.rep?.fame) feedback.push(`声望 ${rewards.rep.fame > 0 ? '+' : ''}${rewards.rep.fame}`)

  // presetCards 按 grantCards→recruit 的顺序消费
  const takePreset = () => (presetCards && presetCards.length ? presetCards.shift()! : null)

  for (const gid of rewards.grantCards ?? []) {
    const card = presetCards ? takePreset() : makeCard(gid)
    if (card) {
      hand.push(card)
      feedback.push(`获得「${card.name}」`)
    }
  }

  if (rewards.recruit && !chars[rewards.recruit]?.recruited) {
    const def = CHAR_MAP[rewards.recruit]
    if (def) {
      chars[rewards.recruit] = { ...chars[rewards.recruit], recruited: true }
      const card = presetCards ? takePreset() : makeCharCard(rewards.recruit)
      if (card) hand.push(card)
      feedback.push(`「${def.name}」加入了万事屋`)
    }
  }

  for (const st of rewards.statuses ?? []) {
    if (!statuses.includes(st)) {
      statuses.push(st)
      feedback.push(STATUS_LABELS[st] ?? `解锁新状态：${st}`)
    }
  }
  for (const st of rewards.removeStatuses ?? []) {
    const i = statuses.indexOf(st)
    if (i >= 0) statuses.splice(i, 1)
  }

  for (const cid of charIds) {
    const c = chars[cid]
    if (!c) continue
    let patch: Partial<CharState> = {}
    if (rewards.hpDelta) patch.hp = Math.max(0, Math.min(3, c.hp + rewards.hpDelta))
    if (rewards.sanDelta) patch.san = Math.max(0, Math.min(3, c.san + rewards.sanDelta))
    if (rewards.attrGrowth) {
      const target = rewards.attrGrowth.target
      const apply =
        target === 'player' ? cid === 'char-player' : target === 'all' || target === 'actor'
      if (apply) {
        patch.attrs = { ...c.attrs }
        patch.attrs[rewards.attrGrowth.attr] += rewards.attrGrowth.bonus
        if (cid === 'char-player' || target === 'all' || target === 'actor')
          feedback.push(
            `${CHAR_MAP[cid]?.name ?? cid}的${rewards.attrGrowth.attr}永久 +${rewards.attrGrowth.bonus}`,
          )
      }
    }
    if (rewards.hpDelta)
      feedback.push(
        `${CHAR_MAP[cid]?.name ?? cid} HP ${rewards.hpDelta > 0 ? '+' : ''}${rewards.hpDelta}`,
      )
    if (rewards.sanDelta)
      feedback.push(
        `${CHAR_MAP[cid]?.name ?? cid} SAN ${rewards.sanDelta > 0 ? '+' : ''}${rewards.sanDelta}`,
      )
    if (Object.keys(patch).length) chars[cid] = { ...c, ...patch }
  }
  // 去重反馈
  const uniqFeedback = [...new Set(feedback)]
  return {
    funds,
    reputations,
    chars,
    hand,
    statuses,
    feedback: uniqFeedback,
    unlockDefs: [...(rewards.unlockEvents ?? [])],
  }
}

/** 从池中抽取一件事件（优先规则 + 去重） */
function drawPoolEvent(
  s: GameSnapshot,
  pool: string[],
  via: 'explore' | 'bar',
): string | null {
  const activeOrDone = new Set([
    ...s.events.map((e) => e.defId),
    ...s.completedDefIds,
  ])
  // 优先规则：到日未发过 → 必抽
  for (const rule of PRIORITY_RULES) {
    if (rule.via === via && s.day >= rule.day && !activeOrDone.has(rule.eventId)) {
      return rule.eventId
    }
  }
  const candidates = pool.filter((id) => !activeOrDone.has(id))
  if (!candidates.length) return null
  return pick(candidates)
}

/* ============================================================
   结算：规格 → 掷骰 → 定档 → 文本/奖励
   ============================================================ */

interface JudgeDiceParts {
  base: number
  equip: number
  rumor: number
  threshold: number
  dice: number
  odds: number
}

/** 计算某判定槽的骰池（人物求和 + 装备 + 风声交集） */
export function judgeDice(
  chars: Record<string, CharState>,
  route: JudgeRoute,
  charIds: string[],
  rumor?: HandCard | null,
): JudgeDiceParts {
  let base = 0
  let equip = 0
  for (const cid of charIds) {
    const c = chars[cid]
    if (!c) continue
    for (const a of route.attrs) base += c.attrs[a] ?? 0
    for (const eqId of c.equipmentIds) {
      const eq = EQUIPMENT_MAP[eqId]
      if (eq && route.attrs.includes(eq.attr)) equip += eq.bonus
    }
  }
  let rumorBonus = 0
  if (rumor?.combo) {
    const per = RUMOR_LEVEL_BONUS[rumor.level ?? 'D']
    for (const a of route.attrs) if (rumor.combo.includes(a)) rumorBonus += per
  }
  const dice = base + equip + rumorBonus
  return {
    base,
    equip,
    rumor: rumorBonus,
    threshold: route.threshold,
    dice,
    odds: successOdds(dice, route.threshold),
  }
}

/** 由实例构建结算规格（掷骰前） */
function buildSpec(s: GameSnapshot, inst: EvInstance): SettleSpec {
  const def = EVENT_MAP[inst.defId]
  const rumor = inst.usedCardObjs.find((c) => c.kind === 'rumor') ?? null
  const evDay = inst.dispatchDay ?? inst.createdDay
  const forcedFail =
    def.id === 'loc-explore' &&
    s.lastExploreSuccessDay !== null &&
    s.lastExploreSuccessDay === evDay - 1

  const judges = def.judges.map((j) => {
    // 该判定槽对应的人物：slot 的 judgeRef（缺省 main）
    const charIds: string[] = []
    let optional = true
    for (const slot of def.slots) {
      if (slot.kind !== 'char') continue
      const ref = slot.judgeRef ?? 'main'
      if (ref !== j.id) continue
      if (slot.state === 'required') optional = false
      for (let i = 0; i < (slot.charCount ?? 1); i++) {
        const cid = inst.slotChars[`${slot.id}:${i}`]
        if (cid) charIds.push(cid)
      }
    }
    const route = j.routes.find((r) => r.id === inst.chosenRoutes[j.id]) ?? j.routes[0]
    return { judgeId: j.id, judgeName: j.name, route, routes: j.routes, charIds, optional }
  })

  const charIds = Object.values(inst.slotChars)
  return {
    defId: def.id,
    combine: def.combine ?? 'and',
    judges,
    charIds,
    rumor,
    attendanceNo: inst.attendanceNo,
    createdDay: evDay,
    forcedFail,
  }
}

/** 按规格掷骰 → 各槽命中 */
function rollSpec(spec: SettleSpec, chars: Record<string, CharState>): SlotRollInfo[] {
  const rolls: SlotRollInfo[] = []
  for (const j of spec.judges) {
    if (!j.route) continue
    const parts = judgeDice(chars, j.route, j.charIds, spec.rumor ?? null)
    const auto = !!j.route.autoSuccess
    const notTaken = !!(j.route.requireChar && !j.charIds.includes(j.route.requireChar))
    const faces = notTaken || auto ? [] : rollFaces(parts.dice)
    const hits = notTaken ? 0 : auto ? j.route.threshold : hitsOfFaces(faces)
    rolls.push({
      judgeId: j.judgeId,
      judgeName: j.judgeName,
      charNames: j.charIds.map((c) => CHAR_MAP[c]?.name ?? c),
      routeName: j.route.name,
      attrText: j.route.attrs.join('＋') || '—',
      threshold: j.route.threshold,
      dice: parts.dice,
      hits,
      faces,
      auto,
      notTaken,
      note: j.note,
    })
  }
  return rolls
}

/** 掷骰结果 → 总档位 */
function resolveGrade(spec: SettleSpec, rolls: SlotRollInfo[]): JudgeGrade {
  if (spec.forcedFail) return 'fail'
  const gradeOfSlot = (i: number): JudgeGrade => {
    const r = rolls[i]
    if (r.notTaken) return 'fail'
    return r.auto ? 'success' : gradeOf(r.hits, r.threshold)
  }
  if (!rolls.length) return 'success'
  if (spec.combine === 'or') {
    const passing: JudgeGrade[] = rolls.map((_, i) => gradeOfSlot(i)).filter((g) => g !== 'fail')
    if (!passing.length) return 'fail'
    // or：取通过槽中的最好档
    const ord: JudgeGrade[] = ['great', 'success', 'bare']
    for (const g of ord) if (passing.includes(g)) return g
    return 'fail'
  }
  // and：必填槽全部通过才算成功；可选槽失败只损失自身奖励
  const requiredIdx = spec.judges
    .map((j, i) => (j.optional ? -1 : i))
    .filter((i) => i >= 0)
  const idxList = requiredIdx.length ? requiredIdx : rolls.map((_, i) => i)
  const grades = idxList.map((i) => gradeOfSlot(i))
  if (grades.some((g) => g === 'fail')) return 'fail'
  const worst = grades.reduce((acc, g) => (order(g) < order(acc) ? g : acc))
  return worst
}
function order(g: JudgeGrade): number {
  return { great: 3, success: 2, bare: 1, fail: 0 }[g]
}

/** 档位 → 结算文本与奖励 */
function resolveOutcome(
  spec: SettleSpec,
  rolls: SlotRollInfo[],
  grade: JudgeGrade,
): { text: string; rewards: Rewards } {
  const def = EVENT_MAP[spec.defId]
  const pass = grade !== 'fail'
  const route = spec.judges[0]?.route

  /* ---- 游艇派对：按参加次数驱动 ---- */
  if (spec.defId === 'loc-yacht' && spec.attendanceNo) {
    if (spec.attendanceNo === 1) {
      return {
        text: def.outcomes?.success?.text ?? '',
        rewards: def.outcomes?.success?.rewards ?? def.rewards,
      }
    }
    if (pass) {
      return {
        text: def.outcomes?.great?.text ?? '',
        rewards: def.outcomes?.great?.rewards ?? def.rewards,
      }
    }
    return {
      text: def.outcomes?.fail?.text ?? def.failText ?? '',
      rewards: def.outcomes?.fail?.rewards ?? def.failRewards ?? {},
    }
  }

  /* ---- 无判定：固定流程 ---- */
  if (!def.judges.length) {
    const outcome = def.outcomes?.[grade]
    return {
      text: outcome?.text ?? def.successText ?? '',
      rewards: outcome?.rewards ?? def.rewards,
    }
  }

  /* ---- 单判定槽 ---- */
  if (def.judges.length === 1 && route) {
    if (pass) {
      const outcome = def.outcomes?.[grade]
      let text: string
      if (route.successText && route.autoSuccess && def.successText) {
        // 自动成功路线 + 事件后日谈（D01 / M02C 资金安置）
        text = `${route.successText}\n\n${def.successText}`
      } else {
        text = route.successText ?? outcome?.text ?? def.successText ?? ''
      }
      const rewards = outcome?.rewards ?? route.successRewards ?? def.rewards
      return { text, rewards }
    }
    return {
      text: route.failText ?? def.outcomes?.fail?.text ?? def.failText ?? '',
      rewards: route.failRewards ?? def.outcomes?.fail?.rewards ?? def.failRewards ?? {},
    }
  }

  /* ---- 多判定槽 ---- */
  const outcome = def.outcomes?.[grade]
  if (pass) {
    // 合并各通过槽的路线奖励；可选槽失败并入其惩罚；路线无奖励时回退事件级
    const slotRewards: Rewards[] = []
    const failExtra: Rewards[] = []
    const routeTexts: string[] = []
    const failTexts: string[] = []
    const baseText = outcome?.text ?? def.successText ?? ''
    for (let i = 0; i < spec.judges.length; i++) {
      const j = spec.judges[i]
      const r = rolls[i]
      const g = r.notTaken ? 'fail' : r.auto ? 'success' : gradeOf(r.hits, r.threshold)
      if (g !== 'fail') {
        if (j.route?.successRewards) slotRewards.push(j.route.successRewards)
        if (j.route?.successText) routeTexts.push(j.route.successText)
      } else if (j.optional) {
        // 可选槽失败：附加叙事 + 自身惩罚，不影响事件成功
        if (j.route?.failText) failTexts.push(j.route.failText)
        if (j.route?.failRewards) failExtra.push(j.route.failRewards)
      }
    }
    // 叙事顺序：所选路线的应对 → 事件后续；可选槽失败附在最后
    let text = routeTexts.join('\n\n')
    if (baseText) text = text ? `${text}\n\n${baseText}` : baseText
    if (failTexts.length) text = text ? `${text}\n\n${failTexts.join('\n\n')}` : failTexts.join('\n\n')
    const rewards = failExtra.length
      ? mergeRewards([(slotRewards.length ? mergeRewards(slotRewards) : def.rewards), ...failExtra])
      : slotRewards.length
        ? mergeRewards(slotRewards)
        : def.rewards
    return { text, rewards }
  }
  // 失败：事件级 + 各失败槽路线惩罚
  const failSlotRewards: Rewards[] = []
  for (let i = 0; i < spec.judges.length; i++) {
    const j = spec.judges[i]
    const r = rolls[i]
    const g = r.notTaken ? 'fail' : r.auto ? 'success' : gradeOf(r.hits, r.threshold)
    if (g === 'fail' && j.route?.failRewards) failSlotRewards.push(j.route.failRewards)
  }
  const rewards = failSlotRewards.length
    ? mergeRewards([def.failRewards ?? {}, ...failSlotRewards])
    : def.failRewards ?? {}
  return { text: def.outcomes?.fail?.text ?? def.failText ?? '', rewards }
}

/* ============================================================
   Store 实现
   ============================================================ */

export const useGameStore = create<GameStore>((set, get) => ({
  /* ---- 初始（封面阶段） ---- */
  day: 1,
  funds: 15,
  reputations: { street: 0, weird: 0, fame: 0 },
  chars: {},
  hand: [],
  events: [],
  completedDefIds: [],
  statuses: [],
  partyAttendance: 0,
  lastExploreSuccessDay: null,
  interludeQueue: [],
  activeInterludeId: null,
  notices: [],
  resultQueue: [],

  phase: 'cover',
  currentSaveId: null,
  currentSaveName: '',
  consoleEventId: null,
  consoleSlots: {},
  consoleStaged: [],
  consoleFund: null,
  consoleRoutes: {},
  selectedCardId: null,
  noticesOpen: false,
  toasts: [],
  interludeResult: null,

  setPhase: (p) => set({ phase: p }),

  /* ---- 新对局：开局三选一 ---- */
  newGame: (choiceId) => {
    const choice = PLAYER_OPENING_CHOICES.find((c) => c.id === choiceId)
    if (!choice) return
    const chars: Record<string, CharState> = {}
    for (const def of CHARACTERS) {
      chars[def.id] = {
        defId: def.id,
        attrs: { ...def.attrs },
        hp: def.hp,
        san: def.san,
        equipmentIds: [],
        usedToday: false,
        busy: false,
        recruited: def.id === 'char-player',
      }
    }
    for (const b of choice.attrs) chars['char-player'].attrs[b.key] += b.bonus
    const playerCard = makeCharCard('char-player')
    const events: EvInstance[] = []
    const d01 = makeInstance('d01', 1)
    if (d01) events.push(d01)
    set({
      day: 1,
      funds: 15,
      reputations: { street: 0, weird: 0, fame: 0 },
      chars,
      hand: [fundCard(), ...(playerCard ? [playerCard] : [])],
      events,
      completedDefIds: [],
      statuses: [],
      partyAttendance: 0,
      lastExploreSuccessDay: null,
      interludeQueue: INTERLUDES.map((i) => i.id).sort(() => Math.random() - 0.5),
      activeInterludeId: null,
      notices: [
        mkNotice(1, '系统', '第 1 天。圣维兰港下了一整夜的雨。为了凑出下一顿饭钱，你接下了一份仓库夜班的临时工。', 'warn'),
      ],
      resultQueue: [],
      consoleEventId: null,
      consoleSlots: {},
      consoleStaged: [],
      consoleFund: null,
      consoleRoutes: {},
      selectedCardId: null,
      noticesOpen: false,
      toasts: [],
      interludeResult: null,
      phase: 'game',
    })
  },

  bindSave: (id, name) => set({ currentSaveId: id, currentSaveName: name }),

  snapshot: () => {
    const s = get()
    return {
      day: s.day,
      funds: s.funds,
      reputations: { ...s.reputations },
      chars: Object.fromEntries(
        Object.entries(s.chars).map(([k, v]) => [k, { ...v, attrs: { ...v.attrs } }]),
      ),
      hand: s.hand.map((c) => ({ ...c })),
      events: s.events.map((e) => ({ ...e })),
      completedDefIds: [...s.completedDefIds],
      statuses: [...s.statuses],
      partyAttendance: s.partyAttendance,
      lastExploreSuccessDay: s.lastExploreSuccessDay,
      interludeQueue: [...s.interludeQueue],
      activeInterludeId: s.activeInterludeId,
      notices: s.notices.map((n) => ({ ...n })),
      resultQueue: s.resultQueue.map((r) => ({ ...r })),
    }
  },

  restore: (snap) => {
    // 计数器越过存档中已有的最大编号，避免 id 冲突
    for (const c of snap.hand) {
      const m = /-(\d+)$/.exec(c.id)
      if (m) seq.card = Math.max(seq.card, Number(m[1]))
    }
    for (const e of snap.events) {
      const m = /^ev-(\d+)$/.exec(e.id)
      if (m) seq.ev = Math.max(seq.ev, Number(m[1]))
    }
    for (const n of snap.notices) {
      const m = /^notice-(\d+)$/.exec(n.id)
      if (m) seq.notice = Math.max(seq.notice, Number(m[1]))
    }
    for (const r of snap.resultQueue) {
      const m = /^result-(\d+)$/.exec(r.id)
      if (m) seq.result = Math.max(seq.result, Number(m[1]))
    }
    set({
      ...snap,
      // 兼容补位：确保资金卡在手牌
      hand: snap.hand.some((c) => c.id === 'card-fund')
        ? snap.hand
        : [fundCard(), ...snap.hand],
      phase: 'game',
      consoleEventId: null,
      consoleSlots: {},
      consoleStaged: [],
      consoleFund: null,
      consoleRoutes: {},
      selectedCardId: null,
      noticesOpen: false,
      toasts: [],
      interludeResult: null,
    })
  },

  /* ---- 视图 ---- */
  openConsole: (evId) => {
    const s = get()
    const inst = s.events.find((e) => e.id === evId)
    if (!inst) return
    const def = EVENT_MAP[inst.defId]
    const slots: Record<string, string | null> = {}
    for (const slot of def.slots) {
      if (slot.kind === 'char') {
        for (let i = 0; i < (slot.charCount ?? 1); i++) slots[`${slot.id}:${i}`] = null
      } else if (slot.state !== 'none') {
        slots[slot.id] = null
      }
    }
    const routes: Record<string, string> = {}
    for (const j of def.judges) routes[j.id] = j.routes[0].id
    set({
      consoleEventId: evId,
      consoleSlots: slots,
      consoleStaged: [],
      consoleFund: null,
      consoleRoutes: routes,
    })
  },

  closeConsole: () => set({ consoleEventId: null }),

  clearConsole: () => {
    const s = get()
    set({
      consoleSlots: Object.fromEntries(Object.keys(s.consoleSlots).map((k) => [k, null])),
      consoleStaged: [],
      consoleFund: null,
      // 退回时返还已锁定的资金
      funds: s.consoleFund !== null ? s.funds + s.consoleFund : s.funds,
      hand: [...s.hand, ...s.consoleStaged],
    })
  },

  selectCard: (id) => set({ selectedCardId: id }),
  toggleNotices: () => set((s) => ({ noticesOpen: !s.noticesOpen })),

  addToast: (text, tone = 'good') =>
    set((s) => ({
      toasts: [...s.toasts, { id: `toast-${++seq.notice}`, text, tone }].slice(-4),
    })),
  removeToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
  dismissInterludeResult: () => set({ interludeResult: null }),

  addNotice: (text, tone = 'info', tag = '提示') =>
    set((s) => ({ notices: [mkNotice(s.day, tag, text, tone), ...s.notices] })),

  /* ---- 卡槽 ---- */
  placeCard: (cardId, slotKey) => {
    const s = get()
    const sid = slotKey.startsWith('slot-') ? slotKey.slice(5) : slotKey
    const inst = s.events.find((e) => e.id === s.consoleEventId)
    if (!inst) return false
    const def = EVENT_MAP[inst.defId]
    const card =
      s.hand.find((c) => c.id === cardId) ?? s.consoleStaged.find((c) => c.id === cardId)
    if (!card) return false

    const slotId = sid.split(':')[0]
    const slot = def.slots.find((sl) => sl.id === slotId)
    if (!slot || slot.state === 'none') return false

    // 资金卡：拖入资金槽 = 锁定扣除；再次拖入 = 取回返还（资金卡常驻手牌）
    if (slot.kind === 'fund') {
      if (card.kind !== 'fund') return false
      const s1 = get()
      if (s1.consoleFund !== null) {
        set({ funds: s1.funds + s1.consoleFund, consoleFund: null })
        return true
      }
      let amount = slot.fundAmount ?? 0
      for (const j of def.judges) {
        const route = j.routes.find((r) => r.id === s1.consoleRoutes[j.id])
        if (route?.requiresFund) amount = Math.max(amount, route.requiresFund)
      }
      if (amount <= 0) {
        s1.addNotice('这个事件不需要投入资金。', 'warn')
        return false
      }
      if (s1.funds < amount) {
        s1.addNotice(`资金不足：需要 ${amount} 资金。`, 'warn')
        return false
      }
      set({ funds: s1.funds - amount, consoleFund: amount })
      return true
    }

    if (slot.kind === 'char') {
      if (card.kind !== 'character' || !card.defId) return false
      const cstate = s.chars[card.defId]
      const cdef = CHAR_MAP[card.defId]
      if (!cstate || !cstate.recruited) return false
      if (cdef?.specialMember) {
        s.addNotice('朱利安是特殊成员，不参与日常派遣。', 'warn')
        return false
      }
      if (cstate.busy) {
        s.addNotice(`「${cdef?.name}」正在外派处理其他事件。`, 'warn')
        return false
      }
      if (cstate.usedToday) {
        s.addNotice(`「${cdef?.name}」今天已经行动过了。`, 'warn')
        return false
      }
      if (slot.onlyPlayer && card.defId !== 'char-player') {
        s.addNotice('这个位置必须由你亲自出面。', 'warn')
        return false
      }
      // 互斥选择组：放入即选择 → 同组其它槽的卡自动退回手牌
      if (slot.exclusiveGroup) {
        for (const sl of def.slots) {
          if (sl === slot || sl.exclusiveGroup !== slot.exclusiveGroup) continue
          for (let i = 0; i < (sl.charCount ?? 1); i++) {
            const key = `${sl.id}:${i}`
            const occId = get().consoleSlots[key]
            if (!occId) continue
            const occ = get().consoleStaged.find((c) => c.id === occId)
            const slotsNow = { ...get().consoleSlots }
            slotsNow[key] = null
            set({
              consoleSlots: slotsNow,
              consoleStaged: get().consoleStaged.filter((c) => c.id !== occId),
              hand: occ ? [...get().hand, occ] : get().hand,
            })
          }
        }
      }
    } else if (slot.kind === 'rumor') {
      if (card.kind !== 'rumor') return false
    } else if (slot.kind === 'special') {
      if (card.kind !== 'special') return false
      if (card.consumeIn && card.consumeIn !== def.id) {
        s.addNotice(`「${card.name}」要用在别的事件里。`, 'warn')
        return false
      }
    }

    // 目标槽已占 → 原卡回手牌
    let staged = s.consoleStaged
    const slots = { ...s.consoleSlots }
    const occupied = slots[sid]
    if (occupied && occupied !== cardId) {
      const occ = staged.find((c) => c.id === occupied)
      if (occ) {
        staged = staged.filter((c) => c.id !== occupied)
        slots[sid] = null
        set({ hand: [...s.hand, occ] })
      }
    }
    // 卡在手牌 → 暂离手牌
    const inHand = get().hand.some((c) => c.id === cardId)
    if (inHand) {
      set({ hand: get().hand.filter((c) => c.id !== cardId) })
      staged = [...get().consoleStaged.filter((c) => c.id !== cardId), card]
    } else {
      staged = get().consoleStaged.filter((c) => c.id !== cardId).concat(card)
    }
    slots[sid] = cardId
    set({ consoleSlots: slots, consoleStaged: staged })
    return true
  },

  setCardRow: (cardId, row) =>
    set((s) => ({
      hand: s.hand.map((c) => (c.id === cardId ? { ...c, row } : c)),
    })),

  removeStaged: (cardId) => {
    const s = get()
    const card = s.consoleStaged.find((c) => c.id === cardId)
    if (!card) return
    const slots = { ...s.consoleSlots }
    for (const k of Object.keys(slots)) if (slots[k] === cardId) slots[k] = null
    set({
      consoleSlots: slots,
      consoleStaged: s.consoleStaged.filter((c) => c.id !== cardId),
      hand: [...s.hand, card],
    })
  },

  toggleFund: () => {
    // 资金投入走"拖入资金卡"（placeCard）；此按钮仅负责取回
    const s = get()
    if (s.consoleFund === null) return
    set({ funds: s.funds + s.consoleFund, consoleFund: null })
  },

  chooseRoute: (judgeId, routeId) =>
    set((s) => ({ consoleRoutes: { ...s.consoleRoutes, [judgeId]: routeId } })),

  /* ---- 确认派遣 ---- */
  confirmDispatch: () => {
    const s = get()
    const inst = s.events.find((e) => e.id === s.consoleEventId)
    if (!inst) return false
    const def = EVENT_MAP[inst.defId]

    // demo 期限：处理不能超出第 12 天
    if (s.day + def.processDays > DEMO_MAX_DAYS) {
      s.addNotice(
        `「${def.title}」需要 ${def.processDays} 天处理，将超出本Demo的第 ${DEMO_MAX_DAYS} 天期限，无法派遣。`,
        'warn',
      )
      return false
    }
    // 游艇仅开放日可进入
    if (def.id === 'loc-yacht' && !partyOpenToday(s.day)) {
      s.addNotice('游艇已经驶离港口，等下一次开放日再来。', 'warn')
      return false
    }

    // 收集槽位
    const slotChars: Record<string, string> = {}
    const engaged: string[] = []
    for (const [key, cardId] of Object.entries(s.consoleSlots)) {
      if (!cardId) continue
      const card = s.consoleStaged.find((c) => c.id === cardId)
      if (!card) continue
      const slotId = key.split(':')[0]
      const slot = def.slots.find((sl) => sl.id === slotId)
      if (!slot) continue
      if (slot.kind === 'char' && card.defId) {
        slotChars[key] = card.defId
        if (!engaged.includes(card.defId)) engaged.push(card.defId)
      }
    }

    // 必填槽校验
    for (const slot of def.slots) {
      if (slot.state !== 'required') continue
      if (slot.kind === 'char') {
        const filled = Object.keys(slotChars).some((k) => k.startsWith(`${slot.id}:`))
        if (!filled) {
          s.addNotice(`「${slot.name}」必须投入人物。`, 'warn')
          return false
        }
      }
      if (slot.kind === 'fund' && s.consoleFund === null) {
        s.addNotice(`必须投入 ${slot.fundAmount} 资金。`, 'warn')
        return false
      }
      if (slot.kind === 'rumor' && !s.consoleSlots[slot.id]) {
        s.addNotice('必须投入一张风声卡。', 'warn')
        return false
      }
      if (slot.kind === 'special' && !s.consoleSlots[slot.id]) {
        s.addNotice(`必须投入「${slot.name}」。`, 'warn')
        return false
      }
    }

    // 互斥选择槽（如 D01 的 A/B 二选一）：放入哪张卡 = 选择哪个选项，必须恰好一张
    const exGroups = new Set(
      def.slots.filter((sl) => sl.exclusiveGroup).map((sl) => sl.exclusiveGroup!),
    )
    for (const g of exGroups) {
      const filledCount = def.slots
        .filter((sl) => sl.exclusiveGroup === g)
        .filter((sl) => Object.keys(slotChars).some((k) => k.startsWith(`${sl.id}:`))).length
      if (filledCount !== 1) {
        s.addNotice('把人物卡放入其中一个选项槽——放入哪边，就代表你的选择。', 'warn')
        return false
      }
    }

    // 路线校验：直购路线需资金
    for (const j of def.judges) {
      const route = j.routes.find((r) => r.id === s.consoleRoutes[j.id])
      if (route?.requiresFund && s.consoleFund !== route.requiresFund) {
        s.addNotice(`「${route.name}」需要投入 ${route.requiresFund} 资金。`, 'warn')
        return false
      }
      if (route?.requireChar) {
        const jChars: string[] = []
        for (const slot of def.slots) {
          if (slot.kind !== 'char') continue
          if ((slot.judgeRef ?? 'main') !== j.id) continue
          for (let i = 0; i < (slot.charCount ?? 1); i++) {
            const cid = slotChars[`${slot.id}:${i}`]
            if (cid) jChars.push(cid)
          }
        }
        if (jChars.length && !jChars.includes(route.requireChar)) {
          s.addNotice(`「${route.name}」需要投入指定人物。`, 'warn')
          return false
        }
      }
    }

    // 占用校验：每人每天 1 次；物品槽事件扣 1 次总名额
    const members = Object.values(s.chars).filter((c) => c.recruited && !CHAR_MAP[c.defId]?.specialMember)
    const usedCount = members.filter((c) => c.usedToday).length
    const noCharEvents = ['m01d', 'm02d']
    if (!engaged.length && def.apCost === 1) {
      // 未投入人物的事件（Y03 拒绝 / 物品接触事件）：仍占用当日名额
      if (noCharEvents.includes(def.id) && usedCount >= members.length) {
        s.addNotice('今天所有人手都已经派出去了。', 'warn')
        return false
      }
      if (def.id === 'y03') {
        // Y03 不放人物 = 拒绝朱利安：允许，走失败分支
      }
    }
    for (const cid of engaged) {
      const c = s.chars[cid]
      if (!c || !c.recruited || c.busy || c.usedToday) {
        s.addNotice('人手安排有冲突，请检查各人物的占用状态。', 'warn')
        return false
      }
    }
    if (engaged.length && usedCount + engaged.length > members.length) {
      s.addNotice('今天剩下的派遣名额不够了。', 'warn')
      return false
    }

    // 资金已在拖入资金槽时扣除；若槽位非必填且所选路线不需要资金，返还误投
    const fundSlot = def.slots.find((sl) => sl.kind === 'fund')
    const needsFund =
      fundSlot?.state === 'required' ||
      def.judges.some(
        (j) => j.routes.find((r) => r.id === s.consoleRoutes[j.id])?.requiresFund,
      )
    let fundSpent = s.consoleFund ?? 0
    let fundRefund = 0
    if (fundSpent > 0 && !needsFund) {
      fundRefund = fundSpent
      fundSpent = 0
    }

    // 消耗：风声/特殊卡离手；人物卡随行离手（事件结算后回归）
    const consumedCards = s.consoleStaged.filter(
      (c) => c.kind === 'rumor' || c.kind === 'special',
    )
    const rumorCard = consumedCards.find((c) => c.kind === 'rumor') ?? null
    const chars = { ...s.chars }
    for (const cid of engaged) {
      chars[cid] = { ...chars[cid], busy: true, usedToday: true }
    }
    // 物品槽事件（M01D/M02D）：无人物投入也要占用一次当日派遣名额
    if (!engaged.length && def.apCost === 1 && noCharEvents.includes(def.id)) {
      const free = members.find((m) => !m.usedToday && !m.busy)
      if (free) chars[free.defId] = { ...chars[free.defId], usedToday: true }
    }

    const attendanceNo = def.id === 'loc-yacht' ? s.partyAttendance + 1 : undefined

    set({
      funds: s.funds + fundRefund,
      chars,
      // 人物卡随派遣离手（外派期间不在手牌区）
      hand: [...s.hand],
      events: s.events.map((e) =>
        e.id === inst.id
          ? {
              ...e,
              status: 'processing',
              processRemain: def.processDays,
              assignedChars: engaged,
              assignedCards: consumedCards.map((c) => c.id),
              fundSpent,
              chosenRoutes: { ...s.consoleRoutes },
              rumorRerollUsed: !!rumorCard,
              slotChars,
              usedCardObjs: consumedCards,
              dispatchDay: s.day,
              attendanceNo,
            }
          : e,
      ),
      partyAttendance: attendanceNo ?? s.partyAttendance,
      consoleEventId: null,
      consoleSlots: {},
      consoleStaged: [],
      consoleFund: null,
      consoleRoutes: {},
      notices: [
        mkNotice(
          s.day,
          '派遣',
          `${engaged.length ? `${engaged.map((c) => CHAR_MAP[c]?.name ?? c).join('、')} 前往` : '已受理'}「${def.title}」，预计第 ${s.day + def.processDays} 天结束。`,
          'info',
        ),
        ...s.notices,
      ],
    })
    return true
  },

  /* ---- 通知事件：即时领取 ---- */
  confirmNotice: (evId) => {
    const s = get()
    const inst = s.events.find((e) => e.id === evId)
    if (!inst) return
    const def = EVENT_MAP[inst.defId]
    const spec: SettleSpec = {
      defId: def.id,
      combine: 'and',
      judges: [],
      charIds: [],
      createdDay: s.day,
    }
    // 预演奖励：反馈清单 + 预生成卡
    const previewG = grantRewards(s, def.rewards, [])
    const payload: ResultPayload = {
      id: `result-${++seq.result}`,
      defId: def.id,
      title: def.title,
      locName: def.locName,
      grade: 'success',
      rolls: [],
      text: def.successText ?? '',
      rewards: def.rewards,
      rerollAvailable: false,
      rerollUsed: false,
      charIds: [],
      spec,
      feedback: previewG.feedback,
      newCards: previewG.hand.filter((c) => !s.hand.some((h) => h.id === c.id)),
    }
    set({
      resultQueue: [...s.resultQueue, payload],
      events: s.events.filter((e) => e.id !== evId),
      completedDefIds: [...s.completedDefIds, def.id],
    })
  },

  /* ---- 进入下一天 ---- */
  advanceDay: () => {
    const s = get()
    if (s.day >= DEMO_MAX_DAYS) {
      set({ phase: 'end' })
      return
    }
    const nextDay = s.day + 1
    let notices = [
      mkNotice(nextDay, '系统', `第 ${nextDay} 天。雨还在下，城市照常运转。`, 'info'),
    ]
    const toasts: Toast[] = []
    let events = [...s.events]
    const completed = [...s.completedDefIds]
    const payloads: ResultPayload[] = []

    // ① 开放事件倒计时 → 过期
    const expiredTitles: string[] = []
    events = events.filter((e) => {
      if (e.status !== 'open' || e.remainDays === null) return true
      const remain = e.remainDays - 1
      if (remain <= 0) {
        const def = EVENT_MAP[e.defId]
        expiredTitles.push(def.title)
        if (def.expireText) notices.push(mkNotice(nextDay, '委托', `「${def.title}」：${def.expireText}`, 'warn'))
        if (def.kind !== 'notice') completed.push(def.id)
        return false
      }
      e.remainDays = remain
      return true
    })
    if (expiredTitles.length) {
      notices.unshift(
        mkNotice(nextDay, '委托', `「${expiredTitles.join('」「')}」已过期。时间不会等任何人。`, 'warn'),
      )
      toasts.push({ id: `toast-${++seq.notice}`, text: `「${expiredTitles.join('」「')}」已过期`, tone: 'warn' })
    }

    // ② 处理中事件：归零 → 结算入队列
    let lastExploreSuccessDay = s.lastExploreSuccessDay
    // 结算完成的事件：随行人物卡回归手牌区
    const backCards: HandCard[] = []
    events = events.map((e) => {
      if (e.status !== 'processing') return e
      const remain = (e.processRemain ?? 1) - 1
      if (remain > 0) return { ...e, processRemain: remain }
      for (const cid of e.assignedChars) {
        if (s.hand.some((c) => c.id === `card-${cid}`)) continue
        if (backCards.some((c) => c.id === `card-${cid}`)) continue
        const card = makeCharCard(cid)
        if (card) backCards.push(card)
      }
      const def = EVENT_MAP[e.defId]
      // 构建结算
      const spec = buildSpec({ ...s, events }, e)
      const rolls = rollSpec(spec, s.chars)
      let grade = resolveGrade(spec, rolls)
      // 探索：昨日成功今日必败
      if (spec.forcedFail && def.id === 'loc-explore') {
        grade = 'fail'
      }
      const { text, rewards } = resolveOutcome(spec, rolls, grade)
      // 预演奖励：反馈清单 + 预生成卡（结算预告与实发一致）
      const previewG = grantRewards(s, rewards, e.assignedChars)
      const previewCards = previewG.hand.filter((c) => !s.hand.some((h) => h.id === c.id))
      // 探索成功 → 记录成功日 + 抽取池事件
      if (def.id === 'loc-explore' && (grade === 'great' || grade === 'success')) {
        lastExploreSuccessDay = e.dispatchDay ?? e.createdDay
      }
      payloads.push({
        id: `result-${++seq.result}`,
        defId: def.id,
        title: def.title,
        locName: def.locName,
        grade,
        rolls: rolls.map((r) =>
          spec.forcedFail && def.id === 'loc-explore'
            ? { ...r, note: '命运之神并不喜欢眷顾贪婪的人' }
            : r,
        ),
        text:
          spec.forcedFail && def.id === 'loc-explore'
            ? `${text}\n\n命运之神并不喜欢眷顾贪婪的人——昨天已有收获，今天城市对你保持了沉默。`
            : text,
        rewards,
        rerollAvailable: !!spec.rumor,
        rerollUsed: false,
        charIds: e.assignedChars,
        spec,
        feedback: previewG.feedback,
        newCards: previewCards,
      })
      // 去留
      const pass = grade !== 'fail'
      const keep = pass ? def.afterDone === 'keep' : def.afterFail === 'keep'
      if (!keep) {
        if (def.kind !== 'notice' && def.kind !== 'location') completed.push(def.id)
        return { ...e, status: 'done' as const, processRemain: 0 }
      }
      return { ...e, status: 'open' as const, processRemain: null, attendanceNo: undefined }
    })
    // 移除已 done 的非地点事件
    events = events.filter((e) => !(e.status === 'done'))

    // ③ 人物：新的一天，占用清零；结算释放外派
    const chars = { ...s.chars }
    for (const cid of Object.keys(chars)) {
      chars[cid] = { ...chars[cid], usedToday: false, busy: false }
    }

    // ④ 解锁事件 / 池抽取将在 applyResult 里生成（unlockEvents）
    //    酒吧与探索的池抽取在 applyResult 时按结果决定

    // ⑤ 固定日程生成
    for (const defId of DAILY_FIXED[nextDay] ?? []) {
      if (events.some((e) => e.defId === defId) || completed.includes(defId)) continue
      const inst = makeInstance(defId, nextDay)
      if (inst) {
        events.push(inst)
        const def = EVENT_MAP[defId]
        notices.push(mkNotice(nextDay, '城市', `新的一天：「${def.title}」`, 'good'))
        toasts.push({ id: `toast-${++seq.notice}`, text: `新的事件：「${def.title}」`, tone: 'good' })
      }
    }

    // ⑥ 地点实例保障（第 4 天起 / 解锁状态）
    for (const loc of LOCATION_EVENTS) {
      if (!locationUnlocked(loc.id, nextDay, s.statuses)) continue
      if (events.some((e) => e.defId === loc.id)) continue
      const inst = makeInstance(loc.id, nextDay)
      if (inst) events.push(inst)
    }

    // ⑦ 派对开放提示
    if (partyOpenToday(nextDay)) {
      notices.push(
        mkNotice(
          nextDay,
          '传闻',
          nextDay === 4 ? PARTY_HINT_TEXT : '滨海游艇会今晚再次开放——同样的入场费，同样的宾客，也许会有不同的结果。',
          'info',
        ),
      )
      toasts.push({
        id: `toast-${++seq.notice}`,
        text: nextDay === 4 ? '滨海游艇会今晚有一场私人聚会' : '滨海游艇会今晚再次开放',
        tone: 'info',
      })
    }

    // ⑧ 都市插曲（第 4 天起每日 1 件）
    let activeInterludeId = s.activeInterludeId
    const queue = [...s.interludeQueue]
    if (nextDay >= INTERLUDE_START_DAY && !activeInterludeId && queue.length) {
      activeInterludeId = queue.shift() ?? null
    }

    if (payloads.length) {
      notices.unshift(
        mkNotice(nextDay, '结算', `${payloads.length} 件事件的处理有了结果，等待确认。`, 'good'),
      )
    }

    set({
      day: nextDay,
      events,
      completedDefIds: completed,
      chars,
      hand: [...s.hand, ...backCards],
      lastExploreSuccessDay,
      interludeQueue: queue,
      activeInterludeId,
      notices: [...s.notices, ...notices].slice(0, 200),
      resultQueue: [...s.resultQueue, ...payloads],
      toasts: [...s.toasts, ...toasts].slice(-4),
    })
  },

  /* ---- 结算重投（投入风声卡后允许 1 次） ---- */
  rerollPayload: (id) => {
    const s = get()
    const p = s.resultQueue.find((r) => r.id === id)
    if (!p || !p.rerollAvailable || p.rerollUsed) return
    // 重新掷骰：自动成功槽保持
    const rolls: SlotRollInfo[] = p.spec.judges.map((j) => {
      const prev = p.rolls.find((r) => r.judgeId === j.judgeId)
      const parts = judgeDice(s.chars, j.route, j.charIds, p.spec.rumor ?? null)
      const auto = !!j.route?.autoSuccess
      const notTaken = !!(j.route?.requireChar && !j.charIds.includes(j.route.requireChar))
      const faces = notTaken || auto ? [] : rollFaces(parts.dice)
      const hits = notTaken ? 0 : auto ? j.route.threshold : hitsOfFaces(faces)
      return {
        judgeId: j.judgeId,
        judgeName: j.judgeName,
        charNames: j.charIds.map((c) => CHAR_MAP[c]?.name ?? c),
        routeName: j.route.name,
        attrText: j.route.attrs.join('＋') || '—',
        threshold: j.route.threshold,
        dice: parts.dice,
        hits,
        faces,
        auto,
        notTaken,
        note: prev?.note,
      }
    })
    const grade = resolveGrade(p.spec, rolls)
    const { text, rewards } = resolveOutcome(p.spec, rolls, grade)
    set({
      resultQueue: s.resultQueue.map((r) =>
        r.id === id ? { ...r, rolls, grade, text, rewards, rerollUsed: true } : r,
      ),
    })
  },

  /* ---- 结算确认：应用奖励（发放结算时预生成的卡，与预告一致） ---- */
  applyResult: (id) => {
    const s = get()
    const p = s.resultQueue.find((r) => r.id === id)
    if (!p) return
    const g = grantRewards(s, p.rewards, p.charIds, p.newCards)

    // 探索/酒吧成功 → 抽取池事件（即时出现在地图上）
    const events = [...s.events]
    const notices = [...s.notices]
    const newToasts: Toast[] = []
    const def = EVENT_MAP[p.defId]
    const discover =
      def.id === 'loc-explore' || def.id === 'loc-bar'
    if (discover && (p.grade === 'great' || p.grade === 'success')) {
      const pool = def.id === 'loc-explore' ? EXPLORE_POOL : BAR_POOL
      const via = def.id === 'loc-explore' ? 'explore' : 'bar'
      const drawn = drawPoolEvent({ ...s, events }, pool, via)
      if (drawn) {
        const inst = makeInstance(drawn, s.day)
        if (inst) {
          events.push(inst)
          notices.push(
            mkNotice(s.day, '发现', `打探到一件值得处理的事：「${EVENT_MAP[drawn].title}」。`, 'good'),
          )
          newToasts.push({
            id: `toast-${++seq.notice}`,
            text: `打探到：「${EVENT_MAP[drawn].title}」`,
            tone: 'good',
          })
        }
      }
    }

    // unlockEvents → 生成后续事件
    for (const defId of g.unlockDefs) {
      if (events.some((e) => e.defId === defId) || s.completedDefIds.includes(defId)) continue
      const inst = makeInstance(defId, s.day)
      if (inst) {
        events.push(inst)
        notices.push(
          mkNotice(s.day, '后续', `「${EVENT_MAP[defId].title}」出现了。`, 'good'),
        )
        newToasts.push({
          id: `toast-${++seq.notice}`,
          text: `「${EVENT_MAP[defId].title}」出现了`,
          tone: 'good',
        })
      }
    }

    notices.unshift(
      mkNotice(
        s.day,
        p.grade === 'fail' ? '教训' : '结算',
        `「${p.title}」处理完毕（${gradeLabel(p.grade)}）。${g.feedback.length ? `实际反馈：${g.feedback.join('；')}。` : ''}`,
        p.grade === 'fail' ? 'warn' : 'good',
      ),
    )

    set({
      funds: g.funds,
      reputations: g.reputations,
      chars: g.chars,
      hand: g.hand,
      statuses: g.statuses,
      events,
      notices: notices.slice(0, 200),
      resultQueue: s.resultQueue.filter((r) => r.id !== id),
      toasts: [...s.toasts, ...newToasts].slice(-4),
    })
  },

  /* ---- 都市插曲选项 ---- */
  resolveInterlude: (optionId) => {
    const s = get()
    const itl = INTERLUDES.find((i: InterludeDef) => i.id === s.activeInterludeId)
    if (!itl) return
    const opt = itl.options.find((o) => o.id === optionId)
    if (!opt) return
    const g = grantRewards(s, opt.rewards, [])
    set({
      funds: g.funds,
      reputations: g.reputations,
      chars: g.chars,
      hand: g.hand,
      statuses: g.statuses,
      activeInterludeId: null,
      interludeResult: { title: itl.title, text: opt.resultText, feedback: g.feedback },
      notices: [
        mkNotice(
          s.day,
          '插曲',
          `「${itl.title}」：${opt.resultText}${g.feedback.length ? `（${g.feedback.join('；')}）` : ''}`,
          'info',
        ),
        ...s.notices,
      ],
    })
  },

  /* ---- 地下黑市 ---- */
  buyEquipment: (eqId, charDefId) => {
    const s = get()
    const eq = EQUIPMENT_MAP[eqId]
    if (!eq) return
    if (s.funds < eq.price) {
      s.addNotice('资金不足。', 'warn')
      return
    }
    const card = makeCard(eqId)
    if (!card) return
    const chars = { ...s.chars }
    const c = chars[charDefId]
    if (!c || !c.recruited) {
      s.addNotice('请选择一名已招募的人物来持有这件装备。', 'warn')
      return
    }
    chars[charDefId] = { ...c, equipmentIds: [...c.equipmentIds, eqId] }
    set({
      funds: s.funds - eq.price,
      chars,
      hand: [...s.hand, card],
      notices: [
        mkNotice(s.day, '黑市', `购入「${eq.name}」交给${CHAR_MAP[charDefId]?.name}持有（${eq.attr}判定 +${eq.bonus}骰）。`, 'good'),
        ...s.notices,
      ],
    })
  },

  sellCard: (cardId) => {
    const s = get()
    const card = s.hand.find((c) => c.id === cardId)
    if (!card || !card.sellPrice) return
    if (card.sellRequireStatus && !s.statuses.includes(card.sellRequireStatus)) {
      s.addNotice('黑市的收购商还不认识你，没人愿意收这件东西。', 'warn')
      return
    }
    set({
      funds: s.funds + card.sellPrice,
      hand: s.hand.filter((c) => c.id !== cardId),
      notices: [
        mkNotice(s.day, '黑市', `「${card.name}」以 ${card.sellPrice} 资金的价格出手了。`, 'good'),
        ...s.notices,
      ],
    })
  },

  /* ---- 成长物品使用 ---- */
  useGrowth: (cardId, charDefId) => {
    const s = get()
    const card = s.hand.find((c) => c.id === cardId)
    if (!card || card.kind !== 'growth' || !card.growth) return
    const c = s.chars[charDefId]
    if (!c || !c.recruited) {
      s.addNotice('请选择一名已招募的人物来研读。', 'warn')
      return
    }
    const chars = { ...s.chars }
    const attrs = { ...c.attrs }
    attrs[card.growth.attr] += card.growth.bonus
    chars[charDefId] = { ...c, attrs }
    set({
      chars,
      hand: s.hand.filter((h) => h.id !== cardId),
      notices: [
        mkNotice(
          s.day,
          '成长',
          `${CHAR_MAP[charDefId]?.name}读完了「${card.name}」，${card.growth.attr}永久 +${card.growth.bonus}。`,
          'good',
        ),
        ...s.notices,
      ],
    })
  },

  /* ---- 地下诊所 ---- */
  useClinic: (charDefId) => {
    const s = get()
    if (!s.statuses.includes('status-rosa-clinic')) return
    const c = s.chars[charDefId]
    if (!c || c.hp >= 3) return
    if (s.funds < 1) {
      s.addNotice('连 1 资金的诊疗费都拿不出来了。', 'warn')
      return
    }
    const chars = { ...s.chars }
    chars[charDefId] = { ...c, hp: c.hp + 1 }
    set({
      funds: s.funds - 1,
      chars,
      notices: [
        mkNotice(s.day, '诊所', `罗莎替${CHAR_MAP[charDefId]?.name}处理了伤势（HP +1），收了 1 资金。`, 'good'),
        ...s.notices,
      ],
    })
  },
}))

/* ---------- 档位文案 ---------- */

export function gradeLabel(g: JudgeGrade): string {
  return { great: '大成功', success: '成功', bare: '勉强成功', fail: '失败' }[g]
}

/* ---------- UI 辅助选择器 ---------- */

/** 当前事件台的判定预览（含暂存人物/风声/装备/路线） */
export function consoleJudgePreview(
  s: GameStore,
  judgeId: string,
): {
  route: JudgeRoute | null
  charIds: string[]
  charNames: string[]
  dice: number
  threshold: number
  odds: number
  equip: number
  rumorBonus: number
  hasRumor: boolean
  validRoutes: JudgeRoute[]
  /** 逐人属性拆解（数值随放卡实时变化） */
  perChar: {
    name: string
    values: { attr: AttrKey; val: number }[]
    equip: { name: string; attr: AttrKey; bonus: number }[]
  }[]
} | null {
  const inst = s.events.find((e) => e.id === s.consoleEventId)
  if (!inst) return null
  const def = EVENT_MAP[inst.defId]
  const judge = def.judges.find((j) => j.id === judgeId)
  if (!judge) return null

  // 该槽暂存的人物
  const charIds: string[] = []
  for (const slot of def.slots) {
    if (slot.kind !== 'char') continue
    if ((slot.judgeRef ?? 'main') !== judgeId) continue
    for (let i = 0; i < (slot.charCount ?? 1); i++) {
      const cardId = s.consoleSlots[`${slot.id}:${i}`]
      const card = cardId ? s.consoleStaged.find((c) => c.id === cardId) : null
      if (card?.defId) charIds.push(card.defId)
    }
  }

  const rumorCardId = s.consoleSlots['rumor']
  const rumorCard = rumorCardId ? (s.consoleStaged.find((c) => c.id === rumorCardId) ?? null) : null

  const validRoutes = judge.routes.filter((r) => !r.requireChar || charIds.includes(r.requireChar))
  const routeId = s.consoleRoutes[judgeId]
  const route =
    (validRoutes.find((r) => r.id === routeId) ?? validRoutes[0]) ?? judge.routes[0]
  if (!route) return null

  const parts = judgeDice(s.chars, route, charIds, rumorCard)
  // 逐人拆解：路线属性值 + 生效装备
  const perChar = charIds.map((cid) => {
    const c = s.chars[cid]
    const def0 = CHAR_MAP[cid]
    if (!c) return { name: cid, values: [], equip: [] }
    return {
      name: def0?.name ?? cid,
      values: route.attrs.map((a) => ({ attr: a, val: c.attrs[a] ?? 0 })),
      equip: c.equipmentIds
        .map((eqId) => EQUIPMENT_MAP[eqId])
        .filter((eq) => eq && route.attrs.includes(eq.attr))
        .map((eq) => ({ name: eq.name, attr: eq.attr, bonus: eq.bonus })),
    }
  })
  return {
    route,
    charIds,
    charNames: charIds.map((c) => CHAR_MAP[c]?.name ?? c),
    dice: parts.dice,
    threshold: parts.threshold,
    odds: parts.odds,
    equip: parts.equip,
    rumorBonus: parts.rumor,
    hasRumor: !!rumorCard,
    validRoutes,
    perChar,
  }
}
