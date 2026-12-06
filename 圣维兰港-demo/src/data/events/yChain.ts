/* ============================================================
   圣维兰港 demo · 朱利安事件链（Y01—Y03）
   新规则：第二次实际参加游艇派对且判定成功 → 生成 Y01
   每阶段持续 1 天、处理 1 天；demo 12 天内节奏为
   第8天派对判定 → 第9天Y01 → 第10天Y02 → 第11天Y03
   ============================================================ */

import type { EventDef } from '../types'

export const Y_EVENTS: EventDef[] = [
  {
    id: 'y01',
    kind: 'pool',
    group: 'y',
    title: '一场无聊的游戏',
    locName: '滨海与新开发区 · 游艇',
    x: 63,
    y: 24,
    desc: [
      '再次来到游艇派对，你不再只是一个无人注意的陌生面孔。一个年轻男人独自站在桌球台旁，似乎对周围的谈话感到厌倦。',
      '他朝你晃了晃球杆："要不要来一局？反正今晚也没什么有意思的事。"',
      '他叫朱利安·莫罗。',
      '这场派对今晚结束后便会散场；朱利安不会特意等一个陌生人第二次来找他。',
    ],
    source: '游艇派对',
    duration: 1,
    expireText: '派对结束后朱利安便离开游艇，本次交谈机会关闭；不解锁 Y02。玩家须在后续符合条件的上层社交场合再次遇见他，才可重新触发初见机会。',
    processDays: 1,
    apCost: 1,
    slots: [
      { id: 'char', kind: 'char', name: '玩家', desc: '必须投入玩家本人，参加桌球或其他策略游戏。', state: 'required', charCount: 1, onlyPlayer: true, judgeRef: 'main' },
      { id: 'rumor', kind: 'rumor', name: '风声', desc: '投入一张风声卡（气势/眼色组合在此适用）。', state: 'optional' },
    ],
    judges: [
      {
        id: 'main',
        name: '一局游戏',
        desc: '魅力（靠气场和交际留下印象）/社交（谈笑间周旋）/智力（在牌局或策略游戏里较量），T=5（高门槛）。',
        routes: [
          { id: 'mo', name: '魅力路线', desc: '靠气场和风度让他眼前一亮。', attrs: ['魅力'], threshold: 5 },
          { id: 'she', name: '社交路线', desc: '在谈笑之间留下印象。', attrs: ['社交'], threshold: 5 },
          { id: 'int', name: '智力路线', desc: '在牌局与策略游戏里和他过招。', attrs: ['智力'], threshold: 5 },
        ],
      },
    ],
    successText:
      '你们打了几局球。朱利安显然不是为了输赢而来，时不时还故意打出一些出人意料的球路。他对你的反应比球技更感兴趣，结束时主动问起你是做什么的。\n"一家万事屋？听起来比今晚这群人的生意经有意思多了。"\n他没有继续追问，只说改天有空再聊。',
    failText:
      '这场球打得并不顺利。朱利安很快失去了兴趣，把球杆交还给侍者。\n"看来今晚还是没什么好玩的。"\n他没有表现出不快，只是转身回到人群中。你至少记住了他的名字。',
    rewards: { statuses: ['status-julian-interested'], unlockEvents: ['y02'] },
    failRewards: {},
    afterDone: 'remove',
    afterFail: 'remove',
  },

  {
    id: 'y02',
    kind: 'pool',
    group: 'y',
    title: '你那间小办公室',
    locName: '万事屋事务所',
    x: 40,
    y: 47,
    desc: [
      '朱利安真的找上门来了。他说自己只是好奇，想看看你那间小办公室究竟有什么特别。',
      '他对柜台、旧家具和墙上的委托记录都颇感兴趣，甚至主动问起最近遇到的几件怪事。',
      '朱利安只打算在今天来事务所坐坐，明天一早就要回到家族安排的行程里。',
    ],
    source: '前事件',
    duration: 1,
    expireText: '朱利安当天离开事务所后便恢复自己的安排；本次登门机会关闭，不解锁 Y03。后续若再次触发他的来访事件，可重新尝试。',
    processDays: 1,
    apCost: 1,
    slots: [
      { id: 'char', kind: 'char', name: '陪同', desc: '投入 1 名已招募人物卡，陪同朱利安熟悉事务所。', state: 'required', charCount: 1, judgeRef: 'main' },
      { id: 'rumor', kind: 'rumor', name: '风声', desc: '投入一张风声卡。', state: 'optional' },
    ],
    judges: [
      {
        id: 'main',
        name: '接待朱利安',
        desc: '让他在事务所里找到有意思的人和事（社交，T=3）。',
        routes: [
          { id: 'she', name: '社交路线', desc: '带他转一圈，让熟悉这里的人和他聊聊。', attrs: ['社交'], threshold: 3 },
        ],
      },
    ],
    successText:
      '你带朱利安在事务所里转了一圈，也让熟悉这里的人和他聊了聊。起初他还带着几分看热闹的心态，后来却开始认真追问每个人为什么愿意做这份工作。\n离开时，他说自己很久没有见过这么不一样的一群人了。\n"我想我还会再来。下次可别只让我坐在这里喝茶。"',
    failText:
      '朱利安在事务所待了没多久，便发现自己和这里的人似乎没什么共同话题。有人忙着手头的工作，有人不太愿意和陌生少爷闲聊。\n他倒没有生气，只是笑着说："看来我来得不是时候。"\n他离开时仍显得兴致不错，但暂时没有再留下来的意思。',
    rewards: { statuses: ['status-julian-familiar'], unlockEvents: ['y03'] },
    failRewards: {},
    afterDone: 'remove',
    afterFail: 'remove',
  },

  {
    id: 'y03',
    kind: 'pool',
    group: 'y',
    title: '算我一个',
    locName: '万事屋事务所',
    x: 40,
    y: 47,
    desc: [
      '朱利安又来了。这回他没有带着好奇四处打量，而是直接说自己最近实在太无聊了。',
      '家族聚会、私人宴会和那些一成不变的社交活动已经让他厌倦。相比之下，你每天遇到的人和事情都很有意思。',
      '"我不打算来这里打卡上班。不过，如果你不介意，我倒愿意抽些时间陪你们玩玩。需要帮忙的时候，也可以开口。"',
      '朱利安今晚就要离开圣维兰港一段时间；如果要加入，他希望现在就得到答复。',
    ],
    source: '前事件',
    duration: 1,
    expireText: '朱利安只打算在当天确认是否加入。若玩家没有正式接受，他便按原计划离开；不获得朱利安人物卡。本轮 Y03 结束，之后只能通过新的上层社交事件重新建立邀请机会。',
    processDays: 1,
    apCost: 1,
    slots: [
      { id: 'char', kind: 'char', name: '正式介绍', desc: '投入任意一名已招募的普通队员，向朱利安正式介绍团队成员；不进行属性判定。不放入人物卡=不接受加入。', state: 'optional', charCount: 1 },
    ],
    judges: [],
    successText:
      '你给朱利安留了一个位置。他没有签合同，也没有询问报酬，只是把外套搭在椅背上，像是已经决定把这里当成一个新的消遣去处。\n"别误会，我可不会每天来打卡。"\n他笑着环顾这间小办公室："不过，接下来要是有什么有意思的事，记得叫上我。"',
    failText:
      '你没有立刻答应。朱利安看了你一眼，倒也没有坚持。\n"没关系，我只是觉得这里挺有意思。"\n他把外套重新搭回肩上，约定以后有空再来。你们没有正式建立合作关系，但这位莫罗家的少爷显然还会出现在你的生活里。',
    rewards: { recruit: 'char-julian' },
    failRewards: {},
    afterDone: 'remove',
    afterFail: 'remove',
  },
]
