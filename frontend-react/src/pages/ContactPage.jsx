import { useState } from 'react';
import { useToast } from '../context/ToastContext';
import './ContactPage.css';

export default function ContactPage() {
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');

    if (!name.trim()) { setError('Please enter your name.'); return; }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address.'); return;
    }
    if (!message.trim()) { setError('Please write a message.'); return; }

    setLoading(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), subject: subject.trim(), message: message.trim() })
      });
      const data = await res.json();
      if (res.ok) {
        setSuccess(data.message);
        setName(''); setEmail(''); setSubject(''); setMessage('');
        showToast('Message sent successfully!', 'success');
      } else {
        setError(data.error || 'Failed to send message.');
      }
    } catch (_) {
      setError('Cannot connect to server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-content fade-in-up">
      <div className="page-header">
        <h1><i className="fa-solid fa-envelope"></i> Contact Us</h1>
        <p>Have questions about AiMSA or the platform? We'd love to hear from you.</p>
      </div>

      <div className="contact-layout">
        {/* Form */}
        <div className="form-card" style={{ maxWidth: '100%' }}>
          <h2><i className="fa-solid fa-paper-plane"></i> Send a Message</h2>
          <form onSubmit={handleSubmit} noValidate>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label>Your Name <span style={{ color: '#e03e3e' }}>*</span></label>
                <input type="text" placeholder="Full Name" value={name} onChange={e => setName(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Email Address <span style={{ color: '#e03e3e' }}>*</span></label>
                <input type="email" placeholder="your@email.com" value={email} onChange={e => setEmail(e.target.value)} required />
              </div>
            </div>
            <div className="form-group">
              <label>Subject</label>
              <input type="text" placeholder="What's this about?" value={subject} onChange={e => setSubject(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Message <span style={{ color: '#e03e3e' }}>*</span></label>
              <textarea placeholder="Write your message here…" rows="5" value={message} onChange={e => setMessage(e.target.value)} required />
            </div>

            {error && (
              <div style={{ background: '#fff3cd', border: '1px solid #ffc107', borderRadius: '8px', padding: '10px 14px', fontSize: '13px', color: '#856404', marginBottom: '12px' }}>
                {error}
              </div>
            )}
            {success && (
              <div style={{ background: '#d1fae5', border: '1px solid #22c55e', borderRadius: '8px', padding: '10px 14px', fontSize: '13px', color: '#15803d', marginBottom: '12px' }}>
                <i className="fa-solid fa-check-circle"></i> {success}
              </div>
            )}

            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading
                ? <><i className="fa-solid fa-spinner fa-spin"></i> Sending…</>
                : <><i className="fa-solid fa-paper-plane"></i> Send Message</>}
            </button>
          </form>
        </div>

        {/* Contact info */}
        <div className="contact-info-card">
          <h3><i className="fa-solid fa-address-book"></i> Department Info</h3>

          <div className="info-row">
            <div className="info-row-icon"><i className="fa-solid fa-location-dot"></i></div>
            <div className="info-row-text">
              <div className="label">Location</div>
              <div className="value">
                <a href="https://maps.app.goo.gl/dBzQkxoWXWskk1ft9" target="_blank" rel="noreferrer">
                  PCCOE, Sector 26, Pradhikaran, Nigdi,<br />Pune — 411 044, Maharashtra, India
                </a>
              </div>
            </div>
          </div>

          <div className="info-row">
            <div className="info-row-icon"><i className="fa-solid fa-phone"></i></div>
            <div className="info-row-text">
              <div className="label">Phone</div>
              <div className="value">020-27653168-2153</div>
            </div>
          </div>

          <div className="info-row">
            <div className="info-row-icon"><i className="fa-solid fa-envelope"></i></div>
            <div className="info-row-text">
              <div className="label">Email</div>
              <div className="value"><a href="mailto:head.cse@pccoepune.org">head.cse@pccoepune.org</a></div>
            </div>
          </div>

          <div className="info-row">
            <div className="info-row-icon"><i className="fa-solid fa-brain"></i></div>
            <div className="info-row-text">
              <div className="label">Department</div>
              <div className="value">CSE (Artificial Intelligence &amp; Machine Learning)</div>
            </div>
          </div>

          <div className="info-row">
            <div className="info-row-icon"><i className="fa-solid fa-clock"></i></div>
            <div className="info-row-text">
              <div className="label">Office Hours</div>
              <div className="value">Mon – Fri: 9:00 AM – 5:00 PM</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
