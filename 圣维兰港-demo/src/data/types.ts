/* ============================================================
   圣维兰港 demo · 数据类型定义（v2 数据层）
   依据：《核心设定与机制文档》六份设定文档
   判定规则：骰池 N=Σ属性+加骰，p=50%，H≥T
   四档：大成功(H≥T+3) 成功(T≤H≤T+2) 勉强成功(T-2≤H≤T-1) 失败(H≤T-3)
   ============================================================ */

/* ---------- 基础 ---------- */

/** 七项基础属性（顺序统一：体魄/敏捷/魅力/社交/智力/感知/意志） */
export type AttrKey = '体魄' | '敏捷' | '魅力' | '社交' | '智力' | '感知' | '意志'

export const ATTR_KEYS: AttrKey[] = ['体魄', '敏捷', '魅力', '社交', '智力', '感知', '意志']

export type Attrs = Record<AttrKey, number>

/** 判定四档 */
export type JudgeGrade = 'great' | 'success' | 'bare' | 'fail'

/** 风声卡五种属性组合 */
export type RumorCombo = '气势' | '警觉' | '身手' | '门道' | '眼色'

/** 风声/装备等级 */
export type CardLevel = 'A' | 'B' | 'C' | 'D'

/* ---------- 人物 ---------- */

/**
 * 人物定义。
 * - playable=true 的 6 人会制成手牌人物卡（玩家/米哈伊尔/克莱尔/杰克/奥利弗/朱利安）；
 * - 其余 16 人仅作为事件中的登场角色与档案展示，不制卡。
 */
export interface CharacterDef {
  id: string
  /** 简短称呼（手牌区仅展示姓名+形象） */
  name: string
  /** 完整姓名 */
  fullName: string
  /** 职业定位（副标题） */
  subtitle: string
  /** 身份标签 */
  tags: string[]
  /** 基础描述全文 */
  desc: string
  /** 七属性（demo 阶段暂无技能） */
  attrs: Attrs
  hp: number
  san: number
  /** 是否制成人物卡（手牌可派遣） */
  playable: boolean
  /** 特殊成员：不占行动点、不可日常派遣（朱利安） */
  specialMember?: boolean
  /** 头像占位标识 */
  portrait?: string
  /** 初始装备 id 列表（demo 初始无装备，装备从黑市购买） */
  equipment?: string[]
}

/* ---------- 卡牌 ---------- */

/** 卡牌大类（七类资源） */
export type CardKind =
  | 'fund' // 资金（数值，常驻显示）
  | 'character' // 人物卡
  | 'equipment' // 装备卡（常驻）
  | 'rumor' // 风声卡（一次性）
  | 'special' // 特殊物品卡
  | 'growth' // 成长物品（书籍/唱片/手稿，使用后消耗）

/** 装备卡（黑市5件）：为一名人物常驻 +单属性（转为加骰） */
export interface EquipmentDef {
  id: string
  name: string
  /** 装备加骰对应的属性（每级+骰：D+1/C+2/B+3/A+4；本批为固定+2/+3/+4） */
  attr: AttrKey
  /** 加骰数 */
  bonus: number
  price: number
  desc: string
}

/** 成长物品（图书馆15本书+植物笔记）：使用后消耗，为一名人物永久+属性 */
export interface GrowthItemDef {
  id: string
  name: string
  /** 使用后永久增加的属性 */
  attr: AttrKey
  /** 增加值（1 或 2） */
  bonus: number
  desc: string
  /** 来源说明 */
  origin?: string
}

/** 特殊物品卡（空影瓶/铜牌/床位牌） */
export interface SpecialItemDef {
  id: string
  name: string
  desc: string
  /** 用途说明 */
  usage: string
  /** 是否可出售（黑市收购） */
  sellPrice?: number
  /** 出售前置状态（如"已初识西蒙"） */
  sellRequireStatus?: string
  /** 在哪个事件中消耗（M01D/M02D） */
  consumeIn?: string
}

/** 风声卡定义（五种组合 × 四级；按等级对组合两属性各加 +1/+2/+3/+4 → 合计+2/+4/+6/+8骰） */
export interface RumorDef {
  id: string
  /** 组合名 */
  combo: RumorCombo
  /** 等级 */
  level: CardLevel
  /** 组合两属性 */
  attrs: [AttrKey, AttrKey]
  /** 用途概括 */
  usage: string
}

