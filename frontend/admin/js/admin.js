const API_URL = '/api';

// Check auth token
function checkAuth() {
  const token = localStorage.getItem('adminToken');
  if (!token && !window.location.pathname.includes('login.html')) {
    window.location.href = 'login.html';
  }
}

async function apiCall(endpoint, options = {}) {
  const token = localStorage.getItem('adminToken');
  const headers = { ...options.headers };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  // Do not set Content-Type if body is FormData
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = headers['Content-Type'] || 'application/json';
  }

  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers
    });
    
    if (response.status === 401) {
      localStorage.removeItem('adminToken');
      window.location.href = 'login.html';
      return;
    }
    
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'API Error');
    return data;
  } catch (error) {
    alert(error.message);
    throw error;
  }
}

// Logout
function logout() {
  localStorage.removeItem('adminToken');
  window.location.href = 'login.html';
}

// Initial checks
if (!window.location.pathname.includes('login.html')) {
  checkAuth();
  document.getElementById('logoutBtn')?.addEventListener('click', logout);
}

// Expose to window
window.apiCall = apiCall;
