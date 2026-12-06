/* ============================================================
   圣维兰港 demo · 五组常规人物事件（N01A/B—N05A/B）
   持续时间均 3 天、处理均 1 天
   A 事件无前置；B 事件由 A 成功后延迟 1 天出现
   ============================================================ */

import type { EventDef } from '../types'

export const N_EVENTS: EventDef[] = [
  /* ---------- 杰克 N01A/N01B ---------- */
  {
    id: 'n01a',
    kind: 'pool',
    group: 'n01',
    title: '搬运工的午休',
    locName: '移民旧城区 · 街边斜坡',
    x: 36,
    y: 55,
    desc: [
      '一辆装满货物的手推车卡在街边斜坡上。车主一个人推不动，路过的人却都赶着自己的事。一个刚下夜班的港口工人停了下来，挽起袖子准备帮忙。',
      '他看起来已经很疲惫，说话时却仍带着笑。',
      '车主说，货物必须在三天内搬进店里；那名工人也只会在这几天的午休时段经过这里。',
    ],
    source: '探索城市',
    duration: 3,
    expireText: '三天内未能帮忙，车主会另请人手，杰克也要回港口上班；事件结束，不记录初识状态，不解锁 N01B。',
    processDays: 1,
    apCost: 1,
    slots: [
      { id: 'char', kind: 'char', name: '协助搬运', desc: '投入 1 名人物帮忙推车、搬货。', state: 'required', charCount: 1, judgeRef: 'main' },
      { id: 'rumor', kind: 'rumor', name: '风声', desc: '投入一张风声卡（身手/气势组合在此适用）。', state: 'optional' },
    ],
    judges: [
      {
        id: 'main',
        name: '帮忙推车',
        desc: '体魄 2 及以上即可胜任；也可以靠社交招呼路人搭把手。',
        routes: [
          { id: 'phys', name: '体魄路线', desc: '直接搭手，把车推过斜坡（体魄 2 及以上即可）。', attrs: ['体魄'], threshold: 2 },
          { id: 'she', name: '社交路线', desc: '招呼附近的人一起搭把手。', attrs: ['社交'], threshold: 3 },
        ],
      },
    ],
    successText:
      '你们一起把手推车推过斜坡。那名工人顺手又帮车主把货物搬进店里，直到最后一箱放稳，才拍了拍手上的灰。\n他自称杰克·莫里森，是港口的装卸工。车主想塞给他一点钱，他却只拿了一瓶水，笑着说："下回碰见别人推不动的时候，搭把手就行。"\n你们互相留了联系方式。',
    failText:
      '手推车在斜坡上又滑了回来，几箱货物摔在地上。杰克赶紧上前扶住车，却还是没能避免货物受损。\n他没有责怪你，只是帮车主把东西重新收拾好。等你离开时，他已经继续赶去上班了。',
    rewards: { rep: { street: 1 }, statuses: ['status-met-jack'], unlockEvents: ['n01b'] },
    failRewards: {},
    afterDone: 'remove',
    afterFail: 'remove',
  },
  {
    id: 'n01b',
    kind: 'pool',
    group: 'n01',
    title: '今晚有空吗',
    locName: '万事屋事务所',
    x: 40,
    y: 47,
    desc: [
      '第二天，杰克来到事务所。他有个工友最近要搬家，东西不多，但身体不太好，实在搬不动。他想请万事屋帮个忙，报酬不高，却希望事情能尽快办妥。忙完之后，他又问起事务所最近是不是缺人。',
      '杰克说，工友已经约好三天内搬家；如果错过这次，他就只能另找搬运的人手。',
    ],
    source: '前事件',
    duration: 3,
    expireText: '三天内未能完成搬家，工友会另找搬运帮手，杰克随后接下新的夜班；事件结束，不获得资金或杰克人物卡。',
    processDays: 1,
    apCost: 1,
    slots: [
      { id: 'char', kind: 'char', name: '协助搬家', desc: '投入 1 名人物协助搬家。', state: 'required', charCount: 1, judgeRef: 'main' },
      { id: 'rumor', kind: 'rumor', name: '风声', desc: '投入一张风声卡（身手组合在此适用）。', state: 'optional' },
    ],
    judges: [
      {
        id: 'main',
        name: '搬家',
        desc: '体魄（协助搬运家具和箱子）或敏捷（拆卸、装箱和搬运易碎物品），T=3。',
        routes: [
          { id: 'phys', name: '体魄路线', desc: '扛最沉的家具，走最稳的路。', attrs: ['体魄'], threshold: 3 },
          { id: 'agi', name: '敏捷路线', desc: '拆装、装箱，易碎品一件不碎。', attrs: ['敏捷'], threshold: 3 },
        ],
      },
    ],
    successText:
      '搬家比预想中顺利。杰克一边扛着沉重的箱子，一边和屋主聊着港口的趣事，直到最后一件家具摆好，屋里已经像个能住人的地方了。\n他接过报酬，却没有急着离开。\n"你这儿好像总有些事情要做。要是不嫌我笨手笨脚，以后我就来搭把手吧。"\n他把外套往肩上一甩，像是已经把这里当成了新的落脚处。',
    failText:
      '搬运过程中，一件旧家具在楼梯转角磕裂了。杰克主动留下来和屋主解释，承诺帮忙修好，报酬自然也没能拿到。\n他没有因此打退堂鼓，只说等下次有合适的活再来找你。看得出来，他并不觉得这算什么大事。',
    rewards: { funds: 1, recruit: 'char-jack' },
    failRewards: {},
    afterDone: 'remove',
    afterFail: 'keep',
  },

  /* ---------- 奥利弗 N02A/N02B ---------- */
  {
    id: 'n02a',
    kind: 'pool',
    group: 'n02',
    title: '别把它写进报道',
    locName: '老城商业区 · The Blind Eye',
    x: 55,
    y: 68,
    desc: [
      'The Blind Eye 里，一个年轻人正和酒保争执。他坚持说自己刚拍下的照片里出现了不该存在的东西，酒保却认为他是在故意制造麻烦。',
      '年轻人不肯交出相机，也不愿意删掉照片。',
      '酒保已经给了那个年轻记者最后三天时间，要求他别再把争执带回店里；奥利弗今晚还会留在附近。',
    ],
    source: 'The Blind Eye',
    duration: 3,
    expireText: '三天内未能替奥利弗解围，酒吧会要求他暂时不要再来；他把照片交给报社处理，双方错过进一步接触的机会，N02A 移出事件池。',
    processDays: 1,
    apCost: 1,
    slots: [
      { id: 'char', kind: 'char', name: '调停者', desc: '投入 1 名人物，帮年轻记者脱身。', state: 'required', charCount: 1, judgeRef: 'main' },
      { id: 'rumor', kind: 'rumor', name: '风声', desc: '投入一张风声卡（眼色/气势组合在此适用）。', state: 'optional' },
    ],
    judges: [
      {
        id: 'main',
        name: '解围',
        desc: '魅力（让酒保愿意听他解释）/社交（协调双方）/意志（帮他在围观中保持冷静），T=3。',
        routes: [
          { id: 'mo', name: '魅力路线', desc: '让酒保愿意听他把话说完。', attrs: ['魅力'], threshold: 3 },
          { id: 'she', name: '社交路线', desc: '协调双方，避免争执升级。', attrs: ['社交'], threshold: 3 },
          { id: 'will', name: '意志路线', desc: '帮年轻人在围观和质疑中保持冷静。', attrs: ['意志'], threshold: 3 },
        ],
      },
    ],
    successText:
      '你们替年轻人挡住了酒保的追问，也让他有机会把照片重新检查一遍。照片里确实有一处奇怪的轮廓，但还不足以说明什么。\n他终于冷静下来，向你们道了谢。\n"奥利弗·格兰特，报社实习记者。"他把相机收好，"如果你们以后还碰上这种事，记得告诉我。我可不想每次都只能听别人说。"',
    failText:
      '酒保叫来保安，把年轻人和他的相机一起请出了酒吧。年轻人临走前还想解释几句，最后只好把话咽了回去。\n你没有卷入更大的争执，但也没能帮上忙。酒保重新擦起杯子，仿佛这只是店里又一次普通的吵闹。',
    rewards: { statuses: ['status-met-oliver'], unlockEvents: ['n02b'] },
    failRewards: {},
    afterDone: 'remove',
    afterFail: 'remove',
  },
  {
    id: 'n02b',
    kind: 'pool',
    group: 'n02',
    title: '我想亲眼看看',
    locName: '万事屋事务所',
    x: 40,
    y: 47,
    desc: [
      '奥利弗再次来到事务所。他说报社里真正有意思的消息总被压下去，自己不想一辈子只整理那些没人愿意看的通稿。',
      '他想跟着万事屋行动，亲眼看看那些传闻到底是真是假。',
      '奥利弗这几天正好没有外派采访，三天后就要跟报社出一趟差；他希望在那之前决定是否跟你们行动。',
    ],
    source: '前事件',
    duration: 3,
    expireText: '三天内未能与奥利弗同行，他会接下一项临时采访任务，暂时不再考虑加入万事屋；事件结束，不获得奥利弗人物卡。',
    processDays: 1,
    apCost: 1,
    slots: [
      { id: 'char', kind: 'char', name: '同行者', desc: '投入 1 名已招募人物，带奥利弗熟悉事务所的工作。', state: 'required', charCount: 1, judgeRef: 'main' },
      { id: 'rumor', kind: 'rumor', name: '风声', desc: '投入一张风声卡（门道组合在此适用）。', state: 'optional' },
    ],
    judges: [
      {
        id: 'main',
        name: '同行',
        desc: '带他熟悉城市零工、民间消息与研究记录（社交，T=3）。',
        routes: [
          { id: 'she', name: '社交路线', desc: '带他跑一天，教他什么时候该收敛提问。', attrs: ['社交'], threshold: 3 },
        ],
      },
    ],
    successText:
      '你们带奥利弗熟悉了事务所的工作。他问的问题很多，有时甚至会让委托人觉得不太舒服；但只要提醒他收敛一点，他也愿意认真听完别人的讲述。\n临走时，他把记者证放在桌上，又拿了回去。\n"我还没打算辞掉报社的工作。不过接下来，我想把更多时间花在这里。"',
    failText:
      '奥利弗刚跟着你们出门，就忍不住向委托人追问起最敏感的细节。对方很快失去耐心，提前结束了谈话。\n奥利弗意识到自己操之过急，难得没有辩解。他答应先学会什么时候该闭嘴，之后再来找你。',
    rewards: { recruit: 'char-oliver' },
    failRewards: {},
    afterDone: 'remove',
    afterFail: 'keep',
  },

  /* ---------- 戈登 N03A/N03B ---------- */
  {
    id: 'n03a',
    kind: 'pool',
    group: 'n03',
    title: '绕路的出租车',
    locName: '老城商业区 · 街角',
    x: 49,
    y: 61,
    desc: [
      '路边一辆出租车停了下来。司机坚持自己只是绕路避开堵塞，乘客却认定他故意多收车费。司机一边解释，一边还在向围观的人吹嘘自己有多熟悉这座城市。',
      '乘客表示会在三天内向平台投诉，戈登也只会在这片街区继续接几天单；事情最好尽快说清。',
    ],
    source: '探索城市',
    duration: 3,
    expireText: '三天内未能调停，乘客会通过平台申诉，戈登也会继续接单离开；事件结束，不记录初识状态，不解锁 N03B。',
    processDays: 1,
    apCost: 1,
    slots: [
      { id: 'char', kind: 'char', name: '调停人', desc: '投入 1 名人物处理车费争执。', state: 'required', charCount: 1, judgeRef: 'main' },
      { id: 'rumor', kind: 'rumor', name: '风声', desc: '投入一张风声卡（门道/气势组合在此适用）。', state: 'optional' },
    ],
    judges: [
      {
        id: 'main',
        name: '调停车费',
        desc: '社交（调停双方）/智力（核对路线与车费）/魅力（凭气场让双方冷静），T=3。',
        routes: [
          { id: 'she', name: '社交路线', desc: '把双方请到一边，慢慢把话说开。', attrs: ['社交'], threshold: 3 },
          { id: 'int', name: '智力路线', desc: '当场核对着路线图和车费算一笔明白账。', attrs: ['智力'], threshold: 3 },
          { id: 'mo', name: '魅力路线', desc: '凭气场让围观的人和当事双方都冷静下来。', attrs: ['魅力'], threshold: 3 },
        ],
      },
    ],
    successText:
      '你们核对了路线和车费，发现司机确实绕开了一段拥堵路段，只是事先没有和乘客说清楚。乘客虽然仍有些不满，最终还是付了车费。\n司机松了口气，立刻开始向你们讲起城里那些不常有人走的道路。他叫戈登·米勒，开出租车，也偶尔倒腾二手车。',
    failText:
      '乘客坚持要投诉，司机也不肯再让步。争执最后由路过的巡逻警员处理，戈登只能先把车开走。\n他临走时朝你们挥了挥手，嘴上仍不忘说自己绝对没有多收一分钱。',
    rewards: { rep: { street: 1 }, statuses: ['status-met-gordon'], unlockEvents: ['n03b'] },
    failRewards: {},
    afterDone: 'remove',
    afterFail: 'remove',
  },
  {
    id: 'n03b',
    kind: 'pool',
    group: 'n03',
    title: '一张路况草图',
    locName: '万事屋事务所',
    x: 40,
    y: 47,
    desc: [
      '戈登把一张手绘路线图摊在桌上。上面标着近路、夜间货运路线、容易堵车的路口，还有几个他特意画了叉的地方。',
      '"这城里有些路，白天走和晚上走可不是一回事。"',
      '戈登三天后要接一趟长途订单，出发前想把这张路线草图核对完。',
    ],
    source: '前事件',
    duration: 3,
    expireText: '三天内未能整理路线，戈登便要出城跑车，无法继续核对草图；事件结束，不获得风声卡或城市路线状态。',
    processDays: 1,
    apCost: 1,
    slots: [
      { id: 'char', kind: 'char', name: '整理路线', desc: '投入 1 名人物，和戈登一起核对草图。', state: 'required', charCount: 1, judgeRef: 'main' },
      { id: 'rumor', kind: 'rumor', name: '风声', desc: '投入一张风声卡（门道组合在此适用）。', state: 'optional' },
    ],
    judges: [
      {
        id: 'main',
        name: '核对草图',
        desc: '智力（整理并核对路线）/社交（询问戈登认识的司机）/感知（辨认危险地点），T=3。',
        routes: [
          { id: 'int', name: '智力路线', desc: '把路线逐一整理核对，补上错漏。', attrs: ['智力'], threshold: 3 },
          { id: 'she', name: '社交路线', desc: '去找戈登认识的司机们挨个求证。', attrs: ['社交'], threshold: 3 },
          { id: 'per', name: '感知路线', desc: '辨认出他画叉的那些地方古怪在哪。', attrs: ['感知'], threshold: 3 },
        ],
      },
    ],
    successText:
      '你们把地图上的路线逐一核对，补上了几处容易弄错的路口。戈登讲得兴起，还顺手标出几条不太适合陌生人夜间经过的道路。\n他把草图留给了你："下次要去城外或者港区偏僻的地方，先看看这个。省下来的可不只是时间。"',
    failText:
      '你们试着整理路线，却发现戈登的标注大半依赖他自己的记忆。几个路口早已改道，另一些地方则只有他自己知道该怎么走。\n戈登挠了挠头，把地图重新折起来："看来我得找时间再跑一遍。下次再给你们一份靠谱的。"',
    rewards: { grantCards: ['rumor-门道-D'], statuses: ['status-gordon-routes'] },
    failRewards: {},
    afterDone: 'remove',
    afterFail: 'remove',
  },

  /* ---------- 罗莎 N04A/N04B ---------- */
  {
    id: 'n04a',
    kind: 'pool',
    group: 'n04',
    title: '不去医院的人',
    locName: '老城商业区 · The Blind Eye',
    x: 55,
    y: 68,
    desc: [
      '酒吧里有个客人受了伤，却坚持不去医院。他担心医疗费用，也不希望自己的个人信息进入正式记录。',
      '一位干练的女人正在替他处理伤口，旁边的人却不知道该不该帮忙。',
      '伤者的情况不能再拖，罗莎希望你们在三天内帮忙把人安全送走；过了这段时间，伤口可能会恶化。',
    ],
    source: 'The Blind Eye',
    duration: 3,
    expireText: '三天内未能协助，罗莎会自行把伤者送走并处理后续；她不会留下联系方式，事件结束，不解锁 N04B。',
    processDays: 1,
    apCost: 1,
    slots: [
      { id: 'char', kind: 'char', name: '协助送医', desc: '投入 1 名人物，协助把伤者带离酒吧。', state: 'required', charCount: 1, judgeRef: 'main' },
      { id: 'rumor', kind: 'rumor', name: '风声', desc: '投入一张风声卡（气势组合在此适用）。', state: 'optional' },
    ],
    judges: [
      {
        id: 'main',
        name: '送走伤者',
        desc: '体魄（搀扶伤者安全离开）/社交（安抚伤者让他配合）/意志（面对恐慌和疼痛稳住现场），T=3。',
        routes: [
          { id: 'phys', name: '体魄路线', desc: '架起伤者，稳稳把他送出去。', attrs: ['体魄'], threshold: 3 },
          { id: 'she', name: '社交路线', desc: '安抚伤者，让他愿意配合离开。', attrs: ['社交'], threshold: 3 },
          { id: 'will', name: '意志路线', desc: '在恐慌和疼痛中稳住整个场面。', attrs: ['意志'], threshold: 3 },
        ],
      },
    ],
    successText:
      '你们终于说服伤者离开酒吧。那女人一路检查着他的伤口，直到把人送进附近一间不起眼的诊所。\n她自称罗莎·马丁内斯，没问你们为什么会插手，只提醒了一句："下次有人伤成这样，别等到血流干了才想起来找医生。"',
    failText:
      '伤者始终不肯离开座位。罗莎看了你们一眼，最后自己叫来一辆车，把人送去了诊所。\n她没有责怪你们，只说有些人宁可忍着伤，也不愿意让自己的名字出现在医院的登记表上。',
    rewards: { statuses: ['status-met-rosa'], unlockEvents: ['n04b'] },
    failRewards: {},
    afterDone: 'remove',
    afterFail: 'remove',
  },
  {
    id: 'n04b',
    kind: 'pool',
    group: 'n04',
    title: '诊所的欠账',
    locName: '万事屋事务所',
    x: 40,
    y: 47,
    desc: [
      '罗莎来到事务所，拿出一张列着药品和耗材的账单。她不喜欢欠账，也不喜欢别人欠她账。',
      '"上次那个人的伤口处理好了。现在，该谈谈这些东西的钱了。"',
      '罗莎手里的药品账单三天后就要结清；她不愿长期垫付，也不会一直保留这份欠账。',
    ],
    source: '前事件',
    duration: 3,
    expireText: '三天内未能结清或协商，罗莎会通过其他渠道收回欠款；她暂时不再向万事屋开放诊所服务，事件结束，不解锁地下诊所功能。',
    processDays: 1,
    apCost: 1,
    slots: [
      { id: 'fund', kind: 'fund', name: '诊所费用', desc: '投入 3 资金直接结清费用。', state: 'optional', fundAmount: 3, note: '资金或人物二选一' },
      { id: 'char', kind: 'char', name: '协商', desc: '投入社交较高人物与罗莎协商费用（社交，T=3），成功支付较少资金。', state: 'optional', charCount: 1, judgeRef: 'main' },
      { id: 'rumor', kind: 'rumor', name: '风声', desc: '投入一张风声卡（门道组合在此适用）。', state: 'optional' },
    ],
    judges: [
      {
        id: 'main',
        name: '结清欠账',
        desc: '直接支付 3 资金；或投入社交较高人物协商（社交，T=3），成功支付较少资金。',
        routes: [
          {
            id: 'pay',
            name: '直接支付',
            desc: '把费用一次性付清。（投入 3 资金，必定成功）',
            attrs: [],
            threshold: 0,
            autoSuccess: true,
            requiresFund: 3,
            successText:
              '你把费用付清。罗莎数过钱，确认无误后将账单折起来收进口袋。\n"以后你的人受伤，可以直接送来。先说好，治疗不是免费的。"\n她把诊所地址写在纸上，推到你面前。',
            successRewards: { funds: -3, statuses: ['status-rosa-clinic'] },
          },
          {
            id: 'talk',
            name: '交涉',
            desc: '和罗莎谈一谈这笔账能不能少一点。（社交，T=3）',
            attrs: ['社交'],
            threshold: 3,
            successText:
              '你们谈了好一会儿。罗莎起初寸步不让，最后还是同意减去一部分费用。她强调这不是因为心软，只是觉得万事屋以后可能还会带来病人。\n她把诊所地址写给你："下次别等到人快撑不住了才来。"',
            successRewards: { funds: -1, statuses: ['status-rosa-clinic'] },
            failText:
              '罗莎听完你的条件，把账单重新收了起来。\n"我理解你们刚开张，手头不宽裕。但药品不是从天上掉下来的。"\n她没有答应减价，也没有把诊所地址交给你。看来这笔账还得之后再谈。',
          },
        ],
      },
    ],
    rewards: { statuses: ['status-rosa-clinic'] },
    failRewards: {},
    afterDone: 'remove',
    afterFail: 'keep',
  },

  /* ---------- 艾米 N05A/N05B ---------- */
  {
    id: 'n05a',
    kind: 'pool',
    group: 'n05',
    title: '社区花圃的争执',
    locName: '移民旧城区 · 社区花圃',
    x: 33,
    y: 57,
    desc: [
      '社区花圃里吵成一团。几个居民指责有人擅自拔走公共种植区里的花苗，一位老太太却坚持说，那些花本来就应该移到更合适的位置。',
      '她解释得头头是道，似乎完全没发现其他人已经被她惹恼了。',
      '社区居民打算在三天后重新整理花圃；如果争执一直没有解决，花苗就会被统一移走。',
    ],
    source: '探索城市',
    duration: 3,
    expireText: '三天内未能调停，社区志愿者会先把花圃恢复原状，艾米也会回家照料自己的植物；事件结束，不记录初识状态，不解锁 N05B。',
    processDays: 1,
    apCost: 1,
    slots: [
      { id: 'char', kind: 'char', name: '协调花圃', desc: '投入 1 名人物，协调花圃争执。', state: 'required', charCount: 1, judgeRef: 'main' },
      { id: 'rumor', kind: 'rumor', name: '风声', desc: '投入一张风声卡（眼色/门道组合在此适用）。', state: 'optional' },
    ],
    judges: [
      {
        id: 'main',
        name: '调停争执',
        desc: '社交（协调居民）/感知（找出花苗被移动的原因）/智力（说明更合理的种植安排），T=3。',
        routes: [
          { id: 'she', name: '社交路线', desc: '让双方先停下来，把话说清楚。', attrs: ['社交'], threshold: 3 },
          { id: 'per', name: '感知路线', desc: '看出花苗被移走的真正原因。', attrs: ['感知'], threshold: 3 },
          { id: 'int', name: '智力路线', desc: '把更合理的种植安排讲给所有人听。', attrs: ['智力'], threshold: 3 },
        ],
      },
    ],
    successText:
      '你们终于让双方停下来，把花苗被移动的原因和后续安排说清楚。老太太拍了拍手上的泥土，承认自己确实没提前和大家商量。\n她叫艾米·布鲁克斯，退休前教过书，如今大半时间都花在社区花圃上。临走时，她还提醒你们，靠墙那排花最好别再挪了。',
    failText:
      '争论没有因为你们的介入而平息。居民各自坚持自己的说法，艾米也不愿意承认自己做错了什么。\n你们只好先离开。艾米仍蹲在花圃边整理泥土，嘴里还在念叨着那些花苗的事。',
    rewards: { rep: { street: 1 }, statuses: ['status-met-amy'], unlockEvents: ['n05b'] },
    failRewards: {},
    afterDone: 'remove',
    afterFail: 'remove',
  },
  {
    id: 'n05b',
    kind: 'pool',
    group: 'n05',
    title: '窗台上的小花盆',
    locName: '移民旧城区 · 社区花圃',
    x: 33,
    y: 57,
    desc: [
      '艾米带来一盆小花和一本自己整理的植物笔记。她准备为附近的孩子办一场园艺活动，希望万事屋能帮忙安排。',
      '"孩子们总该知道，花不是浇了水就会自己长好的。"',
      '艾米计划在本周末前办完园艺活动；三天后孩子们就要参加别的社区项目了。',
    ],
    source: '前事件',
    duration: 3,
    expireText: '三天内未能办成活动，艾米会把花苗分给其他居民，活动计划取消；事件结束，不发放《圣维兰港植物观察笔记》。',
    processDays: 1,
    apCost: 1,
    slots: [
      { id: 'char', kind: 'char', name: '活动协助', desc: '投入 1 名人物，协助准备儿童园艺活动。', state: 'required', charCount: 1, judgeRef: 'main' },
      { id: 'rumor', kind: 'rumor', name: '风声', desc: '投入一张风声卡。', state: 'optional' },
    ],
    judges: [
      {
        id: 'main',
        name: '园艺活动',
        desc: '智力（整理植物知识和讲解内容）或社交（与家长和居民协调），T=3。',
        routes: [
          { id: 'int', name: '智力路线', desc: '把植物知识整理成孩子们听得懂的讲解。', attrs: ['智力'], threshold: 3 },
          { id: 'she', name: '社交路线', desc: '和家长、居民们把活动张罗起来。', attrs: ['社交'], threshold: 3 },
        ],
      },
    ],
    successText:
      '活动比预想中热闹。孩子们围着花盆问东问西，艾米耐心地教他们辨认叶片、观察土壤，还让每个人亲手种下一颗种子。\n活动结束后，她把那本旧笔记交给你。里面记录着圣维兰港常见植物的习性，也有她多年来积累的观察心得。\n"你们总在外面跑，说不定哪天用得上。"',
    failText:
      '活动准备得不够周全，几名孩子迟迟没有到场，准备好的材料也有一部分没能用上。艾米没有责怪你们，只是自己把剩下的花苗重新种好。\n她把笔记收回包里，说等下次准备充分些再邀请你们。',
    rewards: { grantCards: ['growth-plantnotes'], statuses: ['status-amy-community'] },
    failRewards: {},
    afterDone: 'remove',
    afterFail: 'remove',
  },
]