/** 手牌中的卡实例（运行期由模板实例化；id 唯一） */
export interface HandCard {
  /** 实例 id（card-<seq>） */
  id: string
  kind: CardKind
  /** 所在手牌行（0-3；新卡按类型默认，玩家可自由跨行调整） */
  row?: number
  name: string
  subtitle: string
  /** 模板 id（装备/成长/特殊/风声的库 id；人物为人物 id） */
  defId?: string
  portrait?: string
  /** 风声 */
  combo?: [AttrKey, AttrKey]
  comboName?: RumorCombo
  level?: CardLevel
  /** 描述（详情弹窗） */
  desc?: string
  /** 用途说明（特殊物品） */
  usage?: string
  /** 成长物品：使用后为人物永久加成 */
  growth?: { attr: AttrKey; bonus: number }
  /** 装备：加骰 */
  equipBonus?: { attr: AttrKey; bonus: number }
  /** 特殊物品：出售价/消耗事件 */
  sellPrice?: number
  sellRequireStatus?: string
  consumeIn?: string
}

/* ---------- 奖励与效果 ---------- */

/** 三项声望 */
export interface RepDelta {
  street?: number
  weird?: number
  fame?: number
}

/** 事件结算的实际反馈 */
export interface Rewards {
  /** 资金变化（正=获得，负=消耗） */
  funds?: number
  rep?: RepDelta
  /** 发放的卡（模板 id） */
  grantCards?: string[]
  /** 招募人物 */
  recruit?: string
  /** 解锁的状态标记（初识XX/地点功能等） */
  statuses?: string[]
  /** 移除的状态标记 */
  removeStatuses?: string[]
  /** 对参与人物的状态变化（HP/SAN，负值） */
  hpDelta?: number
  sanDelta?: number
  /** 属性永久成长（派对社交+1等；appliedTo=all 全体参与者或事件指定者） */
  attrGrowth?: { attr: AttrKey; bonus: number; target: 'all' | 'player' | 'actor' }
  /** 后续解锁的事件 id */
  unlockEvents?: string[]
}

/** 单档位结算结果 */
export interface GradeOutcome {
  /** 该档位专属叙事（覆盖默认成功/失败文本） */
  text?: string
  rewards: Rewards
}

/* ---------- 判定 ---------- */

/**
 * 判定路线：玩家在事件处理台手选一条（如 H02 感知路线/敏捷路线）。
 * 每条路线声明骰池属性（1-2项）与阈值 T；不同路线可有不同奖励文本。
 */
export interface JudgeRoute {
  id: string
  /** 路线名（如"感知路线"） */
  name: string
  /** 路线说明（处理方式一句话） */
  desc: string
  /** 骰池属性（1-2 项；单项=单属性判定） */
  attrs: AttrKey[]
  /** 目标成功数 T */
  threshold: number
  /** 自动成功（不掷骰，直接按成功结算；资金直购等） */
  autoSuccess?: boolean
  /** 该路线需先投入的资金（H01 直接购买 3 资金等） */
  requiresFund?: number
  /** 该路线仅限指定人物（M01C 杰克/米哈伊尔专属路线） */
  requireChar?: string
  /** 该路线成功叙事（覆盖事件默认成功文本） */
  successText?: string
  /** 该路线失败叙事 */
  failText?: string
  /** 该路线专属成功奖励（覆盖默认） */
  successRewards?: Rewards
  /** 该路线失败效果（覆盖默认） */
  failRewards?: Rewards
}

/** 判定槽：一个事件 1~2 槽；每槽绑 1 名人物 + 1 条手选路线 */
export interface JudgeSlot {
  id: string
  /** 槽位名（如"固定岸上的绞盘"） */
  name: string
  /** 槽位说明 */
  desc: string
  /** 可选判定路线（玩家选其一） */
  routes: JudgeRoute[]
}

/* ---------- 卡槽 ---------- */

export type SlotKind = 'char' | 'rumor' | 'fund' | 'special'

