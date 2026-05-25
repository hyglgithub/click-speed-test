const formatTime = (seconds) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

const calculateCPS = (clicks, timeInSeconds) => {
  if (timeInSeconds === 0) return 0;
  return (clicks / timeInSeconds).toFixed(2);
};

const getSpeedLevel = (cps) => {
  if (cps >= 12.5) return { level: '传奇', color: '#ff2d2d', emoji: '👑' };
  if (cps >= 11.0) return { level: '枪神', color: '#ff6b00', emoji: '🔥' };
  if (cps >= 9.5) return { level: '枪圣', color: '#ffa500', emoji: '⚡' };
  if (cps >= 8.0) return { level: '枪皇', color: '#e6a23c', emoji: '🏆' };
  if (cps >= 6.5) return { level: '枪王', color: '#07c160', emoji: '🎯' };
  if (cps >= 5.0) return { level: '大师', color: '#1989fa', emoji: '💎' };
  if (cps >= 3.5) return { level: '专家', color: '#6366f1', emoji: '🛡️' };
  if (cps >= 2.0) return { level: '精英', color: '#8b5cf6', emoji: '⚔️' };
  return { level: '新锐', color: '#909399', emoji: '🌟' };
};

module.exports = {
  formatTime,
  calculateCPS,
  getSpeedLevel
};