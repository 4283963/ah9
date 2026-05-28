const express = require('express');
const router = express.Router();
const store = require('../data/store');

router.get('/', (req, res) => {
  const workspaces = store.getWorkspaces();
  res.json(workspaces);
});

router.get('/:id', (req, res) => {
  const workspace = store.getWorkspaceById(req.params.id);
  if (!workspace) {
    return res.status(404).json({ error: 'Workspace not found' });
  }
  res.json(workspace);
});

router.patch('/:id/status', (req, res) => {
  const { status } = req.body;
  if (!['available', 'occupied', 'maintenance'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }
  const workspace = store.updateWorkspaceStatus(req.params.id, status);
  if (!workspace) {
    return res.status(404).json({ error: 'Workspace not found' });
  }
  res.json(workspace);
});

module.exports = router;
