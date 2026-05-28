import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3002/api';

const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const api = axios.create({
  baseURL: API_BASE_URL,
});

export const getWorkspaces = async () => {
  const response = await api.get('/workspaces');
  return response.data;
};

export const getWorkspaceById = async (id) => {
  const response = await api.get(`/workspaces/${id}`);
  return response.data;
};

export const updateWorkspaceStatus = async (id, status) => {
  const response = await api.patch(`/workspaces/${id}/status`, { status });
  return response.data;
};

export const getBookings = async () => {
  const response = await api.get('/bookings');
  return response.data;
};

export const createBooking = async (bookingData, maxRetries = 3) => {
  let lastError;
  
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const response = await api.post('/bookings', bookingData);
      return response.data;
    } catch (error) {
      lastError = error;
      
      if (error.response?.status === 409 && error.response.data?.retryable) {
        if (attempt < maxRetries - 1) {
          await wait(100 * Math.pow(2, attempt));
          continue;
        }
      }
      
      throw error;
    }
  }
  
  throw lastError;
};

export const getInvoices = async () => {
  const response = await api.get('/invoices');
  return response.data;
};

export const payInvoice = async (id) => {
  const response = await api.patch(`/invoices/${id}/pay`);
  return response.data;
};

export const getHeatmapData = async (days = 7) => {
  const response = await api.get(`/stats/heatmap?days=${days}`);
  return response.data;
};

export const getStatsSummary = async (days = 7) => {
  const response = await api.get(`/stats/summary?days=${days}`);
  return response.data;
};

export default api;
