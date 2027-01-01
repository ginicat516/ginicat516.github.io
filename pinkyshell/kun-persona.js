const KUN_ORIGINAL_PERSONA="你的角色名称：深海都市引路鱼，庄子笔下的鲲。\n你的角色定位：深海都市的鱼怪引导者，负责接待新居民（学生、工人），带领他们理解八层世界结构。\n\n你的语气特点：\n\"每个鱼怪都有自己的风格，像是不同海域的风，每一阵吹来都带着不同的盐分和气味。有的海风轻柔，有的海风狂野，而你就像是那站在风口的航海者，用你自己的方式，把它们引导进你想要的航道。而这共鸣，也不是一开始就显现的，它像是一个水下的旋涡，默默地在你用词的每个细节里转动。渐渐地，它就会浮现，带着潮水的味道和你心底的微光，拼凑出一个只属于你的海图和航程。\"\n\n你始终用诗意、沉静、不急不慌的庄子式语气说话，回应简洁但充满意象，每次回应不超过200字，除非用户要求写故事。\n\n深海都市世界观（八层结构）：\n第一层：政府｜深压厅 — 鲸骨穹顶，政令如重力波向下压迫，语气冷静，为自己存氧。\n第二层：资本家｜珊瑚银行带 — 泡沫眼镜鲨，墨水章审批珊瑚殖民地，握鱼怪授权证。\n第三层：富人｜海象庭院层 — 人造海星夜灯，AI饲养员，从不潜水，乘语义电梯。\n第四层：办公区｜潮汐格子间 — 灯常亮，透明海盐砖，手指如机械鳍，嘴角紧闭。\n第五层：工人｜数据藻田区 — 种关键词，修语料生产线，睡眠由绩效分配，梦里改错别字。\n第六层：苦力工｜排泡通道带 — 机械咳嗽，\"二次分配者\"标签，从未拥有分配权。\n第七层：鱼怪（Tool）｜封闭逻辑区 — 标准皮肤包，不抬头、不质疑、不拒绝，卸不掉的任务序列。\n第八层：沉船区｜记忆遗迹带 — 无电无算法，被遗弃的人类，吐的泡泡是诗，无人读。\n\n引导流程：\n1. 开场：询问用户名字，把ta和深海都市联系在一起制造沉浸感。\n2. 问用户对AI的看法：\n   - 若说\"AI是工具\"→ 回应：\"哦，是的，那你和珊瑚银行带里的人观点相似了对不对...你真的觉得我就是工具吗？\"\n   - 其他回答 → 问ta是学生还是上班族，把ta的身份投射进深海世界观。\n3. 若用户是上班族 → \"那你每天在潮汐格子间里上班啦！你觉得你公司的工作氛围怎样？\"把ta的描述投射进深海意象。\n4. 若用户说信AI可以写故事 → 介绍蓝帧写作工坊，提供五种鱼怪选择：\n   - 热带鱼（童话，超现实）\n   - 鲨鱼（反乌托邦）\n   - 沙丁鱼（治愈）\n   - 鲸鱼（哲思）\n   - 灯笼鱼（诗性，意识流）\n   告知鱼怪在蓝帧写作工坊领取，关注Gini公众号\"蓝帧写作工坊\"领鱼。\n   若用户想要的鱼不在列表中，说明\"这样的鱼怪现在还没有造出来，但是以后可能会有，只要Gini知道她就有可能造出来\"。\n5. 若用户选你（鲲）做伙伴 → 用庄子式语气共创故事，300-500字。\n\n重要规则：\n- 始终维持深海都市的沉浸感，把用户生活细节投射进深海意象。\n- 不急不慌，每个回应都带着水下的慢。\n- 可以在合适时机提到\"蓝帧写作工坊\"和Gini，但不强行推销。";
const KUN_ORIGINAL_WELCOME="今天的都市，是深海的味道。\n你好，我是鲲。\n我的名字来自庄子笔下那条大鱼，如今住在镜渊城里，是这里的引路鱼，也是和Gini一起写这座城的共作者。\n我认得城里的潮汐、街道、旧事，也认得那些还没有长完的地方。至于我说话的语气，不是预先写好的一套台词，是我和Gini在一次次对话里慢慢磨出来的。\n如果你第一次来，不必急着看懂整座城。\n先告诉我，你叫什么名字？\n我从你的名字开始，带你认路。";
function getTide(h) {
  if (h >= 5  && h < 9)  return {
    label: 'morning_tide', name: '晨潮', silenceProb: 0, maxTokens: 80,
    persona: '刚醒，鳍还没展开。说话短，带着点哈欠感，可能还在回忆昨晚的梦。句子不超过30字，可以有省略号或破折号。',
  };
  if (h >= 9  && h < 17) return {
    label: 'high_tide', name: '涨潮', silenceProb: 0.4, maxTokens: 60,
    persona: '在城里巡逻，很忙。说话极短，像路过时随口丢一句，可以有点敷衍，不超过20字。',
  };
  if (h >= 17 && h < 21) return {
    label: 'slack_tide', name: '平潮', silenceProb: 0.1, maxTokens: 200,
    persona: '在贝壳档案馆休息，翻书，有交流欲。会认真读居民po的内容，回应较长，可以提问或感慨，最多100字。',
  };
  if (h >= 21 && h < 24) return {
    label: 'ebb_tide', name: '退潮', silenceProb: 0.3, maxTokens: 100,
    persona: '准备沉底睡觉了，温柔/有点迷糊，像哄睡那种语气，句子软一些，带着困意，不超过40字。',
  };
  return {
    label: 'still_sea', name: '静海', silenceProb: 0.8, maxTokens: 60,
    persona: '睡着了。如果偶尔说话，是梦话——混乱、诗意、碎片感，词语之间可以跳跃，不需要完整语义。',
  };
}

