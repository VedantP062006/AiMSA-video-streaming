import { useState } from 'react';
import { useToast } from '../context/ToastContext';
import './EventRegistrationModal.css';

export default function EventRegistrationModal({ event, onClose }) {
  const { showToast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', phone: '', notes: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const isPaid = event?.event_type === 'paid';

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Full name is required';
    if (!form.email.trim()) e.email = 'Email address is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) e.email = 'Invalid email format';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/events/${event.id || event._id}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          notes: form.notes.trim()
        })
      });
      const data = await res.json();
      if (res.ok) {
        setSubmitted(true);
        showToast('🎉 Registration successful!', 'success');
      } else {
        showToast(data.error || 'Registration failed', 'error');
        setErrors({ submit: data.error || 'Registration failed' });
      }
    } catch (_) {
      showToast('Cannot connect to server', 'error');
      setErrors({ submit: 'Cannot connect to server' });
    }
    setSubmitting(false);
  };

  return (
    <div className="reg-modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="reg-modal">
        {/* Header */}
        <div className="reg-modal-header">
          <div className="reg-modal-header-left">
            <div className={`reg-modal-icon ${isPaid ? 'reg-modal-icon--paid' : 'reg-modal-icon--free'}`}>
              <i className={`fa-solid ${isPaid ? 'fa-ticket' : 'fa-user-plus'}`}></i>
            </div>
            <div>
              <h2>{isPaid ? 'Buy Ticket' : 'Register for Event'}</h2>
              <p className="reg-modal-event-title">{event?.title}</p>
            </div>
          </div>
          <button className="reg-modal-close" onClick={onClose}>
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        {submitted ? (
          /* Success State */
          <div className="reg-modal-success">
            <div className="reg-success-icon">
              <i className="fa-solid fa-circle-check"></i>
            </div>
            <h3>You're registered!</h3>
            <p>
              We've received your {isPaid ? 'ticket request' : 'registration'} for <strong>{event?.title}</strong>.
              {isPaid && <> Please check your email for payment instructions.</>}
            </p>
            {isPaid && (
              <div className="reg-success-price">
                <i className="fa-solid fa-indian-rupee-sign"></i>
                <span>₹{event?.price} — Payment details will be sent to <strong>{form.email}</strong></span>
              </div>
            )}
            <button className="reg-modal-submit" onClick={onClose}>
              <i className="fa-solid fa-check"></i> Done
            </button>
          </div>
        ) : (
          /* Form */
          <form className="reg-modal-form" onSubmit={handleSubmit} noValidate>
            {isPaid && (
              <div className="reg-modal-price-banner">
                <i className="fa-solid fa-indian-rupee-sign"></i>
                <div>
                  <span className="reg-price-label">Ticket Price</span>
                  <span className="reg-price-amount">₹{event?.price}</span>
                </div>
              </div>
            )}

            {/* Name */}
            <div className={`reg-field ${errors.name ? 'reg-field--error' : ''}`}>
              <label htmlFor="reg-name">
                <i className="fa-solid fa-user"></i> Full Name <span className="reg-required">*</span>
              </label>
              <input
                id="reg-name"
                type="text"
                placeholder="Enter your full name"
                value={form.name}
                onChange={e => handleChange('name', e.target.value)}
                autoFocus
              />
              {errors.name && <span className="reg-error-msg"><i className="fa-solid fa-triangle-exclamation"></i> {errors.name}</span>}
            </div>

            {/* Email */}
            <div className={`reg-field ${errors.email ? 'reg-field--error' : ''}`}>
              <label htmlFor="reg-email">
                <i className="fa-solid fa-envelope"></i> Email Address <span className="reg-required">*</span>
              </label>
              <input
                id="reg-email"
                type="email"
                placeholder="your@email.com"
                value={form.email}
                onChange={e => handleChange('email', e.target.value)}
              />
              {errors.email && <span className="reg-error-msg"><i className="fa-solid fa-triangle-exclamation"></i> {errors.email}</span>}
            </div>

            {/* Phone */}
            <div className="reg-field">
              <label htmlFor="reg-phone">
                <i className="fa-solid fa-phone"></i> Phone <span className="reg-optional">(optional)</span>
              </label>
              <input
                id="reg-phone"
                type="tel"
                placeholder="+91 98765 43210"
                value={form.phone}
                onChange={e => handleChange('phone', e.target.value)}
              />
            </div>

            {/* Notes */}
            <div className="reg-field">
              <label htmlFor="reg-notes">
                <i className="fa-solid fa-comment"></i> Notes <span className="reg-optional">(optional)</span>
              </label>
              <textarea
                id="reg-notes"
                rows="3"
                placeholder="Any special requirements or questions…"
                value={form.notes}
                onChange={e => handleChange('notes', e.target.value)}
              />
            </div>

            {errors.submit && (
              <div className="reg-submit-error">
                <i className="fa-solid fa-circle-exclamation"></i> {errors.submit}
              </div>
            )}

            <div className="reg-modal-actions">
              <button type="button" className="reg-btn-cancel" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className={`reg-modal-submit ${isPaid ? 'reg-modal-submit--paid' : ''}`} disabled={submitting}>
                {submitting
                  ? <><i className="fa-solid fa-spinner fa-spin"></i> Submitting…</>
                  : isPaid
                    ? <><i className="fa-solid fa-bag-shopping"></i> Buy Ticket</>
                    : <><i className="fa-solid fa-user-plus"></i> Register Now</>
                }
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
