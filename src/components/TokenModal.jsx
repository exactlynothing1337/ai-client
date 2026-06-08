import { useState } from 'react';
import { useApiToken } from '../context/ApiTokenContext';

export default function TokenModal({ onClose }) {
  const { saveToken } = useApiToken();
  const [value, setValue] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (value.trim()) {
      saveToken(value.trim());
      onClose?.();
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <h2>Enter API Token</h2>
        <p>Your token is required to use this service. It will be stored in your browser.</p>
        <form onSubmit={handleSubmit}>
          <input
            className="token-input"
            type="text"
            placeholder="Paste your API token here..."
            value={value}
            onChange={(e) => setValue(e.target.value)}
            autoFocus
          />
          <div className="modal-actions">
            <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={!value.trim()}>Confirm</button>
          </div>
        </form>
      </div>
    </div>
  );
}
