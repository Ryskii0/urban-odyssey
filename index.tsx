import React, { useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, RefreshCcw, Download, Zap, X } from 'lucide-react';

// --- Types ---

type Option = {
  text: string;
  narrative: string;
  cost: string;
  asset: string;
  scores: {
    realism?: number;
    idealism?: number;
    freedom?: number;
    security?: number;
    introversion?: number;
    extroversion?: number;
  };
};

type StageConfig = {
  id: string;
  age: number | string;
  phase: string;
  title: string;
  subtitle?: string;
  description?: string;
  quote?: string;
  options?: Option[];
  attribution?: string;
  mainQuote?: string;
  reflection?: string;
  buttonText?: string;
  type: 'intro' | 'choice' | 'interlude' | 'reflection' | 'epiphany' | 'audit_intro' | 'audit_report' | 'transition' | 'loading' | 'epiphany_message' | 'release_tags' | 'freedom' | 'track_adaptation' | 'cloud' | 'verdict' | 'nickname';
  next?: string;
  metrics?: { system: string; mood: string; efficiency: string };
};

// --- Content Data ---

const STAGES: Record<string, StageConfig> = {
  'intro': {
    id: 'intro',
    age: '',
    phase: '',
    title: 'Urban Odyssey',
    description: '',
    type: 'intro',
    next: '24_rent'
  },
  '24_rent': {
    id: '24_rent',
    age: 24,
    phase: 'Phase 1: 涉世',
    title: '租房选择',
    description: '中介拉开窗帘，这间20平米的次卧，距离公司只有15分钟步行路程，但房租占到手薪资的35%。而在城市的边缘，有一间更宽敞的房子只要一半的价格，但通勤需要两小时。',
    quote: '“在这座城市，空间是按时间定价的奢侈品。”',
    type: 'choice',
    options: [
      {
        text: '签约市中心，买下时间',
        narrative: '省下的通勤时间让你更从容，但月底交完房租，外卖只能盯着满减套餐。',
        cost: '三分之一的薪水',
        asset: '下班后的黄昏',
        scores: { idealism: 1, freedom: 1 }
      },
      {
        text: '住到郊区，攒下存款',
        narrative: '你在地铁里读完了五十本书，但也成为了聚会里那个永远“还在路上”的人。',
        cost: '被看见的社交圈',
        asset: '账户的安全感',
        scores: { realism: 1, security: 1 }
      }
    ],
    next: '25_persona'
  },
  '25_persona': {
    id: '25_persona',
    age: 25,
    phase: 'Phase 1: 涉世',
    title: '职场人设',
    description: '你发现，自己的性格似乎并不适应这里的工作方式和工作节奏：',
    quote: '"成年的第一课，就是学会谋杀一部分的自己。"',
    type: 'choice',
    options: [
      {
        text: '自我迭代，做一个情绪稳定的成年人',
        narrative: '你学会了职场的通用语言，却有时候认不出镜子里的自己。',
        cost: '真实的情绪表达',
        asset: '职场的护甲',
        scores: { security: 1, extroversion: 1 }
      },
      {
        text: '接纳异质，在缝隙中保持真实',
        narrative: '你承认自己无法成为最完美的齿轮，但你找到了属于自己的节奏。',
        cost: '核心圈的入场券',
        asset: '自洽的灵魂',
        scores: { idealism: 1, introversion: 1 }
      }
    ],
    next: '26_energy'
  },
  '26_energy': {
    id: '26_energy',
    age: 26,
    phase: 'Phase 1: 涉世',
    title: '能量危机',
    description: '项目上线前夕，连续两周的高强度工作。大脑像是一块被拧干的海绵，只有输出，没有输入。凌晨两点的出租车上，你看着窗外流逝的街灯，感到一种被掏空的虚无。',
    quote: '“停止奔跑的人，会被传送带无情地甩下去。”',
    type: 'choice',
    options: [
      {
        text: '咬牙坚持，在这个节点必须顶上',
        narrative: '你扛住了高压，但也习惯了用咖啡因欺骗身体。',
        cost: '安稳的睡眠',
        asset: '晋升的速度',
        scores: { realism: 1, security: 1 }
      },
      {
        text: '休假一天，承认自己到了极限',
        narrative: '你守住了崩溃的底线，虽然可能错过了一次表现的高光。',
        cost: '晋升的速度',
        asset: '身心的边界',
        scores: { freedom: 1, idealism: 1 }
      }
    ],
    next: '27_okr'
  },
  '27_okr': {
    id: '27_okr',
    age: 27,
    phase: 'Phase 1: 涉世',
    title: 'OKR博弈',
    description: '年度规划会上，摆在你面前的是两条路：一条是如果不逼一把绝对做不到的“指数级增长”，另一条是基于现有能力推导出的“确定性交付”。你渐渐感受到“生存压力”。',
    quote: '“红利，往往是对冒险者的奖赏；而信誉，是对守信者的回馈。”',
    type: 'choice',
    options: [
      {
        text: '对赌激进目标，用高风险换取高资源',
        narrative: '你赢过也输过，那是肾上腺素飙升的日子。',
        cost: '容错的空间',
        asset: '破局的可能性',
        scores: { freedom: 1, extroversion: 1 }
      },
      {
        text: '坚守交付底线，承诺一个确定的结果',
        narrative: '你的日子平稳无波，像一杯温开水。',
        cost: '被押注的机会',
        asset: '确定的信誉',
        scores: { security: 1, realism: 1 }
      }
    ],
    next: '28_noise'
  },
  '28_noise': {
    id: '28_noise',
    age: 28,
    phase: 'Phase 1: 涉世',
    title: '同辈压力',
    description: '朋友圈里，前同事的创业项目拿到了红杉的千万融资，隔壁组的应届生跳槽去了风口行业薪资翻倍。你感到一种“由于错过而造成的踏空感”。',
    quote: '“焦虑，是因为你既想要确定的安稳，又想要冒险的红利。”',
    type: 'choice',
    options: [
      {
        text: '屏蔽噪音，深耕本行业，相信复利',
        narrative: '你关掉了那些制造焦虑的推文，你相信深耕的价值，尽管这需要极长的耐心。',
        cost: '暴富的空间', 
        asset: '专业壁垒',
        scores: { realism: 1, introversion: 1 }
      },
      {
        text: '追逐风口，加入新赛道，抓住机会',
        narrative: '你跳出舒适区，在快速流动的行业博取更大可能性。你的履历变得丰富且碎片化。',
        cost: '沉淀的连贯性',
        asset: '更多的可能性',
        scores: { idealism: 1, extroversion: 1 }
      }
    ],
    next: '29_seasons'
  },
  '29_seasons': {
    id: '29_seasons',
    age: 29,
    phase: 'Phase 1: 涉世',
    title: '四季流转',
    description: '又是一年秋天。你发现自己已经很久没有在天亮的时候下班了。朋友圈里有人在晒香山的红叶，而你的工位旁只有枯萎的绿萝。',
    quote: '“生活不在别处，就在你忽视的每一个当下。”',
    type: 'choice',
    options: [
      {
        text: '继续加班，为了年终奖',
        narrative: '你的账户数字在增长，但什么样的工作值得放弃这四季。',
        cost: '感知四季的能力',
        asset: '世俗的成就',
        scores: { realism: 1, security: 1 }
      },
      {
        text: '请假去公园，就在今天',
        narrative: '那天的红叶很美，尽管回来后邮件堆积如山。',
        cost: '全勤的记录',
        asset: '灵魂的呼吸',
        scores: { idealism: 1, freedom: 1 }
      }
    ],
    next: '29_abyss'
  },
  '29_abyss': {
    id: '29_abyss',
    age: 29.99,
    phase: 'Transition',
    title: '三十而立',
    description: '29岁的最后一天。你看着窗外飞逝的灯光，突然意识到，那个曾经觉得遥不可及的数字——\n30，就在下一个路口等你。',
    type: 'transition',
    next: '30_epiphany_message'
  },
  '30_epiphany_message': {
    id: '30_epiphany_message',
    age: 30,
    phase: 'Phase 2: 觉醒',
    title: '前辈的分享',
    description: '“凡有选择，必有代价。我很早就把这些事想清楚了。\n所以30岁以后，很多困扰同龄人的问题不再困扰我。”',
    quote: '这话像一记重锤，敲开了你心里那本账单。',
    type: 'epiphany_message',
    next: '30_report'
  },
  '30_epiphany': {
    id: '30_epiphany',
    age: 30,
    phase: 'Phase 2: 觉醒',
    title: '顿悟',
    description: '对此，你的选择是：',
    type: 'epiphany',
    options: [
      {
        text: '继续攀登 (Climb)',
        narrative: '既然选择了这条路，我就要走到顶峰。',
        cost: '生活的温度',
        asset: '职业的高度',
        scores: { realism: 2, security: 2 } 
      },
      {
        text: '换条路走 (Pivot)',
        narrative: '我不需要那么多钱，我需要属于我的时间。',
        cost: '过往积累',
        asset: '生活的主动权',
        scores: { freedom: 2, idealism: 2 }
      },
      {
        text: '在此停留 (Stay)',
        narrative: '在这个位置上，我找到了工作与生活的公约数。',
        cost: '极致的成就',
        asset: '平衡的智慧',
        scores: { security: 2, idealism: 1 } 
      }
    ],
    next: 'loading_track' // Dynamic next
  },
  '30_report': {
    id: '30_report',
    age: 34,
    phase: 'Phase 3: 审计',
    title: 'Life Audit Report',
    description: '这是你前半生的审计报告。',
    type: 'audit_report',
    next: '30_interlude'
  },
  '30_interlude': {
    id: '30_interlude',
    age: 30,
    phase: 'Phase 2: 觉醒',
    title: '间奏',
    attribution: 'A ONE AND A TWO (2000)',
    mainQuote: '如果人生再来一次, 好像也不会有什么不一样。',
    reflection: '命运不是一个结果, 而是无数当下的叠加。\n过去的经历塑造了你,\n此刻的你, 就是命运本身。',
    buttonText: '面对抉择',
    type: 'interlude', // Explicit type set
    next: '30_epiphany'
  },
  'track_adaptation': {
    id: 'track_adaptation',
    age: 35,
    phase: 'Phase 4: 抉择',
    title: '适应',
    description: '你已经很适应目前的生活节奏。',
    type: 'track_adaptation',
    next: 'loading_verdict'
  },
  'track_adaptation_accelerate': {
    id: 'track_adaptation_accelerate',
    age: 35,
    phase: 'Phase 4: 抉择',
    title: '轨道校准',
    subtitle: 'ORBIT CALIBRATION',
    description: '推进器已全功率开启。你决定向着更高的山峰发起冲锋，哪怕空气稀薄。',
    type: 'track_adaptation',
    metrics: { system: 'ACCELERATING', mood: 'NOMINAL', efficiency: 'OPTIMAL' },
    next: 'loading_verdict'
  },
  'track_adaptation_cruise': {
    id: 'track_adaptation_cruise',
    age: 35,
    phase: 'Phase 4: 抉择',
    title: '巡航模式',
    subtitle: 'CRUISE MODE',
    description: '你已进入平流层。在这里，工作与生活达成了微妙的平衡。',
    type: 'track_adaptation',
    metrics: { system: 'STABLE', mood: 'NOMINAL', efficiency: 'OPTIMAL' },
    next: 'loading_verdict'
  },
  'loading_verdict': {
    id: 'loading_verdict',
    age: '',
    phase: '',
    title: '正在生成命运判词...',
    description: '',
    type: 'loading',
    next: 'verdict'
  },
  'loading_verdict_wilderness': {
    id: 'loading_verdict_wilderness',
    age: '',
    phase: '',
    title: '正在生成人生新坐标...',
    description: '',
    type: 'loading',
    next: 'verdict'
  },
  'nickname': {
    id: 'nickname',
    age: '',
    phase: '',
    title: '你的昵称',
    description: '给你的命运判词加上署名',
    type: 'nickname',
    next: 'verdict'
  },
  'release_tags': {
    id: 'release_tags',
    age: '',
    phase: '',
    title: '在这片旷野里...',
    description: '点击那些曾束缚你的标签',
    type: 'release_tags',
    next: 'cloud'
  },
  'cloud': {
    id: 'cloud',
    age: 35,
    phase: 'Phase 4: 抉择',
    title: '旷野',
    description: '',
    type: 'cloud',
    next: 'loading_verdict_wilderness'
  },
  'verdict': {
    id: 'verdict',
    age: '∞',
    phase: 'Phase 5: 终局',
    title: '命运判词',
    description: '',
    type: 'verdict'
  }
};

