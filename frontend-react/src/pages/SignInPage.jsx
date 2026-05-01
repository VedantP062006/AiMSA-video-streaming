import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function SignInPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setError('Please fill in all fields.'); return;
    }

    // Security restriction
    if (!cleanEmail.endsWith('@pccoepune.org')) {
      setError('Please use your official college mail (@pccoepune.org)');
      return;
    }

    setLoading(true);
    try {
      const { ok, data } = await login(cleanEmail, password);
      if (ok) {
        showToast('Welcome back, ' + data.name + '! 🎉', 'success');
        setTimeout(() => navigate('/'), 1000);
      } else {
        setError(data.error || 'Invalid credentials');
        setLoading(false);
      }
    } catch (_) {
      setError('Cannot connect to server. Make sure it is running.');
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-orb auth-orb-1"></div>
      <div className="auth-orb auth-orb-2"></div>
      <div className="auth-card">
        <div className="auth-logo">
          <img src="/Capture.PNG" alt="AiMSA Logo" />
          <h2>AiMSA Sign In</h2>
          <p>President & Club Member access</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit} autoComplete="off" noValidate>
          <div className="form-group">
            <label><i className="fa-solid fa-envelope"></i> Email</label>
            <input type="email" placeholder="your@email.com" value={email} onChange={e => setEmail(e.target.value)} required autoComplete="email" />
          </div>
          <div className="form-group">
            <label><i className="fa-solid fa-lock"></i> Password</label>
            <input type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} required />
          </div>

          {error && (
            <div style={{ background: 'rgba(224,62,62,0.15)', color: '#ff6b6b', borderRadius: '8px', padding: '10px 14px', fontSize: '13px', marginBottom: '14px' }}>
              {error}
            </div>
          )}

          <button type="submit" className="btn btn-primary" style={{ width: '100%', height: '44px', fontSize: '15px', borderRadius: '10px' }} disabled={loading}>
            {loading
              ? <><i className="fa-solid fa-spinner fa-spin"></i> Signing in…</>
              : <><i className="fa-solid fa-right-to-bracket"></i> Sign In</>}
          </button>
        </form>

        <div className="auth-links" style={{ marginTop: '16px' }}>
          <div style={{ background: 'rgba(31,160,255,0.1)', border: '1px solid rgba(31,160,255,0.2)', borderRadius: '10px', padding: '12px', fontSize: '13px', color: 'rgba(255,255,255,0.8)' }}>
            <i className="fa-solid fa-shield-halved" style={{ color: 'var(--blue)', marginRight: '4px' }}></i>
            <strong>Secure Access:</strong> Only the President can add new members.
          </div>
        </div>
        <div className="auth-links" style={{ marginTop: '8px' }}>
          <Link to="/" style={{ color: 'rgba(255,255,255,0.4)', fontSize: '12px' }}>← Back to Home</Link>
        </div>
      </div>
    </div>
  );
}
