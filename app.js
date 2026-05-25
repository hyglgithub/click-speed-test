App({
  globalData: {
    bestScore: 0,
    bestCPS: 0
  },

  onLaunch() {
    const bestScore = wx.getStorageSync('bestScore');
    const bestCPS = wx.getStorageSync('bestCPS');
    if (bestScore) this.globalData.bestScore = bestScore;
    if (bestCPS) this.globalData.bestCPS = bestCPS;
  }
});