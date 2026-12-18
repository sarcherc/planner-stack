export const MAX_PLANNERS = 6

export const SUBTITLE_PRESETS = [
  '好好寫字，好好生活',
  '收集日常裏微小的閃光',
  '買簿一時爽，希望2027寫得完',
  '社蓄的生存與小確幸',
  '慢活記錄，專注與留白',
  'Trust the Process',
]

export const BRAND_PRESETS = [
  'Hobonichi',
  "Traveler's Notebook",
  'MD Notebook',
  'Jibun',
  'Take A Note',
  'Leuchtturm1917',
  'NOLTY',
  'MUJI',
]

export const SIZE_OPTIONS = [
  'A5',
  'B6',
  'A6',
  'TN Regular',
  'TN Passport',
  '自訂',
]

export const FORMAT_OPTIONS = [
  '一日一頁',
  '週計劃',
  '月計劃',
  '方眼',
  '空白',
  '橫線',
  '自由內頁',
]

export const USAGE_OPTIONS = [
  '工作',
  '日記',
  '行程計劃',
  '旅行',
  '財務',
  '閱讀/筆記',
  '健康/習慣',
  '自由書寫',
]

export const COLOR_SWATCHES = [
  { name: '米白', hex: '#EFEAE0' },
  { name: '奶茶', hex: '#CBB89D' },
  { name: '復古墨綠', hex: '#2F483E' },
  { name: '霧藍', hex: '#6B8299' },
  { name: '磚紅', hex: '#A85848' },
  { name: '炭灰', hex: '#3F4246' },
  { name: '芥末黃', hex: '#C8A24A' },
  { name: '櫻花粉', hex: '#DFB6B2' },
]

export const TEMPLATE_STYLES = [
  {
    id: 'grid',
    name: 'Bullet Journal',
    desc: '子彈筆記格線與左圖右列條目',
  },
  {
    id: 'polaroid',
    name: '卡片 / 即影即有風',
    desc: '獨立圓角卡片，色塊鮮明',
  },
  {
    id: 'collage',
    name: '拼貼手帳風',
    desc: 'Memo 紙＋重疊 Label 標籤拼貼感',
  },
  {
    id: 'igtag',
    name: 'IG Post風',
    desc: 'Instagram Feed外框與互動圖示排版',
  },
]

export const BG_THEMES = [
  {
    id: 'gray',
    name: '淺灰',
    bg: '#F2F3F5',
    text: '#232629',
    muted: '#6B7280',
    border: '#DCDEE3',
    cardBg: '#FFFFFF',
    gridLine: 'rgba(100, 110, 125, 0.18)',
    isDark: false,
  },
  {
    id: 'cream',
    name: '米白紙質感',
    bg: '#FAF7F2',
    text: '#2B2926',
    muted: '#787168',
    border: '#E4DDD0',
    cardBg: '#FFFFFF',
    gridLine: 'rgba(130, 120, 105, 0.2)',
    isDark: false,
  },
  {
    id: 'kraft',
    name: '牛皮紙暖色',
    bg: '#EDE4D3',
    text: '#332B22',
    muted: '#6E6050',
    border: '#D5C6AE',
    cardBg: '#F9F5EC',
    gridLine: 'rgba(95, 78, 56, 0.2)',
    isDark: false,
  },
  {
    id: 'forest',
    name: '復古墨綠',
    bg: '#2F3E36',
    text: '#F4F1EA',
    muted: '#B8C2BA',
    border: '#495C51',
    cardBg: '#394B41',
    gridLine: 'rgba(244, 241, 234, 0.18)',
    isDark: true,
  },
  {
    id: 'caramel',
    name: '烘焙焦糖',
    bg: '#A6622B',
    text: '#FFFDF9',
    muted: '#F3DFC8',
    border: '#BD7A43',
    cardBg: '#945523',
    gridLine: 'rgba(255, 250, 240, 0.2)',
    isDark: true,
  },
  {
    id: 'teal',
    name: '松石青瓷',
    bg: '#2E5A62',
    text: '#F2F7F7',
    muted: '#B8D0D4',
    border: '#44727A',
    cardBg: '#376770',
    gridLine: 'rgba(242, 247, 247, 0.18)',
    isDark: true,
  },
]

export const ASPECT_RATIOS = [
  {
    id: '9:16',
    label: '9:16',
    sub: 'Story',
    width: 360,
    height: 640,
    outputLabel: '1080 × 1920 px',
  },
  {
    id: '4:5',
    label: '4:5',
    sub: 'Feed/Threads',
    width: 360,
    height: 450,
    outputLabel: '1080 × 1350 px',
  },
  {
    id: '1:1',
    label: '1:1',
    sub: 'Square',
    width: 360,
    height: 360,
    outputLabel: '1080 × 1080 px',
  },
]

export const SAMPLE_STATE = {
  handle: '@s.archer.c',
  subtitle: '好好寫字，好好生活',
  template: 'grid',
  bgTheme: 'cream',
  aspectRatio: '9:16',
  stickerWhiteBorder: true,
  planners: [
    {
      id: 'sample-1',
      name: 'Hobonichi Weeks',
      size: 'Weeks',
      customSize: '',
      format: '週計畫 (Horizontal)',
      usage: '工作',
      color: '#2F483E',
    },
    {
      id: 'sample-2',
      name: 'Hobonichi Techo',
      size: 'A6',
      customSize: '',
      format: '一日一頁',
      usage: '日記',
      color: '#DFB6B2',
    },
    {
      id: 'sample-3',
      name: "Traveler's Notebook",
      size: 'TN Regular',
      customSize: '',
      format: '空白',
      usage: '旅行',
      color: '#CBB89D',
    },
    {
      id: 'sample-4',
      name: 'MD Notebook',
      size: 'A5',
      customSize: '',
      format: '方眼',
      usage: '閱讀/筆記',
      color: '#EFEAE0',
    }
  ],
}

export function createEmptyPlanner() {
  return {
    id: `planner-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: 'Hobonichi Techo',
    size: 'A6',
    customSize: '',
    format: '一日一頁',
    usage: '日記',
    color: '#CBB89D',
  }
}
