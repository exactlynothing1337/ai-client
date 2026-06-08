import { Link } from 'react-router-dom';

const SERVICES = [
  {
    id: 'chatterblast',
    name: 'ChatterBlast',
    desc: 'Conversational AI chatbot. Send messages and get intelligent replies in real time.',
    icon: '💬',
    path: '/chatterblast',
    tag: 'CHAT',
  },
  {
    id: 'dreamweaver',
    name: 'DreamWeaver',
    desc: 'AI image generator. Describe anything and watch it come to life visually.',
    icon: '🎨',
    path: '/dreamweaver',
    tag: 'IMAGE',
  },
  {
    id: 'mindreader',
    name: 'MindReader',
    desc: 'Object recognition service. Upload an image and detect all objects within it.',
    icon: '🔍',
    path: '/mindreader',
    tag: 'VISION',
  },
].sort((a, b) => a.name.localeCompare(b.name));

export default function Home() {
  return (
    <div className="page home-page">
      <div className="home-hero">
        <h1>AI<em> Services</em></h1>
        <p>Explore our suite of intelligent tools. Select a service below to get started.</p>
      </div>
      <div className="services-grid">
        {SERVICES.map((s) => (
          <Link key={s.id} to={s.path} className="service-card">
            <span className="service-icon">{s.icon}</span>
            <div className="service-info">
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 6 }}>
                <h2>{s.name}</h2>
                <span style={{ fontSize: 10, fontFamily: 'IBM Plex Mono, monospace', letterSpacing: 1.5, color: 'var(--ink-muted)', fontWeight: 600 }}>{s.tag}</span>
              </div>
              <p>{s.desc}</p>
            </div>
            <span className="service-arrow">→</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
