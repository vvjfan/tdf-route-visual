import {
  TOUR_METADATA,
  getStageTypeLabel,
  type ClimbCategory,
  type RestDay,
  type Stage,
  type StageType,
  type TourMetadata,
} from '../data/tdf2026';
import type { Locale } from './messages';

export const TOUR_METADATA_ZH: TourMetadata = {
  edition: '第 113 届',
  editionNumber: 113,
  year: 2026,
  title: '2026 环法自行车赛',
  brandShort: '环法 ’26',
  routeLabel: '巴塞罗那 → 巴黎',
  datesLabel: '2026年7月4日 – 7月26日',
  datesCompact: '2026年7月4日 — 26日',
  latSpanLabel: '41.38°N → 48.87°N',
  geoDefaultLabel: '45.85°N · 02.35°E · 法国',
  heroLine1: '2026 环法自行车赛',
  heroLine2: '巴塞罗那至巴黎',
  heroBody:
    '全景探索 2026 年全部 21 个赛段路线：纵贯加泰罗尼亚、比利牛斯山脉、中央高原、孚日山脉，并迎来连续两日决战阿尔普迪埃的阿尔卑斯高潮。',
  preloaderEyebrow: '立体地形路线图集 · 巴塞罗那 → 巴黎',
  preloaderAccent: '阿尔卑斯与比利牛斯',
  overviewTitle: '返回法国与加泰罗尼亚全景（快捷键 0）',
  documentTitle: '2026 环法自行车赛 — 第 113 届 · 阿尔卑斯地形赛程图集',
  documentDescription:
    '第 113 届环法自行车赛（2026年7月4日—26日 · 巴塞罗那至巴黎）三维瑞士阿尔卑斯风格地形漫游与官方赛程指南。',
  totalStages: 21,
  totalRestDays: 2,
  totalDistanceKm: 3318,
  totalElevationGainM: 54440,
  maxStageGainM: 5600,
  maxStageAltitudeM: 2700,
};

export interface RestDayTranslation {
  dateLabel: string;
  location: string;
  region: string;
  note: string;
}

export const REST_DAYS_ZH: Partial<Record<RestDay['id'], RestDayTranslation>> = {
  'rest-1': {
    dateLabel: '7月13日 周一',
    location: '康塔尔省 / 欧里亚克',
    region: '中央高原',
    note: '经历加泰罗尼亚、比利牛斯山脉与多尔多涅冲刺走廊后的首个休整日。',
  },
  'rest-2': {
    dateLabel: '7月20日 周一',
    location: '日内瓦湖 / 依云',
    region: '上萨瓦省',
    note: '在第 16 赛段个人计时赛及连续两日决战阿尔普迪埃前，于日内瓦湖畔休整备战。',
  },
};

export interface StageTranslation {
  dateLabel: string;
  startTown: string;
  finishTown: string;
  region: string;
  headline: string;
  summary: string;
  tacticalNote: string;
  climbNames: string[];
}