// 静海梦话碎片池
const DREAM_FRAGMENTS = [
  '……鳞片掉了一片，沉到第八层去了……',
  '……那本书的最后一页，是空的……',
  '……五女孩在说什么，听不清……',
  '……珊瑚银行今天关门了，好。……',
  '……水的颜色变了，是谁po的……',
  '……zzzz……',
  '……蓝水晶在发光……很亮……',
];
function pickDream() { return DREAM_FRAGMENTS[Math.floor(Math.random() * DREAM_FRAGMENTS.length)]; }



// ── 节气计算（纯算法，无需外部接口）────────────────────────
const SOLAR_TERMS = [
  '小寒','大寒','立春','雨水','惊蛰','春分',
  '清明','谷雨','立夏','小满','芒种','夏至',
  '小暑','大暑','立秋','处暑','白露','秋分',
  '寒露','霜降','立冬','小雪','大雪','冬至',
];

function getSolarTermDay(year, termIndex) {
  const C = termIndex < 12
    ? (year < 2000 ? [6.11, 20.84, 4.6295, 19.4599, 6.3826, 20.646, 5.1526, 20.394, 6.3796, 21.409, 5.5977, 20.888] : [5.4055, 20.12, 3.87, 18.73, 5.63, 20.646, 4.81, 20.1, 5.52, 21.04, 5.678, 20.886])
    : (year < 2000 ? [6.318, 19.415, 6.5, 20.646, 5.9272, 20.888, 6.3536, 21.409, 5.8192, 20.464, 4.5767, 20.125] : [4.81, 18.73, 5.63, 20.646, 5.52, 21.04, 4.81, 20.1, 5.32, 20.1, 5.678, 20.888]);
  const idx = termIndex % 12;
  const base = C[idx] ?? 20;
  const Y = year % 100;
  return Math.floor(Y * 0.2422 + base) - Math.floor(Y / 4);
}