/** 事件处理台的卡槽定义 */
export interface SlotDef {
  id: string
  kind: SlotKind
  /** 槽位名（如"社区联络人"） */
  name: string
  /** 槽位说明（玩家可见的处理方式描述） */
  desc: string
  /** required=必须 / optional=可选 / none=无此槽 */
  state: 'required' | 'optional' | 'none'
  /** 人物槽人数（1 或 2） */
  charCount?: number
  /** 资金槽数额 */
  fundAmount?: number
  /** 资金/特殊物品槽的替代说明（资金或人物二选一等） */
  note?: string
  /** 该人物槽绑定的判定槽 id（多人分工事件） */
  judgeRef?: string
  /** 仅玩家本人可投入（D01/D03/D05/Y01） */
  onlyPlayer?: boolean
  /** 互斥选择组：同组槽位恰好放置一张卡 = 作出选择（如 D01 的 A/B） */
  exclusiveGroup?: string
}

/* ---------- 事件 ---------- */

/** 事件类型：通知(0AP) / 常驻地点 / 可抽取池事件 / 物品接触事件 */
export type EventKind = 'notice' | 'location' | 'pool' | 'contact'

/** 事件来源入口 */
export type EventSource = 'fixed' | '探索城市' | 'The Blind Eye' | '移民社区' | '前事件' | '游艇派对'

export interface EventDef {
  id: string
  kind: EventKind
  title: string
  /** 所属地点名（地图定位/节点显示） */
  locName: string
  /** 地图坐标（百分比；地点事件固定，池事件随机落点） */
  x: number
  y: number
  /** 基础描述全文（玩家打开事件看到的叙事，多段） */
  desc: string[]
  /** 来源 */
  source: EventSource
  /** 持续时间（天，未处理时倒计时）；null=无自然过期 */
  duration: number | null
  /** 过期结果叙事 */
  expireText?: string
  /** 过期效果 */
  expireEffects?: Rewards
  /** 处理时间（天） */
  processDays: number
  /** 消耗行动点（0=通知/黑市；1=常规） */
  apCost: 0 | 1
  /** 卡槽定义 */
  slots: SlotDef[]
  /** 判定槽（空=无判定：固定流程/物品消耗事件） */
  judges: JudgeSlot[]
  /** 默认成功叙事（未写四档时，success/great 共用；路线可覆盖） */
  successText?: string
  /** 默认失败叙事 */
  failText?: string
  /** 四档专属结算（地点用四档；池事件可只写部分档位覆盖） */
  outcomes?: Partial<Record<JudgeGrade, GradeOutcome>>
  /** 成功默认反馈 */
  rewards: Rewards
  /** 失败默认反馈 */
  failRewards?: Rewards
  /** 处理完毕后事件去留 */
  afterDone: 'remove' | 'keep'
  /** 失败后去留（默认保留） */
  afterFail: 'remove' | 'keep'
  /** 章节标记（开局D系列/池事件/特殊） */
  group?: string
  /** 多槽判定组合方式：and=全过才成功（默认）；or=任一通过即成功（H01） */
  combine?: 'and' | 'or'
}

/* ---------- 都市插曲（0天即时事件） ---------- */

export interface InterludeOption {
  id: string
  /** 选项文本 */
  text: string
  /** 选择后叙事 */
  resultText: string
  rewards: Rewards
}

export interface InterludeDef {
  id: string
  title: string
  /** 情境描述 */
  desc: string
  options: InterludeOption[]
}

/* ---------- 游艇派对（特殊地点，参加次数驱动文本） ---------- */

export interface PartyOutcomeDef {
  /** 第一次参加：固定"未留下印象"文本 */
  firstText: string
  /** 第二次起判定成功文本（触发朱利安注意） */
  successText: string
  /** 第二次起判定失败文本 */
  failText: string
}

/* ---------- 运行期事件实例 ---------- */

export type EventStatus = 'open' | 'processing' | 'done' | 'expired'

/** 地图/待处理列表中的事件实例 */
export interface EventInstance {
  /** 实例 id（ev-<seq>） */
  id: string
  defId: string
  status: EventStatus
  /** 剩余持续时间（未处理时倒计时；生成日不扣减） */
  remainDays: number | null
  /** 处理剩余天数（processing 时倒扣） */
  processRemain: number | null
  /** 投入的人物实例 id */
  assignedChars: string[]
  /** 投入的其它卡实例 id */
  assignedCards: string[]
  /** 已锁定的资金 */
  fundSpent: number | null
  /** 选定的判定路线（slotId->routeId） */
  chosenRoutes: Record<string, string>
  /** 风声重投标记 */
  rumorRerollUsed: boolean
}
