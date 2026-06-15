// api.js — единая точка общения с сервером.
// Автоматически добавляет токен входа к каждому запросу.

export function getToken() {
  return localStorage.getItem('token');
}

export function setToken(token) {
  if (token) localStorage.setItem('token', token);
  else localStorage.removeItem('token');
}

export async function api(path, { method = 'GET', body } = {}) {
  let res;
  try {
    res = await fetch('/api' + path, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(getToken() ? { Authorization: 'Bearer ' + getToken() } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    // Сервер не запущен или нет сети
    const e = new Error('NETWORK');
    e.code = 'NETWORK';
    throw e;
  }

  let json = {};
  try {
    json = await res.json();
  } catch {
    /* пустой ответ — не страшно */
  }

  if (!res.ok) {
    const e = new Error(json.error || 'UNKNOWN');
    e.code = json.error || 'UNKNOWN';
    e.status = res.status;
    throw e;
  }
  return json;
}
