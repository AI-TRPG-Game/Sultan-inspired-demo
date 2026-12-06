/* ============================================================
   圣维兰港 demo · 单次独立怪谈（H01—H04）
   依据：《事件池文档》4.2 + 第八章
   H01/H02 处理1天；H03/H04 处理2天（双人槽）
   持续时间均为 3 天
   ============================================================ */

import type { EventDef } from '../types'

export const H_EVENTS: EventDef[] = [
  /* ---------- H01 借影子的夜摊 ---------- */
  {
    id: 'h01',
    kind: 'pool',
    group: 'h',
    title: '借影子的夜摊',
    locName: '老城商业区 · 夜市巷子',
    x: 58,
    y: 76,
    desc: [
      '夜市已经散了大半，巷子深处却还有一盏灯亮着。一个摊主把几只玻璃瓶摆在桌上，瓶中装着形状各异的黑影。街头艺人认出了其中一只——那是他自己的影子。',
      '"卖出去容易，赎回来可就贵了。"摊主说。',
      '委托：替街头艺人取回影子。',
      '摊主说，这个夜市还会再开三晚；等最后一晚收摊，瓶子就会跟着货摊一起消失。',
    ],
    source: '探索城市',
    duration: 3,
    expireText: '夜市摊位三天后撤摊，街头艺人只能暂时放弃赎回影子；事件从当前池移除，不扣资金、不发放《空影瓶》。',
    processDays: 1,
    apCost: 1,
    combine: 'or',
    slots: [
      { id: 'fund', kind: 'fund', name: '摊主面前 · 资金', desc: '直接购买：支付 3 资金，必定取回影子。', state: 'optional', fundAmount: 3, note: '资金或人物二选一' },
      { id: 'front', kind: 'char', name: '摊主面前 · 人物', desc: '投入魅力或社交较高的人物，尝试讲价。', state: 'optional', charCount: 1, judgeRef: 'front' },
      { id: 'back', kind: 'char', name: '货架后方 · 人物', desc: '仅当"摊主面前"投入人物时开放：投入敏捷较高的人物，前一人牵制摊主，后一人取走玻璃瓶（盗取）。', state: 'optional', charCount: 1, judgeRef: 'back' },
      { id: 'rumor', kind: 'rumor', name: '风声', desc: '投入一张风声卡（眼色/身手等组合在此适用）。', state: 'optional' },
    ],
    judges: [
      {
        id: 'front',
        name: '摊主面前',
        desc: '直接购买（资金3，必定成功）；或讲价（魅力或社交，T=3）。',
        routes: [
          {
            id: 'buy',
            name: '直接购买',
            desc: '把钱放在桌上，按摊主开价买回影子。（投入 3 资金，必定成功）',
            attrs: [],
            threshold: 0,
            autoSuccess: true,
            requiresFund: 3,
            successText:
              '你把钱放在桌上。摊主一张张数过，确认数目无误后，才从架子上取下一只玻璃瓶。瓶塞拔开的一瞬间，影子像一滩墨水般滑落到地面，重新贴回街头艺人的脚边。\n他低头看了看自己的脚下，长长地松了口气。摊主则把空瓶推到你面前："瓶子也算你的。下回要卖什么，记得再来。"',
            successRewards: { funds: -3, grantCards: ['sp-shadowbottle'] },
          },
          {
            id: 'haggle-mo',
            name: '讲价 · 魅力',
            desc: '不急着答应价格，顺着摊主的话题谈夜市、客人和影子。（魅力，T=3）',
            attrs: ['魅力'],
            threshold: 3,
            successText:
              '你没有急着答应摊主的价格，而是顺着他的话题谈起夜市、客人和那些被装进瓶子里的影子。摊主起初只是不耐烦地敲着桌面，后来却渐渐愿意听你说下去。\n最后，他报出了一个低得多的价钱。影子回到主人脚下时，摊主仍在嘟囔自己吃了亏，但还是把空瓶一并交给了你。',
            successRewards: { funds: -1, grantCards: ['sp-shadowbottle'] },
            failText:
              '摊主听完你的报价，连眼皮都没抬一下。他把玻璃瓶往身后一收，告诉你这不是菜市场，价格没有第二种说法。\n街头艺人失望地看着自己的影子。你没有花掉钱，却也没能把事情办成。摊主重新坐回灯下，仿佛刚才什么都没发生。',
            failRewards: {},
          },
          {
            id: 'haggle-she',
            name: '讲价 · 社交',
            desc: '和摊主套交情、磨价钱，把赎回的价格谈下来。（社交，T=3）',
            attrs: ['社交'],
            threshold: 3,
            successText:
              '你没有急着答应摊主的价格，而是顺着他的话题谈起夜市、客人和那些被装进瓶子里的影子。摊主起初只是不耐烦地敲着桌面，后来却渐渐愿意听你说下去。\n最后，他报出了一个低得多的价钱。影子回到主人脚下时，摊主仍在嘟囔自己吃了亏，但还是把空瓶一并交给了你。',
            successRewards: { funds: -1, grantCards: ['sp-shadowbottle'] },
            failText:
              '摊主听完你的报价，连眼皮都没抬一下。他把玻璃瓶往身后一收，告诉你这不是菜市场，价格没有第二种说法。\n街头艺人失望地看着自己的影子。你没有花掉钱，却也没能把事情办成。摊主重新坐回灯下，仿佛刚才什么都没发生。',
            failRewards: {},
          },
        ],
      },
      {
        id: 'back',
        name: '货架后方',
        desc: '盗取：投入敏捷较高人物，趁前一人牵制摊主时取走玻璃瓶。（敏捷，T=3）',
        routes: [
          {
            id: 'steal',
            name: '盗取 · 敏捷',
            desc: '绕到货架侧面，悄悄取下玻璃瓶。（敏捷，T=3）',
            attrs: ['敏捷'],
            threshold: 3,
            successText:
              '你和摊主说话时，另一人已经绕到了货架侧面。玻璃瓶被悄悄取下，摊主察觉时，你们已经带着街头艺人退进人群。\n影子重新贴回他的脚边。摊主站在摊位后没有追来，只是望着你们离开的方向，慢慢把剩下的瓶子收进箱子。你手里多了那只空瓶，瓶壁内侧留着一圈擦不掉的暗痕。',
            successRewards: { grantCards: ['sp-shadowbottle'], rep: { weird: 1 } },
            failText:
              '你的手刚碰到瓶身，摊主便一把按住了你的手腕。他没有大声叫嚷，只是抬起另一只手，指了指你的脚下。\n你的影子正不自然地向摊位延伸。你猛地抽回手，踉跄着退开。摊主没有追究，只把那只瓶子放回原位。街头艺人的影子仍留在瓶中。',
            failRewards: { hpDelta: -1 },
          },
        ],
      },
    ],
    rewards: { grantCards: ['sp-shadowbottle'] },
    failRewards: {},
    afterDone: 'remove',
    afterFail: 'keep',
  },

  /* ---------- H02 失物招领处的猫 ---------- */
  {
    id: 'h02',
    kind: 'pool',
    group: 'h',
    title: '失物招领处的猫',
    locName: '老城商业区 · 失物招领处',
    x: 52,
    y: 63,
    desc: [
      '市政失物招领处的柜台上，多了一只不肯离开的猫。它每天叼来一两件东西，工作人员起初以为是附近居民丢失的物品，后来却发现，有些失主根本不记得自己曾经拥有过它们。',
      '今天，猫叼来了一串钥匙。附近一家小店的老板正因为找不到钥匙而无法开门。',
      '工作人员说，这只猫最近连续几天都会来；店主只愿意再等三天，之后就要直接换锁了。',
    ],
    source: '探索城市',
    duration: 3,
    expireText: '三天内若未找回钥匙，店主会请锁匠更换门锁，猫也不再叼来这串钥匙；委托自然结束，事件移出池，不发放风声卡。',
    processDays: 1,
    apCost: 1,
    slots: [
      { id: 'char', kind: 'char', name: '寻猫人', desc: '投入 1 名人物，找回店主丢失的钥匙。', state: 'required', charCount: 1, judgeRef: 'main' },
      { id: 'rumor', kind: 'rumor', name: '风声', desc: '投入一张风声卡（眼色/身手组合在此适用）。', state: 'optional' },
    ],
    judges: [
      {
        id: 'main',
        name: '取回钥匙',
        desc: '感知或敏捷路线二选一（T=3）；其他人物也可尝试，成功仅取回钥匙。',
        routes: [
          {
            id: 'perception',
            name: '感知路线 · 观察',
            desc: '留在柜台附近观察猫的习惯，等它再次放下钥匙。（感知，T=3）',
            attrs: ['感知'],
            threshold: 3,
            successText:
              '你没有急着靠近那只猫，而是坐在柜台旁等了一会儿。它绕着房间走了两圈，最后把钥匙放在你的鞋边，像是早就知道你在等它。\n工作人员核对了钥匙上的挂饰，确认正是店主丢失的那一串。猫舔了舔爪子，又趴回原来的位置，仿佛只是完成了一件每天都会做的小事。',
            successRewards: { rep: { street: 1 }, grantCards: ['rumor-眼色-B'] },
          },
          {
            id: 'agility',
            name: '敏捷路线 · 跟随',
            desc: '跟着猫离开柜台，趁它停下时取回钥匙。（敏捷，T=3）',
            attrs: ['敏捷'],
            threshold: 3,
            successText:
              '你跟着猫穿过柜台后方的小门，一路来到附近的巷子。它在一辆旧货车旁停下，把钥匙从嘴里吐了出来。\n你把钥匙交还给店主。猫没有跟着回来，只在巷口回头看了你一眼，随后消失在车底。',
            successRewards: { rep: { street: 1 }, grantCards: ['rumor-身手-B'] },
          },
        ],
      },
    ],
    failText:
      '猫叼着钥匙跳上柜台，见你靠近，立刻把东西收回嘴里。它从柜台另一侧轻巧地溜走，任凭你怎么找都不肯再露面。\n店主只好继续等备用钥匙送来。工作人员倒不觉得意外，只说这只猫一向有自己的脾气。',
    rewards: { rep: { street: 1 }, grantCards: ['rumor-眼色-B'] },
    failRewards: {},
    afterDone: 'remove',
    afterFail: 'keep',
  },

  /* ---------- H03 第九号码头的救生圈 ---------- */
  {
    id: 'h03',
    kind: 'pool',
    group: 'h',
    title: '第九号码头的救生圈',
    locName: '港口工业区 · 第九号码头',
    x: 15,
    y: 28,
    desc: [
      '第九号码头的救生圈总在夜里漂到水面上。工人们试过用绳子把它拖回来，绳子却总会被水下的东西拉向远处。有人说，靠近它时会听见熟人的声音。',
      '码头老板不想再让工人冒险，愿意付钱请人把救生圈弄上岸。',
      '码头老板只肯把这段岸线留给你们三天；这几晚救生圈还会照常漂回来，但他不愿让工人继续冒险。',
    ],
    source: 'The Blind Eye',
    duration: 3,
    expireText: '三天内若未完成，码头管理方会封锁第九号码头并撤回委托；事件移出池。若处理已开始，则允许已投入人物完成连续两天处理，不因处理中途跨过过期时点而中断。',
    processDays: 2,
    apCost: 1,
    slots: [
      { id: 'winch', kind: 'char', name: '固定岸上的绞盘', desc: '投入体魄较高的人物，负责控制绞盘、固定缆绳。（体魄，T=4）', state: 'required', charCount: 1, judgeRef: 'winch' },
      { id: 'diver', kind: 'char', name: '下水取回', desc: '投入体魄或敏捷较高的人物，负责接近救生圈并切断水下缆绳。（体魄或敏捷，T=4）', state: 'required', charCount: 1, judgeRef: 'diver' },
      { id: 'rumor', kind: 'rumor', name: '风声', desc: '投入一张风声卡（身手/警觉组合在此适用）。', state: 'optional' },
    ],
    judges: [
      {
        id: 'winch',
        name: '固定岸上的绞盘',
        desc: '控制绞盘、固定缆绳。（体魄，T=4）',
        routes: [{ id: 'phys', name: '体魄', desc: '死死稳住绞盘与缆绳，对抗水下的拉力。', attrs: ['体魄'], threshold: 4 }],
      },
      {
        id: 'diver',
        name: '下水取回',
        desc: '接近救生圈并切断水下缆绳。（体魄或敏捷，T=4）',
        routes: [
          { id: 'phys', name: '体魄路线', desc: '凭力气在水流的拉扯中撑住。', attrs: ['体魄'], threshold: 4 },
          { id: 'agi', name: '敏捷路线', desc: '凭水性灵活靠近，避开缠人的旧缆绳。', attrs: ['敏捷'], threshold: 4 },
        ],
      },
    ],
    successText:
      '岸上的绞盘绷得笔直，水面下的拉扯几乎把整套设备拖离固定座。下水的人终于摸到了救生圈，发现它并没有系在船只或浮标上，而是被一根缠满水草的旧缆绳拖着。\n两人合力切断缆绳，将救生圈拖回岸边。水下那阵熟悉的呼唤声随之停了。码头老板看着湿漉漉的救生圈，脸色并不好看，却还是按约付了钱。',
    failText:
      '绞盘突然发出一声刺耳的断裂声。水面下的力量猛地一拽，救生圈和缆绳一同沉入黑暗。下水的人勉强爬回岸边，身上留下几道擦伤。\n码头老板没有再要求你们尝试第二次。他让工人封锁了那一段岸边，报酬自然也无从谈起。',
    rewards: { funds: 3, rep: { weird: 1 }, grantCards: ['rumor-身手-C'] },
    failRewards: { hpDelta: -1 },
    afterDone: 'remove',
    afterFail: 'remove',
  },

  /* ---------- H04 凌晨两点的广播 ---------- */
  {
    id: 'h04',
    kind: 'pool',
    group: 'h',
    title: '凌晨两点的广播',
    locName: '老城商业区 · 酒吧后街',
    x: 57,
    y: 71,
    desc: [
      '最近，几名夜班工人都听见了同一个深夜节目。凌晨两点，收音机里会响起一段轻松的音乐，随后主持人准确地叫出听众的名字，告诉他们第二天会发生什么。',
      '有个工人听完节目后，竟独自走进了港区。酒吧老板希望你查清广播来源，别让熟客再受到影响。',
      '酒吧老板已经连续几晚听见这段节目，愿意再给你们三天时间查清来源；之后他就会把店里的收音设备全部撤掉。',
    ],
    source: 'The Blind Eye',
    duration: 3,
    expireText: '三天内若未完成，酒吧老板会收走店内收音机并暂停委托；广播仍在城市其他地方出现，但本次事件移出池。若处理已开始，则允许已投入人物完成连续两天处理。',
    processDays: 2,
    apCost: 1,
    slots: [
      { id: 'listener', kind: 'char', name: '守听节目', desc: '投入意志较高的人物，负责听完整段节目并保持清醒。（意志，T=4）', state: 'required', charCount: 1, judgeRef: 'listener' },
      { id: 'tracer', kind: 'char', name: '寻找发射源', desc: '投入智力较高的人物，负责追踪信号并切断广播。（智力，T=4）', state: 'required', charCount: 1, judgeRef: 'tracer' },
      { id: 'rumor', kind: 'rumor', name: '风声', desc: '投入一张风声卡（警觉/门道组合在此适用）。', state: 'optional' },
    ],
    judges: [
      {
        id: 'listener',
        name: '守听节目',
        desc: '听完整段节目并保持清醒，不被"点名"影响。（意志，T=4）',
        routes: [{ id: 'will', name: '意志', desc: '整夜守在收音机旁，逐字记录而不回应。', attrs: ['意志'], threshold: 4 }],
      },
      {
        id: 'tracer',
        name: '寻找发射源',
        desc: '沿着信号一路追查，找到并切断发射设备。（智力，T=4）',
        routes: [{ id: 'int', name: '智力', desc: '从频率、方位与干扰中推出发射源的位置。', attrs: ['智力'], threshold: 4 }],
      },
    ],
    successText:
      '你们守到凌晨两点。熟悉的音乐准时响起，主持人用温和的声音念出几个名字。守听的人没有回应，只将节目内容逐字记录下来；另一人则沿着信号一路追查，最终找到了藏在废弃仓库里的旧发射设备。\n电源被切断后，收音机里只剩下普通的电流杂音。第二天，几名夜班工人终于睡了个安稳觉。',
    failText:
      '节目再次响起时，守听的人听见了自己的名字。主持人没有说出预言，只用熟悉得令人不安的语气问："你怎么还没来？"\n他回过神时，自己已经站在通往港区的路边。同行者及时将他带回，但那段广播仍在收音机里重复播放。酒吧老板决定暂时收走店里的收音机。',
    rewards: { rep: { weird: 1 }, grantCards: ['rumor-警觉-C'], attrGrowth: { attr: '意志', bonus: 1, target: 'actor' } },
    failRewards: { sanDelta: -1 },
    afterDone: 'remove',
    afterFail: 'remove',
  },
]
