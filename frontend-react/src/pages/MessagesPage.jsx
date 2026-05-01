import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './MessagesPage.css';

export default function MessagesPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Role Protection
  useEffect(() => {
    if (user && !['club_member', 'president'].includes(user.role)) {
      navigate('/');
    }
  }, [user, navigate]);

  useEffect(() => {
    if (!user) return;
    
    fetch('/api/contact')
      .then(async res => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to fetch messages');
        return data;
      })
      .then(data => {
        setMessages(data);
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [user]);

  if (!user || loading) {
    return (
      <div className="page-content center-loader">
        <i className="fa-solid fa-spinner fa-spin fa-2x"></i>
        <p>Loading messages…</p>
      </div>
    );
  }

  return (
    <div className="page-content fade-in-up">
      <div className="page-header">
        <h1><i className="fa-solid fa-inbox"></i> Inbox</h1>
        <p>Viewing all messages submitted through the contact form.</p>
      </div>

      {error ? (
        <div className="error-alert">
          <i className="fa-solid fa-triangle-exclamation"></i> {error}
        </div>
      ) : messages.length === 0 ? (
        <div className="empty-message-dash">
          <i className="fa-solid fa-envelope-open"></i>
          <h3>No Messages Found</h3>
          <p>Your inbox is entirely clear!</p>
        </div>
      ) : (
        <div className="messages-grid">
          {messages.map(msg => (
            <div className="message-card" key={msg._id}>
              <div className="msg-header">
                <div className="msg-sender">
                  <div className="msg-avatar">
                    {msg.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h4>{msg.name}</h4>
                    <a href={`mailto:${msg.email}`} className="msg-email">{msg.email}</a>
                  </div>
                </div>
                <div className="msg-date">
                  {new Date(msg.created_at).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                </div>
              </div>
              <div className="msg-body">
                {msg.subject && <h5><i className="fa-solid fa-tag"></i> {msg.subject}</h5>}
                <p>{msg.message}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
