const API_BASE =
  import.meta.env.VITE_API_URL ||
  `${window.location.protocol}//${window.location.hostname}:3001`;

export async function joinGame(username, displayName) {
  const res = await fetch(`${API_BASE}/api/auth/join`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, displayName }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Failed to join');
  }
  return res.json(); // { token, player }
}

export async function getQuestions(token, sport = 'all') {
  const search = new URLSearchParams();
  if (sport && sport !== 'all') {
    search.set('sport', sport);
  }

  const query = search.toString() ? `?${search.toString()}` : '';
  const res = await fetch(`${API_BASE}/api/questions${query}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Failed to load questions');
  return res.json();
}

export async function getSports(token) {
  const res = await fetch(`${API_BASE}/api/questions/sports`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Failed to load sports');
  return res.json();
}

export async function submitAnswer(token, questionId, selectedOption) {
  const res = await fetch(`${API_BASE}/api/questions/${questionId}/answer`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ selectedOption }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Failed to submit');
  }
  return res.json(); // { isCorrect, correctOption, scoreChange, totalScore }
}

export async function getScoreboard(token) {
  const res = await fetch(`${API_BASE}/api/scoreboard`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Failed to load scoreboard');
  return res.json();
}

export async function getCurrentLiveSession(token) {
  const res = await fetch(`${API_BASE}/api/live/session/current`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Failed to load live session');
  return res.json();
}

export async function getLiveScoreboard(token) {
  const res = await fetch(`${API_BASE}/api/live/scoreboard/current`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Failed to load live scoreboard');
  return res.json();
}

export async function submitLiveAnswer(token, questionId, selectedOption) {
  const res = await fetch(`${API_BASE}/api/live/session/current/answer`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ questionId, selectedOption }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Failed to submit live answer');
  }
  return res.json();
}

export async function submitLeadSignup(token, payload) {
  const res = await fetch(`${API_BASE}/api/live/leads`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Failed to sign up');
  }
  return res.json();
}

async function adminFetch(path, adminKey, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'x-admin-key': adminKey,
      ...(options.headers || {}),
    },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const error = new Error(err.error || 'Admin request failed');
    error.status = res.status;
    throw error;
  }
  return res.json();
}

export function getAdminLiveState(adminKey) {
  return adminFetch('/api/admin/live/current', adminKey);
}

export function getAdminSports(adminKey) {
  return adminFetch('/api/admin/live/sports', adminKey);
}

export function createAdminLiveSession(adminKey, payload) {
  return adminFetch('/api/admin/live/session', adminKey, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function startAdminLiveSession(adminKey, sessionId) {
  return adminFetch(`/api/admin/live/session/${sessionId}/start`, adminKey, {
    method: 'POST',
  });
}

export function endAdminLiveSession(adminKey, sessionId) {
  return adminFetch(`/api/admin/live/session/${sessionId}/end`, adminKey, {
    method: 'POST',
  });
}

export function getAdminSponsors(adminKey) {
  return adminFetch('/api/admin/live/sponsors', adminKey);
}

export function createAdminSponsor(adminKey, payload) {
  return adminFetch('/api/admin/live/sponsors', adminKey, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateAdminSponsor(adminKey, sponsorId, payload) {
  return adminFetch(`/api/admin/live/sponsors/${sponsorId}`, adminKey, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function assignAdminSessionSponsors(adminKey, sessionId, sponsorIds) {
  return adminFetch(`/api/admin/live/session/${sessionId}/sponsors`, adminKey, {
    method: 'POST',
    body: JSON.stringify({ sponsorIds }),
  });
}
