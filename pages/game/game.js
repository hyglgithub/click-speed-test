const app = getApp();
const { calculateCPS, getSpeedLevel } = require('../../utils/util');

Page({
  data: {
    clicks: 0,
    timeLeftDisplay: '0.00',
    totalTime: 10,
    isRunning: false,
    isReady: true,
    isLandscape: false,
    showRipple: false,
    rippleX: 0,
    rippleY: 0,
    tapBounce: false,
    screenW: 0,
    screenH: 0
  },

  onLoad(options) {
    const totalTime = parseInt(options.time) || 10;
    const sysInfo = wx.getSystemInfoSync();
    this.totalTimeMs = totalTime * 1000;
    this.setData({
      totalTime,
      timeLeftDisplay: totalTime.toFixed(2),
      screenW: sysInfo.windowWidth,
      screenH: sysInfo.windowHeight
    });
  },

  onUnload() {
    if (this.timer) {
      clearInterval(this.timer);
    }
  },

  toggleLandscape() {
    this.setData({ isLandscape: !this.data.isLandscape });
  },

  startGame() {
    this.setData({ isRunning: true, isReady: false, clicks: 0 });
    this.startTime = Date.now();

    this.timer = setInterval(() => {
      const elapsed = Date.now() - this.startTime;
      const remainingMs = Math.max(this.totalTimeMs - elapsed, 0);

      if (remainingMs <= 0) {
        clearInterval(this.timer);
        this.setData({ timeLeftDisplay: '0.00' });
        this.endGame();
        return;
      }

      this.setData({ timeLeftDisplay: (remainingMs / 1000).toFixed(2) });
    }, 50);
  },

  onTap(e) {
    if (!this.data.isRunning) {
      this.startGame();
    }

    const touch = e.touches[0];
    this.setData({
      clicks: this.data.clicks + 1,
      showRipple: false,
      rippleX: touch.clientX,
      rippleY: touch.clientY,
      tapBounce: true
    });

    setTimeout(() => {
      this.setData({ showRipple: true, tapBounce: false });
    }, 100);

    wx.vibrateShort({ type: 'light' });
  },

  endGame() {
    const { clicks, totalTime } = this.data;
    const cps = parseFloat(calculateCPS(clicks, totalTime));
    const speedLevel = getSpeedLevel(cps);

    let bestScore = app.globalData.bestScore;
    let bestCPS = app.globalData.bestCPS;

    if (clicks > bestScore) {
      bestScore = clicks;
      app.globalData.bestScore = bestScore;
      wx.setStorageSync('bestScore', bestScore);
    }

    if (cps > bestCPS) {
      bestCPS = cps;
      app.globalData.bestCPS = bestCPS;
      wx.setStorageSync('bestCPS', bestCPS);
    }

    this.saveHistory(clicks, totalTime, cps, speedLevel);

    wx.vibrateShort({ type: 'medium' });

    wx.redirectTo({
      url: `/pages/result/result?clicks=${clicks}&time=${totalTime}&cps=${cps}&level=${speedLevel.level}&color=${speedLevel.color}&emoji=${speedLevel.emoji}`
    });
  },

  formatDate(d) {
    const pad = n => n.toString().padStart(2, '0');
    return `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  },

  saveHistory(clicks, totalTime, cps, speedLevel) {
    const history = wx.getStorageSync('history') || [];
    const record = {
      id: Date.now(),
      clicks,
      totalTime,
      cps,
      level: speedLevel.level,
      color: speedLevel.color,
      emoji: speedLevel.emoji,
      date: this.formatDate(new Date())
    };
    history.unshift(record);
    if (history.length > 50) {
      history.pop();
    }
    wx.setStorageSync('history', history);
  }
});
