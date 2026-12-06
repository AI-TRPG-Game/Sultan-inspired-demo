/* ============================================================
   圣维兰港 demo · 事件库汇总与日程表
   ============================================================ */

import type { EventDef } from '../types'
import { OPENING_EVENTS } from './opening'
import { LOCATION_EVENTS } from './locations'
import { H_EVENTS } from './hPool'
import { M_EVENTS } from './mChains'
import { N_EVENTS } from './nPool'
import { Y_EVENTS } from './yChain'
import { SPECIAL_EVENTS, INTERLUDES } from './special'

export {
  OPENING_EVENTS,
  LOCATION_EVENTS,
  H_EVENTS,
  M_EVENTS,
  N_EVENTS,
  Y_EVENTS,
  SPECIAL_EVENTS,
  INTERLUDES,
}

/** 全部事件定义 */
export const ALL_EVENTS: EventDef[] = [
  ...OPENING_EVENTS,
  ...LOCATION_EVENTS,
  ...H_EVENTS,
  ...M_EVENTS,
  ...N_EVENTS,
  ...Y_EVENTS,
  ...SPECIAL_EVENTS,
]

export const EVENT_MAP: Record<string, EventDef> = Object.fromEntries(
  ALL_EVENTS.map((e) => [e.id, e]),
)

/* ---------- 日程表（固定事件按天生成） ---------- */

/** 各天开场自动生成的事件（通知/开局流程） */
export const DAILY_FIXED: Record<number, string[]> = {
  1: ['d01'],
  2: ['d02', 'd03'],
  3: ['d04', 'd05'],
  4: ['d06', 'd07'],
  7: ['notice-crackdown', 'notice-survival'],
}

/** 游艇派对开放日（每次开放1天，关闭3天；demo 12 天内共 3 次） */
export const PARTY_OPEN_DAYS = [4, 8, 12]

/** 都市插曲：第4天起每天1件，共9件恰好用完 */
export const INTERLUDE_START_DAY = 4

/* ---------- 事件池（按来源入口） ---------- */

/** 探索城市池 */
export const EXPLORE_POOL = ['h01', 'h02', 'm02a', 'n01a', 'n03a', 'n05a']
/** The Blind Eye 池 */
export const BAR_POOL = ['h03', 'h04', 'm01a', 'n02a', 'n04a']

/** 优先抽取（结算日 → 优先事件；若当天无对应入口抽取则顺延保留） */
export const PRIORITY_RULES: { day: number; eventId: string; via: 'explore' | 'bar' }[] = [
  { day: 5, eventId: 'n01a', via: 'explore' },
  { day: 7, eventId: 'n02a', via: 'bar' },
]

/** 第4天派对引导提示（写入通知流） */
export const PARTY_HINT_TEXT =
  '码头的人都在传：滨海游艇会今晚有一场私人聚会，来的都是些有头有脸的人物。有人低声说，那里能听到这座城市另一半的声音。'

/* ---------- 存活状态与地点解锁 ---------- */

/** 初始即解锁的地点 */
export const INITIAL_LOCATION_IDS = ['loc-community', 'loc-explore']
/** D05 完成后解锁的地点 */
export const D05_UNLOCK_LOCATION_IDS = ['loc-bar', 'loc-library', 'loc-blackmarket']
/** 全部地点（第4天正式运营时 6 个全部可见） */
export const ALL_LOCATION_IDS = [
  'loc-community',
  'loc-bar',
  'loc-yacht',
  'loc-library',
  'loc-blackmarket',
  'loc-explore',
]
