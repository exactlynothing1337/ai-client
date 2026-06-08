import { useState, useRef, useEffect } from 'react';
import { useApiToken } from '../context/ApiTokenContext';
import { useApi } from '../hooks/useApi';
import ErrorBanner from '../components/ErrorBanner';
import TokenModal from '../components/TokenModal';

function TypewriterText({ text, isComplete }) {
  const [displayed, setDisplayed] = useState('');
  const [idx, setIdx] = useState(0);
  const timeoutRef = useRef(null);

  useEffect(() => {
    setDisplayed('');
    setIdx(0);
  }, [text]);

  useEffect(() => {
    if (idx < text.length) {
      const delay = Math.floor(Math.random() * 18) + 2;
      timeoutRef.current = setTimeout(() => {
        setDisplayed((prev) => prev + text[idx]);
        setIdx((i) => i + 1);
      }, delay);
    }
    return () => clearTimeout(timeoutRef.current);
  }, [idx, text]);

  return (
    <span className="typewriter">
      {displayed}
      {(!isComplete || idx < text.length) && <span className="cursor">▌</span>}
    </span>
  );
}

export default function ChatterBlast() {
  const { token } = useApiToken();
  const { request } = useApi();
  const [showTokenModal, setShowTokenModal] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [conversationId, setConversationId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const pollingRef = useRef(null);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const stopPolling = () => {
    if (pollingRef.current) clearInterval(pollingRef.current);
  };

  const pollResponse = (convId) => {
    pollingRef.current = setInterval(async () => {
      try {
        const data = await request('GET', `/api/chat/conversation/${convId}`);
        setMessages((prev) => {
          const copy = [...prev];
          const last = copy[copy.length - 1];
          if (last && last.role === 'assistant') {
            copy[copy.length - 1] = { ...last, text: data.response, isFinal: data.is_final };
          }
          return copy;
        });
        if (data.is_final) {
          stopPolling();
          setLoading(false);
        }
      } catch (err) {
        stopPolling();
        setLoading(false);
        setError(err);
      }
    }, 1000);
  };

  const sendMessage = async () => {
    if (!token) { setShowTokenModal(true); return; }
    if (!input.trim() || loading) return;

    const userMsg = input.trim();
    setInput('');
    setError(null);
    setMessages((prev) => [
      ...prev,
      { role: 'user', text: userMsg },
      { role: 'assistant', text: '', isFinal: false },
    ]);
    setLoading(true);

    try {
      let data;
      if (!conversationId) {
        data = await request('POST', '/api/chat/conversation', { prompt: userMsg });
        setConversationId(data.conversation_id);
        pollResponse(data.conversation_id);
      } else {
        data = await request('PUT', `/api/chat/conversation/${conversationId}`, { prompt: userMsg });
        pollResponse(conversationId);
      }
    } catch (err) {
      setLoading(false);
      setMessages((prev) => prev.slice(0, -1));
      setError(err);
    }
  };

  const newConversation = () => {
    stopPolling();
    setConversationId(null);
    setMessages([]);
    setLoading(false);
    setError(null);
  };

  return (
    <div className="page service-page">
      {showTokenModal && <TokenModal onClose={() => setShowTokenModal(false)} />}
      <div className="service-header">
        <span className="service-icon-lg">💬</span>
        <div>
          <h1>ChatterBlast</h1>
          <p>AI-powered conversational chatbot</p>
        </div>
        <button className="btn-ghost ml-auto" onClick={newConversation} disabled={loading}>
          New Conversation
        </button>
      </div>

      <ErrorBanner error={error} onDismiss={() => setError(null)} />

      {!token && (
        <div className="token-prompt" onClick={() => setShowTokenModal(true)}>
          🔑 Click here to enter your API token and start chatting
        </div>
      )}

      <div className="chat-window">
        {messages.length === 0 && (
          <div className="chat-empty">Send a message to start the conversation</div>
        )}
        {messages.map((msg, i) => (
          <div key={i} className={`chat-bubble ${msg.role}`}>
            <span className="bubble-role">{msg.role === 'user' ? 'You' : 'ChatterBlast'}</span>
            <div className="bubble-text">
              {msg.role === 'assistant' ? (
                <TypewriterText text={msg.text} isComplete={msg.isFinal} />
              ) : (
                msg.text
              )}
            </div>
          </div>
        ))}
        <div ref={chatEndRef} />
      </div>

      <div className="chat-input-row">
        <input
          className="chat-input"
          type="text"
          placeholder="Type your message..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
          disabled={!token || loading}
        />
        <button
          className="btn-ghost"
          onClick={() => setInput('')}
          disabled={!input || loading}
          title="Clear input"
        >✕</button>
        <button
          className="btn-primary"
          onClick={sendMessage}
          disabled={!token || loading || !input.trim()}
        >
          {loading ? <span className="spinner" /> : 'Send'}
        </button>
      </div>
    </div>
  );
}
