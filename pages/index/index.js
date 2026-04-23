Page({
  data: {
    latestDNA: '',
  },

  onShow() {
    const latest = wx.getStorageSync('acousticGeneResult') || null;
    this.setData({
      latestDNA: latest && latest.dnaId ? latest.dnaId : '',
    });
  },

  startTest() {
    wx.navigateTo({
      url: '/pages/test/test',
    });
  },

  openLatest() {
    wx.switchTab({
      url: '/pages/result/result',
    });
  },

  openGallery() {
    wx.switchTab({
      url: '/pages/gallery/gallery',
    });
  },
});
