const DIMENSION_KEYS = ['energy', 'emotion', 'medium', 'structure'];

const MSTI_LETTERS = [
  ['C', 'E'], // 能量: 0=Calm, 1=Energetic
  ['D', 'P'], // 情绪: 0=Deep, 1=Positive
  ['A', 'S'], // 介质: 0=Acoustic, 1=Synthetic
  ['L', 'X'], // 结构: 0=Linear, 1=CompleX
];

const mstiArchetypes = {
  // 第一组：高能 + 积极
  EPSX: '未来碎拍电音 / 派对发电机',
  EPSL: '快乐动次打次 / 蹦迪气氛组',
  EPAX: '摇摆管乐爵士 / 阳光大玩家',
  EPAL: '阳光木吉他 / 治愈系民谣',

  // 第二组：高能 + 深沉
  EDSX: '赛博暗黑电音 / 暗夜行者',
  EDSL: '街头重低音炮 / 飙车一族',
  EDAX: '史诗暗黑交响 / 灵魂指挥家',
  EDAL: '狂热重磅战鼓 / 节奏狂人',

  // 第三组：舒缓 + 积极
  CPSX: '迷幻空间合成器 / 星空漫游者',
  CPSL: '慵懒复古Lo-Fi / 像素游戏迷',
  CPAX: '复杂指弹竖琴 / 晨曦演奏家',
  CPAL: '治愈系纯钢琴 / 温柔安眠曲',

  // 第四组：舒缓 + 深沉
  CDSX: '科幻悬疑底噪 / 深空探险家',
  CDSL: '极简孤独电音 / 虚空漫步者',
  CDAX: '深夜微醺爵士 / 灵魂漂流者',
  CDAL: '悲伤极简吉他 / 深度emo控',
};

const mbtiMapping = {
  // E (动感) 对应 E (外倾)；C (舒缓) 对应 I (内倾)
  // X (前卫/复杂) 对应 T (思考/直觉)；L (线性/简单) 对应 F (情感/实感)
  EPSX: 'ENTP / ESTP (探险家/辩论家)',
  EPSL: 'ESFP / ESFJ (表演者/执政官)',
  EPAX: 'ENTJ / ESTJ (指挥官/总经理)',
  EPAL: 'ENFJ / ENFP (主人公/竞选者)',

  EDSX: 'ENTP / INTP (辩论家/逻辑学家)',
  EDSL: 'ESTP / ISTP (企业家/鉴赏家)',
  EDAX: 'ENTJ / INTJ (指挥官/建筑师)',
  EDAL: 'ESTJ / ISTJ (总经理/物流师)',

  CPSX: 'INTP / INFP (逻辑学家/调停者)',
  CPSL: 'ISFP / ISFJ (探险家/守卫者)',
  CPAX: 'INFJ / INTJ (提倡者/建筑师)',
  CPAL: 'INFP / ISFP (调停者/探险家)',

  CDSX: 'INTP / INTJ (逻辑学家/建筑师)',
  CDSL: 'ISTP / ISFP (鉴赏家/探险家)',
  CDAX: 'INTJ / INFJ (建筑师/提倡者)',
  CDAL: 'INFP / INFJ (调停者/提倡者)',
};