// --- Utils ---

const calculateArchetype = (_scores: any, history: any[] = []) => {
  let W = 0; // Worldliness 入世
  let S = 0; // Soulfulness 出世

  const pickText = (id: string) => {
    const item = history.find((h: any) => h.stageId === id);
    return (item?.text || '') as string;
  };

  const tQ1 = pickText('24_rent');
  const tQ2 = pickText('25_persona');
  const tQ3 = pickText('26_energy');
  const tQ4 = pickText('27_okr');
  const tQ5 = pickText('28_noise');
  const tQ6 = pickText('29_seasons');
  const tQ7 = pickText('30_epiphany');

  // Q1 租房 → 仅影响 V 轴
  if (tQ1.includes('市中心') || tQ1.includes('中心')) S += 1;
  if (tQ1.includes('郊') || tQ1.includes('远')) W += 1;

  // Q2 人设 → 仅影响 S 轴（社交不计分，避免误导）
  if (tQ2.includes('保持真实') || tQ2.includes('真实')) S += 1;
  if (tQ2.includes('情绪稳定') || tQ2.includes('迭代')) W += 1; // 入世取向

  // Q3 能量 → 仅影响 M（这里用 W/S 表示推进/回收的取向，不额外引入新轴）
  if (tQ3.includes('咬牙坚持') || tQ3.includes('坚持')) W += 1;
  if (tQ3.includes('调休') || tQ3.includes('休')) S += 1;

  // Q4 OKR → 仅影响 M
  if (tQ4.includes('激进') || tQ4.includes('对赌')) W += 1;
  if (tQ4.includes('交付底线') || tQ4.includes('底线')) S += 1;

  // Q5 噪音 → 仅影响 S
  if (tQ5.includes('深耕') || tQ5.includes('复利')) S += 1;
  if (tQ5.includes('风口') || tQ5.includes('机会')) W += 1;

  // Q6 四季 → 仅影响 V
  if (tQ6.includes('加班')) W += 1;
  if (tQ6.includes('公园') || tQ6.includes('红叶')) S += 1;

  // 行为标记与分支（Q7）
  const isClimb = tQ7.includes('Climb') || tQ7.includes('攀登') || tQ7.includes('继续');
  const isPivot = tQ7.includes('Pivot') || tQ7.includes('换') || tQ7.includes('路');
  const isStay = tQ7.includes('Stay') || tQ7.includes('停留');

  const burningStarFlag = isClimb && (tQ3 && tQ3.includes('坚持')) && (tQ4 && (tQ4.includes('激进') || tQ4.includes('对赌')));
  const connectorFlag = isStay && (tQ2 && (tQ2.includes('真实'))) && (tQ6 && (tQ6.includes('公园') || tQ6.includes('红叶')));

  if (burningStarFlag) return 'Burning Star (燃烧的恒星)';
  if (connectorFlag) return 'The Connector (温情连接者)';

  const diff = W - S; // 正值入世，负值出世，0为均衡

  if (isClimb) {
    if (diff > 0) return 'Iron Titan (钢铁泰坦)';
    if (diff === 0) return 'The Alchemist (炼金术士)';
    return 'The Lucid Climber (清醒的攀登者)';
  }

  if (isPivot) {
    if (diff > 0) return 'The Game Changer (无畏的破局者)';
    if (diff === 0) return 'The Wanderer (迷途旅人)';
    return 'The Drifter (自由游侠)';
  }

  if (isStay) {
    if (diff > 0) return 'The Sober Architect (清醒的筑城者)';
    if (diff === 0) return 'The Balancer (平衡大师)';
    return 'Urban Hermit (都市隐士)';
  }

  // Fallback when epiphany not recorded
  if (!(isClimb || isPivot || isStay)) return 'The Balancer (平衡大师)';
};

const getArchetypeDetails = (name: string) => {
  const map: Record<string, { title: string, subtitle: string, desc: string, quote?: string, asset: string, cost: string }> = {
    'Urban Hermit (都市隐士)': {
      title: '都市隐士',
      subtitle: 'Urban Hermit',
      desc: '你在喧嚣中修篱种菊。职场对你而言只是谋生手段，你的灵魂在别处。',
      quote: '大隐隐于市，心远地自偏。',
      asset: '内心的宁静与精神的自由',
      cost: '世俗意义上的成功与认可'
    },
    'Iron Titan (钢铁泰坦)': {
      title: '钢铁泰坦',
      subtitle: 'Iron Titan',
      desc: '你征服了规则，成为了丛林中的顶级猎手。荣耀加身，但也背负着沉重的铠甲。',
      quote: '欲戴皇冠，必承其重。',
      asset: '宏大的视野与系统的掌控权',
      cost: '对微小情绪的钝感与生活的温度'
    },
    'The Connector (温情连接者)': {
      title: '温情连接者',
      subtitle: 'The Connector',
      desc: '比起KPI，你更在乎身边的人。你是团队的粘合剂，在这个冷硬的城市里传递温度。',
      quote: '纵有千种风情，更与何人说。',
      asset: '深厚的人际关系与情感连接',
      cost: '快速晋升的机会与个人成就'
    },
    'The Sober Architect (清醒的筑城者)': {
      title: '清醒的筑城者',
      subtitle: 'The Sober Architect',
      desc: '懂得止盈的智者。你看穿了无限增长的谎言，在收益递减之前，果断为人生筑起了护城河。',
      quote: '“知足，是最高级的野心。”',
      asset: '确定的生活领地与掌控权',
      cost: '指数级跃迁的可能性'
    },
    'Burning Star (燃烧的恒星)': {
      title: '燃烧的恒星',
      subtitle: 'Burning Star',
      desc: '你燃烧自己照亮了职业生涯，光芒万丈却也伴随着巨大的内耗。你需要停下来拥抱自己。',
      quote: '宁鸣而死，不默而生。',
      asset: '卓越的成就与职业高度',
      cost: '内心的平静与身体的健康'
    },
    'The Drifter (自由游侠)': {
      title: '自由游侠',
      subtitle: 'The Drifter',
      desc: '你拒绝被定义，在各种可能性中穿梭。不稳定是你的常态，也是你的自由。',
      quote: '一蓑烟雨任平生。',
      asset: '丰富的生命体验与敏锐的感知力',
      cost: '世俗定义的财富积累与稳定'
    },
    'The Balancer (平衡大师)': {
      title: '平衡大师',
      subtitle: 'The Balancer',
      desc: '你在钢丝上行走自如。工作与生活，进取与退守，你找到了那个微妙的黄金分割点。',
      quote: '中庸之道。',
      asset: '生活的智慧与内心的平衡',
      cost: '极致的成就与极致的自由'
    },
    'The Alchemist (炼金术士)': {
      title: '炼金术士',
      subtitle: 'The Alchemist',
      desc: '你将世俗的压力转化为了成长的燃料。你在现实中实现了理想，是个懂入世的出世者。',
      quote: '理想照进现实。',
      asset: '创造力与非线性生存能力',
      cost: '单一维度的极致体验'
    },
    'The Game Changer (无畏的破局者)': {
      title: '无畏的破局者',
      subtitle: 'The Game Changer',
      desc: '路径依赖没有困住你。在30岁的分岔路口，你展现了极少数人才有的重新开始的勇气。',
      quote: '路是自己走出来的。',
      asset: '重塑自我的勇气与破局能力',
      cost: '过往积累的线性红利'
    },
    'The Lucid Climber (清醒的攀登者)': {
      title: '清醒的攀登者',
      subtitle: 'The Lucid Climber',
      desc: '你深知规则，并利用规则。你没有被城市吞噬，而是骑在了它的背上。辛苦，但掌控。',
      quote: '在规则中自由。',
      asset: '宏大的视野与系统的掌控权',
      cost: '对微小情绪的钝感'
    },
    'The Wanderer (迷途旅人)': {
      title: '迷途旅人',
      subtitle: 'The Wanderer',
      desc: '你还在寻找答案。但这没关系，35岁之前搞不清楚也没事，人生很长。',
      quote: '路漫漫其修远兮。',
      asset: '探索的勇气与开放的心态',
      cost: '确定的答案与既定的路径'
    }
  };
  return map[name] || map['The Wanderer (迷途旅人)'];
};

