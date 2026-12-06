/* ============================================================
   圣维兰港 demo · 卡牌资源库
   依据：《事件池文档·第九章》与《卡牌资源系统设定》
   - 黑市装备 5 件（常驻，为人物 +单属性加骰）
   - 图书馆成长书 15 本 + 植物观察笔记（使用后消耗，永久+属性）
   - 特殊物品 3 件（空影瓶/夜班互助餐桌铜牌/蓝色临时床位牌）
   - 风声卡模板（五种组合 × A/B/C/D 四级；对组合两属性各 +1/+2/+3/+4 → 合计 +2/+4/+6/+8 骰）
   ============================================================ */

import type {
  CardLevel,
  EquipmentDef,
  GrowthItemDef,
  RumorCombo,
  RumorDef,
  SpecialItemDef,
} from './types'

/* ---------- 地下黑市：5 件固定装备 ---------- */

export const EQUIPMENTS: EquipmentDef[] = [
  {
    id: 'eq-gloves',
    name: '加固搬运手套',
    attr: '体魄',
    bonus: 2,
    price: 4,
    desc: '厚实的皮革掌面内衬着金属纤维，原本是给仓库工人使用的防护手套，后来被人改得更加结实。戴上它，搬动沉重的东西、抵挡冲击，都会变得容易一些。',
  },
  {
    id: 'eq-shoes',
    name: '静音跑鞋',
    attr: '敏捷',
    bonus: 2,
    price: 4,
    desc: '鞋底经过特殊改造，轻便、抓地力强，落地时几乎没有声音。鞋舌内侧还缝着一张早已褪色的旧标签，上面写着：别回头。',
  },
  {
    id: 'eq-cufflinks',
    name: '银蛇袖扣',
    attr: '魅力',
    bonus: 3,
    price: 8,
    desc: '一对做工精致的银质袖扣，蛇形纹路在灯光下泛着微光。它们不是什么昂贵的奢侈品，却足够让一身普通衣服显得别有用心。卖家坚持说，这东西曾属于一位很受欢迎的演员。',
  },
  {
    id: 'eq-pen',
    name: '镀金签名笔',
    attr: '社交',
    bonus: 3,
    price: 8,
    desc: '笔杆镀金，笔帽上刻着某个已经被磨掉的姓氏。它的价值不在于书写，而在于递出名片、签署文件或交换联系方式时，总能让人多看你一眼。',
  },
  {
    id: 'eq-monocular',
    name: '夜行者单筒镜',
    attr: '感知',
    bonus: 4,
    price: 12,
    desc: '一支老式黄铜单筒镜，镜片经过特殊处理，即使在昏暗环境下也能看清远处的细节。镜筒内壁刻着一行小字：你看见的，未必只有你自己。',
  },
]

/* ---------- 图书馆：15 本书 + 植物观察笔记 ---------- */