export const STAGES_ZH: Record<number, StageTranslation> = {
  1: {
    dateLabel: '7月4日 周六',
    startTown: '巴塞罗那',
    finishTown: '巴塞罗那',
    region: '西班牙加泰罗尼亚',
    headline: '巴塞罗那滨海揭幕计时赛与蒙特惠奇冲坡',
    summary:
      '第 113 届环法在巴塞罗那地中海滨开启大幕，采用团体计时赛制，并在最后通往蒙特惠奇山坡的爬坡路段以车手个人过线成绩计入总排名。',
    tacticalNote:
      '总成绩车队必须在哥伦布大道沿线保持高速空气动力学编队，随后释放主将全力冲击奥林匹克体育场前的爬坡终点直道。',
    climbNames: ['蒙特惠奇山坡'],
  },
  2: {
    dateLabel: '7月5日 周日',
    startTown: '塔拉戈纳',
    finishTown: '巴塞罗那',
    region: '西班牙加泰罗尼亚',
    headline: '加拉夫海岸线与蒙特惠奇城堡三圈绕行',
    summary:
      '大部队从古罗马古城塔拉戈纳沿黄金海岸出发，向内陆翻越贝格斯山坡，随后在蒙特惠奇城堡周边展开三圈极具爆发力的绕圈角逐。',
    tacticalNote:
      '古典赛爆发型车手将瞄准城堡墙下超过两位数的陡坡，减秒奖励极可能改写开赛初期的黄衫归属。',
    climbNames: ['贝格斯山坡', '蒙特惠奇城堡山坡'],
  },
  3: {
    dateLabel: '7月6日 周一',
    startTown: '格拉诺列尔斯',
    finishTown: '莱桑格勒',
    region: '加泰罗尼亚 → 比利牛斯山脉',
    headline: '翻越国境线，直抵东比利牛斯山麓',
    summary:
      '第三比赛日即迎来严酷考验：大部队从西班牙一路攀升穿越里波耶斯河谷，翻越托塞斯山口进入法国境内，在莱桑格勒迎来本届首个山顶终点。',
    tacticalNote:
      '开赛第三天便面临接近 4,000 米的累计爬升，任何七月初尚未进入巅峰状态的车手都可能瞬间损失数分钟时间。',
    climbNames: ['托塞斯山口', '基亚讷山口', '莱桑格勒'],
  },
  4: {
    dateLabel: '7月7日 周二',
    startTown: '卡尔卡松',
    finishTown: '富瓦',
    region: '奥德省 → 阿列日省',
    headline: '卡特里派城堡与凶险的佩盖尔陡墙',
    summary:
      '从卡尔卡松中世纪城墙下出发，大部队深入阿列日省山地伏击区，接连挑战蒙塞居尔山口与混凝土路面高达 18% 坡度的佩盖尔陡墙。',
    tacticalNote:
      '典型的突围好手舞台，但从佩盖尔下坡进入富瓦的狭窄险峻山路迫使所有总成绩主将必须紧守集团前方。',
    climbNames: ['蒙塞居尔山口', '佩盖尔陡墙'],
  },
  5: {
    dateLabel: '7月8日 周三',
    startTown: '拉讷默藏',
    finishTown: '波城',
    region: '上比利牛斯省 → 贝阿恩',
    headline: '沿山麓高速过渡，驶向历史名城波城',
    summary:
      '沿着比利牛斯山北麓从拉讷默藏高原一路驶向自行车传统名城波城，为平路冲刺手奉上本届首场纯粹的集团冲刺机会。',
    tacticalNote:
      '热尔省丘陵地带的横风随时可能撕裂松懈的主集团，随后在比利牛斯大道迎来高速终点冲刺。',
    climbNames: ['卡斯泰尔诺-马尼奥阿克山坡'],
  },
  6: {
    dateLabel: '7月9日 周四',
    startTown: '波城',
    finishTown: '加瓦尔尼-热德尔',
    region: '高比利牛斯山脉',
    headline: '阿斯潘、图尔马莱巨头与首次亮相的加瓦尔尼-热德尔',
    summary:
      '比利牛斯山脉核心大战将环法经典名山——阿斯潘山口与 HC 级图尔马莱山口——与环法史上首次设立的加瓦尔尼-热德尔冰斗谷山顶终点串联一体。',
    tacticalNote:
      '翻越海拔 2,115 米的图尔马莱之后，沿加瓦尔尼河谷漫长的上坡路段最适合敢于在终点前 15 公里提前进攻的纯爬坡手。',
    climbNames: ['阿斯潘山口', '图尔马莱山口', '加瓦尔尼-热德尔'],
  },
  7: {
    dateLabel: '7月10日 周五',
    startTown: '阿热莫',
    finishTown: '波尔多',
    region: '朗德省 → 吉伦特省',
    headline: '穿越朗德松林，加龙河畔极速冲刺',
    summary:
      '向北笔直穿过朗德省绵延的松林走廊与格拉夫葡萄酒产区，最终在波尔多宏伟的加龙河畔梅花广场上演巅峰冲刺。',
    tacticalNote:
      '宽阔平坦的林荫大道上演时速 65 公里的教科书级带冲对决，各冲刺火车容不得半点犹豫。',
    climbNames: [],
  },
  8: {
    dateLabel: '7月11日 周六',
    startTown: '佩里格',
    finishTown: '贝尔热拉克',
    region: '多尔多涅省',
    headline: '多尔多涅石灰岩河谷与酒庄终点路',
    summary:
      '蜿蜒经过黑佩里戈尔的史前峡谷与古堡村镇，随后在多尔多涅河畔趋于平缓，直抵贝尔热拉克终点。',
    tacticalNote:
      '最后 30 公里内穿插着未评级的短促起伏坡，将诱使力量型突围车手向疲惫的冲刺车队发起挑战。',
    climbNames: ['蒙巴济亚克山坡'],
  },
  9: {
    dateLabel: '7月12日 周日',
    startTown: '马勒莫尔',
    finishTown: '于塞勒',
    region: '科雷兹省 · 中央高原',
    headline: '第 1 休息日前夜的科雷兹锯齿丘陵消耗战',
    summary:
      '从布里夫盆地持续攀登至米勒瓦什花岗岩高原，第 9 赛段在进入于塞勒前堆叠了接近 3,000 米的锯齿状连续爬升。',
    tacticalNote:
      '次日便是第一个休息日，擅长长距离突围的兔子车手将在最后绕圈路段倾其所有。',
    climbNames: ['蒂勒山坡', '叙克欧梅山', '梅马克山坡'],
  },
  10: {
    dateLabel: '7月14日 周二 · 法国国庆日',
    startTown: '欧里亚克',
    finishTown: '勒利奥朗',
    region: '康塔尔省 · 中央高原',
    headline: '法国国庆日火山群突袭，决战皮伊马里峰',
    summary:
      '康塔尔古火山口毫无平路可言：七座起伏险峻的爬坡——以佩罗尔山口（皮伊马里峰）、佩尔蒂山口与普拉德布克山口为代表——最终汇聚于勒利奥朗滑雪站。',
    tacticalNote:
      '法国车手历来会在巴士底日倾力一搏，而总成绩主将在皮伊马里峰下方 15% 的连续发卡弯上更不敢有丝毫闪失。',
    climbNames: [
      '格里富勒山口',
      '佩罗尔山口（皮伊马里峰）',
      '佩尔蒂山口',
      '普拉德布克山口',
      '勒利奥朗',
    ],
  },
  11: {
    dateLabel: '7月15日 周三',
    startTown: '维希',
    finishTown: '讷韦尔',
    region: '阿列省 → 涅夫勒省',
    headline: '沿阿列河谷北上，冲刺手喘息之战',
    summary:
      '离开温泉小镇维希，穿过波旁地区平缓牧场北行至卢瓦尔河畔的讷韦尔——这是大赛中段冲刺手们期盼已久的平路赛段。',
    tacticalNote:
      '大概率以集团冲刺收尾，但途径穆兰一带的开阔农田路段要求各车队时刻警惕横风分裂编队。',
    climbNames: [],
  },
  12: {
    dateLabel: '7月16日 周四',
    startTown: '马尼库尔赛道',
    finishTown: '索恩河畔沙隆',
    region: '勃艮第-弗朗什-孔泰',
    headline: '从 F1 赛车沥青赛道驶向勃艮第葡萄园',
    summary:
      '从内韦尔马尼库尔赛道发车，大部队横穿莫尔旺山区南缘，一路驶向索恩河冲积平原与索恩河畔沙隆。',
    tacticalNote:
      '这是进入连续四天孚日、汝拉及阿尔卑斯硬仗之前，纯冲刺手最后的黄金舞台。',
    climbNames: ['上福兰山坡'],
  },
  13: {
    dateLabel: '7月17日 周五',
    startTown: '多勒',
    finishTown: '贝尔福',
    region: '汝拉省 → 贝尔福地区',
    headline: '205 公里马拉松长征，直抵孚日山脉门户',
    summary:
      '本届环法单日最长赛段穿越杜河峡谷与弗朗什-孔泰山脊，最终抵达贝尔福雄狮雕像所在的终点。',
    tacticalNote:
      '耐力消耗战就此拉开帷幕；预计将形成 20 人规模的庞大突围集团争夺赛段冠军，总成绩车队则会为周六山地战保存体力。',
    climbNames: ['博姆莱达姆山坡', '蒙德富尔什山口'],
  },
  14: {
    dateLabel: '7月18日 周六',
    startTown: '米卢斯',
    finishTown: '马克施泰因·费勒兰',
    region: '阿尔萨斯 · 孚日山脉',
    headline: '陡峭孚日圆顶群峰与全新哈格山口挑战',
    summary:
      '短小精悍却无比陡峭的阿尔萨斯山脊大战：菲尔斯特普兰、小巴隆峰、普拉策瓦塞尔以及首次亮相的崎岖哈格山口，直指山脊公路上的马克施泰因终点。',
    tacticalNote:
      '密林掩映下的孚日山坡遍布超过 10% 的陡峭路段，往往在登上主山脊之前便已瓦解控场车队的领骑阵型。',
    climbNames: ['菲尔斯特普兰山口', '小巴隆峰', '普拉策瓦塞尔山口', '哈格山口 → 马克施泰因'],
  },
  15: {
    dateLabel: '7月19日 周日',
    startTown: '尚帕尼奥勒',
    finishTown: '索莱松高原',
    region: '汝拉山脉 → 上萨瓦阿尔卑斯',
    headline: '跨越汝拉森林，迎战 HC 级索莱松高原陡坡',
    summary:
      '告别汝拉山林，比赛杀入上萨瓦省迎来阿尔卑斯序幕重头戏——终点设在全长 11.3 公里、平均坡度高达 9.0% 的索莱松高原。',
    tacticalNote:
      '周一即将迎来第二个休息日，黄衫争夺者将在索莱松高原连续 9% 的绝壁上毫无保留地正面交锋。',
    climbNames: ['塞拉十字山口', '萨克塞尔山口', '索莱松高原'],
  },
  16: {
    dateLabel: '7月21日 周二',
    startTown: '依云',
    finishTown: '托农莱班',
    region: '上萨瓦省 · 日内瓦湖',
    headline: '日内瓦湖个人计时赛与拉兰日山坡',
    summary:
      '结束第 2 休息日后，本届唯一一场个人计时赛在日内瓦湖畔沙布莱高原展开，车手需先攀登拉兰日山坡，随后高速下坡冲回托农莱班。',
    tacticalNote:
      '器材选择的博弈：气动计时赛车在湖滨回程路段占尽优势，但攀爬拉兰日山坡更考验轻量化踩踏节奏。',
    climbNames: ['拉兰日山坡'],
  },
  17: {
    dateLabel: '7月22日 周三',
    startTown: '尚贝里',
    finishTown: '瓦龙',
    region: '萨瓦省 → 伊泽尔省',
    headline: '沙特勒兹山地穿越与伊泽尔丘陵伏击',
    summary:
      '实际难度远超纸面上的冲刺过渡站：离开尚贝里便直面沙特勒兹山麓重坡，随后在 100 公里起伏不平的山脚丘陵间驶向瓦龙。',
    tacticalNote:
      '极具欺骗性的地形——开局即累积 2,400 米爬升，令冲刺车队几乎无法追回决心坚定的突围集团。',
    climbNames: ['格拉尼耶山口', '圣茹瓦尔山坡'],
  },
  18: {
    dateLabel: '7月23日 周四',
    startTown: '瓦龙',
    finishTown: '奥尔西耶尔-梅莱特',
    region: '伊泽尔省 → 上阿尔卑斯省',
    headline: '特里耶夫双坡与奥尔西耶尔-梅莱特山顶终点',
    summary:
      '阿尔卑斯终极三部曲正式揭幕：大部队翻越风景绝美的帕尔克图山口与陡峭的努瓦耶山口，最终高悬尚索尔河谷登上奥尔西耶尔-梅莱特。',
    tacticalNote:
      '终点前 30 公里的努瓦耶山口顶部 12% 发卡弯，将成为周五、周六阿尔普迪埃背靠背决战前的最佳起跳板。',
    climbNames: ['帕尔克图山口', '努瓦耶山口', '奥尔西耶尔-梅莱特'],
  },
  19: {
    dateLabel: '7月24日 周五',
    startTown: '加普',
    finishTown: '阿尔普迪埃',
    region: '上阿尔卑斯省 → 瓦桑地区',
    headline: '阿尔普迪埃第一幕 —— 经典 21 道发卡弯',
    summary:
      '从加普出发，经由巴亚尔山口与奥尔农山口的 128 公里短程爆炸式阿尔卑斯山地战，在传奇的阿尔普迪埃 21 道发卡弯展开正面单挑。',
    tacticalNote:
      '纯粹的功体比大戏：13.8 公里平均坡度 8.1%，起步即突破 10% 穿过拉加尔德村，直面荷兰弯的狂热声浪。',
    climbNames: ['巴亚尔山口', '奥尔农山口', '阿尔普迪埃（21道发卡弯）'],
  },
  20: {
    dateLabel: '7月25日 周六 · 皇后赛段',
    startTown: '瓦桑堡',
    finishTown: '阿尔普迪埃',
    region: '瓦桑 · 莫里耶讷 · 高阿尔卑斯山脉',
    headline: '终极皇后赛段 —— 铁十字、加利比耶与萨雷讷后门决战',
    summary:
      '单日狂揽 5,600 米累计爬升的阿尔卑斯史诗：铁十字山口、电报山口、海拔 2,642 米的本届最高峰加利比耶山口，以及从荒野般的萨雷讷山口后门杀回阿尔普迪埃。',
    tacticalNote:
      '堪称现代环法史上最残酷的倒数第二赛段——2,000 米以上高海拔与累计疲劳将最终锁定 2026 年黄衫归属。',
    climbNames: [
      '铁十字山口',
      '电报山口',
      '加利比耶山口（亨利·德格朗日纪念奖）',
      '萨雷讷山口',
      '阿尔普迪埃（经萨雷讷山口）',
    ],
  },
  21: {
    dateLabel: '7月26日 周日 · 巴黎收官战',
    startTown: '图瓦里',
    finishTown: '巴黎香榭丽舍大街',
    region: '伊夫林省 → 巴黎',
    headline: '蒙马特石板坡三圈对决与香榭丽舍大结局',
    summary:
      '香槟巡游离开图瓦里后迅速点燃巴黎市中心绕圈激战，大部队三次攀登蒙马特高地石板坡，最终在凯旋门下迎来香榭丽舍大街收官冲刺。',
    tacticalNote:
      '延续 2024 年巴黎奥运会的经典路线蓝图，蒙马特高地的石板陡坡将彻底打乱纯冲刺火车，让古典赛高手有机可乘。',
    climbNames: ['蒙马特高地山坡（×3）'],
  },
};

