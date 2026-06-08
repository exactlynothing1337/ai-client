import { useApiToken } from '../context/ApiTokenContext';
import { useState } from 'react';

export default function ErrorBanner({ error, onDismiss }) {
  const { clearToken } = useApiToken();
  const [showTokenInput, setShowTokenInput] = useState(false);
  const [tokenVal, setTokenVal] = useState('');
  const { saveToken } = useApiToken();

  if (!error) return null;

  const is401 = error.status === 401;

  const getMessage = () => {
    if (error.status === 400) return '⚠ Invalid input. Please check your data and try again.';
    if (error.status === 401) return '🔑 Invalid API token. Please enter a new token.';
    if (error.status === 403) return '🚫 Quota exceeded. Please wait until next month or upgrade your quota.';
    if (error.status === 503) return '🔌 Service temporarily unavailable. Please try again later.';
    return `❌ Error: ${error.message}`;
  };

  return (
    <div className="error-banner">
      <span>{getMessage()}</span>
      {is401 && !showTokenInput && (
        <button className="btn-ghost btn-sm" onClick={() => setShowTokenInput(true)}>
          Update Token
        </button>
      )}
      {is401 && showTokenInput && (
        <div className="inline-token-form">
          <input
            type="text"
            placeholder="New token..."
            value={tokenVal}
            onChange={(e) => setTokenVal(e.target.value)}
          />
          <button className="btn-primary btn-sm" onClick={() => {
            saveToken(tokenVal.trim());
            setShowTokenInput(false);
            onDismiss?.();
          }}>Save</button>
        </div>
      )}
      <button className="banner-close" onClick={onDismiss}>✕</button>
    </div>
  );
}