export const GROWTH_ITEMS: GrowthItemDef[] = [
  // 意志（1本）
  {
    id: 'book-will',
    name: '《在暴风雨中保持清醒》',
    attr: '意志',
    bonus: 2,
    desc: '一本关于极端环境下心理韧性的通俗读物。作者曾在海上漂流十七天，书中没有多少鼓舞人心的豪言壮语，只反复强调一件事：不要在最疲惫的时候替自己做决定。',
    origin: '密卡斯托大学图书馆',
  },
  // 智力（2本）
  {
    id: 'book-logic',
    name: '《给业余侦探的逻辑学》',
    attr: '智力',
    bonus: 1,
    desc: '从扑克牌、家庭争吵和街头骗局中讲解逻辑谬误。作者坚信，绝大多数谜题并不需要天才，只需要有人愿意把问题重新问一遍。',
    origin: '密卡斯托大学图书馆',
  },
  {
    id: 'book-impossible',
    name: '《一百种不可能的解释》',
    attr: '智力',
    bonus: 2,
    desc: '一本收录奇异自然现象、历史谜案与荒诞实验的冷门百科。每章先给出一个令人信服的错误答案，再一步步拆解它是如何骗过读者的。',
    origin: '密卡斯托大学图书馆',
  },
  // 感知（2本）
  {
    id: 'book-observer',
    name: '《观察者的笔记：城市里的细小声音》',
    attr: '感知',
    bonus: 1,
    desc: '记录水管的回响、旧楼的脚步声、鸟类的叫声和街道深处的机器轰鸣。作者认为，城市从未真正安静，只是大多数人已经习惯了忽略它。',
    origin: '密卡斯托大学图书馆',
  },
  {
    id: 'book-illusion',
    name: '《眼见未必为实：感官错觉研究》',
    attr: '感知',
    bonus: 2,
    desc: '一本图文并茂的认知科学读物，讲解视觉盲区、听觉错觉、注意力偏差与记忆重构。读完后，你开始意识到自己曾经错过多少显而易见的细节。',
    origin: '密卡斯托大学图书馆',
  },
  // 社交（3本）
  {
    id: 'book-talk',
    name: '《如何不让谈话提前结束》',
    attr: '社交',
    bonus: 1,
    desc: '一本轻松的社交指南，教你如何倾听、接话，以及在不知道说什么的时候体面地转移话题。',
    origin: '密卡斯托大学图书馆',
  },
  {
    id: 'book-banquet',
    name: '《宴会、酒桌与其他危险场合》',
    attr: '社交',
    bonus: 2,
    desc: '一位老派社交家的经验之谈。从如何记住陌生人的名字，到如何在一场争论中让双方都觉得自己赢了，内容实用得近乎可疑。',
    origin: '密卡斯托大学图书馆',
  },
  {
    id: 'book-crowd',
    name: '《人群中的隐形规则》',
    attr: '社交',
    bonus: 2,
    desc: '研究不同群体如何形成默契、等级与非正式秩序。书中指出，很多时候，决定一个人能否进入某个圈子的并不是邀请函，而是他是否知道什么时候该闭嘴。',
    origin: '密卡斯托大学图书馆',
  },
  // 敏捷（2本）
  {
    id: 'book-fencing',
    name: '《剑术家的步法》',
    attr: '敏捷',
    bonus: 1,
    desc: '一本老式击剑训练手册，详细讲解重心转移、步幅控制和快速变向。作者认为，真正的速度并非跑得更快，而是少做一次多余动作。',
    origin: '密卡斯托大学图书馆',
  },
  {
    id: 'book-rooftop',
    name: '《屋顶、栏杆与狭窄的出口》',
    attr: '敏捷',
    bonus: 2,
    desc: '一本关于城市攀爬、翻越和身体协调的另类运动读物。插图中的年轻人总是在栏杆、屋檐和消防梯之间穿梭，看起来不像是在锻炼，更像是在躲避什么。',
    origin: '密卡斯托大学图书馆',
  },
  // 体魄（3本）
  {
    id: 'book-office',
    name: '《办公室里的力量训练》',
    attr: '体魄',
    bonus: 1,
    desc: '一本面向久坐人群的基础锻炼指南。作者坚信，哪怕每天只有十五分钟，也比对着健身房会员卡忏悔要有效得多。',
    origin: '密卡斯托大学图书馆',
  },
  {
    id: 'book-wilderness',
    name: '《荒野生存：别让身体先投降》',
    attr: '体魄',
    bonus: 2,
    desc: '一本登山与野外生存手册，介绍负重行走、耐力训练、体温管理和伤病预防。作者曾独自在北方山地生活数月，文字朴实得像一份求生遗嘱。',
    origin: '密卡斯托大学图书馆',
  },
  {
    id: 'book-boxer',
    name: '《拳击手的第二回合》',
    attr: '体魄',
    bonus: 2,
    desc: '一位退役拳击手写给业余爱好者的训练笔记。它不教人如何打赢第一拳，而是教人如何在挨过第一拳之后，仍然站得起来。',
    origin: '密卡斯托大学图书馆',
  },
  // 魅力（2本）
  {
    id: 'book-mirror',
    name: '《镜子里的陌生人》',
    attr: '魅力',
    bonus: 1,
    desc: '一本关于仪态、着装与个人形象的随笔。作者认为，外表并不决定一个人的价值，但它往往决定别人愿意花多少时间认识你。',
    origin: '密卡斯托大学图书馆',
  },
  {
    id: 'book-stage',
    name: '《舞台中央：关于存在感的艺术》',
    attr: '魅力',
    bonus: 2,
    desc: '一位剧院演员的表演心得，讲述如何控制声音、眼神、停顿与肢体语言。书中有一句被反复引用的话：真正的主角不必总是说话，但所有人都会注意到他什么时候沉默。',
    origin: '密卡斯托大学图书馆',
  },
  // N05B 成长物品（非图书馆来源）
  {
    id: 'growth-plantnotes',
    name: '《圣维兰港植物观察笔记》',
    attr: '感知',
    bonus: 1,
    desc: '艾米多年整理的本地植物图鉴，记录植物习性、季节变化与观察笔记。使用后消耗，为一名人物永久增加感知+1。',
    origin: '艾米·布鲁克斯（N05B 奖励）',
  },
]

