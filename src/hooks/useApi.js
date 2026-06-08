import { useApiToken } from '../context/ApiTokenContext';

const BASE_URL = 'https://testuser1-task1-3847.infra.wsk17.dev';

export function useApi() {
  const { token, clearToken } = useApiToken();

  const request = async (method, path, body = null, isFormData = false) => {
    const headers = { 'X-API-TOKEN': token };
    if (body && !isFormData) headers['Content-Type'] = 'application/json';

    const res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: isFormData ? body : body ? JSON.stringify(body) : undefined,
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({ status: res.status, title: res.statusText }));
      const error = new Error(err.detail || err.title || 'Unknown error');
      error.status = res.status;
      if (res.status === 401) clearToken();
      throw error;
    }

    if (res.status === 204) return null;
    return res.json();
  };

  return { request };
}
