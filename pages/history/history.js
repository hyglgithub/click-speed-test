Page({
  data: {
    historyList: [],
    isEmpty: true,
    bestScore: 0,
    bestCPS: 0,
    bestLevel: '',
    bestEmoji: ''
  },

  onLoad() {
    this.loadHistory();
  },

  onShow() {
    this.loadHistory();
  },

  loadHistory() {
    const historyList = wx.getStorageSync('history') || [];
    let bestScore = 0;
    let bestCPS = 0;
    let bestLevel = '';
    let bestEmoji = '';

    if (historyList.length > 0) {
      historyList.forEach(item => {
        if (item.clicks > bestScore) {
          bestScore = item.clicks;
        }
        if (item.cps > bestCPS) {
          bestCPS = item.cps;
          bestLevel = item.level;
          bestEmoji = item.emoji;
        }
      });
    }

    this.setData({
      historyList,
      isEmpty: historyList.length === 0,
      bestScore,
      bestCPS,
      bestLevel,
      bestEmoji
    });
  },

  clearHistory() {
    wx.showModal({
      title: '提示',
      content: '确定要清空所有历史记录吗？',
      success: (res) => {
        if (res.confirm) {
          wx.removeStorageSync('history');
          this.setData({
            historyList: [],
            isEmpty: true,
            bestScore: 0,
            bestCPS: 0,
            bestLevel: '',
            bestEmoji: ''
          });
          wx.showToast({
            title: '已清空',
            icon: 'success'
          });
        }
      }
    });
  },

  deleteRecord(e) {
    const { id } = e.currentTarget.dataset;
    wx.showModal({
      title: '提示',
      content: '确定要删除这条记录吗？',
      success: (res) => {
        if (res.confirm) {
          let historyList = wx.getStorageSync('history') || [];
          historyList = historyList.filter(item => item.id !== id);
          wx.setStorageSync('history', historyList);
          this.loadHistory();
        }
      }
    });
  },

  onShareAppMessage() {
    return {
      title: '来测测你的点击速度有多快！',
      path: '/pages/index/index'
    };
  }
});