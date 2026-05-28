const express = require('express');
const router = express.Router();
const store = require('../data/store');

const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const acquireLockWithRetry = async (workspaceId, maxRetries = 5, retryDelay = 100) => {
  for (let i = 0; i < maxRetries; i++) {
    if (store.acquireLock(workspaceId)) {
      return true;
    }
    await wait(retryDelay * (i + 1));
  }
  return false;
};

router.get('/', (req, res) => {
  const bookings = store.getBookings();
  res.json(bookings);
});

router.get('/:id', (req, res) => {
  const booking = store.getBookingById(req.params.id);
  if (!booking) {
    return res.status(404).json({ error: 'Booking not found' });
  }
  res.json(booking);
});

router.post('/', async (req, res) => {
  const { workspaceId, userId, userName, startTime, endTime } = req.body;
  
  if (!workspaceId || !userId || !userName || !startTime || !endTime) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const workspace = store.getWorkspaceById(workspaceId);
  if (!workspace) {
    return res.status(404).json({ error: 'Workspace not found' });
  }

  const lockAcquired = await acquireLockWithRetry(workspaceId);
  if (!lockAcquired) {
    return res.status(409).json({ 
      error: 'Workspace is currently being booked by another user',
      retryable: true
    });
  }

  try {
    const result = store.tryUpdateWorkspaceStatusAtomic(workspaceId, 'occupied', 'available');
    if (!result || !result.success) {
      return res.status(409).json({ 
        error: 'Workspace is already occupied or unavailable',
        currentStatus: result?.workspace?.status
      });
    }

    const start = new Date(startTime);
    const end = new Date(endTime);
    const hours = Math.ceil((end - start) / (1000 * 60 * 60));
    const totalAmount = hours * workspace.pricePerHour;

    const booking = store.createBooking({
      workspaceId,
      workspaceName: workspace.name,
      workspaceType: workspace.type,
      userId,
      userName,
      startTime,
      endTime,
      hours,
      totalAmount
    });

    store.createInvoice({
      bookingId: booking.id,
      userId,
      userName,
      workspaceName: workspace.name,
      amount: totalAmount,
      hours,
      pricePerHour: workspace.pricePerHour
    });

    res.status(201).json(booking);
  } finally {
    store.releaseLock(workspaceId);
  }
});

module.exports = router;
