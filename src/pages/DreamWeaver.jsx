import { useState, useRef } from 'react';
import { useApiToken } from '../context/ApiTokenContext';
import { useApi } from '../hooks/useApi';
import ErrorBanner from '../components/ErrorBanner';
import TokenModal from '../components/TokenModal';

const BASE_URL = 'https://testuser1-task1-3847.infra.wsk17.dev';

export default function DreamWeaver() {
  const { token } = useApiToken();
  const { request } = useApi();
  const [showTokenModal, setShowTokenModal] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [finalUrl, setFinalUrl] = useState(null);
  const [resourceId, setResourceId] = useState(null);
  const [error, setError] = useState(null);
  const [zoom, setZoom] = useState(1);
  const pollingRef = useRef(null);

  const stopPolling = () => {
    if (pollingRef.current) clearInterval(pollingRef.current);
  };

  const pollStatus = async (jobId) => {
    pollingRef.current = setInterval(async () => {
      try {
        const data = await request('GET', `/api/imagegeneration/status/${jobId}`);
        setProgress(data.progress || 0);
        if (data.image_url) setPreviewUrl(data.image_url);

        if (data.status === 'finished') {
          stopPolling();
          const result = await request('GET', `/api/imagegeneration/result/${jobId}`);
          setFinalUrl(result.image_url);
          setResourceId(result.resource_id);
          setLoading(false);
        }
      } catch (err) {
        stopPolling();
        setLoading(false);
        setError(err);
      }
    }, 2000);
  };

  const generate = async () => {
    if (!token) { setShowTokenModal(true); return; }
    if (!prompt.trim() || loading) return;
    setError(null);
    setLoading(true);
    setProgress(0);
    setPreviewUrl(null);
    setFinalUrl(null);
    setResourceId(null);
    setZoom(1);

    try {
      const data = await request('POST', '/api/imagegeneration/generate', { text_prompt: prompt });
      pollStatus(data.job_id);
    } catch (err) {
      setLoading(false);
      setError(err);
    }
  };

  const upscale = async () => {
    if (!resourceId) return;
    setError(null);
    setLoading(true);
    setFinalUrl(null);
    setProgress(0);

    try {
      const data = await request('POST', '/api/imagegeneration/upscale', { resource_id: resourceId });
      pollStatus(data.job_id);
    } catch (err) {
      setLoading(false);
      setError(err);
    }
  };

  const zoomIn = async () => {
    if (!resourceId) return;
    setError(null);
    setLoading(true);
    setFinalUrl(null);
    setProgress(0);

    try {
      const data = await request('POST', '/api/imagegeneration/zoom/in', { resource_id: resourceId });
      pollStatus(data.job_id);
    } catch (err) {
      setLoading(false);
      setError(err);
    }
  };

  const zoomOut = async () => {
    if (!resourceId) return;
    setError(null);
    setLoading(true);
    setFinalUrl(null);
    setProgress(0);

    try {
      const data = await request('POST', '/api/imagegeneration/zoom/out', { resource_id: resourceId });
      pollStatus(data.job_id);
    } catch (err) {
      setLoading(false);
      setError(err);
    }
  };

  const saveImage = async () => {
    const url = finalUrl || previewUrl;
    if (!url) return;
    const a = document.createElement('a');
    a.href = url.startsWith('http') ? url : `${BASE_URL}${url}`;
    a.download = 'dreamweaver-image.png';
    a.target = '_blank';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const displayUrl = finalUrl || previewUrl;
  const fullUrl = displayUrl
    ? (displayUrl.startsWith('http') ? displayUrl : `${BASE_URL}${displayUrl}`)
    : null;

  return (
    <div className="page service-page">
      {showTokenModal && <TokenModal onClose={() => setShowTokenModal(false)} />}

      <div className="service-header">
        <span className="service-icon-lg">🎨</span>
        <div>
          <h1>DreamWeaver</h1>
          <p>AI-powered image generation</p>
        </div>
      </div>

      <ErrorBanner error={error} onDismiss={() => setError(null)} />

      {!token && (
        <div className="token-prompt" onClick={() => setShowTokenModal(true)}>
          🔑 Click here to enter your API token to generate images
        </div>
      )}

      <div className="input-row">
        <input
          className="text-input"
          type="text"
          placeholder="Describe the image you want to generate..."
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && generate()}
          disabled={!token || loading}
        />
        <button className="btn-ghost" onClick={() => setPrompt('')} disabled={!prompt || loading}>✕</button>
        <button className="btn-primary" onClick={generate} disabled={!token || loading || !prompt.trim()}>
          {loading ? <span className="spinner" /> : 'Generate'}
        </button>
      </div>

      {loading && (
        <div className="progress-container">
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <span className="progress-label">{progress}%</span>
        </div>
      )}

      {fullUrl && (
        <div className="image-result">
          <div className="image-wrapper" style={{ transform: `scale(${zoom})`, transformOrigin: 'top left', transition: 'transform 0.2s' }}>
            <img
              src={fullUrl}
              alt="Generated"
              className={`generated-image ${!finalUrl ? 'preview-fade' : ''}`}
            />
          </div>
          <div className="image-actions">
            <button className="btn-secondary" onClick={saveImage} disabled={loading}>
              💾 Save
            </button>
            <button className="btn-secondary" onClick={upscale} disabled={loading || !resourceId}>
              ✨ Upscale
            </button>
            <button className="btn-secondary" onClick={zoomIn} disabled={loading || !resourceId}>
              🔍 Zoom In
            </button>
            <button className="btn-secondary" onClick={zoomOut} disabled={loading || !resourceId}>
              🔎 Zoom Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
