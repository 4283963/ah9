const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const workspacesRoutes = require('./routes/workspaces');
const bookingsRoutes = require('./routes/bookings');
const invoicesRoutes = require('./routes/invoices');
const statsRoutes = require('./routes/stats');

const app = express();
const PORT = process.env.PORT || 3002;

app.use(cors());
app.use(bodyParser.json());

app.use('/api/workspaces', workspacesRoutes);
app.use('/api/bookings', bookingsRoutes);
app.use('/api/invoices', invoicesRoutes);
app.use('/api/stats', statsRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`API endpoints:`);
  console.log(`  GET  /api/health`);
  console.log(`  GET  /api/workspaces`);
  console.log(`  GET  /api/workspaces/:id`);
  console.log(`  PATCH /api/workspaces/:id/status`);
  console.log(`  GET  /api/bookings`);
  console.log(`  POST /api/bookings`);
  console.log(`  GET  /api/invoices`);
  console.log(`  PATCH /api/invoices/:id/pay`);
  console.log(`  GET  /api/stats/heatmap`);
  console.log(`  GET  /api/stats/summary`);
});
