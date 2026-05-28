const express = require('express');
const router = express.Router();
const store = require('../data/store');

router.get('/heatmap', (req, res) => {
  const days = parseInt(req.query.days) || 7;
  const stats = store.getBookingStats(days);
  res.json({
    period: `${days}天`,
    generatedAt: new Date().toISOString(),
    data: stats
  });
});

router.get('/summary', (req, res) => {
  const days = parseInt(req.query.days) || 7;
  const stats = store.getBookingStats(days);
  
  const totalHours = stats.reduce((sum, s) => sum + s.totalHours, 0);
  const avgUtilization = Math.round(stats.reduce((sum, s) => sum + s.utilizationRate, 0) / stats.length);
  
  const hotSpots = stats
    .filter(s => s.heatScore > 0.6)
    .sort((a, b) => b.totalHours - a.totalHours)
    .slice(0, 5);
    
  const coldSpots = stats
    .filter(s => s.heatScore < 0.3)
    .sort((a, b) => a.totalHours - b.totalHours)
    .slice(0, 5);

  res.json({
    period: `${days}天`,
    totalHours,
    avgUtilization,
    hotSpots,
    coldSpots,
    generatedAt: new Date().toISOString()
  });
});

module.exports = router;
