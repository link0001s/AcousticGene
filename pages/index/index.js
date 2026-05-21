Page({
  data: {
    latestDNA: '',
    testButtonText: '开始测试',
  },

  onShow() {
    const latest = wx.getStorageSync('acousticGeneResult') || null;
    const hasTested = Boolean(
      latest
      && Array.isArray(latest.choices)
      && latest.choices.length > 0
    );

    this.setData({
      latestDNA: latest && latest.dnaId ? latest.dnaId : '',
      testButtonText: hasTested ? '重新测试' : '开始测试',
    });
  },

  startTest() {
    const url = '/pages/test/test';
    wx.navigateTo({
      url,
      fail: (error) => {
        console.error('[startTest] navigateTo failed', error);
        wx.redirectTo({
          url,
          fail: (redirectError) => {
            console.error('[startTest] redirectTo failed', redirectError);
            wx.showToast({
              title: '测试页加载失败，请重试',
              icon: 'none',
            });
          },
        });
      },
    });
  },

  openLatest() {
    const url = '/pages/result/result';
    wx.navigateTo({
      url,
      fail: (navigateError) => {
        console.error('[openLatest] navigateTo failed', navigateError);
        wx.redirectTo({
          url,
          fail: (redirectError) => {
            console.error('[openLatest] redirectTo failed', redirectError);
            wx.switchTab({
              url,
              fail: (switchError) => {
                console.error('[openLatest] switchTab failed', switchError);
                wx.showToast({
                  title: '结果页加载失败，请重试',
                  icon: 'none',
                });
              },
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
});