const RELATION_ATLAS = {
  100: [
    {
      imageKey: '30',
      title: '满分同频',
      condition: '全同 且 情绪=1',
      desc: '你们的音乐品味一模一样！在这个喧嚣的世界里，你们是绝对的同频知己。',
      when: ({ a }) => a[1] === 1,
    },
    {
      imageKey: '1',
      title: '深夜树洞',
      condition: '全同 且 情绪=0',
      desc: '你们都对孤独和深沉有着极高的感知力，是彼此在emo时刻最懂对方的安全岛。',
      when: ({ a }) => a[1] === 0,
    },
    {
      imageKey: '2',
      title: '岁月静好',
      condition: '全同 且 能量=0 且 结构=0',
      desc: '你们都不喜欢太吵闹复杂的音乐，几声简单的和弦，就足够你们舒舒服服呆一下午。',
      when: ({ a }) => a[0] === 0 && a[3] === 0,
    },
    {
      imageKey: '3',
      title: '脑电波搭子',
      condition: '全同 且 结构=1',
      desc: '你们都喜欢不按套路出牌的复杂音乐，能在晦涩的旋律里瞬间接上对方的脑电波。',
      when: ({ a }) => a[3] === 1,
    },
  ],
  75: [
    {
      imageKey: '4',
      title: '动静互补',
      condition: '仅[能量]互斥',
      desc: '一个爱听嗨歌，一个爱听慢歌。虽然生物钟总在打架，但你们的品味底色出奇的一致。',
      when: ({ diffIndices }) => isSameSet(diffIndices, [0]),
    },
    {
      imageKey: '5',
      title: '昼夜双星',
      condition: '仅[情绪]互斥',
      desc: '同样的音乐审美，一个向阳而生，一个喜欢在夜里伤感。你们是彼此性格的完美反面。',
      when: ({ diffIndices }) => isSameSet(diffIndices, [1]),
    },
    {
      imageKey: '6',
      title: '跨界知音',
      condition: '仅[介质]互斥',
      desc: '一个迷恋电子科技感，一个偏爱木吉他的真实。你们在不同的乐器里，听着相同的故事。',
      when: ({ diffIndices }) => isSameSet(diffIndices, [2]),
    },
    {
      imageKey: '7',
      title: '频道微调',
      condition: '仅[结构]互斥',
      desc: '你们看同一片海，只是潜水的深度不同。稍微给对方解释一下，就能瞬间懂彼此的爽点。',
      when: ({ diffIndices }) => isSameSet(diffIndices, [3]),
    },
    {
      imageKey: '8',
      title: '嗨歌搭子',
      condition: '仅[结构]互斥 且 均为动感积极',
      desc: '不用管什么深沉的内涵，只要节奏一响、音量一开，你们就是随时能一起去蹦迪的最佳战友。',
      when: ({ a, b, diffIndices }) => isSameSet(diffIndices, [3]) && a[0] === 1 && b[0] === 1 && a[1] === 1 && b[1] === 1,
    },
    {
      imageKey: '9',
      title: '潜水搭档',
      condition: '仅[介质]互斥 且 均为舒缓深沉',
      desc: '你们都喜欢慢节奏的深沉音乐。只要一戴上耳机，你们就能在同一个安静的频道里沉默互伴。',
      when: ({ a, b, diffIndices }) => isSameSet(diffIndices, [2]) && a[0] === 0 && b[0] === 0 && a[1] === 0 && b[1] === 0,
    },
    {
      imageKey: '10',
      title: '不插电老友',
      condition: '仅[情绪]互斥 且 均为原声前卫',
      desc: '你们都对真实的乐器和复杂的演奏情有独钟，是纯粹音乐世界里品味最高级的老朋友。',
      when: ({ a, b, diffIndices }) => isSameSet(diffIndices, [1]) && a[2] === 0 && b[2] === 0 && a[3] === 1 && b[3] === 1,
    },
    {
      imageKey: '11',
      title: '赛博漫游',
      condition: '仅[能量]互斥 且 均为电子积极',
      desc: '你们的快乐都建立在电子合成器上，不管节奏快慢，那些电流声是你们共同的快乐老家。',
      when: ({ a, b, diffIndices }) => isSameSet(diffIndices, [0]) && a[2] === 1 && b[2] === 1 && a[1] === 1 && b[1] === 1,
    },
  ],
  50: [
    {
      imageKey: '12',
      title: '欢喜冤家',
      condition: '重合:[介质,结构]',
      desc: '你们获取快乐的方式完全相反，一碰面大概率会互相吐槽对方的歌单，但也正因如此才互补。',
      when: ({ sameIndices, diffIndices }) => isSameSet(sameIndices, [2, 3]) && isSameSet(diffIndices, [0, 1]),
    },
    {
      imageKey: '13',
      title: '歌单平行线',
      condition: '重合:[能量,介质]',
      desc: '你们坐在同一趟列车上，却看着窗外完全不同的风景。各自灿烂，互不打扰。',
      when: ({ sameIndices, diffIndices }) => isSameSet(sameIndices, [0, 2]) && isSameSet(diffIndices, [1, 3]),
    },
    {
      imageKey: '14',
      title: '跨服共振',
      condition: '重合:[能量,情绪]',
      desc: '感觉对了，但听的东西完全不是一个年代的。你听着赛博电音，TA听着古典乐，居然一起流泪了。',
      when: ({ sameIndices, diffIndices }) => isSameSet(sameIndices, [0, 1]) && isSameSet(diffIndices, [2, 3]),
    },
    {
      imageKey: '15',
      title: '气氛组搭档',
      condition: '重合:[能量,介质] (补充)',
      desc: '面对同一首歌，一个人直接嗨翻，一个人还在分析旋律。反应完全不同，但居然能玩到一起。',
      when: ({ sameIndices, diffIndices }) => isSameSet(sameIndices, [0, 2]) && isSameSet(diffIndices, [1, 3]),
    },
    {
      imageKey: '16',
      title: '同频时差',
      condition: '重合:[介质,结构] (补充)',
      desc: '表面上你们都在听一首复杂的电音，但实际上一个人听出了开心，另一个人听出了难过。',
      when: ({ sameIndices, diffIndices }) => isSameSet(sameIndices, [2, 3]) && isSameSet(diffIndices, [0, 1]),
    },
    {
      imageKey: '17',
      title: '情绪充电宝',
      condition: '重合:[能量,情绪] (补充)',
      desc: '你们总能在同一秒被感动，虽然你们用的软件和听的歌单完全不同，但情绪永远能互相充电。',
      when: ({ sameIndices, diffIndices }) => isSameSet(sameIndices, [0, 1]) && isSameSet(diffIndices, [2, 3]),
    },
    {
      imageKey: '18',
      title: '信号盲区',
      condition: '重合:[结构,情绪]',
      desc: '你们各自在自己的音乐世界里建了一座岛，虽然岛的风景很像，但你们之间根本没通航线。',
      when: ({ sameIndices, diffIndices }) => isSameSet(sameIndices, [1, 3]) && isSameSet(diffIndices, [0, 2]),
    },
    {
      imageKey: '19',
      title: '审美分岔口',
      condition: '重合:[能量,结构]',
      desc: '哪怕你们在现实里关系再好，系统也冷酷地宣告：你们的听觉灵魂，刚好走到了分岔口。',
      when: ({ sameIndices, diffIndices }) => isSameSet(sameIndices, [0, 3]) && isSameSet(diffIndices, [1, 2]),
    },
    {
      imageKey: '20',
      title: '完美拼图',
      condition: '重合:[情绪,介质]',
      desc: '你们的分歧非常匀称，恰好填补了对方歌单里的每一处盲区，就像两块完美的拼图。',
      when: ({ sameIndices, diffIndices }) => isSameSet(sameIndices, [1, 2]) && isSameSet(diffIndices, [0, 3]),
    },
    {
      imageKey: '21',
      title: '半熟交集',
      condition: '重合:[能量,介质] (补充)',
      desc: '你们是社交圈里最迷人的状态：有一半的共同语言，又保留了一半完全不重合的神秘感。',
      when: ({ sameIndices, diffIndices }) => isSameSet(sameIndices, [0, 2]) && isSameSet(diffIndices, [1, 3]),
    },
  ],
  25: [
    {
      imageKey: '22',
      title: '凑热闹搭子',
      condition: '仅[能量]重合',
      desc: '你们只是刚好在这个瞬间，都需要一场吵闹的轰炸，或是彻底的安静。纯属凑热闹产生的友谊。',
      when: ({ sameIndices }) => isSameSet(sameIndices, [0]),
    },
    {
      imageKey: '23',
      title: '片刻共鸣',
      condition: '仅[情绪]重合',
      desc: '从编曲到品味全线崩塌，唯一能让你们相视一笑的，仅仅是碰巧有了一点相似的心情。',
      when: ({ sameIndices }) => isSameSet(sameIndices, [1]),
    },
    {
      imageKey: '24',
      title: '最后的倔强',
      condition: '仅[介质]重合',
      desc: '系统排除了所有可能后发现，你们仅仅在“到底听电音还是听原声”这件事上达成了一致。',
      when: ({ sameIndices }) => isSameSet(sameIndices, [2]),
    },
    {
      imageKey: '25',
      title: '表面点头交',
      condition: '仅[结构]重合',
      desc: '一旦剥开外衣看看你们到底在听什么具体的歌，你们马上就会对彼此发出强烈的排异反应。',
      when: ({ sameIndices }) => isSameSet(sameIndices, [3]),
    },
  ],
  0: [
    {
      imageKey: '26',
      title: '歌单绝缘体',
      condition: '全互斥 且 介质/结构对立',
      desc: '一个在远古的篝火旁弹吉他，一个在未来都市里敲代码。你们的品味隔着一整部人类工业史。',
      when: ({ a, b }) => a[2] !== b[2] && a[3] !== b[3],
    },
    {
      imageKey: '27',
      title: '互相切歌',
      condition: '全互斥',
      desc: '能在16首歌里犹如照镜子般精准避开对方的所有选项。别犹豫了，上车立刻互相切对方的歌！',
      when: () => true,
    },
    {
      imageKey: '28',
      title: '听觉相斥',
      condition: '全互斥',
      desc: '绝对零度。你的爱歌就是TA的噪音。为了世界和平，请你们永远不要互相分享歌单。',
      when: () => true,
    },
    {
      imageKey: '29',
      title: '跨频聊天',
      condition: '全互斥',
      desc: '浩瀚的数据海里，你们没有一丝交集。你们之间最高级的默契，就是假装没听过对方的歌。',
      when: () => true,
    },
  ],
};

