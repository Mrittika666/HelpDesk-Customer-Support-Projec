
const BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

async function request(path, options = {}) {
  const response = await fetch(`${BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(localStorage.getItem('helpdesk_token')
        ? { Authorization: `Bearer ${localStorage.getItem('helpdesk_token')}` }
        : {}),
      ...options.headers
    },
    ...options
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      message = body.message || body.error || JSON.stringify(body.details || body);
    } catch { }
    throw new Error(message);
  }

  if (response.status === 204) return null;
  return response.json();
}

export const api = {
  login: data => request('/auth/login', {
    method: 'POST',
    body: JSON.stringify(data)
  }),

  register: data => request('/auth/register', {
    method: 'POST',
    body: JSON.stringify(data)
  }),

  getTickets(filters = {}) {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });
    return request(`/tickets${params.size ? `?${params}` : ''}`);
  },

  getStats: () => request('/tickets/stats'),

  createTicket: data => request('/tickets', {
    method: 'POST',
    body: JSON.stringify(data)
  }),

  updateTicket: (id, data) => request(`/tickets/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  }),

  deleteTicket: id => request(`/tickets/${id}`, {
    method: 'DELETE'
  })
};
