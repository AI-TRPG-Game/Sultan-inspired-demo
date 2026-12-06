/* ============================================================
   圣维兰港 demo · 六个常驻地点（第4天正式运营全部解锁）
   依据：《事件池文档》第二章 + 第八章
   - 移民社区：体魄+社交 T3，四档 5/2/1/0 资金
   - The Blind Eye：社交+魅力 T3，消耗1资金，四档 B/C/D级风声卡
   - 游艇派对：社交+魅力 T5，4资金，开放日第4/8/12天（demo内3次）
     新规则：第一次参加固定"未留下印象"+社交+1；第二次起判定，成功触发Y01
   - 图书馆：1资金，无判定，必得1本随机成长书
   - 地下黑市：不占AP无判定，装备买卖
   - 探索城市：体魄+感知 T3，抽取池事件；昨日成功今日必败
   ============================================================ */

import type { EventDef } from '../types'

export const LOCATION_EVENTS: EventDef[] = [
  /* ---------- 移民社区 ---------- */
  {
    id: 'loc-community',
    kind: 'location',
    title: '移民社区',
    locName: '移民旧城区',
    x: 30,
    y: 60,
    desc: [
      '这里聚集着来自不同地方的人。有人在附近开店，有人租住在拥挤的公寓里，也有人每天换一份临时工作，只求按时付清房租。许多麻烦并不会被正式地称作委托：一件找不到的东西、一场邻里争执、一份没人愿意接手的差事，都可能成为你和这里的人认识的理由。你可以亲自上门，也可以派遣熟悉街区的人手，在居民之间寻找工作与消息。',
    ],
    source: 'fixed',
    duration: null,
    processDays: 1,
    apCost: 1,
    slots: [
      { id: 'char', kind: 'char', name: '社区联络人', desc: '投入 1-2 名人物，在街区拜访居民、商户和熟人，寻找当日可以承接的差事。', state: 'required', charCount: 2 },
      { id: 'rumor', kind: 'rumor', name: '风声', desc: '投入一张风声卡，为对应属性判定加骰。', state: 'optional' },
    ],
    judges: [
      {
        id: 'main',
        name: '街区差事',
        desc: '判定属性：体魄 + 社交，T=3（早期标准）。具体属性由抽中的委托决定。',
        routes: [
          { id: 'combo', name: '体魄+社交', desc: '在街区找差事、搬货跑腿、和居民打交道。', attrs: ['体魄', '社交'], threshold: 3 },
        ],
      },
    ],
    outcomes: {
      great: {
        text: '你在街区里大显身手。不仅接下了几份报酬丰厚的差事，还顺手帮几位老人修好了漏水的屋顶。临走时，居民们塞给你不少酬谢，甚至有人主动提出以后有好事先找你。',
        rewards: { funds: 5 },
      },
      success: {
        text: '你在街区里忙活了一阵。有人请你帮忙搬了几箱货，有人托你跑了一趟腿。事情都不大，报酬也算不上丰厚，但至少这一天没有白费。临走时，几位居民已经记住了你的店名。',
        rewards: { funds: 2 },
      },
      bare: {
        text: '你在街区里转了大半天，勉强谈成了一两件小差事。有人临时改变主意，有人嫌报酬太低，但你还是靠着耐心和体力挣到了一点辛苦钱。',
        rewards: { funds: 1 },
      },
      fail: {
        text: '你在街区里转了大半天，却没能谈成一件像样的差事。有人临时改变主意，有人客气地说改天再联系。等你回到店里，天色已经暗了下来，今天终究没能挣到钱。',
        rewards: {},
      },
    },
    rewards: { funds: 2 },
    failRewards: {},
    afterDone: 'keep',
    afterFail: 'keep',
  },

  /* ---------- The Blind Eye ---------- */
  {
    id: 'loc-bar',
    kind: 'location',
    title: 'The Blind Eye',
    locName: '老城商业区 · 酒吧',
    x: 55,
    y: 68,
    desc: [
      '一家开了很多年的老酒吧，门脸不显眼，里面却总有不同的人进进出出。夜班工人、出租车司机、音乐人、记者、旧货商和不愿留下姓名的客人，都可能在这里喝上一杯。酒保不太关心客人为什么来，只要他们不把麻烦闹到店外就好。闲谈、抱怨和吹嘘常常混在一起；有时，一句不起眼的话，比一整份正式委托更值得留意。你可以在这里打探消息，也可以认识一些不那么容易出现在白天的人。',
    ],
    source: 'fixed',
    duration: null,
    processDays: 1,
    apCost: 1,
    slots: [
      { id: 'char', kind: 'char', name: '酒吧访客', desc: '投入 1 名人物，支付 1 资金酒水交际费，打探消息、观察来客。', state: 'required', charCount: 1 },
      { id: 'fund', kind: 'fund', name: '酒水交际费', desc: '1 资金：支付少量酒水和交际费用。', state: 'required', fundAmount: 1 },
      { id: 'rumor', kind: 'rumor', name: '风声', desc: '投入一张风声卡（门道/眼色等社交向组合在此很常用）。', state: 'optional' },
    ],
    judges: [
      {
        id: 'main',
        name: '打探消息',
        desc: '常见判定方向：社交+魅力（T=3）。具体事件可另行指定。',
        routes: [
          { id: 'combo', name: '社交+魅力', desc: '请人喝几杯、聊几句，从酒杯边缘漏出的风声里打探消息。', attrs: ['社交', '魅力'], threshold: 3 },
        ],
      },
    ],
    outcomes: {
      great: {
        text: '你不仅请人喝了几杯，还巧妙地引导了几场关键对话。离开时，你不仅脑子里多了几条极具价值的消息，还从一位醉醺醺的掮客手里拿到了一张写着特殊门路的风声卡。',
        rewards: { grantCards: ['rumor:random:B'] },
      },
      success: {
        text: '酒吧里的灯光昏暗，音乐声盖过了大半谈话。你请人喝了几杯，听了几段真假难辨的故事，也顺手替人解决了一点小麻烦。离开时，你脑子里多了几条值得留意的消息，并收到了一张有用的风声卡。',
        rewards: { grantCards: ['rumor:random:C'] },
      },
      bare: {
        text: '你在吧台边坐了很久，话题勉强接上了几句。虽然没打听到什么核心消息，但酒保看你顺眼，临走时塞给你一张不知从哪听来的小道消息风声卡。',
        rewards: { grantCards: ['rumor:random:D'] },
      },
      fail: {
        text: '你在吧台边坐了很久，话题却始终没能接上。有人把你当成推销员，有人只顾着和熟人聊天。酒钱照付，消息却没打听到多少。',
        rewards: {},
      },
    },
    rewards: { grantCards: ['rumor:random:C'] },
    failRewards: {},
    afterDone: 'keep',
    afterFail: 'keep',
  },

  /* ---------- 游艇派对 ---------- */
  {
    id: 'loc-yacht',
    kind: 'location',
    title: '滨海游艇会',
    locName: '滨海与新开发区',
    x: 63,
    y: 24,
    desc: [
      '圣维兰港的上层人士喜欢在海面上举办私人聚会。游艇、香槟、音乐和看似随意的谈话，把财富与身份变成一种不必明说的门槛。你花钱买到的只是登船资格，未必有人记得你的名字。这里的人似乎总在谈论生意、旅行和某个不在场的朋友；真正有价值的消息，通常藏在客套话之后。派对只持续一个晚上，随后游艇便会驶离，直到三天后才再次发出邀请。你可以亲自参加，也可以借助合适的同伴，在这群人面前留下印象。',
      '（开放日：第 4、8、12 天。入场费 4 资金，必须投入玩家本人，可再选一名同伴。）',
    ],
    source: 'fixed',
    duration: null,
    processDays: 1,
    apCost: 1,
    slots: [
      { id: 'char', kind: 'char', name: '派对宾客', desc: '必须投入玩家本人；可选投入一名适合社交或具有特殊特长的人物。', state: 'required', charCount: 2, onlyPlayer: true },
      { id: 'fund', kind: 'fund', name: '入场费', desc: '4 资金：较高的登船费用。', state: 'required', fundAmount: 4 },
      { id: 'rumor', kind: 'rumor', name: '风声', desc: '投入一张风声卡（气势/眼色等社交向组合在此适用）。', state: 'optional' },
    ],
    judges: [
      {
        id: 'main',
        name: '宴会交际',
        desc: '判定属性：社交 + 魅力（门槛比酒吧高），T=5。第一次参加为固定体验，不判定。',
        routes: [
          { id: 'combo', name: '社交+魅力', desc: '在甲板与宴会厅之间周旋，给宾客们留下印象。', attrs: ['社交', '魅力'], threshold: 5 },
        ],
      },
    ],
    /* 派对结果文本按参加次数由 store 驱动（第一次固定 / 第二次起判定） */
    outcomes: {
      /* 第一次参加（固定）：未留下印象 */
      success: {
        text: '这里的一切显得这么华美诱人。衣冠堂堂的男男女女在宴会上来来往往，谈天说笑。你试图挤进几位老爷夫人们的对话，但平平无奇的你没有给他们留下任何印象。幸好，你至少在这里锻炼到了些许察言观色、阿谀奉承的技巧。',
        rewards: { attrGrowth: { attr: '社交', bonus: 1, target: 'player' } },
      },
      /* 第二次起判定成功：引起朱利安注意，触发 Y01 */
      great: {
        text: '在一片酒杯的碰撞声中，你如同孔雀开屏般展示自己逗人开心的才能。终于，在你的不懈努力下，一位有钱的老爷对你起了兴趣。只是向你举杯的并不是一位老爷，而是一位看起来比其他宾客年轻得多的男人。他似乎已经观察你一阵子了。',
        rewards: { unlockEvents: ['y01'] },
      },
      /* 第二次起判定失败：未满足触发条件 */
      fail: {
        text: '你依旧努力寻找能插上话的机会，但今晚的宾客似乎各有圈子。几次交谈都停留在客套寒暄，没人表现出进一步结识你的意思。你带着一身香水味和些许疲惫离开游艇。这样的场合，看来还得再来几次。',
        rewards: {},
      },
    },
    rewards: { attrGrowth: { attr: '社交', bonus: 1, target: 'player' } },
    failRewards: {},
    afterDone: 'keep',
    afterFail: 'keep',
  },

  /* ---------- 密卡斯托大学图书馆 ---------- */
  {
    id: 'loc-library',
    kind: 'location',
    title: '密卡斯托大学图书馆',
    locName: '大学与医疗区',
    x: 71,
    y: 44,
    desc: [
      '密卡斯托大学图书馆向市民开放。宽敞的阅览室里，学生、研究者和附近居民各自埋头于不同的事情。除了教科书和学术期刊，这里也收藏着本地报刊、旧档案和一些不太受学界重视的城市传闻读物。书架之间偶尔能听见关于某篇论文、某位教授或某个奇怪案例的讨论。若愿意花时间坐下来读一读，或许能从中找到一些原本没有注意过的东西。',
    ],
    source: 'fixed',
    duration: null,
    processDays: 1,
    apCost: 1,
    slots: [
      { id: 'char', kind: 'char', name: '读者', desc: '投入 1 名人物，在阅览室坐上一天，寻找值得带走的书。', state: 'required', charCount: 1 },
      { id: 'fund', kind: 'fund', name: '借阅费', desc: '1 资金：固定的阅览、资料使用与复印费用。', state: 'required', fundAmount: 1 },
    ],
    judges: [],
    successText:
      '你在阅览室里坐了整整一天。起初只是随手翻看几本书，后来却被其中某个章节吸引，顺着注释又找到了几份相关资料。闭馆时，你终于合上书本，脑海里留下了一些值得反复琢磨的东西，并带走了一本对自己极有帮助的书籍。',
    rewards: { grantCards: ['book:random'] },
    afterDone: 'keep',
    afterFail: 'keep',
  },

  /* ---------- 地下黑市 ---------- */
  {
    id: 'loc-blackmarket',
    kind: 'location',
    title: '地下黑市',
    locName: '旧货铺后巷',
    x: 38,
    y: 74,
    desc: [
      '这不是一间会在地图上标出地址的商店。入口藏在旧货铺、仓库和几条不起眼的巷子之间，偶尔还会换地方。来这里的人不太问东西从哪里来，也不太关心买家打算拿它做什么。货架上有普通装备、来路不明的收藏品，以及一些最好先问清楚用途再碰的东西。交易讲究现货和现金，卖家未必愿意解释太多。',
      '（不消耗行动点、不占用人物。可购买库存装备；持有特殊物品时可出售。）',
    ],
    source: 'fixed',
    duration: null,
    processDays: 0,
    apCost: 0,
    slots: [],
    judges: [],
    successText: '交易很快完成。卖家清点现金，你检查货物，双方都没有多问不该问的问题。这里的东西未必便宜，但至少不用向任何人解释自己为什么需要它。',
    rewards: {},
    afterDone: 'keep',
    afterFail: 'keep',
  },

  /* ---------- 探索城市 ---------- */
  {
    id: 'loc-explore',
    kind: 'location',
    title: '探索城市',
    locName: '全城漫游',
    x: 50,
    y: 55,
    desc: [
      '圣维兰港并不只有地图上标出的街道和建筑。住宅区背后有不常有人经过的巷子，商业街的招牌下藏着老旧入口，港区和铁路沿线也有一些渐渐被人遗忘的地方。你可以在这里随意走走，留意那些不太寻常的细节，或许会碰上一个需要帮忙的人，也可能偶然发现一件无法用常理解释的事情。城市每天都在变化，不是每次出门都会有所收获。',
    ],
    source: 'fixed',
    duration: null,
    processDays: 1,
    apCost: 1,
    slots: [
      { id: 'char', kind: 'char', name: '外出探索者', desc: '投入 1 名人物，在城市中随意走走，留意细节。感知可帮助发现细节。', state: 'required', charCount: 1 },
      { id: 'rumor', kind: 'rumor', name: '风声', desc: '投入一张风声卡（警觉等感知向组合在此适用）。', state: 'optional' },
    ],
    judges: [
      {
        id: 'main',
        name: '城市漫步',
        desc: '判定属性：体魄 + 感知，T=3。特殊：若昨日成功发现事件，今日必定失败。',
        routes: [
          { id: 'combo', name: '体魄+感知', desc: '走街串巷，留意那些不太寻常的角落。', attrs: ['体魄', '感知'], threshold: 3 },
        ],
      },
    ],
    outcomes: {
      great: {
        text: '你在城市里走了很久。车流、人声、店铺招牌和远处港口的汽笛交织在一起。大多数街道都和昨天没有区别，但总有一些不起眼的角落，会让你忍不住多看一眼。今天，你确实发现了一件值得带回事务所仔细处理的事。',
        rewards: {},
      },
      success: {
        text: '你在城市里走了很久。车流、人声、店铺招牌和远处港口的汽笛交织在一起。大多数街道都和昨天没有区别，但总有一些不起眼的角落，会让你忍不住多看一眼。今天，你确实发现了一件值得带回事务所仔细处理的事。',
        rewards: {},
      },
      bare: {
        text: '你沿着几条街道走了很久，经过便利店、旧货铺和港区外围，也向几个路人打听了些消息。圣维兰港依旧热闹，偶尔也有些古怪传闻，但今天没有哪件事真正值得你停下脚步。',
        rewards: {},
      },
      fail: {
        text: '你沿着几条街道走了很久，经过便利店、旧货铺和港区外围，也向几个路人打听了些消息。圣维兰港依旧热闹，偶尔也有些古怪传闻，但今天没有哪件事真正值得你停下脚步。看来不是每次出门都能碰上奇遇。',
        rewards: {},
      },
    },
    rewards: {},
    failRewards: {},
    afterDone: 'keep',
    afterFail: 'keep',
  },
]
