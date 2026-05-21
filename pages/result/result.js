const { decodeDNAId, compareDNA, vectorToMSTI, binarizeVector, getMSTINarrative, getMBTIMapping, generateDNAId, computeMSTIFromChoices } = require('../../utils/algorithm');
const { AUDIO_TRACKS } = require('../../data/audioMock');
const { resolveGalleryImageByKey } = require('../../utils/staticAsset');

const MY_HISTORY_KEY = 'my_initiated_history';

function clamp01(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) {
    return 0;
  }
  return Math.max(0, Math.min(1, n));
}

function normalizeVector(raw) {
  const arr = Array.isArray(raw) ? raw : [];
  if (arr.length !== 4) {
    return null;
  }
  return arr.map((value) => clamp01(value));
}

function buildPanelPercents(vector) {
  const energy = clamp01(vector[0] || 0);
  const emotion = clamp01(vector[1] || 0);
  const medium = clamp01(vector[2] || 0);
  const structure = clamp01(vector[3] || 0);

  // 维度定义：
  // 躁动指数 = energy
  // 安静指数 = 1 - emotion (deep/inward)
  // 赛博浓度 = medium
  // 小众指数 = structure
  return {
    energyPercent: Math.round(energy * 100),
    quietPercent: Math.round((1 - emotion) * 100),
    cyberPercent: Math.round(medium * 100),
    nichePercent: Math.round(structure * 100),
  };
}

function safeUnlockedList(value) {
  if (!Array.isArray(value)) {
    return [];
  }
  return value
    .map((item) => String(item || '').trim())
    .filter(Boolean);
}

function safeHistoryList(value) {
  if (!Array.isArray(value)) {
    return [];
  }
  return value;
}

function formatDateTime(ts) {
  const date = new Date(Number(ts) || Date.now());
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hour = String(date.getHours()).padStart(2, '0');
  const minute = String(date.getMinutes()).padStart(2, '0');
  return `${year}/${month}/${day} ${hour}:${minute}`;
}