/* ---------- 特殊物品（3件） ---------- */

export const SPECIAL_ITEMS: SpecialItemDef[] = [
  {
    id: 'sp-shadowbottle',
    name: '《空影瓶》',
    desc: '原本用于装载影子的玻璃瓶，瓶壁内侧有擦不掉的暗色痕迹。',
    usage: '认识西蒙并开放其收购渠道后，可在地下黑市出售换取 8 资金。',
    sellPrice: 8,
    sellRequireStatus: 'status-met-simon',
  },
  {
    id: 'sp-brassbadge',
    name: '《夜班互助餐桌铜牌》',
    desc: '磨损的黄铜餐券，正面刻有"夜班互助餐桌"，背面印有每周聚餐时间。维修工在获得补偿后交给玩家。',
    usage: '在 The Blind Eye 事件《工友饭桌上的空位》（M01D）中投入并消耗，用于进入工友聚餐、初识玛拉·奎因。',
    consumeIn: 'm01d',
  },
  {
    id: 'sp-bedplate',
    name: '《蓝色临时床位牌》',
    desc: '蓝色塑料牌，印有"夜间互助站"和床位编号。住客在获得临时住所后交给玩家。',
    usage: '在移民社区事件《夜间互助站的登记窗口》（M02D）中投入并消耗，用于归还床位牌、初识陈安娜。',
    consumeIn: 'm02d',
  },
]

/* ---------- 风声卡模板 ---------- */

/** 五种风声组合的属性与用途 */
export const RUMOR_COMBOS: Record<RumorCombo, { attrs: [import('./types').AttrKey, import('./types').AttrKey]; usage: string }> = {
  气势: {
    attrs: ['体魄', '魅力'],
    usage: '凭借体格、气场与个人威势控制场面。',
  },
  警觉: {
    attrs: ['感知', '意志'],
    usage: '察觉异常、抵抗干扰并保持清醒。',
  },
  身手: {
    attrs: ['体魄', '敏捷'],
    usage: '灵活行动、快速反应和身体协调。',
  },
  门道: {
    attrs: ['社交', '智力'],
    usage: '熟悉人情、规则与办事方法，找到解决问题的门路。',
  },
  眼色: {
    attrs: ['感知', '社交'],
    usage: '察言观色，读懂他人态度与现场气氛。',
  },
}

/** 等级 → 对组合两属性各加的数值（合计 +2/+4/+6/+8 骰） */
export const RUMOR_LEVEL_BONUS: Record<CardLevel, number> = { D: 1, C: 2, B: 3, A: 4 }

/** 生成某一组合某一级别的风声卡模板 id */
export function rumorId(combo: RumorCombo, level: CardLevel): string {
  return `rumor-${combo}-${level}`
}

/** 全部风声模板（5组合×4级=20） */
export const RUMOR_DEFS: RumorDef[] = Object.keys(RUMOR_COMBOS).flatMap((combo) =>
  (['A', 'B', 'C', 'D'] as CardLevel[]).map((level) => ({
    id: rumorId(combo as RumorCombo, level),
    combo: combo as RumorCombo,
    level,
    attrs: RUMOR_COMBOS[combo as RumorCombo].attrs,
    usage: RUMOR_COMBOS[combo as RumorCombo].usage,
  })),
)

/* ---------- 索引 ---------- */

export const EQUIPMENT_MAP: Record<string, EquipmentDef> = Object.fromEntries(
  EQUIPMENTS.map((e) => [e.id, e]),
)
export const GROWTH_MAP: Record<string, GrowthItemDef> = Object.fromEntries(
  GROWTH_ITEMS.map((g) => [g.id, g]),
)
export const SPECIAL_MAP: Record<string, SpecialItemDef> = Object.fromEntries(
  SPECIAL_ITEMS.map((s) => [s.id, s]),
)