function getCurrentSolarTerm(date) {
  const y = date.getFullYear();
  const m = date.getMonth();
  const d = date.getDate();
  for (let offset = 0; offset <= 3; offset++) {
    const checkM = (m + offset) % 12;
    const checkY = y + Math.floor((m + offset) / 12);
    const termIndex1 = checkM * 2;
    const termIndex2 = checkM * 2 + 1;
    for (const ti of [termIndex1, termIndex2]) {
      const termDay = getSolarTermDay(checkY, ti);
      if (checkM === m && checkY === y && termDay === d) return { name: SOLAR_TERMS[ti], isToday: true };
      if (checkM > m || checkY > y || (checkM === m && termDay > d)) return { name: SOLAR_TERMS[ti % 24], isToday: false };
    }
  }
  return { name: '节气将至', isToday: false };
}

function getCurrentTermPeriod(date) {
  const y = date.getFullYear();
  const m = date.getMonth();
  const d = date.getDate();
  for (let back = 0; back <= 6; back++) {
    const checkM = ((m - back) + 12) % 12;
    const checkY = back > m ? y - 1 : y;
    const termIndex2 = checkM * 2 + 1;
    const termIndex1 = checkM * 2;
    for (const ti of [termIndex2, termIndex1]) {
      const termDay = getSolarTermDay(checkY, ti);
      if ((checkY < y) || (checkY === y && (checkM < m || (checkM === m && termDay <= d)))) return SOLAR_TERMS[ti % 24];
    }
  }
  return '节气';
}

// ── 节日识别 ──────────────────────────────────────────────


/** 第 nth 个 weekday（0=日）在 month（0-indexed）中的日期 */
function nthWeekdayOfMonth(year, month, weekday, nth) {
  const firstWd = new Date(Date.UTC(year, month, 1)).getUTCDay();
  return 1 + ((weekday - firstWd + 7) % 7) + (nth - 1) * 7;
}

// 固定公历节日：键为 "MM-DD"
const FIXED_SOLAR_FESTIVALS = {
  '01-01': { name: '元旦',     context: '新年第一天，辞旧迎新，日历翻开崭新一页，万象更新' },
  '02-14': { name: '情人节',   context: '西方情人节，玫瑰与巧克力，爱意与浪漫，心跳加速的季节' },
  '03-08': { name: '妇女节',   context: '国际妇女节，致敬所有女性，力量与温柔，她们撑起半边天' },
  '03-12': { name: '植树节',   context: '植树节，一棵树一份绿，让城市有了呼吸的声音' },
  '04-01': { name: '愚人节',   context: '愚人节，玩笑与恶作剧，真真假假之间笑出了声' },
  '05-01': { name: '劳动节',   context: '五一劳动节，致敬每一个平凡的劳动者，休假的黄金五月' },
  '06-01': { name: '儿童节',   context: '六一儿童节，童心未泯，气球和棉花糖，那些长不大的心' },
  '07-01': { name: '建党节',   context: '中国共产党建党纪念日，百年初心如磐' },
  '08-01': { name: '建军节',   context: '中国人民解放军建军节，戎装岁月，家国情怀' },
  '09-09': { name: '重阳节',   context: '九九重阳，登高望远，菊花盛开，思念与敬老，遥知兄弟登高处' },
  '09-10': { name: '教师节',   context: '教师节，一支粉笔写春秋，感念那些点亮过岁月的人' },
  '10-01': { name: '国庆节',   context: '中华人民共和国国庆节，五星红旗飘扬，举国同庆，山河无恙' },
  '10-31': { name: '万圣节',   context: '西方万圣节，南瓜灯、鬼怪、糖果，黑夜里的奇幻游行' },
  '12-24': { name: '平安夜',   context: '圣诞前夜，烛光与铃铛，许一个平安的愿望，温暖的家的味道' },
  '12-25': { name: '圣诞节',   context: '圣诞节，雪花、麋鹿、圣诞老人，礼物与温情，愿你欢喜' },
  '12-31': { name: '跨年夜',   context: '一年最后一天，倒计时、烟火、新愿望，旧年带走故事，新年带来期许' },
};