Page({
  data: {
    dnaId: 'AAAAAAA',
    msti: 'CDAL',
    mstiNarrative: '',
    mbtiProfile: '',
    energyPercent: 0,
    quietPercent: 0,
    cyberPercent: 0,
    nichePercent: 0,
    otherDna: '',
    matchResult: null,
    resultTitle: '',
    resultImageKey: '',
    resultImageSrc: '',
    bgClass: 'bg50',
  },

  onLoad(options) {
    this.syncResultState(options);
  },

  onShow() {
    this.syncResultState({});
  },

  syncResultState(options = {}) {
    const cache = wx.getStorageSync('acousticGeneResult') || {};
    let dnaId = String(options.dnaId || cache.dnaId || 'AAAAAAA').toUpperCase();
    const choicesFromCache = Array.isArray(cache.choices) ? cache.choices : null;
    const recomputed = choicesFromCache && choicesFromCache.length > 0
      ? computeMSTIFromChoices(choicesFromCache, AUDIO_TRACKS)
      : null;

    const vectorFromCache = normalizeVector(recomputed ? recomputed.vector : cache.vector);
    const fallbackVector = decodeDNAId(dnaId) || [0, 0, 0, 0];
    const vector = vectorFromCache || fallbackVector;
    const bits = binarizeVector(vector);

    if (!/^[A-Z]{7}$/.test(dnaId)) {
      dnaId = generateDNAId(bits);
    }
    const msti = (recomputed && recomputed.msti)
      || (cache.msti && String(cache.msti).toUpperCase())
      || vectorToMSTI(bits);
    // Always derive latest copy from algorithm mapping to avoid stale cached text.
    const mstiNarrative = (recomputed && recomputed.mstiNarrative) || getMSTINarrative(msti);
    const mbtiProfile = (recomputed && recomputed.mbti) || getMBTIMapping(msti);

    wx.setStorageSync('acousticGeneResult', Object.assign({}, cache, {
      dnaId,
      vector,
      msti,
      mstiNarrative,
      mbti: mbtiProfile,
    }));

    const panelPercents = buildPanelPercents(vector);

    this.setData({
      dnaId,
      msti,
      mstiNarrative,
      mbtiProfile,
      energyPercent: panelPercents.energyPercent,
      quietPercent: panelPercents.quietPercent,
      cyberPercent: panelPercents.cyberPercent,
      nichePercent: panelPercents.nichePercent,
    });
  },

  onInputDNA(event) {
    const value = String(event.detail.value || '').replace(/[^a-zA-Z]/g, '').toUpperCase().slice(0, 7);
    this.setData({
      otherDna: value,
    });
  },

  testResonance() {
    if (this.data.otherDna.length !== 7) {
      wx.showToast({
        title: '请输入 7 位大写字母',
        icon: 'none',
      });
      return;
    }

    const result = compareDNA(this.data.dnaId, this.data.otherDna);

    if (!result.valid) {
      wx.showToast({
        title: result.message,
        icon: 'none',
      });
      return;
    }

    const resultImageKey = String(result.imageKey || result.title || result.verdict || '').trim();
    this.setData({
      matchResult: result,
      resultTitle: String(result.title || result.verdict || '').trim(),
      resultImageKey,
      resultImageSrc: resolveGalleryImageByKey(resultImageKey, 'png'),
      bgClass: this.pickBgClass(result.grade),
    });

    this.saveMyInitiatedHistory(result);
    this.unlockGallery(result.imageKey || result.title || result.verdict, result.title || result.verdict);
  },

  pickBgClass(grade) {
    if (grade >= 100) {
      return 'bg100';
    }
    if (grade >= 75) {
      return 'bg75';
    }
    if (grade >= 50) {
      return 'bg50';
    }
    if (grade >= 25) {
      return 'bg25';
    }
    return 'bg0';
  },

  restartTest() {
    const url = '/pages/test/test';
    wx.redirectTo({
      url,
      fail: (error) => {
        console.error('[restartTest] redirectTo failed', error);
        wx.navigateTo({
          url,
          fail: (navigateError) => {
            console.error('[restartTest] navigateTo failed', navigateError);
            wx.showToast({
              title: '测试页加载失败，请重试',
              icon: 'none',
            });
          },
        });
      },
    });
  },

  openGallery() {
    wx.switchTab({
      url: '/pages/gallery/gallery',
    });
  },

  saveMyInitiatedHistory(result) {
    const title = String((result && (result.title || result.verdict)) || '').trim();
    const imageKey = String((result && (result.imageKey || result.title || result.verdict)) || '').trim();
    if (!title) {
      return;
    }

    const now = Date.now();
    const record = {
      id: `h_${now}_${Math.floor(Math.random() * 10000)}`,
      title,
      imageKey,
      myId: String(this.data.dnaId || '').toUpperCase(),
      friendId: String(this.data.otherDna || '').toUpperCase(),
      grade: Number(result.grade || 0),
      similarity: Number(result.similarity || 0),
      timestamp: now,
      timeText: formatDateTime(now),
    };

    const list = safeHistoryList(wx.getStorageSync(MY_HISTORY_KEY));
    wx.setStorageSync(MY_HISTORY_KEY, [record].concat(list));
  },

  unlockGallery(imageKey, displayTitle) {
    const key = String(imageKey || '').trim();
    if (!key) {
      return;
    }

    const unlocked = safeUnlockedList(wx.getStorageSync('unlockedGallery'));
    if (unlocked.includes(key)) {
      return;
    }

    unlocked.push(key);
    wx.setStorageSync('unlockedGallery', unlocked);
    wx.showToast({
      title: `已解锁新图鉴：${String(displayTitle || key).trim() || key}`,
      icon: 'none',
    });
  },

  onShareAppMessage(res) {
    const isInviteButton = res && res.from === 'button'
      && res.target && res.target.dataset
      && res.target.dataset.shareType === 'invite';

    const titleText = isInviteButton
      ? `来测测你的 MSTI 听觉基因，看看我们是不是同频共振`
      : (this.data.matchResult && this.data.matchResult.title
        ? `我们的声学共振竟然是【${this.data.matchResult.title}】！快来测测你的 MSTI 听觉基因`
        : `我测出了 ${this.data.msti} 型听觉基因，快来测测你的 MSTI 听觉基因`);

    return {
      title: titleText,
      path: '/pages/index/index',
      imageUrl: this.data.resultImageKey ? resolveGalleryImageByKey(this.data.resultImageKey, 'png') : '',
    };
  },
});
