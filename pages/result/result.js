const { getSpeedLevel } = require('../../utils/util');

Page({
  data: {
    clicks: 0,
    time: 0,
    cps: 0,
    level: '',
    color: '',
    speedLevel: null,
    barWidth: '0%'
  },

  onLoad(options) {
    const { clicks, time, cps, level, color } = options;
    const speedLevel = getSpeedLevel(parseFloat(cps));
    const cpsNum = parseFloat(cps);
    const barWidth = Math.min(cpsNum / 15 * 100, 100) + '%';

    this.setData({
      clicks: parseInt(clicks),
      time: parseInt(time),
      cps: cpsNum,
      level,
      color,
      speedLevel,
      barWidth
    });
  },

  goBack() {
    wx.navigateBack();
  },

  onShareAppMessage() {
    const { cps, level } = this.data;
    return {
      title: `我的点击速度是${cps}CPS，等级：${level}！来挑战我吧！`,
      path: '/pages/index/index'
    };
  }
});