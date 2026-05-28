const { v4: uuidv4 } = require('uuid');

const workspaces = [
  { id: 'ws-1', name: 'A1', type: 'desk', position: { x: 0, z: 0 }, pricePerHour: 15, status: 'available', version: 0 },
  { id: 'ws-2', name: 'A2', type: 'desk', position: { x: 2, z: 0 }, pricePerHour: 15, status: 'occupied', version: 0 },
  { id: 'ws-3', name: 'A3', type: 'desk', position: { x: 4, z: 0 }, pricePerHour: 15, status: 'available', version: 0 },
  { id: 'ws-4', name: 'A4', type: 'desk', position: { x: 6, z: 0 }, pricePerHour: 15, status: 'available', version: 0 },
  { id: 'ws-5', name: 'B1', type: 'desk', position: { x: 0, z: 3 }, pricePerHour: 20, status: 'available', version: 0 },
  { id: 'ws-6', name: 'B2', type: 'desk', position: { x: 2, z: 3 }, pricePerHour: 20, status: 'occupied', version: 0 },
  { id: 'ws-7', name: 'B3', type: 'desk', position: { x: 4, z: 3 }, pricePerHour: 20, status: 'available', version: 0 },
  { id: 'ws-8', name: 'B4', type: 'desk', position: { x: 6, z: 3 }, pricePerHour: 20, status: 'available', version: 0 },
  { id: 'ws-9', name: 'C1', type: 'desk', position: { x: 0, z: 6 }, pricePerHour: 25, status: 'available', version: 0 },
  { id: 'ws-10', name: 'C2', type: 'desk', position: { x: 2, z: 6 }, pricePerHour: 25, status: 'available', version: 0 },
  { id: 'ws-11', name: 'C3', type: 'desk', position: { x: 4, z: 6 }, pricePerHour: 25, status: 'occupied', version: 0 },
  { id: 'ws-12', name: 'C4', type: 'desk', position: { x: 6, z: 6 }, pricePerHour: 25, status: 'available', version: 0 },
  { id: 'ws-m1', name: '会议室A', type: 'meeting', position: { x: 9, z: 0 }, pricePerHour: 100, capacity: 6, status: 'available', version: 0 },
  { id: 'ws-m2', name: '会议室B', type: 'meeting', position: { x: 9, z: 4 }, pricePerHour: 150, capacity: 12, status: 'available', version: 0 },
];

const generateHistoricalBookings = () => {
  const historical = [];
  const now = new Date();
  
  const bookingPatterns = {
    'ws-1': 25, 'ws-2': 40, 'ws-3': 15, 'ws-4': 10,
    'ws-5': 35, 'ws-6': 45, 'ws-7': 20, 'ws-8': 8,
    'ws-9': 50, 'ws-10': 55, 'ws-11': 60, 'ws-12': 12,
    'ws-m1': 30, 'ws-m2': 25
  };

  for (let day = 1; day <= 7; day++) {
    workspaces.forEach(ws => {
      const avgHours = bookingPatterns[ws.id] || 10;
      const hours = Math.max(1, Math.round(avgHours * (0.7 + Math.random() * 0.6)));
      
      const bookingDate = new Date(now);
      bookingDate.setDate(bookingDate.getDate() - day);
      bookingDate.setHours(9, 0, 0, 0);
      
      const endDate = new Date(bookingDate);
      endDate.setHours(endDate.getHours() + hours);
      
      historical.push({
        id: uuidv4(),
        workspaceId: ws.id,
        workspaceName: ws.name,
        workspaceType: ws.type,
        userId: `user-hist-${day}-${ws.id}`,
        userName: `用户${Math.floor(Math.random() * 100)}`,
        startTime: bookingDate.toISOString(),
        endTime: endDate.toISOString(),
        hours: hours,
        totalAmount: hours * ws.pricePerHour,
        createdAt: bookingDate.toISOString(),
        status: 'completed',
        isHistorical: true
      });
    });
  }
  
  return historical;
};

const bookings = generateHistoricalBookings();
const invoices = [];
const workspaceLocks = new Map();

const getWorkspaces = () => workspaces;

const getWorkspaceById = (id) => workspaces.find(w => w.id === id);

const acquireLock = (workspaceId) => {
  if (workspaceLocks.has(workspaceId)) {
    return false;
  }
  workspaceLocks.set(workspaceId, true);
  return true;
};

