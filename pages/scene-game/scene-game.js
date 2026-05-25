const app = getApp();
const { calculateCPS, getSpeedLevel } = require('../../utils/util');

Page({
  data: {
    clicks: 0,
    timeLeftDisplay: '10.00',
    totalTime: 10,
    isRunning: false,
    isReady: true,
    showRipple: false,
    rippleX: 0,
    rippleY: 0,
    tapBounce: false,
    showFlash: false,
    screenW: 0,
    screenH: 0
  },

  onLoad(options) {
    const totalTime = parseInt(options.time) || 10;
    this.totalTimeMs = totalTime * 1000;
    this.audioCtx = null;
    this.shooting = false;

    const sysInfo = wx.getSystemInfoSync();
    this.setData({
      totalTime,
      timeLeftDisplay: totalTime.toFixed(2),
      screenW: sysInfo.windowWidth,
      screenH: sysInfo.windowHeight
    });
  },

  onReady() {
    this.videoCtx = wx.createVideoContext('bgVideo', this);
  },

  onVideoLoaded() {
    // 视频加载完成后停在首帧
    this.videoCtx.seek(0);
    this.videoCtx.pause();
  },

  onVideoEnded() {
    // 视频播放结束后回到首帧暂停
    this.videoCtx.seek(0);
    this.videoCtx.pause();
  },

  onUnload() {
    if (this.timer) {
      clearInterval(this.timer);
    }
    if (this.audioCtx) {
      this.audioCtx.close();
    }
  },

  initAudio() {
    if (!this.audioCtx) {
      this.audioCtx = wx.createWebAudioContext();
    }
  },

  playGunshot() {
    this.initAudio();
    const ctx = this.audioCtx;
    const now = ctx.currentTime;

    // 层1: 白噪声枪口爆裂声
    const bufferSize = ctx.sampleRate * 0.08;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 3);
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.value = 3000;
    bandpass.Q.value = 0.8;

    const gain1 = ctx.createGain();
    gain1.gain.setValueAtTime(1.2, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    noise.connect(bandpass);
    bandpass.connect(gain1);
    gain1.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.08);

    // 层2: 低频正弦波枪膛震动
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(50, now + 0.1);

    const gain2 = ctx.createGain();
    gain2.gain.setValueAtTime(0.9, now);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    osc.connect(gain2);
    gain2.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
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

    // 播放视频（从头播放）
    this.videoCtx.seek(0);
    this.videoCtx.play();

    // 播放枪声音效
    this.playGunshot();

    // 枪口闪光效果
    this.setData({ showFlash: true });
    setTimeout(() => {
      this.setData({ showFlash: false });
    }, 100);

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

    wx.vibrateShort({ type: 'medium' });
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
      date: this.formatDate(new Date()),
      mode: 'scene'
    };
    history.unshift(record);
    if (history.length > 50) {
      history.pop();
    }
    wx.setStorageSync('history', history);
  }
});
