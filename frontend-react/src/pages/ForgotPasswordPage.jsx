import { Link } from 'react-router-dom';

export default function ForgotPasswordPage() {
  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: '420px' }}>
        <div className="auth-logo">
          <img src="/Capture.PNG" alt="AiMSA Logo" />
          <h2>Reset Password</h2>
          <p>Enter your email to receive reset instructions</p>
        </div>

        <form className="auth-form" onSubmit={e => e.preventDefault()}>
          <div className="form-group">
            <label><i className="fa-solid fa-envelope"></i> Email</label>
            <input type="email" placeholder="your@email.com" required />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', height: '44px', fontSize: '15px', borderRadius: '10px' }}>
            <i className="fa-solid fa-paper-plane"></i> Send Reset Link
          </button>
        </form>

        <div className="auth-links" style={{ marginTop: '20px' }}>
          <Link to="/signin" style={{ color: 'var(--blue)' }}>← Back to Sign In</Link>
        </div>
        <div className="auth-links" style={{ marginTop: '8px' }}>
          <Link to="/" style={{ color: 'rgba(255,255,255,0.4)', fontSize: '12px' }}>← Back to Home</Link>
        </div>
      </div>
    </div>
  );
}
