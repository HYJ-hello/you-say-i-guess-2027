// 2027 元旦「你说我猜」· 特别模式「竞猜化合物」题库
// 页面用法：题面只显示 name，由台下同学描述、台上同学猜（不显示下列线索/化学式/解析）。
// formula / family / level / clues / takeaway 保留作主持人备课资料与内容审核依据。
// 范围：人教版 2019 必修第一册（兼及高一上已学的初中基础）。
// 编排：按难度 1 基础 → 2 进阶 → 3 挑战推进；同一难度内按元素家族聚合。
// 线索由隐到显，每条恰 3 条；下标/上标仅使用 <sub> / <sup>。
const CHEM_ITEMS = [
  {
    name: '二氧化碳',
    formula: 'CO<sub>2</sub>',
    family: '碳的化合物',
    level: 1,
    clues: [
      '它无色无味，密度比空气大，固态时升华会吸热',
      '把它通入澄清石灰水，石灰水会变浑浊',
      '它是植物光合作用的原料，也是碳酸饮料里的气泡'
    ],
    takeaway: 'CO<sub>2</sub>：光合作用原料，使澄清石灰水变浑浊，干冰升华吸热。'
  },
  {
    name: '氧化钙',
    formula: 'CaO',
    family: '钙的化合物',
    level: 1,
    clues: [
      '它是白色块状固体，在食品包装袋里常被用作干燥剂',
      '它遇水会放出大量热，是自热火锅发热包的主要成分之一',
      '高温煅烧石灰石可制得它，它溶于水生成的碱微溶于水'
    ],
    takeaway: 'CaO：生石灰遇水放热，可作食品干燥剂和发热包原料。'
  },
  {
    name: '碳酸钙',
    formula: 'CaCO<sub>3</sub>',
    family: '钙的化合物',
    level: 1,
    clues: [
      '高温煅烧它会分解，生成两种氧化物，其中一种是干燥剂',
      '它难溶于水，与稀盐酸反应会放出使澄清石灰水变浑浊的气体',
      '它是贝壳、大理石和石灰石的主要成分'
    ],
    takeaway: 'CaCO<sub>3</sub>：石灰石、大理石、贝壳的主要成分，水垢里也有它。'
  },
  {
    name: '氯化钠',
    formula: 'NaCl',
    family: '钠的化合物',
    level: 1,
    clues: [
      '它的焰色试验呈黄色，水溶液呈中性，熔融态能导电',
      '向它的溶液中滴入 AgNO<sub>3</sub> 溶液，再滴加稀硝酸，白色沉淀不溶解',
      '海水晒盐主要得到它，它是厨房里最常见的白色调味品'
    ],
    takeaway: 'NaCl：典型的离子化合物，焰色黄色，遇 AgNO<sub>3</sub> 生成白色沉淀。'
  },
  {
    name: '氢氧化钠',
    formula: 'NaOH',
    family: '钠的化合物',
    level: 1,
    clues: [
      '它能吸收 CO<sub>2</sub>，也能与铝反应放出氢气',
      '工业上电解饱和食盐水，可同时得到它、氢气和氯气',
      '它是实验室最常见的强碱，固体在空气中容易潮解'
    ],
    takeaway: 'NaOH：强碱易潮解，能吸收 CO<sub>2</sub>，与铝反应放出 H<sub>2</sub>。'
  },
  {
    name: '氢氧化铁',
    formula: 'Fe(OH)<sub>3</sub>',
    family: '铁的化合物',
    level: 1,
    clues: [
      '向 FeCl<sub>3</sub> 溶液中滴加 NaOH 溶液，会生成它',
      '它能与盐酸反应，生成棕黄色的 FeCl<sub>3</sub> 溶液',
      '它是红褐色固体，难溶于水，受热会分解成红棕色粉末'
    ],
    takeaway: 'Fe(OH)<sub>3</sub>：红褐色沉淀，受热分解为红棕色的 Fe<sub>2</sub>O<sub>3</sub>。'
  },
  {
    name: '碳酸钠',
    formula: 'Na<sub>2</sub>CO<sub>3</sub>',
    family: '钠的化合物',
    level: 2,
    clues: [
      '向它的溶液中逐滴加入稀盐酸，开始没有气泡，后来才放出 CO<sub>2</sub>',
      '它是侯氏制碱法最终制得的主产品，常用于制玻璃、造纸和制皂',
      '它属于盐，水溶液却显碱性，名字里还带一个“碱”字'
    ],
    takeaway: 'Na<sub>2</sub>CO<sub>3</sub>：纯碱是盐，逐滴加盐酸先无气泡、后冒泡。'
  },
  {
    name: '碳酸氢钠',
    formula: 'NaHCO<sub>3</sub>',
    family: '钠的化合物',
    level: 2,
    clues: [
      '它受热易分解，生成一种碳酸盐、水和使澄清石灰水变浑浊的气体',
      '同浓度的溶液，它比碳酸钠碱性弱；与盐酸反应比碳酸钠冒泡更快',
      '它是焙制糕点常用的膨松剂，也能用来治疗胃酸过多'
    ],
    takeaway: 'NaHCO<sub>3</sub>：小苏打，受热易分解，能焙制糕点、治疗胃酸过多。'
  },
  {
    name: '次氯酸钠',
    formula: 'NaClO',
    family: '氯的化合物',
    level: 2,
    clues: [
      '向 NaOH 溶液中通入氯气，可制得它和另一种盐',
      '它与洁厕灵混用，会放出黄绿色、有刺激性气味的有毒气体',
      '它是“84”消毒液的有效成分，具有强氧化性，能漂白、杀菌'
    ],
    takeaway: 'NaClO：“84”消毒液的有效成分，切勿与洁厕灵混用。'
  },
  {
    name: '氧化铁',
    formula: 'Fe<sub>2</sub>O<sub>3</sub>',
    family: '铁的化合物',
    level: 2,
    clues: [
      '它能与盐酸反应，生成棕黄色的 FeCl<sub>3</sub> 溶液',
      '它是一种红棕色粉末，常用作油漆和涂料中的红色颜料',
      '赤铁矿的主要成分是它，铁锈是它的水合物'
    ],
    takeaway: 'Fe<sub>2</sub>O<sub>3</sub>：红棕色粉末，俗称铁红，铁锈是它的水合物。'
  },
  {
    name: '四氧化三铁',
    formula: 'Fe<sub>3</sub>O<sub>4</sub>',
    family: '铁的化合物',
    level: 2,
    clues: [
      '它同时含有正二价和正三价的铁，与盐酸反应会生成两种铁的氯化物',
      '它是具有磁性的黑色晶体，磁铁矿的主要成分就是它',
      '铁在氧气中燃烧，火星四射，生成的黑色固体就是它'
    ],
    takeaway: 'Fe<sub>3</sub>O<sub>4</sub>：黑色晶体有磁性，铁显二、三价，与盐酸生成两种铁盐。'
  },
  {
    name: '氯化铁',
    formula: 'FeCl<sub>3</sub>',
    family: '铁的化合物',
    level: 2,
    clues: [
      '向它的溶液中滴加 KSCN 溶液，溶液会变为红色',
      '它的水溶液呈棕黄色，加入铁粉振荡后变为浅绿色',
      '铁丝在氯气中燃烧，生成棕黄色的烟，溶于水就得到它'
    ],
    takeaway: 'FeCl<sub>3</sub>：溶液棕黄，遇 KSCN 变红，遇铁粉变浅绿。'
  },
  {
    name: '硫酸亚铁',
    formula: 'FeSO<sub>4</sub>',
    family: '铁的化合物',
    level: 2,
    clues: [
      '它是常见的补铁剂，与维生素 C 同服有利于铁的吸收',
      '它的溶液呈浅绿色，久置在空气中会因氧化变成棕黄色',
      '铁与稀硫酸充分反应，生成的盐就是它'
    ],
    takeaway: 'FeSO<sub>4</sub>：浅绿色的亚铁盐，常用补铁剂，易被氧化。'
  },
  {
    name: '氧化铝',
    formula: 'Al<sub>2</sub>O<sub>3</sub>',
    family: '铝的化合物',
    level: 2,
    clues: [
      '红宝石和蓝宝石的主要成分都是它',
      '铝在空气中表面生成的致密氧化膜就是它，能保护内层铝',
      '它既能与强酸反应，又能与强碱反应，属于两性氧化物'
    ],
    takeaway: 'Al<sub>2</sub>O<sub>3</sub>：两性氧化物，铝表面的保护膜，刚玉的主要成分。'
  },
  {
    name: '氢氧化铝',
    formula: 'Al(OH)<sub>3</sub>',
    family: '铝的化合物',
    level: 2,
    clues: [
      '向铝盐溶液中滴加氨水，会生成白色絮状沉淀，氨水过量也不溶解',
      '它既能溶于强酸，又能溶于强碱，是两性氢氧化物',
      '它是某些抗酸胃药的主要成分，能中和过多胃酸'
    ],
    takeaway: 'Al(OH)<sub>3</sub>：两性氢氧化物，可中和胃酸，不溶于氨水。'
  },
  {
    name: '过氧化钠',
    formula: 'Na<sub>2</sub>O<sub>2</sub>',
    family: '钠的化合物',
    level: 3,
    clues: [
      '等物质的量的它分别与足量 CO<sub>2</sub> 和水反应，放出的气体一样多',
      '它是淡黄色固体，与水反应放出能使带火星木条复燃的气体',
      '它常用作呼吸面具和潜水艇中的供氧剂'
    ],
    takeaway: 'Na<sub>2</sub>O<sub>2</sub>：淡黄色，与 CO<sub>2</sub>、H<sub>2</sub>O 反应放 O<sub>2</sub>，可作供氧剂。'
  },
  {
    name: '次氯酸',
    formula: 'HClO',
    family: '氯的化合物',
    level: 3,
    clues: [
      '新制氯水能使有色布条褪色，真正起漂白作用的微粒是它',
      '它不稳定，见光易分解，久置的氯水会因此失去漂白性',
      '它是一种弱酸，酸性比碳酸还弱，却具有强氧化性'
    ],
    takeaway: 'HClO：弱酸、强氧化性，见光分解，是氯水漂白的真主角。'
  },
  {
    name: '次氯酸钙',
    formula: 'Ca(ClO)<sub>2</sub>',
    family: '氯的化合物',
    level: 3,
    clues: [
      '将氯气通入冷的石灰乳，可制得它和 CaCl<sub>2</sub>',
      '它遇空气中的 CO<sub>2</sub> 和水，会生成有漂白性的 HClO',
      '漂白粉是混合物，它是漂白粉的有效成分'
    ],
    takeaway: 'Ca(ClO)<sub>2</sub>：漂白粉的有效成分，遇 CO<sub>2</sub> 和水生成 HClO。'
  },
  {
    name: '氯化氢',
    formula: 'HCl',
    family: '氯的化合物',
    level: 3,
    clues: [
      '实验室用 MnO<sub>2</sub> 与它的浓溶液共热制取氯气',
      '它极易溶于水，所得溶液能使紫色石蕊溶液变红',
      '氢气在氯气中燃烧，发出苍白色火焰，瓶口出现白雾'
    ],
    takeaway: 'HCl：极易溶于水，H<sub>2</sub> 在 Cl<sub>2</sub> 中燃烧发出苍白色火焰。'
  },
  {
    name: '氢氧化亚铁',
    formula: 'Fe(OH)<sub>2</sub>',
    family: '铁的化合物',
    level: 3,
    clues: [
      '实验室制备它时，常把滴管伸入液面下，或覆盖一层植物油',
      '向新制 FeSO<sub>4</sub> 溶液中滴入 NaOH 溶液，白色沉淀迅速变成灰绿色',
      '它易被空气氧化，最终变成红褐色的 Fe(OH)<sub>3</sub>'
    ],
    takeaway: 'Fe(OH)<sub>2</sub>：白色絮状沉淀，遇空气迅速变灰绿，最终变红褐。'
  }
];
