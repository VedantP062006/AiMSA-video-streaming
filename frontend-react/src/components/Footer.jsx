import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useToast } from '../context/ToastContext';
import './Footer.css';

export default function Footer() {
  const { showToast } = useToast();
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [sending, setSending] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!formData.name.trim()) e.name = 'Name is required';
    if (!formData.email.trim()) e.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) e.email = 'Invalid email format';
    if (!formData.message.trim()) e.message = 'Message is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSending(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        showToast('Message sent successfully! 📬', 'success');
        setFormData({ name: '', email: '', message: '' });
        setErrors({});
      } else {
        showToast('Failed to send message', 'error');
      }
    } catch (_) {
      showToast('Cannot connect to server', 'error');
    }
    setSending(false);
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
  };

  return (
    <footer className="site-footer" id="site-footer">
      <div className="footer-wave">
        <svg viewBox="0 0 1440 100" preserveAspectRatio="none">
          <path d="M0,60 C360,120 720,0 1440,60 L1440,100 L0,100 Z" />
        </svg>
      </div>

      <div className="footer-inner">
        {/* ── Top Section: 4 Columns ────────────────── */}
        <div className="footer-grid">

          {/* Column 1: Brand */}
          <div className="footer-col footer-brand">
            <div className="footer-logo">
              <img src="/Capture.PNG" alt="AiMSA" />
              <span>AiMSA</span>
            </div>
            <p className="footer-desc">

            </p>
            <div className="footer-socials">
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" title="LinkedIn" className="footer-social-link">
                <i className="fa-brands fa-linkedin-in"></i>
              </a>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" title="Instagram" className="footer-social-link">
                <i className="fa-brands fa-instagram"></i>
              </a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" title="Twitter / X" className="footer-social-link">
                <i className="fa-brands fa-x-twitter"></i>
              </a>
              <a href="https://github.com" target="_blank" rel="noopener noreferrer" title="GitHub" className="footer-social-link">
                <i className="fa-brands fa-github"></i>
              </a>
              <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" title="YouTube" className="footer-social-link">
                <i className="fa-brands fa-youtube"></i>
              </a>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="footer-col">
            <h4 className="footer-heading">Quick Links</h4>
            <ul className="footer-links">
              <li><Link to="/"><i className="fa-solid fa-chevron-right"></i> Home</Link></li>
              <li><Link to="/videos"><i className="fa-solid fa-chevron-right"></i> Videos</Link></li>
              <li><Link to="/events"><i className="fa-solid fa-chevron-right"></i> Events</Link></li>
              <li><Link to="/blog"><i className="fa-solid fa-chevron-right"></i> Blog</Link></li>
              <li><Link to="/about"><i className="fa-solid fa-chevron-right"></i> About Us</Link></li>
            </ul>
          </div>

          {/* Column 3: Contact Info */}
          <div className="footer-col">
            <h4 className="footer-heading">Contact Info</h4>
            <ul className="footer-contact-list">
              <li>
                <i className="fa-solid fa-envelope"></i>
                <span>aimsa@pccoepune.org</span>
              </li>
              <li>
                <i className="fa-solid fa-phone"></i>
                <span>+91 98765 43210</span>
              </li>
              <li>
                <i className="fa-solid fa-location-dot"></i>
                <span>PCCOE, Akurdi, Pune&nbsp;411044, Maharashtra, India</span>
              </li>
              <li>
                <i className="fa-solid fa-clock"></i>
                <span>Mon–Sat: 9 AM – 6 PM</span>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact Form */}
          <div className="footer-col footer-form-col">
            <h4 className="footer-heading">Send a Message</h4>
            <form className="footer-form" onSubmit={handleSubmit} noValidate>
              <div className="footer-field">
                <input
                  type="text"
                  placeholder="Your Name"
                  value={formData.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  className={errors.name ? 'has-error' : ''}
                />
                {errors.name && <span className="footer-error">{errors.name}</span>}
              </div>
              <div className="footer-field">
                <input
                  type="email"
                  placeholder="Your Email"
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  className={errors.email ? 'has-error' : ''}
                />
                {errors.email && <span className="footer-error">{errors.email}</span>}
              </div>
              <div className="footer-field">
                <textarea
                  rows="3"
                  placeholder="Your Message"
                  value={formData.message}
                  onChange={(e) => handleChange('message', e.target.value)}
                  className={errors.message ? 'has-error' : ''}
                ></textarea>
                {errors.message && <span className="footer-error">{errors.message}</span>}
              </div>
              <button type="submit" className="footer-send-btn" disabled={sending}>
                {sending
                  ? <><i className="fa-solid fa-spinner fa-spin"></i> Sending...</>
                  : <><i className="fa-solid fa-paper-plane"></i> Send Message</>
                }
              </button>
            </form>
          </div>
        </div>

        {/* ── Divider ──────────────────────────────── */}
        <div className="footer-divider"></div>

        {/* ── Bottom Bar ───────────────────────────── */}
        <div className="footer-bottom">
          <p className="footer-copyright">
            © {new Date().getFullYear()} <strong>AiMSA Video Platform</strong> — PCCOE, Pune. All rights reserved.
          </p>
          <p className="footer-tagline">
            Built with <i className="fa-solid fa-heart" style={{ color: '#ff4757' }}></i> by the AiMSA Tech Team
          </p>
        </div>
      </div>
    </footer>
  );
}
