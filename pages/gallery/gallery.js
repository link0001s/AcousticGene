const { getRelationCatalog } = require('../../utils/algorithm');
const { resolveGalleryImageByKey } = require('../../utils/staticAsset');

const allGalleryItems = getRelationCatalog();

function safeUnlockedList(value) {
  if (!Array.isArray(value)) {
    return [];
  }
  return value
    .map((item) => String(item || '').trim())
    .filter(Boolean);
}

Page({
  data: {
    total: allGalleryItems.length,
    unlockedCount: 0,
    items: [],
  },

  onShow() {
    const unlocked = safeUnlockedList(wx.getStorageSync('unlockedGallery'));
    const unlockedSet = new Set(unlocked);
    const items = allGalleryItems.map((item) => ({
      imageKey: String(item.imageKey || '').trim(),
      title: String(item.title || item.imageKey || '').trim(),
      unlocked: unlockedSet.has(String(item.imageKey || '').trim()),
      imageSrc: resolveGalleryImageByKey(String(item.imageKey || '').trim(), 'png'),
    }));

    this.setData({
      items,
      unlockedCount: items.filter((item) => item.unlocked).length,
    });
  },

  onOpenItem(event) {
    const index = Number(event.currentTarget.dataset.index);
    if (!Number.isInteger(index) || index < 0 || index >= this.data.items.length) {
      return;
    }

    const current = this.data.items[index];
    if (!current || !current.unlocked) {
      wx.showToast({
        title: '先解锁该图鉴再查看',
        icon: 'none',
      });
      return;
    }

    wx.navigateTo({
      url: `/pages/galleryDetail/galleryDetail?title=${encodeURIComponent(current.title)}&imageKey=${encodeURIComponent(current.imageKey)}`,
    });
  },
});
