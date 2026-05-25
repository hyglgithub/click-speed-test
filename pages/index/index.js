Page({
  data: {
    selectedTime: 10
  },

  selectTime(e) {
    const time = parseInt(e.currentTarget.dataset.time);
    this.setData({ selectedTime: time });
  },

  startGame() {
    wx.navigateTo({
      url: `/pages/game/game?time=${this.data.selectedTime}`
    });
  },

  startSceneGame() {
    wx.navigateTo({
      url: `/pages/scene-game/scene-game?time=${this.data.selectedTime}`
    });
  },

  viewHistory() {
    wx.navigateTo({
      url: '/pages/history/history'
    });
  },

  onShareAppMessage() {
    return {
      title: '来测测你的手速有多快！',
      path: '/pages/index/index'
    };
  }
});
