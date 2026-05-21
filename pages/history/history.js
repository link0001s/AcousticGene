const { getRelationTitleByImageKey } = require('../../utils/algorithm');
const { resolveGalleryImageByKey } = require('../../utils/staticAsset');

const MY_HISTORY_KEY = 'my_initiated_history';
const FRIEND_HISTORY_KEY = 'friend_initiated_history';

function safeList(value) {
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

function normalizeRecord(record, index) {
  const item = record || {};
  const timestamp = Number(item.timestamp) || Date.now();
  const rawTitle = String(item.title || '').trim();
  const imageKey = String(item.imageKey || rawTitle || '').trim();
  const mappedTitle = getRelationTitleByImageKey(imageKey);
  const title = (rawTitle && rawTitle !== imageKey ? rawTitle : mappedTitle || rawTitle) || '未命名关系';
  const myId = String(item.myId || 'MSTI-ID').toUpperCase();
  const friendId = String(item.friendId || 'MSTI-ID').toUpperCase();

  return {
    id: String(item.id || `history_${timestamp}_${index}`),
    title,
    imageKey,
    myId,
    friendId,
    grade: Number(item.grade || 0),
    similarity: Number(item.similarity || 0),
    timestamp,
    timeText: String(item.timeText || '').trim() || formatDateTime(timestamp),
    thumbSrc: imageKey ? resolveGalleryImageByKey(imageKey, 'png') : '',
    imageSrc: imageKey ? resolveGalleryImageByKey(imageKey, 'png') : '',
  };
}

Page({
  data: {
    activeTab: 'mine',
    myList: [],
    friendList: [],
    currentList: [],
    showModal: false,
    currentDetail: null,
  },

  onShow() {
    this.loadHistory();
  },

  onLoad() {
    if (wx.showShareMenu) {
      wx.showShareMenu({
        withShareTicket: true,
      });
    }
  },

  loadHistory() {
    const myList = safeList(wx.getStorageSync(MY_HISTORY_KEY))
      .map((record, index) => normalizeRecord(record, index))
      .sort((a, b) => b.timestamp - a.timestamp);

    const friendList = safeList(wx.getStorageSync(FRIEND_HISTORY_KEY))
      .map((record, index) => normalizeRecord(record, index))
      .sort((a, b) => b.timestamp - a.timestamp);

    this.setData({
      myList,
      friendList,
    }, () => {
      this.refreshCurrentList();
    });
  },

  switchTab(event) {
    const tab = String(event.currentTarget.dataset.tab || 'mine');
    if (tab !== 'mine' && tab !== 'friend') {
      return;
    }

    this.setData({
      activeTab: tab,
    }, () => {
      this.refreshCurrentList();
    });
  },

  refreshCurrentList() {
    const list = this.data.activeTab === 'mine' ? this.data.myList : this.data.friendList;
    this.setData({
      currentList: list,
      showModal: false,
      currentDetail: null,
    });
  },

  showDetail(event) {
    const index = Number(event.currentTarget.dataset.index);
    const fromIndex = Number.isInteger(index) && index >= 0 && index < this.data.currentList.length
      ? this.data.currentList[index]
      : null;
    const fromDataset = event.currentTarget.dataset.item;
    const picked = fromIndex || fromDataset;

    if (!picked) {
      return;
    }

    this.setData({
      currentDetail: Object.assign({}, picked, {
        imageSrc: picked.imageSrc || (picked.imageKey ? resolveGalleryImageByKey(picked.imageKey, 'png') : ''),
      }),
      showModal: true,
    });
  },

  closeModal() {
    this.setData({
      showModal: false,
    });
  },

  onModalPanelTap() {},

  onShareButtonTap() {},

  getShareSource(rawItem) {
    if (!rawItem) {
      return null;
    }

    const typeTag = Object.prototype.toString.call(rawItem);

    if (typeTag === '[object Object]') {
      return rawItem;
    }

    if (typeTag === '[object String]') {
      const text = rawItem.trim();
      if (!text) {
        return null;
      }
      try {
        return JSON.parse(text);
      } catch (error) {
        return null;
      }
    }

    return null;
  },

  buildSharePayload(rawItem) {
    const item = this.getShareSource(rawItem)
      || this.data.currentDetail
      || this.data.currentList[0]
      || null;

    const title = item && item.title ? item.title : '社交共振图鉴';
    const imageKey = item && item.imageKey ? item.imageKey : '';
    const myId = item && item.myId ? item.myId : '';
    const friendId = item && item.friendId ? item.friendId : '';

    const payload = {
      title: `我和好友测出了「${title}」，快来测测你们是不是同频`,
      path: `/pages/index/index?from=history&title=${encodeURIComponent(title)}&imageKey=${encodeURIComponent(imageKey)}&myId=${encodeURIComponent(myId)}&friendId=${encodeURIComponent(friendId)}`,
    };

    if (imageKey) {
      payload.imageUrl = resolveGalleryImageByKey(imageKey, 'png');
    }

    return payload;
  },

  onShareAppMessage(res) {
    const item = res && res.from === 'button' && res.target
      ? res.target.dataset.item
      : null;
    return this.buildSharePayload(item);
  },

  deleteRecord(event) {
    if (this.data.activeTab !== 'mine') {
      return;
    }

    const id = String(event.currentTarget.dataset.id || '');
    if (!id) {
      return;
    }

    const nextList = this.data.myList.filter((item) => item.id !== id);
    this.setData({
      myList: nextList,
      showModal: false,
      currentDetail: null,
    }, () => {
      this.refreshCurrentList();
    });

    wx.setStorageSync(MY_HISTORY_KEY, nextList);
  },
});
