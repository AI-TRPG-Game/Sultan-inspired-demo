/* ============================================================
   圣维兰港 demo · 大型主题怪谈双链
   《永不熄灭的锅炉》M01A→M01B→M01C→（铜牌）M01D
   《门牌上不存在的房间》M02A→M02B→M02C→（床位牌）M02D
   每阶段持续 2 天、处理 1 天；M01D/M02D 持续 3 天
   ============================================================ */

import type { EventDef } from '../types'

export const M_EVENTS: EventDef[] = [
  /* ================= 《永不熄灭的锅炉》 ================= */

  {
    id: 'm01a',
    kind: 'pool',
    group: 'm01',
    title: '停机之后',
    locName: '港口工业区 · 旧厂区',
    x: 24,
    y: 30,
    desc: [
      '工厂早已停工，锅炉却仍在夜里运转。每到交班时，厂房深处便传来沉闷的轰鸣，像是还有人在里面工作。最近，一名维修工进去检查后再也没有出来。',
      '酒吧里有个夜班工人希望有人把锅炉彻底停下来。',
      '酒吧里的工人说，锅炉接下来的两个夜班仍会照常运转；如果再拖下去，厂方就要封锁整片旧厂区。',
    ],
    source: 'The Blind Eye',
    duration: 2,
    expireText: '两天内未能停机，厂区管理方会切断外围电源并封锁锅炉间；本次委托撤回，M01A 及其后续阶段不再从本轮事件池生成。',
    processDays: 1,
    apCost: 1,
    slots: [
      { id: 'relief', kind: 'char', name: '泄压阀', desc: '投入体魄较高的人物，控制锅炉压力。（体魄，T=4）', state: 'required', charCount: 1, judgeRef: 'relief' },
      { id: 'panel', kind: 'char', name: '电控柜', desc: '投入智力较高的人物，切断备用线路。（智力，T=4）', state: 'required', charCount: 1, judgeRef: 'panel' },
      { id: 'rumor', kind: 'rumor', name: '风声', desc: '投入一张风声卡。', state: 'optional' },
    ],
    judges: [
      {
        id: 'relief',
        name: '泄压阀',
        desc: '拧开锈死的泄压阀，控制锅炉压力。（体魄，T=4）',
        routes: [{ id: 'phys', name: '体魄', desc: '全力对抗蒸汽压力，拧开阀门。', attrs: ['体魄'], threshold: 4 }],
      },
      {
        id: 'panel',
        name: '电控柜',
        desc: '在跳火的线路中切断锅炉的备用电源。（智力，T=4）',
        routes: [{ id: 'int', name: '智力', desc: '理清布线，安全断电。', attrs: ['智力'], threshold: 4 }],
      },
    ],
    successText:
      '泄压阀终于被拧开，蒸汽沿着管道喷涌而出。电控柜里的指示灯一盏接一盏熄灭，厂房深处的轰鸣也随之停下。\n你们本以为事情已经结束，却在锅炉冷却后听见墙后传来敲击声。维修图纸上没有那道检修门，但它确实出现在锅炉背后。门缝里透出一线昏黄的灯光。',
    failText:
      '压力表的指针突然冲到红线，泄压阀发出尖锐的啸叫。电控柜里的线路随即跳火，整座厂房重新被轰鸣声吞没。\n你们不得不撤出锅炉间。有人被飞溅的金属碎片划伤，锅炉却像什么也没发生过一样继续运转。',
    rewards: { statuses: ['status-boiler-stopped'], unlockEvents: ['m01b'] },
    failRewards: { hpDelta: -1 },
    afterDone: 'remove',
    afterFail: 'keep',
  },

  {
    id: 'm01b',
    kind: 'pool',
    group: 'm01',
    title: '第七个工位',
    locName: '港口工业区 · 旧厂区',
    x: 24,
    y: 30,
    desc: [
      '检修门后是一间不在厂房图纸上的工作间。七张工作台整齐排列，前六张空着，最后一张却摆着热气尚存的午餐。',
      '一个穿着维修工制服的人影坐在那里，手里的扳手一刻也没有停下。',
      '工人们认出了那件工作服，希望万事屋把维修工带出来。',
      '那道检修门只在接下来的两个交班时段出现；维修工的同事担心，一旦错过，他就会彻底留在里面。',
    ],
    source: '前事件',
    duration: 2,
    expireText: '两天内未能救出维修工，检修门会再次消失，工厂随后封闭该区域；维修工仍被困，M01B 及后续阶段从本轮事件池移除。',
    processDays: 1,
    apCost: 1,
    slots: [
      { id: 'guard', kind: 'char', name: '守住检修门', desc: '投入体魄或意志较高的人物，维持出口开启。（体魄或意志，T=4）', state: 'required', charCount: 1, judgeRef: 'guard' },
      { id: 'enter', kind: 'char', name: '进入工作间', desc: '投入体魄或敏捷较高的人物，找到维修工并把他带出来。（体魄或敏捷，T=4）', state: 'required', charCount: 1, judgeRef: 'enter' },
      { id: 'rumor', kind: 'rumor', name: '风声', desc: '投入一张风声卡。', state: 'optional' },
    ],
    judges: [
      {
        id: 'guard',
        name: '守住检修门',
        desc: '死死抵住门框，不让走廊再次改变。（体魄或意志，T=4）',
        routes: [
          { id: 'phys', name: '体魄路线', desc: '用身体抵住房门。', attrs: ['体魄'], threshold: 4 },
          { id: 'will', name: '意志路线', desc: '盯着不断变化的走廊，绝不移开视线。', attrs: ['意志'], threshold: 4 },
        ],
      },
      {
        id: 'enter',
        name: '进入工作间',
        desc: '沿着工作台找到维修工，把他带出来。（体魄或敏捷，T=4）',
        routes: [
          { id: 'phys', name: '体魄路线', desc: '架起失魂的维修工强行撤离。', attrs: ['体魄'], threshold: 4 },
          { id: 'agi', name: '敏捷路线', desc: '在交班铃声响起前快速穿行。', attrs: ['敏捷'], threshold: 4 },
        ],
      },
    ],
    successText:
      '门外的人死死抵住门框，里面的人则沿着工作台一张张找过去。那名维修工起初没有反应，直到你们叫出他的名字，他才像刚刚睡醒一样抬起头。\n他跟着你们走出检修间时，手里还攥着那把扳手。门在身后合拢，里面的灯光一盏盏熄灭，只留下七张空荡荡的工作台。',
    failText:
      '进入工作间的人听见身后传来交班铃声。工作台前的人影同时停下动作，慢慢转过头来。\n门外的人拼命拉住门框，才把同伴从里面拖出来。等他们退回厂房，检修门已经消失。维修工仍然没有出来，而被救回的人却说，自己刚才看见了无数个相同的夜晚。',
    rewards: { unlockEvents: ['m01c'] },
    failRewards: { sanDelta: -1 },
    afterDone: 'remove',
    afterFail: 'keep',
  },

  {
    id: 'm01c',
    kind: 'pool',
    group: 'm01',
    title: '交班之后',
    locName: '港口工业区 · 厂区办公室',
    x: 24,
    y: 33,
    desc: [
      '维修工终于回来了。主管却只愿意把这件事算作一次设备故障，愿意付一笔钱让所有人闭嘴。维修工没有催你替他讨回什么，只问：',
      '"我在里面干的那些夜班，算不算数？"',
      '委托：决定如何处理主管的提议。',
      '主管只愿意在接下来的两天里谈这件事；等厂区重新封闭，维修工就只能独自面对失踪期间的损失。',
    ],
    source: '前事件',
    duration: 2,
    expireText: '两天内未能谈妥，主管会安排维修工离开厂区并以一次性补偿了结争议；本次事件结束，不发放《夜班互助餐桌铜牌》，M01D 不解锁。',
    processDays: 1,
    apCost: 1,
    slots: [
      { id: 'char', kind: 'char', name: '谈判者', desc: '投入 1 名人物与主管交涉。杰克或米哈伊尔有专属路线。', state: 'required', charCount: 1, judgeRef: 'main' },
      { id: 'rumor', kind: 'rumor', name: '风声', desc: '投入一张风声卡（门道/气势组合在此适用）。', state: 'optional' },
    ],
    judges: [
      {
        id: 'main',
        name: '交涉',
        desc: '社交判定（T=4）。杰克/米哈伊尔有专属路线，其余人物以较中立方式协调双方。',
        routes: [
          {
            id: 'jack',
            name: '杰克路线',
            desc: '站在维修工一方，坚持补发工资。（需投入杰克·莫里森，社交，T=4）',
            attrs: ['社交'],
            threshold: 4,
            requireChar: 'char-jack',
            successText:
              '杰克听完主管的话，直接把维修工的工时记录摊在桌上。他没有和对方争论怪谈是真是假，只一项项问清楚维修工失踪前后的排班、工资和补贴。\n主管起初还想搪塞，最后却不得不答应补发一部分报酬。维修工把一枚旧铜牌交给你，说那是夜班工友聚餐时用的餐券："你们既然愿意替我把话说出来，也许该认识一下那里的人。"',
            successRewards: { funds: 2, rep: { street: 1 }, grantCards: ['sp-brassbadge'] },
          },
          {
            id: 'mikhail',
            name: '米哈伊尔路线',
            desc: '与主管谈条件，争取更高的私下报酬。（需投入米哈伊尔·彼得罗夫，社交，T=4）',
            attrs: ['社交'],
            threshold: 4,
            requireChar: 'char-mikhail',
            successText:
              '米哈伊尔没有和主管争论维修工到底经历了什么，而是把话题转向工厂停工后留下的设备、库存和赔偿风险。他摸准了主管最不愿意公开的部分，谈成了一笔比原先更高的私下报酬。\n维修工拿到了钱，却没有得到正式的工时承认。他看着你们离开，最后只说了一句："至少这回没白忙。"',
            successRewards: { funds: 4 },
          },
          {
            id: 'other',
            name: '中立协调',
            desc: '以较中立的方式协调双方，尽可能争取维修工补偿。（社交，T=4）',
            attrs: ['社交'],
            threshold: 4,
            successText:
              '你们没有把谈判变成一场公开冲突，而是要求主管至少承认维修工失踪期间的工资和补贴。几轮交涉之后，主管终于松口，答应补上一部分报酬。\n维修工把一枚磨损的铜牌交给你。那是夜班工友聚餐时用的餐券，背面还写着每周聚餐的时间。他说："那里的人，或许比我更清楚这些事。"',
            successRewards: { funds: 2, grantCards: ['sp-brassbadge'] },
            failText:
              '主管很快失去了耐心。他收起桌上的文件，表示如果你们不愿接受条件，就没有继续谈下去的必要。\n维修工没有挽留你们。你们离开时，他仍坐在厂房门口，手里捏着那张被揉皱的排班表。今晚，他大概还得自己想办法。',
          },
        ],
      },
    ],
    /* 其他人物：成功且争取到补偿发铜牌（大成功/成功）；勉强成功只有资金无铜牌 */
    outcomes: {
      bare: {
        text: '主管愿意付钱把事情了结，你们也避免了争吵升级。维修工没有反对，只是接过那笔钱，沉默地看着自己的工时记录被收进抽屉。\n你们拿到了报酬，却没能替他争回一个说法。走出工厂时，夜班食堂已经关门。',
        rewards: { funds: 2 },
      },
    },
    failText:
      '主管很快失去了耐心。他收起桌上的文件，表示如果你们不愿接受条件，就没有继续谈下去的必要。\n维修工没有挽留你们。你们离开时，他仍坐在厂房门口，手里捏着那张被揉皱的排班表。今晚，他大概还得自己想办法。',
    rewards: { funds: 2, grantCards: ['sp-brassbadge'] },
    failRewards: {},
    afterDone: 'remove',
    afterFail: 'remove',
  },

  {
    id: 'm01d',
    kind: 'contact',
    group: 'm01',
    title: '工友饭桌上的空位',
    locName: '老城商业区 · 港区食堂',
    x: 46,
    y: 70,
    desc: [
      '你按照铜牌背后的时间，来到港区一间不起眼的食堂。这里没有正式的招牌，几张长桌旁坐着刚下夜班的工人。有人在谈工资，有人在抱怨机器，也有人只是安静地吃饭。接待者看到铜牌后，没有多问，只朝一个空位点了点头。',
      '坐在桌子另一端的女人正在听几名工人说话。她没有急着发表意见，而是逐一问清楚他们遇到的事。有人称呼她为玛拉。',
      '铜牌背面写着本周聚餐的日期，工友们只会在接下来三天里留出这个空位。',
    ],
    source: 'The Blind Eye',
    duration: 3,
    expireText: '三天内未前往聚餐，工友聚餐结束，铜牌仍由玩家持有且不消耗；该接触事件暂时关闭，可在下一次聚餐周期重新生成。',
    processDays: 1,
    apCost: 1,
    slots: [
      { id: 'special', kind: 'special', name: '夜班互助餐桌铜牌', desc: '投入《夜班互助餐桌铜牌》，进入工友聚餐。（无属性判定）', state: 'required' },
    ],
    judges: [],
    successText:
      '你把铜牌放到桌上。接待者看了一眼背面的聚餐日期，便替你挪开一张椅子。\n饭桌上的人谈论着工资、夜班和最近几起工伤。一个女人始终安静地听着，直到有人问起维修工的事，她才转过头来。\n"我叫玛拉。听说你帮他从那地方出来了。"\n她没有立刻谈什么合作，只问你愿不愿意留下来，把事情从头讲一遍。',
    rewards: { statuses: ['status-met-mara'], removeStatuses: [], grantCards: [] },
    afterDone: 'remove',
    afterFail: 'remove',
  },

  /* ================= 《门牌上不存在的房间》 ================= */

  {
    id: 'm02a',
    kind: 'pool',
    group: 'm02',
    title: '门牌上的空白',
    locName: '城市边缘 · 廉价寄宿旅馆',
    x: 76,
    y: 66,
    desc: [
      '城市边缘的一家廉价寄宿旅馆里，有个住客的房间突然不见了。住客明明交了房租，室友也记得他住在走廊尽头，可老板却坚持说那里从来没有房间。',
      '他的室友找到了万事屋，希望能把他找出来。',
      '室友说，旅馆老板只肯再等两天；之后他就要封住走廊尽头，免得其他住客继续议论。',
    ],
    source: '探索城市',
    duration: 2,
    expireText: '两天内未能找到房门，旅馆老板会封闭走廊尽头并拒绝继续配合；失踪住客仍未找到，M02A 及后续阶段从本轮事件池移除。',
    processDays: 1,
    apCost: 1,
    slots: [
      { id: 'char', kind: 'char', name: '寻门人', desc: '投入 1 名人物，找到失踪住客的异常房门。', state: 'required', charCount: 1, judgeRef: 'main' },
      { id: 'rumor', kind: 'rumor', name: '风声', desc: '投入一张风声卡（警觉/眼色组合在此适用）。', state: 'optional' },
    ],
    judges: [
      {
        id: 'main',
        name: '寻找房门',
        desc: '在走廊里守候、询问住客，等墙面显出门框。（感知/社交/意志，T=3，三选一）',
        routes: [
          { id: 'per', name: '感知路线', desc: '留意灯光闪烁时墙面纹理的细微差别。', attrs: ['感知'], threshold: 3 },
          { id: 'she', name: '社交路线', desc: '和住客们逐一聊聊他们记得的细节。', attrs: ['社交'], threshold: 3 },
          { id: 'will', name: '意志路线', desc: '在走廊尽头守到深夜，等它自己出现。', attrs: ['意志'], threshold: 3 },
        ],
      },
    ],
    successText:
      '你们在走廊里守了很久。灯光闪烁时，墙面上终于浮现出一块比周围略新的墙纸。原本空白的墙上慢慢显出门框，门牌上没有数字，只有一道浅浅的划痕。\n门后传来行李箱滚轮的声音。那名失踪住客还在里面。',
    failText:
      '你们反复核对门牌、询问住客，又在走廊里守到深夜。墙面始终没有变化，旅馆老板也开始不耐烦地催促你们离开。\n直到离开时，你才发现走廊尽头多了一扇门。可等你回头再看，它又变回了墙壁。',
    rewards: { unlockEvents: ['m02b'] },
    failRewards: {},
    afterDone: 'remove',
    afterFail: 'keep',
  },

  {
    id: 'm02b',
    kind: 'pool',
    group: 'm02',
    title: '里面还有一个人',
    locName: '城市边缘 · 廉价寄宿旅馆',
    x: 76,
    y: 66,
    desc: [
      '门终于出现了。里面是一间狭小的旅馆房间，桌上的食物已经冷透，行李箱却收拾得整整齐齐。',
      '住客说自己一直想离开，可每次打开门，外面都会变成另一条走廊。他已经不记得自己被困了多久。',
      '委托：把他带出来。',
      '住客说，那扇门最近只在夜里短暂出现；接下来的两个夜晚，或许是把他带出来的最后机会。',
    ],
    source: '前事件',
    duration: 2,
    expireText: '两天内未能带出住客，异常房门会再次消失，住客的求救声也随之中断；M02B 及后续阶段从本轮事件池移除。',
    processDays: 1,
    apCost: 1,
    slots: [
      { id: 'exit', kind: 'char', name: '留住出口', desc: '投入意志或体魄较高的人物，在门外维持入口。（意志或体魄，T=4）', state: 'required', charCount: 1, judgeRef: 'exit' },
      { id: 'carry', kind: 'char', name: '搀扶住客', desc: '投入体魄或敏捷较高的人物，进入房间把住客带到外面。（体魄或敏捷，T=4）', state: 'required', charCount: 1, judgeRef: 'carry' },
      { id: 'rumor', kind: 'rumor', name: '风声', desc: '投入一张风声卡。', state: 'optional' },
    ],
    judges: [
      {
        id: 'exit',
        name: '留住出口',
        desc: '在门外维持入口，不让走廊再次改变。（意志或体魄，T=4）',
        routes: [
          { id: 'will', name: '意志路线', desc: '紧盯不断延伸的走廊，撑住门框。', attrs: ['意志'], threshold: 4 },
          { id: 'phys', name: '体魄路线', desc: '用身体死死抵住正在挤窄的门。', attrs: ['体魄'], threshold: 4 },
        ],
      },
      {
        id: 'carry',
        name: '搀扶住客',
        desc: '进入房间，把住客带到外面。（体魄或敏捷，T=4）',
        routes: [
          { id: 'phys', name: '体魄路线', desc: '搀起疲惫的住客强行离开。', attrs: ['体魄'], threshold: 4 },
          { id: 'agi', name: '敏捷路线', desc: '在门框挤窄之前快速穿过。', attrs: ['敏捷'], threshold: 4 },
        ],
      },
    ],
    successText:
      '门外的人稳稳撑住门框，另一人走进房间，扶起那名疲惫的住客。住客起初还在问外面是哪一层，直到看见走廊尽头的消防出口，才终于相信自己真的出来了。\n他紧紧抓着行李箱，像是生怕有人再把它收走。那扇门在你们身后慢慢合拢，门牌上的空白也随之消失。',
    failText:
      '进入房间的人刚走出几步，门外的走廊便开始向远处延伸。门框像被什么东西一点点挤窄，守门的人只能拼命拉住同伴。\n你们最终退了出来。门后传来住客敲门的声音，一下，又一下。等你们再次看向门牌，那个空白的门牌已经不见了。',
    rewards: { unlockEvents: ['m02c'] },
    failRewards: { sanDelta: -1 },
    afterDone: 'remove',
    afterFail: 'keep',
  },

  {
    id: 'm02c',
    kind: 'pool',
    group: 'm02',
    title: '临时地址',
    locName: '城市边缘 · 廉价寄宿旅馆',
    x: 76,
    y: 66,
    desc: [
      '住客终于回到现实，却不愿再回那家旅馆。他没有正式登记，也没有可以投靠的亲友。旅馆老板只想尽快把事情压下去。',
      '住客看着你，问："我今晚还能有个地方睡吗？"',
      '委托：先替他找个住处。至于那扇门，你们还可以再想办法。',
      '住客眼下只剩两天可以暂住在旅馆的杂物间；如果不能尽快找到去处，他就只能带着行李离开。',
    ],
    source: '前事件',
    duration: 2,
    expireText: '两天内未能安排临时住所，住客会自行离开旅馆，转去夜间收容点寻求帮助；本次委托结束，不发放《蓝色临时床位牌》，M02D 不解锁。',
    processDays: 1,
    apCost: 1,
    slots: [
      { id: 'house', kind: 'char', name: '安排临时住所', desc: '投入 3 资金直接安排两晚；或投入社交较高人物与附近旅馆协商（社交，T=3）。', state: 'required', charCount: 1, judgeRef: 'house', note: '资金或人物二选一' },
      { id: 'fund', kind: 'fund', name: '住宿费', desc: '3 资金：支付附近廉价旅馆两晚的短期住宿费。', state: 'optional', fundAmount: 3 },
      { id: 'seal', kind: 'char', name: '封闭异常房门（可选）', desc: '投入体魄较高的人物，尝试封闭异常入口。（体魄，T=4）', state: 'optional', charCount: 1, judgeRef: 'seal' },
      { id: 'rumor', kind: 'rumor', name: '风声', desc: '投入一张风声卡。', state: 'optional' },
    ],
    judges: [
      {
        id: 'house',
        name: '安排临时住所',
        desc: '资金直付或社交协商（T=3）。',
        routes: [
          {
            id: 'pay',
            name: '资金安置',
            desc: '支付附近廉价旅馆的短期住宿费，直接安排两晚。（投入 3 资金，必定成功）',
            attrs: [],
            threshold: 0,
            autoSuccess: true,
            requiresFund: 3,
            successText:
              '你替他找到了一处愿意接收短住客的地方。房间不大，床铺也旧，但门锁完好，窗户能打开。住客把行李放下后，坐在床沿很久没有说话。\n临走时，他把一枚蓝色床位牌交给你："这是之前有人帮我安排住处时给的。等你有空，替我还回去吧。"',
            successRewards: { funds: -3, grantCards: ['sp-bedplate'] },
          },
          {
            id: 'talk',
            name: '社交协商',
            desc: '与附近旅馆或寄宿处协商，争取免费或低成本安排。（社交，T=3）',
            attrs: ['社交'],
            threshold: 3,
            successText:
              '你替他找到了一处愿意接收短住客的地方。房间不大，床铺也旧，但门锁完好，窗户能打开。住客把行李放下后，坐在床沿很久没有说话。\n临走时，他把一枚蓝色床位牌交给你："这是之前有人帮我安排住处时给的。等你有空，替我还回去吧。"',
            successRewards: { grantCards: ['sp-bedplate'], rep: { street: 1 } },
            failText:
              '你问了几处临时住所，不是床位已经满了，就是对方听说住客没有正式登记便不愿接收。住客没有责怪你，只把行李重新拎了起来。\n"没关系，我再想想办法。"他说得很平静，却没有告诉你今晚准备去哪里。',
          },
        ],
      },
      {
        id: 'seal',
        name: '封闭异常房门（可选）',
        desc: '沿着门框检查墙体，封住那处不自然的接缝。（体魄，T=4）',
        routes: [
          {
            id: 'seal',
            name: '封闭房门',
            desc: '把封闭材料填入门框缝隙，抹去门牌上的空白。（体魄，T=4）',
            attrs: ['体魄'],
            threshold: 4,
            successText:
              '你们沿着门框检查墙体，终于找到那处不自然的接缝。封闭材料填入缝隙后，门牌上的空白逐渐褪去，墙面重新变得完整。\n住客已经有了临时住所，至少今晚不用再担心那扇门。你们离开时，走廊里的灯没有再闪。',
            successRewards: { rep: { weird: 1 } },
            failText:
              '墙面刚被封住一半，里面便传来一阵沉闷的敲击声。填入的材料像是被什么东西从另一侧顶开，墙皮随即裂出一道长缝。\n你们只好停手。那扇门仍然留在那里，仿佛正在等下一次有人经过。',
            failRewards: { hpDelta: -1 },
          },
        ],
      },
    ],
    successText:
      '住客已经在临时住所安顿下来。你回头看了一眼旅馆走廊，那里仍旧安静，墙上的空白门牌却没有消失。至少对这个人而言，今晚已经有了另一个去处。',
    rewards: { grantCards: ['sp-bedplate'] },
    failRewards: {},
    afterDone: 'remove',
    afterFail: 'keep',
  },

  {
    id: 'm02d',
    kind: 'contact',
    group: 'm02',
    title: '夜间互助站的登记窗口',
    locName: '移民旧城区 · 夜间互助站',
    x: 34,
    y: 66,
    desc: [
      '你按照床位牌上的地址，找到一处夜间互助站。这里没有醒目的标志，门口却一直有人进出。有人来询问临时床位，有人帮忙分发日用品，也有人替刚到圣维兰港的陌生人打听工作和住处。',
      '登记窗口的工作人员看到床位牌后，问起那名住客的情况。听完之后，她让你去里面见负责协调的人。',
      '一个正在整理登记表的女人抬起头，向你伸出手。',
      '"陈安娜。你就是帮忙把他带出来的人？"',
      '工作人员告诉你，登记窗口接下来三天都会开放；错过这一轮，就得等下一次床位登记。',
    ],
    source: '移民社区',
    duration: 3,
    expireText: '三天内未归还床位牌，互助站本轮登记窗口关闭；床位牌不消耗，事件可在下一次登记开放时重新生成。',
    processDays: 1,
    apCost: 1,
    slots: [
      { id: 'special', kind: 'special', name: '蓝色临时床位牌', desc: '投入《蓝色临时床位牌》，完成归还与登记。（无属性判定）', state: 'required' },
    ],
    judges: [],
    successText:
      '你把蓝色床位牌递进窗口。工作人员翻看了一下背面的编号，随即朝里面喊了一声。\n过了一会儿，一个正在整理登记表的女人走了出来。她先问起那名住客现在的情况，听完后才向你伸出手。\n"陈安娜。谢谢你没有只把他从房间里带出来。"',
    rewards: { statuses: ['status-met-anna'] },
    afterDone: 'remove',
    afterFail: 'remove',
  },
]
