const rawApiBase = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1').replace(/\/$/, '');
const API_BASE =
  typeof window !== 'undefined' &&
  window.location.hostname !== 'localhost' &&
  window.location.hostname !== '127.0.0.1'
    ? rawApiBase.replace('://localhost', `://${window.location.hostname}`)
    : rawApiBase;

async function apiRequest(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const error = new Error(data?.message || `Request failed with status ${response.status}`);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export function registerUser(payload) {
  return apiRequest('/auth/register', { method: 'POST', body: payload });
}

export function loginUser(payload) {
  return apiRequest('/auth/login', { method: 'POST', body: payload });
}

export function fetchHubs() {
  return apiRequest('/hubs');
}

export function createHub(payload, token) {
  return apiRequest('/hubs', { method: 'POST', body: payload, token });
}

export function toggleHubOperational(hubId, token) {
  return apiRequest(`/hubs/${encodeURIComponent(hubId)}`, { method: 'PATCH', token });
}

export function bookParcel(payload, token) {
  return apiRequest('/parcels', { method: 'POST', body: payload, token });
}

export function fetchAllParcels(token) {
  return apiRequest('/parcels', { token });
}

export function fetchMyParcels(token) {
  return apiRequest('/parcels/my', { token });
}

export function cancelParcel(idOrTrackingId, token) {
  return apiRequest(`/parcels/${encodeURIComponent(idOrTrackingId)}/cancel`, {
    method: 'PATCH',
    token
  });
}

export function advanceParcelStatus(idOrTrackingId, token, status) {
  return apiRequest(`/parcels/${encodeURIComponent(idOrTrackingId)}/status`, {
    method: 'PATCH',
    body: status ? { status } : undefined,
    token
  });
}

export function fetchUsers(token) {
  return apiRequest('/auth/users', { token });
}

export function updateUserRole(userId, role, token) {
  return apiRequest(`/auth/users/${encodeURIComponent(userId)}/role`, {
    method: 'PATCH',
    body: { role },
    token
  });
}
