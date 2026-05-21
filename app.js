App({
  onLaunch() {
    if (typeof wx.getUpdateManager !== 'function') {
      return;
    }

    const updateManager = wx.getUpdateManager();

    updateManager.onCheckForUpdate(() => {});

    updateManager.onUpdateReady(() => {
      wx.showModal({
        title: '更新提示',
        content: '新版本已准备好，点击确定后将立即重启应用。',
        showCancel: false,
        success: () => {
          updateManager.applyUpdate();
        },
      });
    });

    updateManager.onUpdateFailed(() => {
      console.error('[AppUpdateError] 新版本下载失败，请稍后重试');
      wx.showModal({
        title: '更新失败',
        content: '新版本下载失败，请删除小程序后重新打开。',
        showCancel: false,
      });
    });
  },

  onError(error) {
    let message = '';
    if (typeof error === 'string') {
      message = error;
    } else {
      try {
        message = JSON.stringify(error);
      } catch (e) {
        message = String(error);
      }
    }
    console.error('[AppError]', new Date().toISOString(), message);
  },

  globalData: {
    latestResult: null,
  },
});
