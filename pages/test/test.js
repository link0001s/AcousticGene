const { AUDIO_TRACKS } = require('../../data/audioMock');
const { computeMSTIFromChoices, generateDNAId } = require('../../utils/algorithm');
const { resolveStaticAsset } = require('../../utils/staticAsset');

const WAVE_BAR_COUNT = 5;
const WAVE_INITIAL_HEIGHT = 20;
const WAVE_IDLE_HEIGHT = 10;

function getAudioEnergy(audio) {
  const energy = audio && audio.features ? Number(audio.features.energy) : 0;
  return energy === 1 ? 1 : 0;
}

function buildFlatWaveHeights(value) {
  return Array.from({ length: WAVE_BAR_COUNT }, () => value);
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function buildDynamicWaveHeights(audio) {
  const energy = getAudioEnergy(audio);
  const min = energy === 1 ? 40 : 10;
  const max = energy === 1 ? 100 : 50;
  return Array.from({ length: WAVE_BAR_COUNT }, () => randomInt(min, max));
}

Page({
  data: {
    total: AUDIO_TRACKS.length,
    audioList: AUDIO_TRACKS,
    currentIndex: 0,
    currentAudio: AUDIO_TRACKS[0],
    choices: [],
    touchStartX: 0,
    cardOffsetX: 0,
    cardRotate: 0,
    cardOpacity: 1,
    cardTransition: 'none',
    activeDirection: '',
    likeIconOpacity: 0,
    nopeIconOpacity: 0,
    iconPop: false,
    isAnimating: false,
    playing: false,
    waveHeights: buildFlatWaveHeights(WAVE_INITIAL_HEIGHT),
  },

  safeResetCardState(extra = {}) {
    this.setData(Object.assign({
      cardTransition: 'none',
      cardOffsetX: 0,
      cardRotate: 0,
      cardOpacity: 1,
      activeDirection: '',
      likeIconOpacity: 0,
      nopeIconOpacity: 0,
      iconPop: false,
      isAnimating: false,
      playing: false,
      waveHeights: buildFlatWaveHeights(WAVE_IDLE_HEIGHT),
    }, extra));
  },

  buildResultPayload(nextChoices) {
    const settlement = computeMSTIFromChoices(nextChoices, this.data.audioList);
    const featureVector = settlement.vector;
    const dnaId = generateDNAId(featureVector);
    return {
      dnaId,
      vector: featureVector,
      msti: settlement.msti,
      mstiNarrative: settlement.mstiNarrative,
      mbti: settlement.mbti,
      choices: nextChoices,
      updatedAt: Date.now(),
    };
  },

  onLoad() {
    this.audioCtx = wx.createInnerAudioContext();
    this.waveTimer = null;
    this.autoPlayTimer = null;
    this.hasAutoPlayedFirstCard = false;
    this.audioCtx.obeyMuteSwitch = false;
    this.audioCtx.onEnded(() => {
      this.handlePlaybackStopped();
    });
    this.audioCtx.onStop(() => {
      this.handlePlaybackStopped();
    });
    this.audioCtx.onError(() => {
      this.handlePlaybackStopped();
      wx.showToast({
        title: '音频加载失败，继续盲测即可',
        icon: 'none',
      });
    });
  },

  onReady() {
    this.autoPlayTimer = setTimeout(() => {
      this.autoPlayTimer = null;
      this.autoPlayFirstCard();
    }, 120);
  },

  onUnload() {
    if (this.autoPlayTimer) {
      clearTimeout(this.autoPlayTimer);
      this.autoPlayTimer = null;
    }
    this.stopWaveMotion(false);
    if (this.audioCtx) {
      this.audioCtx.destroy();
      this.audioCtx = null;
    }
  },

  autoPlayFirstCard() {
    if (this.hasAutoPlayedFirstCard) {
      return;
    }

    if (this.data.currentIndex !== 0 || this.data.choices.length > 0 || this.data.playing) {
      return;
    }

    this.hasAutoPlayedFirstCard = true;
    this.playCurrentAudio();
  },

  startWaveMotion() {
    this.stopWaveMotion(false);
    this.waveTimer = setInterval(() => {
      if (!this.data.playing) {
        return;
      }
      this.setData({
        waveHeights: buildDynamicWaveHeights(this.data.currentAudio),
      });
    }, 150);
  },

  stopWaveMotion(shouldReset = true, idleHeight = WAVE_IDLE_HEIGHT) {
    if (this.waveTimer) {
      clearInterval(this.waveTimer);
      this.waveTimer = null;
    }
    if (shouldReset) {
      this.setData({
        waveHeights: buildFlatWaveHeights(idleHeight),
      });
    }
  },

  handlePlaybackStopped() {
    if (this.data.playing) {
      this.setData({ playing: false });
    }
    this.stopWaveMotion(true);
  },

  playCurrentAudio() {
    if (!this.audioCtx) {
      return;
    }

    const current = this.data.currentAudio;
    if (!current) {
      return;
    }

    this.stopWaveMotion(true);
    this.audioCtx.src = resolveStaticAsset(current.path || current.url);
    this.audioCtx.play();
    this.setData({ playing: true }, () => {
      this.startWaveMotion();
    });
  },

  handleTouchStart(event) {
    if (this.data.isAnimating) {
      return;
    }

    const touch = event.touches[0];
    this.setData({
      touchStartX: touch.clientX,
      cardTransition: 'none',
      activeDirection: '',
      likeIconOpacity: 0,
      nopeIconOpacity: 0,
      iconPop: false,
    });
  },

  handleTouchMove(event) {
    if (this.data.isAnimating) {
      return;
    }

    const touch = event.touches[0];
    const deltaX = touch.clientX - this.data.touchStartX;
    const clamped = Math.max(-240, Math.min(240, deltaX));
    const dragProgress = Math.min(Math.abs(clamped) / 160, 1);
    const opacity = 1 - Math.min(Math.abs(clamped) / 320, 0.52);
    const activeDirection = clamped > 12 ? 'right' : clamped < -12 ? 'left' : '';

    this.setData({
      cardOffsetX: clamped,
      cardRotate: clamped / 18,
      cardOpacity: opacity,
      activeDirection,
      likeIconOpacity: activeDirection === 'right' ? dragProgress : 0,
      nopeIconOpacity: activeDirection === 'left' ? dragProgress : 0,
      iconPop: false,
    });
  },

  handleTouchEnd(event) {
    if (this.data.isAnimating) {
      return;
    }

    const touch = event.changedTouches && event.changedTouches[0];
    const deltaX = touch ? touch.clientX - this.data.touchStartX : this.data.cardOffsetX;

    if (Math.abs(deltaX) < 55) {
      this.resetCard();
      return;
    }

    const like = deltaX > 0 ? 1 : 0;
    this.consumeChoice(like);
  },

  resetCard() {
    this.setData({
      cardTransition: 'transform 220ms ease, opacity 220ms ease',
      cardOffsetX: 0,
      cardRotate: 0,
      cardOpacity: 1,
      activeDirection: '',
      likeIconOpacity: 0,
      nopeIconOpacity: 0,
      iconPop: false,
    });
  },

  consumeChoice(choice) {
    const direction = choice === 1 ? 1 : -1;
    const activeDirection = direction > 0 ? 'right' : 'left';
    const nextChoices = this.data.choices.concat(choice);
    const isLastQuestion = this.data.currentIndex >= this.data.total - 1;

    if (this.audioCtx) {
      this.audioCtx.stop();
    }

    // 最后一题直接结算，避免在跳转失败时卡在“空白背景”状态。
    if (isLastQuestion) {
      this.setData({
        isAnimating: true,
      });
      this.moveNext(nextChoices);
      return;
    }

    this.setData({
      isAnimating: true,
      cardTransition: 'transform 240ms ease, opacity 240ms ease',
      cardOffsetX: direction * 460,
      cardRotate: direction * 22,
      cardOpacity: 0,
      activeDirection,
      likeIconOpacity: activeDirection === 'right' ? 1 : 0,
      nopeIconOpacity: activeDirection === 'left' ? 1 : 0,
      iconPop: true,
    });

    setTimeout(() => {
      this.moveNext(nextChoices);
    }, 250);
  },

  moveNext(nextChoices) {
    try {
      const nextIndex = this.data.currentIndex + 1;

      if (nextIndex >= this.data.total) {
        const payload = this.buildResultPayload(nextChoices);
        this.safeResetCardState({
          choices: nextChoices,
        });

        wx.setStorageSync('acousticGeneResult', payload);
        getApp().globalData.latestResult = payload;
        this.goToResultPage(payload.dnaId);
        return;
      }

      this.safeResetCardState({
        currentIndex: nextIndex,
        currentAudio: this.data.audioList[nextIndex] || null,
        choices: nextChoices,
      });

      if (nextIndex > 0) {
        this.playCurrentAudio();
      }
    } catch (error) {
      console.error('[moveNext] settlement failed', error);
      this.safeResetCardState({
        choices: nextChoices,
      });
      wx.showToast({
        title: '结算异常，已重试跳转结果页',
        icon: 'none',
      });
      try {
        const payload = this.buildResultPayload(nextChoices);
        wx.setStorageSync('acousticGeneResult', payload);
        getApp().globalData.latestResult = payload;
        this.goToResultPage(payload.dnaId);
      } catch (secondaryError) {
        console.error('[moveNext] secondary settlement failed', secondaryError);
      }
    }
  },

  goToResultPage() {
    const baseUrl = '/pages/result/result';
    // 结果数据通过 storage 读取，避免路由 query 在不同页面类型下触发跳转失败。
    wx.reLaunch({
      url: baseUrl,
      fail: (reLaunchError) => {
        console.error('[goToResultPage] reLaunch failed', reLaunchError);
        wx.switchTab({
          url: baseUrl,
          fail: (switchError) => {
            console.error('[goToResultPage] switchTab failed', switchError);
            wx.redirectTo({
              url: baseUrl,
              fail: (redirectError) => {
                console.error('[goToResultPage] redirectTo failed', redirectError);
                this.safeResetCardState();
                wx.showToast({
                  title: '结果页打开失败，请重试',
                  icon: 'none',
                });
              },
            });
          },
        });
      },
    });
  },

  togglePreview() {
    if (!this.audioCtx) {
      return;
    }

    if (this.data.playing) {
      this.audioCtx.pause();
      this.setData({ playing: false });
      this.stopWaveMotion(true);
      return;
    }

    this.playCurrentAudio();
  },
});