const RELATION_GRADE_ORDER = [100, 75, 50, 25, 0];

const RESONANCE_DESC_BY_TITLE = (() => {
  const dict = {};
  RELATION_GRADE_ORDER.forEach((gradeKey) => {
    const list = Array.isArray(RELATION_ATLAS[gradeKey]) ? RELATION_ATLAS[gradeKey] : [];
    list.forEach((item) => {
      const title = String(item && item.title ? item.title : '').trim();
      const imageKey = String(item && item.imageKey ? item.imageKey : '').trim();
      const desc = String(item && item.desc ? item.desc : '').trim();
      if (!title || !desc) {
        return;
      }
      dict[title] = desc;
      if (imageKey) {
        dict[imageKey] = desc;
      }
    });
  });
  return dict;
})();

const IMAGE_KEY_TO_TITLE = (() => {
  const dict = {};
  RELATION_GRADE_ORDER.forEach((gradeKey) => {
    const list = Array.isArray(RELATION_ATLAS[gradeKey]) ? RELATION_ATLAS[gradeKey] : [];
    list.forEach((item) => {
      const imageKey = String(item && item.imageKey ? item.imageKey : '').trim();
      const title = String(item && item.title ? item.title : '').trim();
      if (!imageKey || !title || dict[imageKey]) {
        return;
      }
      dict[imageKey] = title;
    });
  });
  return dict;
})();