// Loading Narrative Mapping
const getLoadingNarrative = (history: any[]) => {
  const scores = history.reduce((acc: any, curr: any) => {
    if (!curr.scores) return acc;
    Object.keys(curr.scores).forEach(key => {
      acc[key] = (acc[key] || 0) + curr.scores[key];
    });
    return acc;
  }, {});
  const archetype = calculateArchetype(scores, history);
  const tQ7 = (history.find((h: any) => h.stageId === '30_epiphany')?.text || '') as string;
  const isClimb = tQ7.includes('Climb') || tQ7.includes('攀登') || tQ7.includes('继续');
  const isPivot = tQ7.includes('Pivot') || tQ7.includes('换') || tQ7.includes('路');
  const isStay = tQ7.includes('Stay') || tQ7.includes('停留');

  const specialHeader = '【特殊隐藏款】';
  const headers = {
    climb: '【轨道派：继续攀登】',
    stay: '【轨道派：在此停留】',
    pivot: '【旷野派：换条路走】'
  } as const;

  const bodyMap: Record<string, string> = {
    'Burning Star (燃烧的恒星)': '你透支了肉身与运气，换取了一场剧烈的燃烧。你比所有人都狂热，因为你把人生当成了筹码。',
    'The Connector (温情连接者)': '在不得不坚硬的齿轮间，你执意保留了柔软的体温。你留在这里，不是为了赢，而是为了人。',
    'Iron Titan (钢铁泰坦)': '知行合一的强者。你擅长规则，也选择了继续统治规则。你是天生的玩家，职场不是你加冕的战场。',
    'The Lucid Climber (清醒的攀登者)': '痛苦的清醒者。你的灵魂向往旷野，肉身却诚实地留在了轨道。这或许是成人世界最痛的觉悟——在规则中修行。',
    'The Alchemist (炼金术士)': '你没有被现实磨平，而是把压力转化为了燃料。既有理想又懂现实，你是进阶版的职场人。',
    'The Sober Architect (清醒的筑城者)': '你看穿了无限增长的谎言，在收益递减之前，为人生筑起了护城河。你清楚地知道：知足，才是最高级的风控。',
    'Urban Hermit (都市隐士)': '精神上的离席者。既然心在别处，那就彻底“躺平”。工作只是谋生，生活才是主场。',
    'The Balancer (平衡大师)': '你不求极致的赢，也不求极致的野，你在进取与退守之间，找到了那个最舒服的黄金分割点。',
    'The Game Changer (无畏的破局者)': '掀翻桌子的野心家。你不是逃避，你是判定当前的赛道回报率太低。无视沉没成本，是为了去赢一场更大的游戏。',
    'The Drifter (自由游侠)': '你不需要岸，你只需要船。漂泊对你而言不是一种流浪，而是一种对自由的最高致敬。',
    'The Wanderer (迷途旅人)': '寻找答案的行者。三十岁不一定要立，也可以用来破。你还在路上，但这正是你年轻的证据。'
  };

  const isSpecial = archetype === 'Burning Star (燃烧的恒星)' || archetype === 'The Connector (温情连接者)';

  let header = specialHeader;
  if (!isSpecial) {
    header = isClimb ? headers.climb : isStay ? headers.stay : headers.pivot;
  }

  return {
    header,
    name: archetype,
    body: bodyMap[archetype] || ''
  };
};

// --- Components ---

const Button = ({ children, onClick, variant = 'primary', className = '', ...props }: any) => {
  const base = "px-6 py-2 md:px-8 md:py-3 transition-all duration-300 font-serif tracking-widest text-xs md:text-sm border";
  const styles = variant === 'primary' 
    ? "bg-transparent border-white/20 text-white hover:bg-white/10"
    : "bg-white text-black hover:bg-white/90 border-transparent";
  
  return (
    <button onClick={onClick} className={`${base} ${styles} ${className}`} {...props}>
      {children}
    </button>
  );
};

const FadeIn = ({ children, delay = 0, className = "" }: any) => (
  <motion.div
    initial={{ opacity: 0, y: 15 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -15 }}
    transition={{ duration: 0.6, delay, ease: "easeOut" }}
    className={className}
  >
    {children}
  </motion.div>
);

const CrescentLoader = ({ size = 48 }: { size?: number }) => (
    <div className="relative mb-6" style={{ width: size, height: size }}>
        <svg className="animate-spin-fast w-full h-full" viewBox="0 0 100 100" fill="none">
             <path d="M 50 10 A 40 40 0 0 1 50 90 A 35 35 0 0 0 50 15 Z" fill="white" opacity="0.9" />
        </svg>
    </div>
);

const MicroThread = () => (
  <div className="relative w-[70vw] max-w-xl h-6 mb-4">
    <div className="absolute top-1/2 left-0 w-full h-[1px] bg-white/20" />
    <motion.div
      className="absolute top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-[#a78bfa]"
      animate={{ left: ['0%', '100%'] }}
      transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
    />
  </div>
);

// --- Special Effects ---

