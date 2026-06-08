import { createContext, useContext, useState } from 'react';

const ApiTokenContext = createContext(null);

export function ApiTokenProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('api_token') || '');

  const saveToken = (t) => {
    setToken(t);
    localStorage.setItem('api_token', t);
  };

  const clearToken = () => {
    setToken('');
    localStorage.removeItem('api_token');
  };

  return (
    <ApiTokenContext.Provider value={{ token, saveToken, clearToken }}>
      {children}
    </ApiTokenContext.Provider>
  );
}

export const useApiToken = () => useContext(ApiTokenContext);