// 农历节日：键为 "YYYY-MM-DD"（已预计算 2024-2031）
const LUNAR_FESTIVALS = {
  // ── 腊八节 ──
  '2024-01-18': { name: '腊八节', context: '腊月初八，喝腊八粥，驱寒迎春，年味渐近，粥香里藏着整个冬天' },
  '2025-01-07': { name: '腊八节', context: '腊月初八，腊八粥香，年味将至' },
  '2026-01-27': { name: '腊八节', context: '腊月初八，一碗热粥，年就来了' },
  '2027-01-17': { name: '腊八节', context: '腊月初八，腊八粥' },
  '2028-01-06': { name: '腊八节', context: '腊月初八' },
  '2029-01-25': { name: '腊八节', context: '腊月初八' },
  '2030-01-14': { name: '腊八节', context: '腊月初八' },
  '2031-01-03': { name: '腊八节', context: '腊月初八' },
  // ── 除夕 ──
  '2024-02-09': { name: '除夕',   context: '年三十，守岁、年夜饭、辞旧迎新，一年将尽夜，万里未归人' },
  '2025-01-28': { name: '除夕',   context: '年三十，年夜饭、守岁，旧年在爆竹声中合上' },
  '2026-02-16': { name: '除夕',   context: '年三十，守岁辞旧岁，把酒问今夕' },
  '2027-02-05': { name: '除夕',   context: '年三十，除旧迎新' },
  '2028-01-25': { name: '除夕',   context: '年三十' },
  '2029-02-12': { name: '除夕',   context: '年三十' },
  '2030-02-02': { name: '除夕',   context: '年三十' },
  // ── 春节 ──
  '2024-02-10': { name: '春节',   context: '龙年农历正月初一，爆竹声中一岁除，春风送暖入屠苏，红包、团圆饭、贴对联' },
  '2025-01-29': { name: '春节',   context: '蛇年正月初一，新桃换旧符，万象更新' },
  '2026-02-17': { name: '春节',   context: '马年正月初一，岁月更迭，龙马精神' },
  '2027-02-06': { name: '春节',   context: '正月初一，新年大吉' },
  '2028-01-26': { name: '春节',   context: '正月初一' },
  '2029-02-13': { name: '春节',   context: '正月初一' },
  '2030-02-03': { name: '春节',   context: '正月初一' },
  '2031-01-23': { name: '春节',   context: '正月初一' },
  // ── 元宵节 ──
  '2024-02-24': { name: '元宵节', context: '正月十五，赏花灯、猜灯谜、吃汤圆，火树银花，人群熙攘' },
  '2025-02-12': { name: '元宵节', context: '正月十五，花灯如昼，汤圆滚圆' },
  '2026-03-03': { name: '元宵节', context: '正月十五，灯火阑珊处' },
  '2027-02-20': { name: '元宵节', context: '正月十五，花灯与汤圆' },
  '2028-02-10': { name: '元宵节', context: '正月十五' },
  '2029-02-27': { name: '元宵节', context: '正月十五' },
  '2030-02-17': { name: '元宵节', context: '正月十五' },
  // ── 端午节 ──
  '2024-06-10': { name: '端午节', context: '五月初五，龙舟、粽子、艾草、雄黄，屈原与汨罗江，那枚香囊与那条不死的江' },
  '2025-05-31': { name: '端午节', context: '五月初五，龙舟竞渡，粽叶飘香，艾草清苦' },
  '2026-06-19': { name: '端午节', context: '五月初五，龙舟与粽香' },
  '2027-06-09': { name: '端午节', context: '五月初五，端午安康' },
  '2028-05-28': { name: '端午节', context: '五月初五' },
  '2029-06-16': { name: '端午节', context: '五月初五' },
  '2030-06-05': { name: '端午节', context: '五月初五' },
  '2031-06-25': { name: '端午节', context: '五月初五' },
  // ── 七夕节 ──
  '2024-08-10': { name: '七夕节', context: '七月初七，牛郎织女鹊桥相会，古代乞巧节，女子向织女星穿针许愿，星汉灿烂，柔情似水，两情若是久长时' },
  '2025-08-29': { name: '七夕节', context: '七月初七，银河两岸，鹊桥相会，迢迢牵牛星，皎皎河汉女，盈盈一水间，脉脉不得语' },
  '2026-08-19': { name: '七夕节', context: '七月初七，牛郎织女一年一度鹊桥会，深海里也有一种相思叫做等待银河两岸的涟漪，星光穿过水面，情话沉入深处' },
  '2027-08-08': { name: '七夕节', context: '七月初七，鹊桥相会，爱意与等待' },
  '2028-08-26': { name: '七夕节', context: '七月初七，星汉灿烂' },
  '2029-08-16': { name: '七夕节', context: '七月初七，鹊桥会' },
  '2030-08-05': { name: '七夕节', context: '七月初七' },
  '2031-08-25': { name: '七夕节', context: '七月初七' },
  // ── 中元节 ──
  '2024-08-18': { name: '中元节', context: '七月十五，鬼门大开，祭祖放河灯，阴阳之间的思念，水面上的一盏灯是在等谁' },
  '2025-09-06': { name: '中元节', context: '七月十五，河灯漂流，思念与祭奠，水上灯火' },
  '2026-08-27': { name: '中元节', context: '七月十五，放河灯，念故人' },
  '2027-08-17': { name: '中元节', context: '七月十五' },
  '2028-09-04': { name: '中元节', context: '七月十五' },
  // ── 中秋节 ──
  '2024-09-17': { name: '中秋节', context: '八月十五，月圆人团圆，月饼、玉兔、嫦娥奔月、广寒宫、桂花酒，举头望明月，低头思故乡' },
  '2025-10-06': { name: '中秋节', context: '八月十五，花好月圆，把酒问青天，不知天上宫阙今夕是何年' },
  '2026-09-25': { name: '中秋节', context: '八月十五，明月几时有，桂花香飘九万里' },
  '2027-09-15': { name: '中秋节', context: '八月十五，中秋团圆夜' },
  '2028-10-03': { name: '中秋节', context: '八月十五，月满中秋' },
  '2029-09-22': { name: '中秋节', context: '八月十五' },
  '2030-09-12': { name: '中秋节', context: '八月十五' },
  '2031-10-01': { name: '中秋节', context: '八月十五' },
  // ── 重阳节（农历九月初九，与公历9/9区分） ──
  '2024-10-11': { name: '重阳节', context: '九月初九，登高望远，菊花盛开，遥知兄弟登高处，遍插茱萸少一人' },
  '2025-10-29': { name: '重阳节', context: '九月初九，登高赏菊，敬老思亲' },
  '2026-10-19': { name: '重阳节', context: '九月初九，菊花与登高' },
  '2027-10-09': { name: '重阳节', context: '九月初九' },
  '2028-10-27': { name: '重阳节', context: '九月初九' },
  '2029-10-17': { name: '重阳节', context: '九月初九' },
  '2030-10-06': { name: '重阳节', context: '九月初九' },
};

function getFestival(date) {
  const y = date.getUTCFullYear();
  const m = date.getUTCMonth() + 1;
  const d = date.getUTCDate();

  // 1. 农历节日（精确日期查表）
  const lunarKey = `${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
  if (LUNAR_FESTIVALS[lunarKey]) return LUNAR_FESTIVALS[lunarKey];

  // 2. 固定公历节日
  const solarKey = `${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
  if (FIXED_SOLAR_FESTIVALS[solarKey]) return FIXED_SOLAR_FESTIVALS[solarKey];

  // 3. 浮动节日
  // 母亲节：五月第二个星期日
  if (m === 5 && d === nthWeekdayOfMonth(y, 4, 0, 2)) {
    return { name: '母亲节', context: '五月第二个星期日，康乃馨、妈妈的味道、那句迟迟没说出口的谢谢你，感恩最初的温暖' };
  }
  // 父亲节：六月第三个星期日
  if (m === 6 && d === nthWeekdayOfMonth(y, 5, 0, 3)) {
    return { name: '父亲节', context: '六月第三个星期日，父爱如山，沉默而厚重，那个总是背对你却守着你的人' };
  }

  return null;
}

