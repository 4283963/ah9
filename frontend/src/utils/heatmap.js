export const heatmapColors = [
  { stop: 0.0, color: '#1e40af', label: '很冷' },
  { stop: 0.2, color: '#3b82f6', label: '冷门' },
  { stop: 0.4, color: '#22c55e', label: '正常' },
  { stop: 0.6, color: '#f59e0b', label: '热门' },
  { stop: 0.8, color: '#ef4444', label: '火爆' },
  { stop: 1.0, color: '#991b1b', label: '爆满' },
];

const hexToRgb = (hex) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : null;
};

const rgbToHex = (r, g, b) => {
  return '#' + [r, g, b].map(x => {
    const hex = Math.round(Math.max(0, Math.min(255, x))).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  }).join('');
};

export const getHeatmapColor = (score, colors = heatmapColors) => {
  if (score <= 0) return colors[0].color;
  if (score >= 1) return colors[colors.length - 1].color;

  for (let i = 1; i < colors.length; i++) {
    if (score <= colors[i].stop) {
      const prev = colors[i - 1];
      const curr = colors[i];
      const range = curr.stop - prev.stop;
      const t = (score - prev.stop) / range;
      
      const prevRgb = hexToRgb(prev.color);
      const currRgb = hexToRgb(curr.color);
      
      const r = prevRgb.r + (currRgb.r - prevRgb.r) * t;
      const g = prevRgb.g + (currRgb.g - prevRgb.g) * t;
      const b = prevRgb.b + (currRgb.b - prevRgb.b) * t;
      
      return rgbToHex(r, g, b);
    }
  }
  
  return colors[colors.length - 1].color;
};

export const getHeatmapIntensity = (score) => {
  return Math.max(0.3, Math.min(1, 0.5 + score * 0.5));
};