const releaseLock = (workspaceId) => {
  workspaceLocks.delete(workspaceId);
};

const updateWorkspaceStatus = (id, status, expectedVersion = null) => {
  const workspace = workspaces.find(w => w.id === id);
  if (workspace) {
    if (expectedVersion !== null && workspace.version !== expectedVersion) {
      return null;
    }
    workspace.status = status;
    workspace.version = (workspace.version || 0) + 1;
    return workspace;
  }
  return null;
};

const tryUpdateWorkspaceStatusAtomic = (id, newStatus, expectedStatus) => {
  const workspace = workspaces.find(w => w.id === id);
  if (!workspace) return null;
  
  if (workspace.status !== expectedStatus) {
    return { success: false, workspace };
  }
  
  workspace.status = newStatus;
  workspace.version = (workspace.version || 0) + 1;
  return { success: true, workspace };
};

const createBooking = (bookingData) => {
  const booking = {
    id: uuidv4(),
    ...bookingData,
    createdAt: new Date().toISOString(),
    status: 'confirmed'
  };
  bookings.push(booking);
  return booking;
};

const getBookings = () => bookings;

const getBookingById = (id) => bookings.find(b => b.id === id);

const getBookingsByWorkspace = (workspaceId) => bookings.filter(b => b.workspaceId === workspaceId);

const createInvoice = (invoiceData) => {
  const invoice = {
    id: uuidv4(),
    ...invoiceData,
    createdAt: new Date().toISOString(),
    status: 'pending'
  };
  invoices.push(invoice);
  return invoice;
};

const getInvoices = () => invoices;

const getInvoiceById = (id) => invoices.find(i => i.id === id);

const updateInvoiceStatus = (id, status) => {
  const invoice = invoices.find(i => i.id === id);
  if (invoice) {
    invoice.status = status;
    return invoice;
  }
  return null;
};

const getBookingStats = (days = 7) => {
  const now = new Date();
  const cutoffDate = new Date(now);
  cutoffDate.setDate(cutoffDate.getDate() - days);

  const stats = {};
  
  workspaces.forEach(ws => {
    stats[ws.id] = {
      workspaceId: ws.id,
      workspaceName: ws.name,
      workspaceType: ws.type,
      totalHours: 0,
      bookingCount: 0,
      utilizationRate: 0,
      position: ws.position,
      pricePerHour: ws.pricePerHour,
      suggestedPrice: ws.pricePerHour
    };
  });

  bookings.forEach(booking => {
    const bookingDate = new Date(booking.createdAt);
    if (bookingDate >= cutoffDate && stats[booking.workspaceId]) {
      stats[booking.workspaceId].totalHours += booking.hours || 0;
      stats[booking.workspaceId].bookingCount += 1;
    }
  });

  const maxHours = Math.max(...Object.values(stats).map(s => s.totalHours), 1);
  const maxAvailableHours = days * 8;

  Object.values(stats).forEach(stat => {
    stat.utilizationRate = Math.round((stat.totalHours / maxAvailableHours) * 100);
    stat.heatScore = stat.totalHours / maxHours;
    
    if (stat.heatScore > 0.8) {
      stat.suggestedPrice = Math.round(stat.pricePerHour * 1.3);
      stat.priceAdjustment = '↑30% 建议涨价';
    } else if (stat.heatScore > 0.5) {
      stat.suggestedPrice = Math.round(stat.pricePerHour * 1.15);
      stat.priceAdjustment = '↑15% 建议微调';
    } else if (stat.heatScore < 0.2) {
      stat.suggestedPrice = Math.round(stat.pricePerHour * 0.8);
      stat.priceAdjustment = '↓20% 建议降价';
    } else {
      stat.suggestedPrice = stat.pricePerHour;
      stat.priceAdjustment = '→ 价格合理';
    }
  });

  return Object.values(stats);
};

module.exports = {
  getWorkspaces,
  getWorkspaceById,
  updateWorkspaceStatus,
  tryUpdateWorkspaceStatusAtomic,
  acquireLock,
  releaseLock,
  createBooking,
  getBookings,
  getBookingById,
  getBookingsByWorkspace,
  createInvoice,
  getInvoices,
  getInvoiceById,
  updateInvoiceStatus,
  getBookingStats
};