const RELATION_CATALOG = (() => {
  const list = [];
  const seen = new Set();
  RELATION_GRADE_ORDER.forEach((gradeKey) => {
    const bucket = Array.isArray(RELATION_ATLAS[gradeKey]) ? RELATION_ATLAS[gradeKey] : [];
    bucket.forEach((item) => {
      const imageKey = String(item && item.imageKey ? item.imageKey : '').trim();
      const title = String(item && item.title ? item.title : '').trim();
      const desc = String(item && item.desc ? item.desc : '').trim();
      if (!imageKey || !title || seen.has(imageKey)) {
        return;
      }
      seen.add(imageKey);
      list.push({ imageKey, title, desc });
    });
  });
  return list;
})();

const MSTI_ID_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const MSTI_ID_LENGTH = 7;
const MSTI_ID_VECTOR_PREFIX_LENGTH = 4;
const VECTOR_BIT_POOLS = [
  ['ABCDEFGHIJKLM', 'NOPQRSTUVWXYZ'],
  ['ABCDEFGHIJKLM', 'NOPQRSTUVWXYZ'],
  ['ABCDEFGHIJKLM', 'NOPQRSTUVWXYZ'],
  ['ABCDEFGHIJKLM', 'NOPQRSTUVWXYZ'],
];

function safeNumber(value, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function clamp01(value) {
  return Math.max(0, Math.min(1, safeNumber(value, 0)));
}

function toBit(value) {
  return clamp01(value) >= 0.5 ? 1 : 0;
}

function normalizeDNAId(raw) {
  return String(raw == null ? '' : raw).toUpperCase().replace(/[^A-Z]/g, '').slice(0, MSTI_ID_LENGTH);
}

function isValidDNAId(raw) {
  return /^[A-Z]{7}$/.test(normalizeDNAId(raw));
}

function isSameSet(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) {
    return false;
  }
  const sa = [...a].sort((x, y) => x - y);
  const sb = [...b].sort((x, y) => x - y);
  return sa.every((value, index) => value === sb[index]);
}