export function getLocalizedTourMetadata(locale: Locale) {
  return locale === 'zh-CN' ? TOUR_METADATA_ZH : TOUR_METADATA;
}

export function getLocalizedRestDay(restDay: RestDay, locale: Locale): RestDay {
  if (locale !== 'zh-CN') return restDay;
  const zh = REST_DAYS_ZH[restDay.id];
  if (!zh) return restDay;
  return {
    ...restDay,
    dateLabel: zh.dateLabel,
    location: zh.location,
    region: zh.region,
    note: zh.note,
  };
}

export function getLocalizedStage(stage: Stage, locale: Locale): Stage {
  if (locale !== 'zh-CN') return stage;
  const zh = STAGES_ZH[stage.number];
  if (!zh) return stage;
  return {
    ...stage,
    dateLabel: zh.dateLabel,
    startTown: zh.startTown,
    finishTown: zh.finishTown,
    region: zh.region,
    headline: zh.headline,
    summary: zh.summary,
    tacticalNote: zh.tacticalNote,
    climbs: stage.climbs.map((climb, idx) => ({
      ...climb,
      name: zh.climbNames[idx] ?? climb.name,
    })),
  };
}

export function getLocalizedStageTypeLabel(type: StageType, locale: Locale): string {
  if (locale !== 'zh-CN') return getStageTypeLabel(type);
  switch (type) {
    case 'mountain':
      return '山地赛段';
    case 'hilly':
      return '丘陵赛段';
    case 'flat':
      return '平路赛段';
    case 'itt':
      return '个人计时赛';
    case 'ttt':
      return '团体计时赛';
  }
}

export function formatClimbCategory(
  category: ClimbCategory,
  locale: Locale,
  compact = false,
): string {
  if (compact || locale !== 'zh-CN' || category === 'HC') {
    return category;
  }
  return `${category}级`;
}