const SingleThread = ({ stageId, type, progress, pulse }: { stageId: string, type: string, progress: number, pulse: boolean }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const mouseRef = useRef({ x: 0, y: 0 }); // Track mouse position
    
    // Visibility logic
    const isVisible = ((!['verdict', 'cloud', 'audit_report', 'release_tags', 'epiphany_message', 'track_adaptation'].includes(type)) && type !== 'loading') || stageId === 'intro';
    
    // Mode logic
    let mode: 'vertical' | 'horizontal' = 'horizontal';
    let vibe: 'wavy' | 'tense' | 'calm' | 'tremble' | 'slow_big' | 'agitated' = 'calm';
    
    if (stageId === 'intro') {
        mode = 'vertical';
        vibe = 'wavy';
    } else if (stageId === '29_abyss') {
        vibe = 'tremble';
    } else if (type === 'interlude' || type === 'reflection') {
        vibe = 'slow_big'; 
    } else if (stageId === '30_epiphany') {
        vibe = 'agitated';
    } else if (type === 'choice') {
        vibe = 'calm'; 
    }

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            mouseRef.current = { x: e.clientX, y: e.clientY };
        };
        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let w: number, h: number;
        let points: any[] = [];
        let animationId: number;
        let time = 0;
        let pulseTime = 0;

        const init = () => {
            w = canvas.width = window.innerWidth;
            h = canvas.height = window.innerHeight;
            const dpr = Math.max(1, Math.floor(window.devicePixelRatio || 1));
            canvas.width = w * dpr;
            canvas.height = h * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            const pointCount = 100; 
            points = [];
            
            if (mode === 'vertical') {
                const lineX = w * 0.82; 
                for(let i=0; i<=pointCount; i++) {
                    points.push({
                        baseX: lineX,
                        baseY: (h * i) / pointCount,
                        x: lineX,
                        y: (h * i) / pointCount,
                        vx: 0, vy: 0,
                    });
                }
            } else {
                // Horizontal at Top - Reduced height to h * 0.12
                const lineY = h * 0.12;
                for(let i=0; i<=pointCount; i++) {
                    points.push({
                        baseX: (w * i) / pointCount,
                        baseY: lineY,
                        x: (w * i) / pointCount,
                        y: lineY,
                        vx: 0, vy: 0,
                    });
                }
            }
        };

        const update = () => {
            time += 0.05;
            if (pulse) pulseTime += 0.2;
            else pulseTime = Math.max(0, pulseTime - 0.1);

            // Params based on vibe
            let tension = 0.1;
            let damping = 0.9;
            
            if (vibe === 'tremble') { tension = 0.3; damping = 0.85; }
            if (vibe === 'agitated') { tension = 0.2; damping = 0.8; }
            if (vibe === 'slow_big') { tension = 0.02; damping = 0.95; } 
            
            // 1. Lower tension for calm state to make shake slower (User request 1)
            if (vibe === 'calm') { tension = 0.05; }

            points.forEach((p, i) => {
                let targetX = p.baseX;
                let targetY = p.baseY;

                if (mode === 'vertical') { // Intro
                     if (progress > 0) {
                        targetX += (Math.random() - 0.5) * 10 * progress;
                     } else {
                        targetX += Math.sin(i * 0.05 + time * 0.05) * 6; 
                     }
                } else { // Horizontal
                    if (vibe === 'tremble') { // 29.99
                        targetY += (Math.random() - 0.5) * 2;
                    } else if (vibe === 'slow_big') { // Interlude
                         // Large slow wave
                         targetY += Math.sin(i * 0.02 + time * 0.03) * 20; 
                    } else if (vibe === 'agitated') { // Epiphany Choice
                         targetY += Math.sin(i * 0.15 + time * 0.1) * 8;
                         targetY += Math.cos(i * 0.3 + time * 0.15) * 4;
            } else { // Calm / Standard
                 // 增加基础弧度
                 targetY += Math.sin(i * 0.025 + time * 0.02) * 10; 
            }

                    // Pulse Wave passing through on click
                    if (pulseTime > 0) {
                        const waveX = (Math.sin(pulseTime) + 1) / 2 * points.length;
                        const dist = Math.abs(i - waveX);
                        if (dist < 10) {
                            targetY += Math.cos(dist * 0.5) * 10 * Math.exp(-pulseTime * 0.1);
                        }
                    }
                }

                // Mouse Interaction Logic
                const dx = p.x - mouseRef.current.x;
                const dy = p.y - mouseRef.current.y;
                const dist = Math.sqrt(dx*dx + dy*dy);
                const interactionRadius = 150;
                
                if (dist < interactionRadius) {
                    const force = (interactionRadius - dist) / interactionRadius;
                    const angle = Math.atan2(dy, dx);
                    // 1. Reduce sensitivity from 5 to 2 (User request 1)
                    if (mode === 'vertical') {
                         p.vx += Math.cos(angle) * force * 2;
                    } else {
                         p.vy += Math.sin(angle) * force * 2;
                    }
                }

                const ax = (targetX - p.x) * tension;
                const ay = (targetY - p.y) * tension;

                p.vx += ax;
                p.vy += ay;
                
                p.vx *= damping;
                p.vy *= damping;

                p.x += p.vx;
                p.y += p.vy;
            });
        };

        const draw = () => {
            if (!ctx) return;
            ctx.clearRect(0, 0, w, h);
            if (!isVisible) return;

            ctx.beginPath();
            ctx.strokeStyle = 'rgba(255,255,255,0.4)';
            
            if (stageId === '29_abyss') {
                ctx.lineWidth = 0.5;
                ctx.strokeStyle = 'rgba(255,255,255,0.8)';
            } else {
                ctx.lineWidth = 1; 
            }

            if (points.length > 0) {
                ctx.moveTo(points[0].x, points[0].y);
                for(let i = 0; i < points.length - 1; i ++) {
                    const xc = (points[i].x + points[i + 1].x) / 2;
                    const yc = (points[i].y + points[i + 1].y) / 2;
                    ctx.quadraticCurveTo(points[i].x, points[i].y, xc, yc);
                }
                ctx.lineTo(points[points.length-1].x, points[points.length-1].y);
            }
            ctx.stroke();

            // Node/Marker Logic
            if (stageId === 'intro') {
                const pos24 = h * 0.24;
                const pos30 = h * 0.28;
                const pos35 = h * 0.35;
                let nodeY = pos30;
                if (progress < 0.4) {
                    const local = progress / 0.4;
                    nodeY = pos30 + (pos35 - pos30) * local; // downwards
                } else {
                    const local = (progress - 0.4) / 0.6;
                    nodeY = pos35 + (pos24 - pos35) * local; // upwards
                }

                const closestPoint = points.reduce((prev, curr) => 
                    Math.abs(curr.y - nodeY) < Math.abs(prev.y - nodeY) ? curr : prev
                );
                drawNode(ctx, closestPoint.x, closestPoint.y, progress === 0 ? "Age 30" : "");

            } else if (type === 'choice' || stageId === '24_rent') {
                 // Node moves right based on age
                 const ageVal = parseInt(STAGES[stageId]?.age.toString() || "24");
                 // Clamp between 0.15 and 0.85
                 const pct = 0.15 + ((ageVal - 24) / 6) * 0.7; 
                 const targetX = w * Math.min(Math.max(pct, 0.1), 0.9);
                 
                 const closestPoint = points.reduce((prev, curr) => 
                    Math.abs(curr.x - targetX) < Math.abs(prev.x - targetX) ? curr : prev
                );
                drawNode(ctx, closestPoint.x, closestPoint.y, `Age ${ageVal}`);
            }
        };

        const drawNode = (ctx: CanvasRenderingContext2D, x: number, y: number, label: string) => {
            ctx.fillStyle = '#a78bfa';
            ctx.beginPath();
            ctx.arc(x, y, 3, 0, Math.PI * 2);
            ctx.fill();

            ctx.beginPath();
            ctx.arc(x, y, 8, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(167, 139, 250, 0.2)';
            ctx.fill();
            
            if (pulse && label) {
                ctx.beginPath();
                ctx.arc(x, y, 15, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(167, 139, 250, ${0.4 * Math.sin(pulseTime)})`;
                ctx.fill();
            }

            if (label) {
                 ctx.font = "400 13px 'Cormorant Garamond'";
                 ctx.fillStyle = 'rgba(255,255,255,0.6)';
                 ctx.textAlign = 'center';
                 ctx.fillText(label, x, y - 15); 
            }
        }

        const animate = () => {
            update();
            draw();
            animationId = requestAnimationFrame(animate);
        };

        window.addEventListener('resize', init);
        init();
        animate();

        return () => {
            window.removeEventListener('resize', init);
            cancelAnimationFrame(animationId);
        };
    }, [stageId, type, progress, isVisible, mode, vibe, pulse]);

    if (!isVisible) return null;
    return (
        <div ref={containerRef} className="fixed inset-0 z-0 pointer-events-none">
            <canvas ref={canvasRef} className="w-full h-full" />
        </div>
    );
};

// --- Views ---

const IntroView = ({ onStart, onProgress, onPulse }: any) => {
  const [introStage, setIntroStage] = useState<'intro' | 'rewind'>('intro');
  const [rewindProgress, setRewindProgress] = useState(0);

  const handleStartClick = (e: React.MouseEvent) => {
    if (introStage === 'rewind') return;
    const x = (e as any).clientX;
    const y = (e as any).clientY;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const lineX = w * 0.82; // intro vertical line x
    const nearLine = Math.abs(x - lineX) < 40 && y > h * 0.1 && y < h * 0.9;
    if (nearLine) { return; }
    setIntroStage('rewind');
    let p = 0;
    setRewindProgress(p);
    onProgress(p);
    const animateTo = (target: number, duration: number, cb?: () => void) => {
      const start = p;
      const delta = target - start;
      const steps = Math.max(1, Math.floor(duration / 16));
      const step = delta / steps;
      let count = 0;
      const interval = setInterval(() => {
        count++;
        p += step;
        if (count >= steps) {
          p = target;
          setRewindProgress(p);
          onProgress(p);
          clearInterval(interval);
          if (cb) cb();
        } else {
          setRewindProgress(p);
          onProgress(p);
        }
      }, 16);
    };
    setTimeout(() => {
      animateTo(0.4, 900, () => {
        setTimeout(() => {
          animateTo(1, 1200, () => onStart());
        }, 700);
      });
    }, 700);
  };

  // 1. Time Travel Logic: 30 -> 35 -> 24
  const getDisplayAge = (progress: number) => {
    // 0.0 -> 0.4: Go from 30 to 35
    // 0.4 -> 1.0: Go from 35 to 24
    if (progress < 0.4) {
        const localP = progress / 0.4; // 0 to 1
        return Math.floor(30 + (35 - 30) * localP);
    } else {
        const localP = (progress - 0.4) / 0.6; // 0 to 1
        return Math.floor(35 - (35 - 24) * localP);
    }
  };

  return (
    <div 
        onClick={handleStartClick}
        className="h-screen w-full relative overflow-hidden cursor-pointer flex flex-col justify-center"
    >
      <div className="fixed bottom-10 left-8 md:left-24 z-50">
         <p className="font-serif text-[10px] tracking-widest text-white/30 lowercase">created by Xiny.ash</p>
      </div>

      {introStage === 'intro' && (
        <FadeIn className="relative z-10 w-full flex items-center">
            <div className="pl-8 md:pl-24 max-w-2xl">
               <div className="mb-8">
                   <h1 className="text-5xl md:text-7xl font-serif font-light text-[#a78bfa] tracking-wide leading-none mb-4">
                      命运之线
                   </h1>
                   <div className="font-serif text-xl md:text-2xl text-white/40 italic font-light">
                      Urban Odyssey
                   </div>
               </div>

               <div className="w-12 h-[1px] bg-white/30 mb-8"></div>
               
               <div className="space-y-4 text-sm md:text-base text-white/60 font-serif font-light tracking-wide leading-relaxed max-w-md">
                 <p>凡有选择，必有得失。</p>
                 <p>35岁之前，关于职业选择的审视清单。</p>
                 <p className="pt-8 text-xs tracking-[0.2em] uppercase text-white/30 animate-pulse font-serif">
                     [ Tap Anywhere to Audit ]
                 </p>
              </div>
            </div>
        </FadeIn>
      )}

      {introStage === 'rewind' && (
         <div className="absolute top-1/2 left-1/3 -translate-x-1/2 -translate-y-1/2 text-center z-20">
            <span className="font-serif text-8xl md:text-[10rem] text-white font-light opacity-20 tabular-nums">
               {getDisplayAge(rewindProgress)}
            </span>
         </div>
      )}
    </div>
  );
};

const ChoiceView = ({ stage, onOptionSelect }: any) => {
  const isPhase1 = stage.phase === 'Phase 1: 涉世';
  // 6. Interaction Lock (User request 6)
  const [interactionReady, setInteractionReady] = useState(false);

  useEffect(() => {
    // Lock for 1.2s to prevent accidental early clicks
    const t = setTimeout(() => setInteractionReady(true), 1200); 
    return () => clearTimeout(t);
  }, [stage.id]);
  
  return (
    <div className="min-h-screen flex flex-col p-8 md:px-24 max-w-4xl mx-auto relative justify-center pt-20">
      
      <FadeIn>
        <div>
          {!isPhase1 && (
            <h2 className="text-3xl md:text-4xl font-display text-white mb-6 md:mb-8">{stage.title}</h2>
          )}
          {isPhase1 && (
            <h2 className="text-lg md:text-xl font-display text-[#a78bfa] mb-6 tracking-wide">{stage.title}</h2>
          )}
          <p className="text-base md:text-lg font-serif text-white/80 leading-relaxed mb-8 md:mb-12">
            {stage.description}
          </p>
          
          {stage.quote && (
            <div className="mb-10 md:mb-16 pl-4 border-l border-[#a78bfa]/40 italic text-white/50 font-serif text-sm">
              {stage.quote}
            </div>
          )}

          {/* 6. Apply pointer-events-none if not ready */}
          <div className={`grid grid-cols-1 gap-4 ${!interactionReady ? 'pointer-events-none' : ''}`}>
            {stage.options?.map((opt: Option, idx: number) => (
              <motion.button
                key={idx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + idx * 0.1, duration: 0.6 }}
                onClick={() => onOptionSelect(opt)}
                className="group text-left p-4 md:p-5 border border-white/10 hover:border-white/20 hover:bg-white/5 transition-all duration-300 relative overflow-hidden bg-black/40 backdrop-blur-sm"
              >
                <span className="text-sm font-serif text-white group-hover:text-white/90 transition-colors leading-relaxed block pr-8">
                  {opt.text}
                </span>
                <ArrowRight className="absolute top-1/2 transform -translate-y-1/2 right-4 w-4 h-4 text-white/20 group-hover:text-white/60 group-hover:translate-x-1 transition-all" />
              </motion.button>
            ))}
          </div>
        </div>
      </FadeIn>
    </div>
  );
};

const EpiphanyView = ({ stage, onOptionSelect }: any) => {
  return (
    <div className="h-screen flex flex-col justify-center px-6 md:px-12 max-w-2xl mx-auto py-8 md:py-12 pt-24">
      <FadeIn delay={0.2}>
        <div className="flex items-center gap-2 mb-8 md:mb-12">
           <div className="w-1.5 h-1.5 bg-white/60 rounded-full"></div>
          <span className="text-white/40 text-[10px] tracking-widest uppercase font-mono">EPIPHANY</span>
        </div>
        
        <div className="mb-12 md:mb-16">
          {stage.description?.split('\n').map((line: string, i: number) => (
            <p 
              key={i} 
              className={`font-serif text-lg md:text-xl leading-relaxed text-white/90 ${
                i === stage.description.split('\n').length - 1 ? 'text-white/60' : ''
              }`}
            >
              {line}
            </p>
          ))}
        </div>
      </FadeIn>
      
      <div className="space-y-4 md:space-y-6">
        {stage.options?.map((opt: Option, idx: number) => (
          <motion.button
            key={idx}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 + idx * 0.1, duration: 0.6 }}
            onClick={() => onOptionSelect(opt)}
            className="block w-full text-left group pb-4 border-b border-white/10 last:border-b-0 hover:border-white/30 transition-colors"
          >
            <h4 className="font-serif text-base md:text-lg text-white/90 mb-1.5 group-hover:text-[#a78bfa] transition-colors">
              {opt.text}
            </h4>
            <p className="text-sm text-white/60 italic font-serif leading-relaxed">"{opt.narrative}"</p>
          </motion.button>
        ))}
      </div>
    </div>
  );
};

const InterludeView = ({ stage, onNext }: any) => {
  const [animationPhase, setAnimationPhase] = useState<'attribution' | 'quote' | 'strikethrough' | 'reflection' | 'button'>('attribution');
  
  useEffect(() => {
    if (!stage) return;
    const t1 = setTimeout(() => setAnimationPhase('quote'), 500);
    const t2 = setTimeout(() => setAnimationPhase('strikethrough'), 2500);
    const t3 = setTimeout(() => setAnimationPhase('reflection'), 4000);
    const t4 = setTimeout(() => setAnimationPhase('button'), 5500);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4); };
  }, [stage]);

  const mainQuote = stage.quote || stage.mainQuote || '';

  return (
    <div className="h-screen flex flex-col items-center justify-center p-6 md:p-8 text-center relative">
      {stage.attribution && animationPhase !== 'attribution' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="text-xs md:text-sm text-white/40 mb-6 md:mb-8 tracking-widest uppercase"
        >
          {stage.attribution}
        </motion.div>
      )}
      
      {mainQuote && animationPhase !== 'attribution' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mb-6 md:mb-8"
        >
          <p className={`text-2xl md:text-4xl lg:text-5xl font-display text-white leading-relaxed max-w-3xl mx-auto transition-all duration-1000 ${
            animationPhase === 'strikethrough' || animationPhase === 'reflection' || animationPhase === 'button' 
              ? 'line-through opacity-40 decoration-white/50 blur-[1px]' 
              : ''
          }`}>
            "{mainQuote}"
          </p>
        </motion.div>
      )}
      
      {stage.reflection && (animationPhase === 'reflection' || animationPhase === 'button') && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1 }}
          className="mb-6 md:mb-8"
        >
          <p className="text-base md:text-xl lg:text-2xl font-serif text-white/90 leading-relaxed max-w-2xl mx-auto whitespace-pre-line italic">
            {stage.reflection}
          </p>
        </motion.div>
      )}
      
      {animationPhase === 'button' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="mb-6 md:mb-8 mt-12"
        >
          <Button 
            onClick={onNext} 
            variant="secondary"
            className="px-4 py-2 text-sm md:text-base"
          >
            {stage.buttonText || '面对抉择'}
          </Button>
        </motion.div>
      )}
    </div>
  );
};

const TransitionView = ({ stage, onNext }: any) => (
  <div className="h-screen flex flex-col items-center justify-center px-8 text-center cursor-pointer" onClick={onNext}>
    <FadeIn>
      <div className="mb-4">
            <div className="flex items-start justify-center leading-none select-none font-serif">
                <span className="text-[9rem] md:text-[11rem] font-thin text-white tracking-tighter">29</span>
                <span className="text-[3.5rem] md:text-[4rem] font-thin text-white/40 mt-5 md:mt-7 -ml-0.5">.99</span>
            </div>
      </div>
      <h2 className="text-xl md:text-2xl font-serif text-white/90 mb-6 tracking-widest mt-4">{stage.title}</h2>
      <p className="text-white/60 font-serif text-lg md:text-xl max-w-xl mx-auto leading-relaxed">{stage.description}</p>
      <div className="mt-12 animate-pulse text-white/30 text-xs tracking-widest uppercase">[ Tap to Continue ]</div>
    </FadeIn>
  </div>
);

const LoadingView = ({ stage, onNext, history }: any) => {
  const [name, setName] = useState<string>(localStorage.getItem('urbanOdyssey_nickname') || '');
  const submit = () => {
    localStorage.setItem('urbanOdyssey_nickname', name.trim());
    onNext();
  };
  return (
    <div className="h-screen flex flex-col items-center justify-center bg-black">
      <div className="flex flex-col items-center mb-4">
        <CrescentLoader size={40} />
      </div>
      <FadeIn>
        <h2 className="text-lg md:text-xl font-serif text-white/80 tracking-widest text-center mb-6">{stage.title}</h2>
        {history && (
          (() => {
            const n = getLoadingNarrative(history);
            return (
              <div className="text-center max-w-lg md:max-w-xl mx-auto mb-10 px-6">
                <div className="text-white/75 font-serif text-sm md:text-base leading-relaxed">{n.body}</div>
              </div>
            );
          })()
        )}
        <div className="flex flex-col items-center gap-3 mt-8 mb-8">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => { if ((e as any).key === 'Enter') submit(); }}
            placeholder="输入你的昵称"
            className="w-64 md:w-72 px-0 py-2 bg-transparent border-b border-white/20 text-white/90 font-serif tracking-wide focus:outline-none focus:border-white/40 placeholder-white/50 text-sm"
          />
          <Button onClick={submit} className="px-3 py-1.5 text-sm border-0 bg-transparent text-white/80 hover:text-white">提交昵称</Button>
        </div>
      </FadeIn>
    </div>
  );
};

const NicknameView = ({ stage, onNext }: any) => {
  const [name, setName] = useState<string>(localStorage.getItem('urbanOdyssey_nickname') || '');
  const save = () => {
    localStorage.setItem('urbanOdyssey_nickname', name.trim());
    onNext();
  };
  return (
    <div className="h-screen flex flex-col items-center justify-center px-8 text-center bg-black">
      <FadeIn>
        <h2 className="text-2xl font-serif text-white mb-4">{stage.title}</h2>
        <p className="text-white/60 font-serif text-sm mb-6">{stage.description}</p>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="输入你的昵称"
          className="px-4 py-2 bg-white/10 border border-white/20 text-white font-serif tracking-wide focus:outline-none focus:border-white/40"
        />
        <div className="mt-6">
          <Button onClick={save}>继续</Button>
        </div>
      </FadeIn>
    </div>
  );
};

const EpiphanyMessageView = ({ stage, onNext }: any) => (
  <div className="h-screen flex flex-col items-center justify-center px-8 text-center max-w-4xl mx-auto relative overflow-hidden bg-black">
    <div className="absolute inset-0 bg-gradient-to-t from-[#a78bfa]/10 to-transparent pointer-events-none" />
    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-white/5 blur-[100px] rounded-full pointer-events-none" />
    
    <FadeIn className="relative z-10 w-full flex flex-col items-center">
      <div className="max-w-xl text-left w-full">
          <div className="mb-8 text-[#a78bfa] font-serif italic text-2xl tracking-wide opacity-80">
            {stage.phase}
          </div>
          
          <h2 className="text-3xl md:text-5xl font-serif text-white mb-10 leading-tight">
            {stage.title}
          </h2>
          
          <div className="mb-10">
             <p className="text-white/90 font-serif text-base md:text-lg leading-relaxed whitespace-pre-line">
               {stage.description}
             </p>
          </div>
    
          {stage.quote && (
            <p className="text-white/50 font-serif italic text-lg mb-16 pl-6 border-l border-white/20">
               {stage.quote}
            </p>
          )}
      </div>
      
      <Button onClick={onNext} className="bg-white text-black hover:bg-white/90 hover:scale-105 transition-transform self-center">
        翻开账单
      </Button>
    </FadeIn>
  </div>
);

const ReflectionView = ({ stage, onNext }: any) => (
  <div className="h-screen flex flex-col items-center justify-center px-8 text-center relative pt-20">
     <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-transparent to-black/80 pointer-events-none" />
     <FadeIn className="relative z-10 max-w-2xl mx-auto">
         {stage.attribution && <div className="mb-8 text-xs tracking-[0.2em] text-white/40 uppercase font-serif">{stage.attribution}</div>}
         
         <h2 className="text-2xl md:text-4xl font-serif text-white mb-10 italic leading-relaxed relative inline-block">
            "{stage.mainQuote}"
         </h2>
         <div className="space-y-3 mb-16">
            {stage.reflection?.split('\n').map((line: string, i: number) => (
                <p key={i} className="text-white/70 font-serif text-lg">{line}</p>
            ))}
         </div>
         <Button onClick={onNext} variant="primary">{stage.buttonText || 'Continue'}</Button>
    </FadeIn>
  </div>
);

const AuditIntroView = ({ stage, onNext }: any) => (
    <div className="h-screen flex flex-col items-center justify-center px-8 text-center bg-black">
        <FadeIn>
            <h2 className="text-4xl font-display text-white mb-6">{stage.title}</h2>
            <p className="text-white/60 font-serif text-lg max-w-md mx-auto">{stage.description}</p>
            <div className="mt-12">
                <Button onClick={onNext}>Start Audit</Button>
            </div>
        </FadeIn>
    </div>
);

const AuditReportView = ({ history, onNext }: any) => {
  const choiceHistory = history.filter((h: any) => h.stageType === 'choice');

  return (
    <div className="min-h-screen py-10 px-4 bg-[#050505] pt-20">
      <div className="max-w-3xl mx-auto">
        <FadeIn>
          <div className="text-center mb-6 md:mb-16">
            <h2 className="text-xs tracking-[0.5em] text-white/40 mb-2 md:mb-4 uppercase">The Accumulation</h2>
            <h1 className="text-2xl md:text-4xl font-display text-white border-b border-white/10 pb-4 md:pb-8 inline-block px-4 md:px-12">
              Life Audit Report
            </h1>
          </div>
        </FadeIn>

        <div className="space-y-6 md:space-y-16">
          {choiceHistory.map((item: any, idx: number) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.05, duration: 0.5 }}
              className="relative pl-4 md:pl-0"
            >
              <div className="md:grid md:grid-cols-12 gap-4 md:gap-8 items-baseline group">
                <div className="col-span-3 text-left md:text-right mb-2 md:mb-0 pl-2 md:pl-0">
                  <div className="flex flex-row items-center gap-1.5 md:gap-2 justify-start md:justify-end">
                    <span className="text-white/60 font-serif text-xs md:text-sm">AGE {item.age}</span>
                    <span className="text-white/30 text-[10px] md:text-xs tracking-wider uppercase">{item.title}</span>
                  </div>
                </div>
                
                <div className="col-span-9 md:border-l md:border-white/10 pl-2 md:pl-8 pb-4 md:pb-0 group-hover:border-white/20 transition-colors duration-500">
                  <p className="text-base md:text-xl lg:text-2xl font-serif text-white leading-relaxed mb-2 md:mb-4">
                    {item.narrative}
                  </p>
                  <div className="flex flex-col gap-2 md:gap-4 md:flex-row text-[10px] md:text-xs tracking-widest font-serif">
                    <span className="text-red-400/80 flex items-center gap-1 md:gap-2">
                       COST: {item.cost}
                    </span>
                    <span className="text-green-400/80 flex items-center gap-1 md:gap-2">
                       ASSET: {item.asset}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-8 md:mt-16 text-center pb-10">
          <Button onClick={onNext}>VIEW FINAL DESTINY</Button>
        </div>
      </div>
    </div>
  );
};

const TrackAdaptationView = ({ stage, onNext }: any) => (
    <div className="h-screen flex flex-col items-center justify-center px-8 text-center" onClick={onNext}>
        <FadeIn className="relative z-10 max-w-xl">
            <div className="mb-6 md:mb-8 flex justify-center">
                {stage.id === 'track_adaptation_cruise' ? (
                  <div className="relative w-16 h-16 rounded-full flex items-center justify-center">
                    <div className="absolute inset-0 rounded-full ring-2 ring-[#a78bfa]/30" />
                    <div className="absolute inset-2 rounded-full bg-[#a78bfa]/10" />
                    <RefreshCcw className="w-6 h-6 text-[#a78bfa]" strokeWidth={1.5} />
                  </div>
                ) : (
                  <div className="relative w-16 h-16 rounded-full flex items-center justify-center">
                    <div className="absolute inset-0 rounded-full ring-2 ring-[#a78bfa]/30" />
                    <div className="absolute inset-2 rounded-full bg-[#a78bfa]/10" />
                    <Zap className="w-6 h-6 text-[#a78bfa]" strokeWidth={1.5} />
                  </div>
                )}
            </div>
            {stage.subtitle && (
              <div className="text-[10px] tracking-[0.25em] uppercase text-[#a78bfa] mb-3">{stage.subtitle}</div>
            )}
            <h2 className="text-3xl md:text-4xl font-serif text-white mb-6">{stage.title}</h2>
            <div className="space-y-3 mb-10 text-white/60 font-serif text-sm tracking-widest">
                <p className="flex justify-between border-b border-white/10 pb-2"><span>系统状态</span> <span className="text-[#a78bfa]/80">{stage.metrics?.system || 'OK'}</span></p>
                <p className="flex justify-between border-b border-white/10 pb-2"><span>情绪波动指数</span> <span className="text-[#a78bfa]/80">{stage.metrics?.mood || 'NOMINAL'}</span></p>
                <p className="flex justify-between border-b border-white/10 pb-2"><span>效率转化率</span> <span className="text-[#a78bfa]/80">{stage.metrics?.efficiency || 'OPTIMAL'}</span></p>
            </div>
            <p className="text-white font-serif text-lg leading-relaxed mb-10 md:mb-12">{stage.description}</p>
            <Button onClick={onNext}>Continue Journey</Button>
        </FadeIn>
    </div>
);

const ReleaseTagsView = ({ stage, onNext }: any) => {
  const bindingTags = [
    "同龄人压力", "大厂总监", "年薪百万", "KPI", "学区房", 
    "体面", "完美伴侣", "35岁危机", "上岸", "必须", "有用",
    "成功", "稳定", "晋升", "买房", "结婚", "生子", "内卷",
    "优绩主义", "情绪稳定", "懂事", "靠谱", "合群", "高情商", "财富自由",
    "比较", "焦虑", "平庸", "讨好", "乖巧", "听话", "安稳", "编制", "户口", "面子",
    "别人的眼光", "还没买车", "还没二胎", "还没升职", "还没加薪", "还没退休"
  ];
  
  const [clickedTags, setClickedTags] = useState<Set<string>>(new Set());
  const [tagStates, setTagStates] = useState<any[]>([]);
  const [phase, setPhase] = useState<'active' | 'freedom'>('active');
  const containerRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const states = bindingTags.map((tag, i) => {
      return {
        id: i,
        tag,
        x: Math.random() * 90 + 5,
        y: Math.random() * 90 + 5,
        vx: (Math.random() - 0.5) * 0.15,
        vy: (Math.random() - 0.5) * 0.15,
      };
    });
    setTagStates(states);
  }, []);
  
  useEffect(() => {
    if (tagStates.length === 0) return;
    let frameId: number;
    const animate = () => {
      setTagStates(prev => prev.map(state => {
        if (clickedTags.has(state.tag)) return state;
        let { x, y, vx, vy } = state;
        x += vx; y += vy;
        
        if (x <= 5 || x >= 95) vx = -vx;
        if (y <= 5 || y >= 95) vy = -vy;

        if (x > 25 && x < 75 && y > 40 && y < 60) {
            const dx = x - 50;
            const dy = y - 50;
            vx += dx * 0.02;
            vy += dy * 0.02;
        }
        
        return { ...state, x, y, vx, vy };
      }));
      frameId = requestAnimationFrame(animate);
    };
    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, [tagStates.length, clickedTags]);
  
  const handleTagClick = (tag: string, e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (!clickedTags.has(tag)) {
      setClickedTags(prev => new Set([...prev, tag]));
      if (clickedTags.size + 1 >= bindingTags.length) {
        triggerFreedom();
      }
    }
  };

  const triggerFreedom = () => {
    setPhase('freedom');
    try {
      localStorage.setItem('urbanOdyssey_shedding_tags', JSON.stringify(Array.from(clickedTags)));
    } catch {}
    setTimeout(onNext, 4000); 
  }
  
  return (
    <div ref={containerRef} className="h-screen w-full fixed inset-0 overflow-hidden bg-[#050505] flex flex-col items-center justify-center">
      <AnimatePresence>
        {phase === 'active' && (
          <motion.div 
            key="instruction"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            // 3. Fix: Use left-1/2 -translate-x-1/2 to ensure stable center positioning during exit animation
            className="absolute top-1/2 left-1/2 w-full -translate-x-1/2 -translate-y-1/2 z-20 text-center pointer-events-none"
          >
            <div className="pointer-events-auto inline-block">
                <h1 className="text-3xl md:text-4xl font-serif text-white/90 mb-3">{stage.title}</h1>
                <p className="text-sm text-white/50 tracking-widest mb-6">{stage.description}</p>
            <button 
                   onClick={(e) => { triggerFreedom(); }}
                   className="px-6 py-2 border border-white/20 text-white/80 hover:bg-white/10 hover:border-white/40 transition-all font-serif tracking-widest text-sm cursor-pointer z-50 relative"
                >
                  CONTINUE
                </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {phase === 'freedom' && (
           <motion.div
            key="freedom"
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 2, ease: "easeOut", delay: 1 }}
            className="absolute inset-0 flex items-center justify-center z-30 pointer-events-none"
           >
              <h1 className="text-[15vw] font-serif text-white font-light tracking-tight leading-none text-center">自由</h1>
           </motion.div>
        )}
      </AnimatePresence>
      
      <div className="absolute inset-0 z-10 w-full h-full pointer-events-auto">
        <AnimatePresence>
        {phase === 'active' && tagStates.map((state) => !clickedTags.has(state.tag) && (
          <motion.div
            key={state.id}
            initial={{ opacity: 0 }}
            animate={{ 
              left: `${state.x}%`, 
              top: `${state.y}%`,
              opacity: 1
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            className="absolute font-serif whitespace-nowrap cursor-pointer px-3 py-1.5 md:px-4 md:py-2 rounded-full border text-white/60 border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/30 hover:text-white hover:scale-110 transition-all select-none z-10"
            onClick={(e) => handleTagClick(state.tag, e)}
            style={{ transform: 'translate(-50%, -50%)', fontSize: '0.9rem' }}
          >
            {state.tag}
          </motion.div>
        ))}
        </AnimatePresence>
      </div>
    </div>
  );
};

const CloudView = ({ onNext }: any) => {
  const tags = [
    "数字游民", "独立开发者", "咖啡师", "咨询顾问", "Gap Year", "策展人", "农场主", 
    "内容创作者", "心理咨询师", "木匠", "插画师", "瑜伽教练", "花艺师", "陶艺师", 
    "买手", "私厨", "废墟探险家", "冥想导师", "精酿啤酒师", "观察者", "自由撰稿人",
    "酒店试睡员", "小酒馆主理人", "古着店主", "宠物沟通师", "旅行博主", "不婚主义",
    "书店店员", "独立音乐人", "芳疗师", "其它", "环球旅行", "民宿老板", "调酒师", "潜水教练",
    "滑雪教练", "全职儿女", "家庭主夫", "诗人", "小说家", "流浪艺人", "塔罗师"
  ];
  
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [tagPositions, setTagPositions] = useState<any[]>([]);

  useEffect(() => {
    const cells: {x: number; y: number}[] = [];
    for (let xi = 12; xi <= 88; xi += 16) {
      for (let yi = 12; yi <= 88; yi += 16) {
        const xRadius = 15;
        const yRadius = 12;
        const nd = Math.pow((xi - 50)/xRadius, 2) + Math.pow((yi - 50)/yRadius, 2);
        if (nd >= 1.2) cells.push({ x: xi, y: yi });
      }
    }
    // shuffle
    for (let i = cells.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [cells[i], cells[j]] = [cells[j], cells[i]];
    }
    let positions: any[] = tags.map((tag, i) => {
      const c = cells[i % cells.length];
      const jitterX = (Math.random() - 0.5) * 6;
      const jitterY = (Math.random() - 0.5) * 6;
      return {
        id: i,
        tag,
        x: Math.min(95, Math.max(5, c.x + jitterX)),
        y: Math.min(95, Math.max(5, c.y + jitterY)),
        delay: Math.random() * 1.5,
        duration: 4 + Math.random() * 3
      };
    });
    const minDist = 10;
    for (let iter = 0; iter < 8; iter++) {
      for (let i = 0; i < positions.length; i++) {
        for (let j = i + 1; j < positions.length; j++) {
          const dx = positions[i].x - positions[j].x;
          const dy = positions[i].y - positions[j].y;
          const dist = Math.sqrt(dx*dx + dy*dy);
          if (dist < minDist) {
            const push = (minDist - dist) / 2;
            const angle = Math.atan2(dy, dx);
            positions[i].x = Math.min(95, Math.max(5, positions[i].x + Math.cos(angle) * push));
            positions[i].y = Math.min(95, Math.max(5, positions[i].y + Math.sin(angle) * push));
            positions[j].x = Math.min(95, Math.max(5, positions[j].x - Math.cos(angle) * push));
            positions[j].y = Math.min(95, Math.max(5, positions[j].y - Math.sin(angle) * push));
          }
        }
      }
    }
    setTagPositions(positions);
  }, []);

  const toggle = (t: string) => {
    const next = new Set(selected);
    if (next.has(t)) next.delete(t);
    else next.add(t);
    setSelected(next);
  }
  
  return (
    <div className="h-screen w-full relative overflow-hidden bg-black">
      {/* 4. Visual Layer: Added radial gradient mask as requested */}
      <div 
        className="absolute inset-0 z-10 w-full h-full pointer-events-auto" 
        style={{ 
            maskImage: 'radial-gradient(ellipse at center, black 0%, black 60%, transparent 95%)',
            WebkitMaskImage: 'radial-gradient(ellipse at center, black 0%, black 60%, transparent 95%)'
        }}
      >
        {tagPositions.map((p) => (
          <motion.div
            key={p.id}
            className="absolute pointer-events-auto"
            style={{ 
              left: `${p.x}%`,
              top: `${p.y}%`,
              transform: 'translate(-50%, -50%)'
            }}
            animate={{ 
              y: [0, -15, 0],
            }}
            transition={{ 
              y: { duration: p.duration, repeat: Infinity, ease: "easeInOut", delay: p.delay },
            }}
          >
             <div 
               className={`font-serif cursor-pointer select-none transition-all duration-300 ${selected.has(p.tag) ? 'text-[#a78bfa] font-bold scale-110 opacity-100' : 'text-white/60 hover:text-white opacity-60'}`}
               style={{ fontSize: `${Math.random() * 0.5 + 0.9}rem` }}
               onClick={() => toggle(p.tag)}
             >
                {p.tag}
             </div>
          </motion.div>
        ))}
      </div>

      {/* UI Layer */}
      <div className="absolute inset-0 z-20 flex flex-col items-center justify-center pointer-events-none">
         <FadeIn className="text-center pointer-events-auto p-8">
            <h1 className="text-2xl md:text-3xl font-serif text-white mb-2 tracking-wide">WILDERNESS</h1>
            <p className="text-white/60 text-[11px] md:text-xs tracking-widest mb-6">选择你感兴趣的可能性</p>
            
            <button 
               onClick={() => { try { localStorage.setItem('urbanOdyssey_becoming_tags', JSON.stringify(Array.from(selected))); } catch {}; onNext(); }}
               className="text-white/90 text-sm tracking-[0.2em] transition-all uppercase hover:text-[#a78bfa] flex items-center justify-center gap-2 mx-auto"
            >
                 {selected.size > 0 ? `我选好了 ${selected.size}` : "跳过"} <ArrowRight className="w-3 h-3" />
            </button>
         </FadeIn>
      </div>
    </div>
  );
};

const VerdictView = ({ history, onRestart }: any) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const tableSectionRef = useRef<HTMLDivElement>(null);
  const [nickname] = useState<string>(localStorage.getItem('urbanOdyssey_nickname') || '');
  
  const scores = history.reduce((acc: any, curr: any) => {
    if (!curr.scores) return acc;
    Object.keys(curr.scores).forEach(key => {
      acc[key] = (acc[key] || 0) + curr.scores[key];
    });
    return acc;
  }, {});

  const archetype = calculateArchetype(scores, history);
  const details = getArchetypeDetails(archetype);
  const choiceHistory = history.filter((h: any) => h.stageType === 'choice' && (h.asset || h.cost));
  const ep7 = history.find((h: any) => h.stageId === '30_epiphany');
  const isPivot = !!ep7 && ((ep7.text || '').includes('Pivot') || (ep7.text || '').includes('换') || (ep7.text || '').includes('路'));
  let sheddingTags: string[] = [];
  let becomingTags: string[] = [];
  try {
    const a = localStorage.getItem('urbanOdyssey_shedding_tags');
    const b = localStorage.getItem('urbanOdyssey_becoming_tags');
    if (a) sheddingTags = JSON.parse(a);
    if (b) becomingTags = JSON.parse(b);
  } catch {}

  const handleDownload = async () => {
    if (!cardRef.current) return;
    try {
      const canvas = await (window as any).html2canvas(cardRef.current, {
        backgroundColor: '#000000',
        scale: Math.max(2, Math.floor(window.devicePixelRatio || 2)),
        useCORS: true,
        letterRendering: true,
        scrollY: -window.scrollY,
        scrollX: -window.scrollX,
        removeContainer: true,
        windowWidth: cardRef.current.offsetWidth,
        windowHeight: cardRef.current.offsetHeight
      });
      const link = document.createElement('a');
      link.download = `Fate-Line-${archetype.replace(/\s+/g, '-')}.png`;
      link.href = canvas.toDataURL();
      link.click();
    } catch (e) {
      console.error('Download failed', e);
      alert('Use screenshot');
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 pt-8 md:pt-12 bg-[#050505]">
      <FadeIn>
        <div ref={cardRef} className="max-w-xl mx-auto bg-black p-6 md:p-8 relative">
            <div className="text-center mb-8">
              <h2 className="text-4xl md:text-5xl font-serif text-white mb-2">
                {details.title.split(' ')[0]}
              </h2>
              <div className="text-white/60 text-sm tracking-[0.2em] uppercase font-serif">
                  {details.subtitle}
              </div>
              {nickname && (
                <div className="text-[#a78bfa] text-xs tracking-widest font-serif mt-2">@{nickname}</div>
              )}
            </div>
            
            <p className="text-white/70 font-serif text-center text-sm leading-relaxed mb-8 max-w-md mx-auto">
              {details.desc}
            </p>

            {/* Wilderness extras order: BECOMING -> SHEDDING when Pivot */}
            {isPivot && (
              <div className="mt-2 mb-6">
                <div className="text-[10px] tracking-widest uppercase font-serif mb-1" style={{ color: 'rgba(129, 216, 208, 0.6)' }}>BECOMING</div>
                <div className="font-serif text-xs md:text-sm" style={{ color: '#81D8D0' }}>
                  {becomingTags.length > 0 ? becomingTags.join(' · ') : '探索中'}
                </div>
                <div className="text-[10px] tracking-widest text-white/40 uppercase font-serif mt-4 mb-1">SHEDDING</div>
                <div className="font-serif text-xs md:text-sm text-white/50">
                  {sheddingTags.length > 0 ? (
                    <span>{sheddingTags.join(' · ')}</span>
                  ) : (
                    <span className="text-white/40">未选择标签</span>
                  )}
                </div>
              </div>
            )}

            <div ref={tableSectionRef} className="mb-8 border-t border-white/10 border-b relative">
               <div className="grid grid-cols-2 py-2 text-[9px] tracking-widest text-white/40 uppercase font-serif border-b border-white/10">
                  {isPivot ? (
                    <>
                      <div>HISTORY LOG</div>
                      <div className="text-right">CLEARING / PACKING</div>
                    </>
                  ) : (
                    <>
                      <div>Choice</div>
                      <div className="text-right">Cost / Gain</div>
                    </>
                  )}
               </div>
               
               <div className="py-1 space-y-2">
                 {choiceHistory.map((item: any, idx: number) => (
                   <div key={idx} className="grid grid-cols-2 gap-3">
                      <div className="font-serif text-white/60 text-xs md:text-sm pt-0.5">{item.title}</div>
                      <div className={`text-right flex flex-col text-[11px] md:text-xs font-serif ${isPivot ? 'text-white/60' : ''}`}>
                         {item.cost && (
                           <span className={`${isPivot ? '' : 'text-red-500/80'} mb-0.5`}>-{item.cost}</span>
                         )}
                         {item.asset && (
                           <span className={`${isPivot ? '' : 'text-green-500/80'}`}>+{item.asset}</span>
                         )}
                      </div>
                   </div>
                ))}
              </div>
            </div>


            <div className="mb-6 space-y-2">
               <div className="text-[9px] tracking-widest text-white/30 uppercase font-serif mb-3">SUMMARY</div>
              <div className="flex items-start gap-3">
                <span className="text-green-500 font-bold text-xs mt-1">+</span>
                <span className="text-white/80 font-serif text-xs md:text-sm">{details.asset}</span>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-red-500 font-bold text-xs mt-1">-</span>
                <span className="text-white/80 font-serif text-xs md:text-sm">{details.cost}</span>
              </div>
            </div>


            <div className="text-center relative mt-6">
              <div className="text-white/20 text-4xl font-serif mb-2">"</div>
              <p className="text-white font-serif text-lg italic tracking-wide">
                {details.quote}
              </p>
            </div>
        </div>

        <div className="flex gap-4 justify-center items-center mt-6 pb-10">
          <Button onClick={handleDownload} variant="secondary" className="min-w-[140px] flex items-center justify-center">
            <Download className="w-4 h-4 mr-2" /> SAVE
          </Button>
          <Button onClick={onRestart} className="min-w-[140px] flex items-center justify-center">
             <RefreshCcw className="w-4 h-4 mr-2" /> RESTART
          </Button>
        </div>
      </FadeIn>
    </div>
  );
};

const App = () => {
  const [currentStageId, setCurrentStageId] = useState<string>('intro');
  const [history, setHistory] = useState<any[]>([]);
  const [rewindProgress, setRewindProgress] = useState(0);
  const [triggerThreadPulse, setTriggerThreadPulse] = useState(false);
  const [appIsResetting, setAppIsResetting] = useState(false); // 5. Fix Restart Flash

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('reset') === '1') {
        localStorage.clear();
        setHistory([]);
        setRewindProgress(0);
        setCurrentStageId('intro');
      }
    } catch {}
  }, []);

  useEffect(() => {
    const savedId = localStorage.getItem('urbanOdyssey_currentStageId');
    const savedHistory = localStorage.getItem('urbanOdyssey_history');
    if (savedId && STAGES[savedId]) {
      setCurrentStageId(savedId);
    }
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error('Failed to parse history', e);
      }
    }
  }, []);

  useEffect(() => {
    // 5. Do not save state during reset to avoid saving empty state
    if (currentStageId !== 'intro' && !appIsResetting) {
      localStorage.setItem('urbanOdyssey_currentStageId', currentStageId);
      localStorage.setItem('urbanOdyssey_history', JSON.stringify(history));
    }
  }, [currentStageId, history, appIsResetting]);

  const handleNext = (nextIdOverride?: string) => {
    const stage = STAGES[currentStageId];
    const nextId = nextIdOverride || stage.next;
    
    if (nextId && STAGES[nextId]) {
      setCurrentStageId(nextId);
    } else {
        console.warn('Target stage not found:', nextId);
    }
  };

  const handleOptionSelect = (option: Option) => {
    setTriggerThreadPulse(true);
    setTimeout(() => setTriggerThreadPulse(false), 500);

    const stage = STAGES[currentStageId];
    
    const newHistory = [...history, {
      stageId: currentStageId,
      stageType: stage.type,
      title: stage.title,
      age: stage.age,
      ...option
    }];
    setHistory(newHistory);

    let nextId = stage.next;
    
    if (currentStageId === '30_epiphany') {
      if (option.text.includes('Pivot') || option.text.includes('换条路走')) {
          nextId = 'release_tags';
      } else if (option.text.includes('Climb') || option.text.includes('继续攀登')) {
          nextId = 'track_adaptation_accelerate';
      } else if (option.text.includes('Stay') || option.text.includes('在此停留')) {
          nextId = 'track_adaptation_cruise';
      } else {
          nextId = 'track_adaptation';
      }
    }

    if (nextId && STAGES[nextId]) {
      setCurrentStageId(nextId);
    } else {
       console.warn('Target stage not found:', nextId);
    }
  };

  const handleRestart = () => {
    // 5. Restart Logic: Set state to hide components before data wipe
    setAppIsResetting(true);
    
    // Allow exit animation to play (600ms matching motion.div exit)
    setTimeout(() => {
        localStorage.clear();
        setHistory([]);
        setRewindProgress(0);
        setCurrentStageId('intro');
        // Small buffer to let state settle
        setTimeout(() => setAppIsResetting(false), 50);
    }, 600);
  };

  const stage = STAGES[currentStageId];
  if (!stage) return <div className="text-white p-10">Stage not found: {currentStageId}</div>;

  const renderStage = () => {
    switch (stage.type) {
      case 'intro':
        return <IntroView onStart={() => handleNext()} onProgress={setRewindProgress} onPulse={() => { setTriggerThreadPulse(true); setTimeout(() => setTriggerThreadPulse(false), 500); }} />;
      case 'choice':
        return <ChoiceView stage={stage} onOptionSelect={handleOptionSelect} />;
      case 'interlude':
        return <InterludeView stage={stage} onNext={() => handleNext()} />;
      case 'transition':
        return <TransitionView stage={stage} onNext={() => handleNext()} />;
      case 'loading':
        return <LoadingView stage={stage} onNext={handleNext} history={history} />;
      case 'nickname':
        return <NicknameView stage={stage} onNext={() => handleNext()} />;
      case 'epiphany_message':
        return <EpiphanyMessageView stage={stage} onNext={() => handleNext()} />;
      case 'epiphany':
        return <EpiphanyView stage={stage} onOptionSelect={handleOptionSelect} />;
      case 'reflection':
        return <ReflectionView stage={stage} onNext={() => handleNext()} />;
      case 'audit_intro':
        return <AuditIntroView stage={stage} onNext={() => handleNext()} />;
      case 'audit_report':
        return <AuditReportView history={history} onNext={() => handleNext()} />;
      case 'track_adaptation':
        return <TrackAdaptationView stage={stage} onNext={() => handleNext()} />;
      case 'release_tags':
        return <ReleaseTagsView stage={stage} onNext={() => handleNext()} />;
      case 'cloud':
        return <CloudView onNext={() => handleNext()} />;
      case 'verdict':
        return <VerdictView history={history} onRestart={handleRestart} />;
      default:
        return <div className="text-white p-10">Unknown stage type: {stage.type}</div>;
    }
  };

  return (
    <div className="font-sans text-white bg-[#050505] min-h-screen selection:bg-[#a78bfa] selection:text-white overflow-x-hidden relative">
      <SingleThread stageId={currentStageId} type={stage.type} progress={rewindProgress} pulse={triggerThreadPulse} />
      
      {stage.type === 'choice' && stage.phase && (
         <div className="fixed top-10 left-8 flex gap-4 text-xs font-serif tracking-widest text-white/40 z-20 pointer-events-none">
            <span>{stage.phase}</span>
         </div>
      )}

      {/* 5. Hide AnimatePresence when resetting to prevent flashes */}
      {!appIsResetting && (
        <AnimatePresence mode='wait'>
          <motion.div
            key={currentStageId}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2 }} 
            className="absolute inset-0 w-full min-h-screen" 
          >
            {renderStage()}
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
};

const container = document.getElementById('root');
const root = createRoot(container!);
root.render(<App />);

export default App;
