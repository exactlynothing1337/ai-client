import { Link, useLocation } from 'react-router-dom';
import { useApiToken } from '../context/ApiTokenContext';
import { useState } from 'react';
import TokenModal from './TokenModal';

export default function Navbar() {
  const { token, clearToken } = useApiToken();
  const [showModal, setShowModal] = useState(false);
  const location = useLocation();

  return (
    <>
      <nav className="navbar">
        <Link to="/" className="nav-logo">
          <span className="logo-icon">◈</span>
          <span className="logo-text">AI<em>Hub</em></span>
        </Link>
        <div className="nav-actions">
          {token ? (
            <div className="token-status">
              <span className="token-dot" />
              <span className="token-label">Token active</span>
              <button className="btn-ghost btn-sm" onClick={clearToken}>Clear</button>
            </div>
          ) : (
            <button className="btn-primary btn-sm" onClick={() => setShowModal(true)}>
              Set API Token
            </button>
          )}
        </div>
      </nav>
      {showModal && <TokenModal onClose={() => setShowModal(false)} />}
    </>
  );
}
