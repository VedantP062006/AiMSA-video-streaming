import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import './SignUpPage.css';

export default function SignUpPage() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || !email.trim() || !password || !confirm) {
      setError('Please fill in all fields.'); return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Invalid email address.'); return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.'); return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.'); return;
    }

    setLoading(true);
    try {
      const { ok, data } = await register(name.trim(), email.trim(), password);
      if (ok) {
        showToast(`Welcome, ${data.name}! Registered as Club Member 🎬`, 'success');
        setTimeout(() => navigate('/'), 1400);
      } else {
        setError(data.error || 'Registration failed');
        setLoading(false);
      }
    } catch (_) {
      setError('Cannot connect to server.');
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-orb auth-orb-1"></div>
      <div className="auth-orb auth-orb-2"></div>
      <div className="auth-card" style={{ maxWidth: '500px' }}>
        <div className="auth-logo">
          <img src="/Capture.PNG" alt="AiMSA Logo" />
          <h2>Club Member Registration</h2>
          <p>Create an account to upload &amp; manage videos</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit} autoComplete="off" noValidate>
          <div className="form-group">
            <label><i className="fa-solid fa-user"></i> Full Name</label>
            <input type="text" placeholder="Your full name" value={name} onChange={e => setName(e.target.value)} required />
          </div>
          <div className="form-group">
            <label><i className="fa-solid fa-envelope"></i> Email</label>
            <input type="email" placeholder="your@email.com" value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <div className="form-group">
            <label><i className="fa-solid fa-lock"></i> Password</label>
            <input type="password" placeholder="Min. 6 characters" value={password} onChange={e => setPassword(e.target.value)} required />
          </div>
          <div className="form-group">
            <label><i className="fa-solid fa-lock"></i> Confirm Password</label>
            <input type="password" placeholder="Repeat password" value={confirm} onChange={e => setConfirm(e.target.value)} required />
          </div>

          <div className="form-group" style={{ marginBottom: '20px', textAlign: 'center' }}>
            <div style={{ background: 'rgba(31,160,255,0.1)', border: '1px solid rgba(31,160,255,0.2)', borderRadius: '10px', padding: '12px', fontSize: '13px', color: 'rgba(255,255,255,0.8)' }}>
              <i className="fa-solid fa-circle-info" style={{ color: 'var(--blue)', marginRight: '4px' }}></i>
              <strong>Note:</strong> Students do not need an account to watch videos or leave feedback.
            </div>
          </div>

          {error && (
            <div style={{ background: 'rgba(224,62,62,0.15)', color: '#ff6b6b', borderRadius: '8px', padding: '10px 14px', fontSize: '13px', marginBottom: '14px' }}>
              {error}
            </div>
          )}

          <button type="submit" className="btn btn-primary" style={{ width: '100%', height: '44px', fontSize: '15px', borderRadius: '10px' }} disabled={loading}>
            {loading
              ? <><i className="fa-solid fa-spinner fa-spin"></i> Creating account…</>
              : <><i className="fa-solid fa-user-plus"></i> Create Account</>}
          </button>
        </form>

        <div className="auth-links">Already have an account? <Link to="/signin">Sign In</Link></div>
        <div className="auth-links" style={{ marginTop: '8px' }}>
          <Link to="/" style={{ color: 'rgba(255,255,255,0.35)', fontSize: '12px' }}>← Back to Home</Link>
        </div>
      </div>
    </div>
  );
}
