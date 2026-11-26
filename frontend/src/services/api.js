// PURPOSE: Centralises all HTTP communication with our microservices:
// - User Service:   http://localhost:5001/api/users
// - Ticket Service: http://localhost:5002/api/tickets

const USER_API_BASE = import.meta.env.VITE_USER_API_BASE || 'http://localhost:5001/api/users';
const TICKET_API_BASE = import.meta.env.VITE_TICKET_API_BASE || 'http://localhost:5002/api/tickets';

// Helper to get stored auth token
const getToken = () => localStorage.getItem('campusops_token');

// Generic request helper with automatic Authorization header
async function request(url, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(url, { ...options, headers });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const errorMsg = data.message || `Request failed with status ${response.status}`;
    const error = new Error(errorMsg);
    error.status = response.status;
    error.errors = data.errors;
    throw error;
  }

  return data;
}

// User Services
// ==========================================
// USER SERVICE ENDPOINTS (Port 5001)
// ==========================================

export async function loginUser(email, password) {
  return request(`${USER_API_BASE}/login`, {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function registerUser({ name, email, password, role }) {
  return request(`${USER_API_BASE}/register`, {
    method: 'POST',
    body: JSON.stringify({ name, email, password, role }),
  });
}

export async function getAllUsers() {
  return request(`${USER_API_BASE}`);
}

export async function getStaffMembers() {
  return request(`${USER_API_BASE}/staff`);
}


// Ticket Services
// ==========================================
// TICKET SERVICE ENDPOINTS (Port 5002)
// ==========================================

export async function getAllTickets(filters = {}) {
  const params = new URLSearchParams();
  if (filters.status) params.append('status', filters.status);
  if (filters.category) params.append('category', filters.category);
  if (filters.priority) params.append('priority', filters.priority);

  const queryStr = params.toString() ? `?${params.toString()}` : '';
  return request(`${TICKET_API_BASE}${queryStr}`);
}

export async function getMyTickets() {
  return request(`${TICKET_API_BASE}/my`);
}

export async function getTicketStats() {
  return request(`${TICKET_API_BASE}/stats`);
}

export async function getTicketById(id) {
  return request(`${TICKET_API_BASE}/${id}`);
}

export async function createTicket(ticketData) {
  return request(`${TICKET_API_BASE}`, {
    method: 'POST',
    body: JSON.stringify(ticketData),
  });
}

export async function updateTicketStatus(id, status) {
  return request(`${TICKET_API_BASE}/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export async function assignTicket(id, assignedTo) {
  return request(`${TICKET_API_BASE}/${id}/assign`, {
    method: 'PATCH',
    body: JSON.stringify({ assignedTo }),
  });
}
