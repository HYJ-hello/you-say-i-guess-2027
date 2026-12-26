const REGULAR_CATS = {
  newyear: { name: '新年限定', en: 'NEW YEAR SERIES' },
  school: { name: '校园日常', en: 'CAMPUS LIFE' },
  food: { name: '舌尖美味', en: 'TASTE & DELIGHT' },
  life: { name: '生活好物', en: 'DAILY OBJECTS' }
};

/* 题目顺序经过编排：四种品类交替出现，先易后难，适合联欢会现场节奏。 */
const REGULAR_ITEMS = [
  { id: 'lantern',       word: '灯笼',   cat: 'newyear' },
  { id: 'milktea',       word: '奶茶',   cat: 'food' },
  { id: 'alarmclock',    word: '闹钟',   cat: 'school' },
  { id: 'headphones',    word: '耳机',   cat: 'life' },
  { id: 'dumpling',      word: '饺子',   cat: 'newyear' },
  { id: 'microscope',    word: '显微镜', cat: 'school' },
  { id: 'candiedhaw',    word: '糖葫芦', cat: 'food' },
  { id: 'umbrella',      word: '雨伞',   cat: 'life' },
  { id: 'redenvelope',   word: '红包',   cat: 'newyear' },
  { id: 'campuscard',    word: '校园卡', cat: 'school' },
  { id: 'hotpot',        word: '火锅',   cat: 'food' },
  { id: 'powerbank',     word: '充电宝', cat: 'life' },
  { id: 'chineseknot',   word: '中国结', cat: 'newyear' },
  { id: 'bicycle',       word: '自行车', cat: 'school' },
  { id: 'roastedpotato', word: '烤红薯', cat: 'food' },
  { id: 'camera',        word: '相机',   cat: 'life' },
  { id: 'firework',      word: '烟花',   cat: 'newyear' },
  { id: 'blackboard',    word: '黑板',   cat: 'school' },
  { id: 'instantnoodles',word: '泡面',   cat: 'food' },
  { id: 'kettle',        word: '热水壶', cat: 'life' },
  { id: 'springcouplet', word: '春联',   cat: 'newyear' },
  { id: 'globe',         word: '地球仪', cat: 'school' },
  { id: 'popcorn',       word: '爆米花', cat: 'food' },
  { id: 'glasses',       word: '眼镜',   cat: 'life' },
  { id: 'firecracker',   word: '鞭炮',   cat: 'newyear' },
  { id: 'backpack',      word: '书包',   cat: 'school' },
  { id: 'icecream',      word: '冰淇淋', cat: 'food' },
  { id: 'keys',          word: '钥匙',   cat: 'life' },
  { id: 'tangyuan',      word: '汤圆',   cat: 'newyear' },
  { id: 'desklamp',      word: '台灯',   cat: 'school' },
  { id: 'tangerine',     word: '砂糖橘', cat: 'food' },
  { id: 'totesbag',      word: '帆布包', cat: 'life' }
];
