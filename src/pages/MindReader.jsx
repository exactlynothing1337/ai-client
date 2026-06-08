import { useState, useRef } from 'react';
import { useApiToken } from '../context/ApiTokenContext';
import ErrorBanner from '../components/ErrorBanner';
import TokenModal from '../components/TokenModal';

const BASE_URL = 'https://testuser1-task1-3847.infra.wsk17.dev';

export default function MindReader() {
  const { token } = useApiToken();
  const [showTokenModal, setShowTokenModal] = useState(false);
  const [file, setFile] = useState(null);
  const [previewSrc, setPreviewSrc] = useState(null);
  const [objects, setObjects] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [imgSize, setImgSize] = useState({ w: 0, h: 0 });
  const imgRef = useRef(null);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    setFile(f);
    setObjects(null);
    setError(null);
    const reader = new FileReader();
    reader.onload = (ev) => setPreviewSrc(ev.target.result);
    reader.readAsDataURL(f);
  };

  const handleRecognize = async () => {
    if (!token) { setShowTokenModal(true); return; }
    if (!file || loading) return;

    setError(null);
    setLoading(true);
    setObjects(null);

    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await fetch(`${BASE_URL}/api/imagerecognition/recognize`, {
        method: 'POST',
        headers: { 'X-API-TOKEN': token },
        body: formData,
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ status: res.status, title: res.statusText }));
        const error = new Error(err.detail || err.title || 'Unknown error');
        error.status = res.status;
        throw error;
      }

      const data = await res.json();
      setObjects(data.objects || []);
      if (imgRef.current) {
        setImgSize({ w: imgRef.current.naturalWidth, h: imgRef.current.naturalHeight });
      }
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  const onImgLoad = (e) => {
    setImgSize({ w: e.target.naturalWidth, h: e.target.naturalHeight });
  };

  // Compute scale of rendered image vs natural
  const getScale = () => {
    if (!imgRef.current || !imgSize.w) return { sx: 1, sy: 1 };
    const rect = imgRef.current.getBoundingClientRect();
    return {
      sx: rect.width / imgSize.w,
      sy: rect.height / imgSize.h,
    };
  };

  return (
    <div className="page service-page">
      {showTokenModal && <TokenModal onClose={() => setShowTokenModal(false)} />}

      <div className="service-header">
        <span className="service-icon-lg">🔍</span>
        <div>
          <h1>MindReader</h1>
          <p>AI-powered object recognition</p>
        </div>
      </div>

      <ErrorBanner error={error} onDismiss={() => setError(null)} />

      {!token && (
        <div className="token-prompt" onClick={() => setShowTokenModal(true)}>
          🔑 Click here to enter your API token to use recognition
        </div>
      )}

      <div className="upload-area">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          disabled={!token || loading}
          style={{ display: 'none' }}
          id="file-upload"
        />
        <label
          htmlFor="file-upload"
          className={`file-label ${!token || loading ? 'disabled' : ''}`}
        >
          {file ? `📎 ${file.name}` : '📁 Choose an image file'}
        </label>
        <button
          className="btn-primary"
          onClick={handleRecognize}
          disabled={!token || loading || !file}
        >
          {loading ? <><span className="spinner" /> Recognizing…</> : 'Recognize Objects'}
        </button>
      </div>

      {objects !== null && (
        <div className="recognition-result">
          <p className="recognition-count">
            {objects.length === 0
              ? 'No objects detected.'
              : `${objects.length} object${objects.length !== 1 ? 's' : ''} detected`}
          </p>
        </div>
      )}

      {previewSrc && (
        <div className="image-canvas-wrapper">
          <div className="image-with-boxes" style={{ position: 'relative', display: 'inline-block' }}>
            <img
              ref={imgRef}
              src={previewSrc}
              alt="Upload preview"
              className="recognition-image"
              onLoad={onImgLoad}
              style={{ display: 'block', maxWidth: '100%' }}
            />
            {objects && objects.map((obj, i) => {
              const scale = getScale();
              const box = obj.bounding_box;
              if (!box) return null;
              return (
                <div
                  key={i}
                  className="bounding-box"
                  style={{
                    left: box.x * scale.sx,
                    top: box.y * scale.sy,
                    width: box.width * scale.sx,
                    height: box.height * scale.sy,
                  }}
                >
                  <span className="box-label">
                    {obj.name} {Math.round(obj.probability * 100)}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