function hashString(input) {
  let hash = 0;
  const text = String(input || '');
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function pickBySeed(list, seed) {
  if (!Array.isArray(list) || list.length === 0) {
    return null;
  }
  return list[seed % list.length];
}

function binarizeVector(vector) {
  const base = Array.isArray(vector) ? vector : [];
  const result = [];

  for (let i = 0; i < 4; i += 1) {
    result.push(toBit(base[i]));
  }

  return result;
}

function featureVectorFromTrack(track) {
  const features = track && track.features ? track.features : {};
  return DIMENSION_KEYS.map((key) => toBit(features[key]));
}

function computeFeatureVector(choices, audioList) {
  const selectedChoices = Array.isArray(choices) ? choices : [];
  const tracks = Array.isArray(audioList) ? audioList : [];
  const supportForOne = [0, 0, 0, 0];
  const totalAnswered = [0, 0, 0, 0];

  const length = Math.min(selectedChoices.length, tracks.length);

  for (let i = 0; i < length; i += 1) {
    const rawChoice = selectedChoices[i];
    if (rawChoice !== 0 && rawChoice !== 1) {
      continue;
    }

    const fv = featureVectorFromTrack(tracks[i]);
    for (let d = 0; d < 4; d += 1) {
      totalAnswered[d] += 1;
      // 右滑(feature=1) 或 左滑(feature=0) 都是对 bit=1 的支持。
      if (rawChoice === fv[d]) {
        supportForOne[d] += 1;
      }
    }
  }

  return supportForOne.map((support, d) => {
    const total = totalAnswered[d];
    if (total <= 0) {
      return 0.5;
    }
    // 真实选择比例：该维度中支持 bit=1 的次数 / 已答题总数
    return clamp01(support / total);
  });
}

function vectorToMSTI(vector) {
  const bits = binarizeVector(vector);
  return bits.map((bit, index) => MSTI_LETTERS[index][bit]).join('');
}

function getMSTINarrative(msti) {
  const key = String(msti || '').toUpperCase();
  return mstiArchetypes[key] || mstiArchetypes.CDAL;
}

function getMBTIMapping(msti) {
  const key = String(msti || '').toUpperCase();
  return mbtiMapping[key] || mbtiMapping.CDAL;
}

function computeMSTIFromChoices(choices, audioList) {
  const finalVector = computeFeatureVector(choices, audioList);
  const msti = vectorToMSTI(finalVector);
  return {
    vector: finalVector,
    msti,
    mstiNarrative: getMSTINarrative(msti),
    mbti: getMBTIMapping(msti),
    likedCount: (Array.isArray(choices) ? choices : []).filter((item) => safeNumber(item, 0) === 1).length,
  };
}

function randomCharFrom(pool) {
  const chars = String(pool || MSTI_ID_ALPHABET);
  const index = Math.floor(Math.random() * chars.length);
  return chars.charAt(index);
}

function generateDNAId(vector) {
  const bits = binarizeVector(vector);
  const prefix = bits.map((bit, index) => {
    const poolPair = VECTOR_BIT_POOLS[index] || VECTOR_BIT_POOLS[0];
    const pool = bit === 1 ? poolPair[1] : poolPair[0];
    return randomCharFrom(pool);
  }).join('');

  let suffix = '';
  for (let i = 0; i < MSTI_ID_LENGTH - MSTI_ID_VECTOR_PREFIX_LENGTH; i += 1) {
    suffix += randomCharFrom(MSTI_ID_ALPHABET);
  }

  return `${prefix}${suffix}`;
}

function decodeDNAId(dnaId) {
  const normalized = normalizeDNAId(dnaId);
  if (!/^[A-Z]{7}$/.test(normalized)) {
    return null;
  }

  const prefix = normalized.slice(0, MSTI_ID_VECTOR_PREFIX_LENGTH).split('');
  const bits = prefix.map((char, index) => {
    const poolPair = VECTOR_BIT_POOLS[index] || VECTOR_BIT_POOLS[0];
    if (poolPair[1].includes(char)) {
      return 1;
    }
    if (poolPair[0].includes(char)) {
      return 0;
    }
    return null;
  });

  if (bits.every((value) => value === 0 || value === 1)) {
    return bits;
  }

  const fallback = hashString(normalized) % 16;
  return [(fallback >> 3) & 1, (fallback >> 2) & 1, (fallback >> 1) & 1, fallback & 1];
}

function buildMatchContext(vectorA, vectorB) {
  const sameIndices = [];
  const diffIndices = [];

  for (let i = 0; i < 4; i += 1) {
    if (vectorA[i] === vectorB[i]) {
      sameIndices.push(i);
    } else {
      diffIndices.push(i);
    }
  }

  return {
    a: vectorA,
    b: vectorB,
    sameIndices,
    diffIndices,
  };
}

function pickResonanceEntry(grade, context, seed) {
  const pool = RELATION_ATLAS[grade] || [];
  if (pool.length === 0) {
    return {
      imageKey: '',
      title: '共振未知',
      desc: '当前匹配结果未命中图鉴规则。',
    };
  }

  const matched = pool.filter((item) => {
    if (typeof item.when !== 'function') {
      return true;
    }
    return item.when(context);
  });

  const bucket = matched.length > 0 ? matched : pool;
  return pickBySeed(bucket, seed) || bucket[0];
}

function similarityWithDecimal(grade, dnaA, dnaB) {
  if (grade >= 100) {
    return 100;
  }

  const seed = hashString(`${dnaA}|${dnaB}|sim`);
  const decimal = (seed % 10) / 10;
  return Number(Math.min(100, grade + decimal).toFixed(1));
}

function compareDNA(dnaA, dnaB) {
  const normalizedA = normalizeDNAId(dnaA);
  const normalizedB = normalizeDNAId(dnaB);

  if (!isValidDNAId(normalizedA) || !isValidDNAId(normalizedB)) {
    return {
      valid: false,
      message: 'msti-id 必须是 7 位大写字母',
    };
  }

  const vectorA = decodeDNAId(normalizedA);
  const vectorB = decodeDNAId(normalizedB);

  if (!vectorA || !vectorB) {
    return {
      valid: false,
      message: 'msti-id 无法解析',
    };
  }

  const context = buildMatchContext(vectorA, vectorB);
  const grade = context.sameIndices.length * 25;
  const seed = hashString(`${normalizedA}|${normalizedB}|${grade}`);
  const relation = pickResonanceEntry(grade, context, seed);

  return {
    valid: true,
    grade,
    similarity: similarityWithDecimal(grade, normalizedA, normalizedB),
    imageKey: String(relation.imageKey || '').trim(),
    verdict: relation.title,
    title: relation.title,
    desc: relation.desc,
    vectorA,
    vectorB,
    mstiA: vectorToMSTI(vectorA),
    mstiB: vectorToMSTI(vectorB),
    sameDimensions: context.sameIndices,
    diffDimensions: context.diffIndices,
  };
}

function getResonanceDescriptionByTitle(title) {
  const key = String(title || '').trim();
  if (!key) {
    return '尚未收录该图鉴的说明文案。';
  }
  return RESONANCE_DESC_BY_TITLE[key] || '尚未收录该图鉴的说明文案。';
}

function getRelationCatalog() {
  return RELATION_CATALOG.map((item) => Object.assign({}, item));
}

function getRelationTitleByImageKey(imageKey) {
  const key = String(imageKey || '').trim();
  if (!key) {
    return '';
  }
  return IMAGE_KEY_TO_TITLE[key] || key;
}

module.exports = {
  DIMENSION_KEYS,
  binarizeVector,
  computeFeatureVector,
  vectorToMSTI,
  getMSTINarrative,
  getMBTIMapping,
  computeMSTIFromChoices,
  generateDNAId,
  decodeDNAId,
  compareDNA,
  getResonanceDescriptionByTitle,
  getRelationCatalog,
  getRelationTitleByImageKey,
};
