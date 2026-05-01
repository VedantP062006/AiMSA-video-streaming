import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import EventRegistrationModal from '../components/EventRegistrationModal';
import './EventsPage.css';

export default function EventsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all | free | paid
  const [regEvent, setRegEvent] = useState(null); // event being registered for

  useEffect(() => {
    fetch('/api/events')
      .then(res => res.ok ? res.json() : [])
      .then(data => { setEvents(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const filtered = events.filter(e => {
    if (filter === 'free') return e.event_type !== 'paid';
    if (filter === 'paid') return e.event_type === 'paid';
    return true;
  });

  const freeCount = events.filter(e => e.event_type !== 'paid').length;
  const paidCount = events.filter(e => e.event_type === 'paid').length;

  const formatDate = (d) => {
    if (!d) return 'TBA';
    return new Date(d).toLocaleDateString('en-IN', {
      day: 'numeric', month: 'short', year: 'numeric'
    });
  };

  const formatTime = (d) => {
    if (!d) return '';
    return new Date(d).toLocaleTimeString('en-IN', {
      hour: '2-digit', minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="page-content">
        <div className="events-loading">
          <i className="fa-solid fa-spinner fa-spin fa-3x"></i>
          <p>Loading events...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-content fade-in-up">
      <div className="events-page">
        {/* Header */}
        <div className="events-header">
          <div className="events-header-text">
            <h1><i className="fa-solid fa-calendar-star"></i> Events</h1>
            <p>Discover workshops, hackathons, and seminars hosted by AiMSA</p>
          </div>
          <div className="events-header-stats">
            <div className="events-stat">
              <span className="events-stat-num">{events.length}</span>
              <span className="events-stat-label">Total</span>
            </div>
            <div className="events-stat">
              <span className="events-stat-num">{paidCount}</span>
              <span className="events-stat-label">Paid</span>
            </div>
            <div className="events-stat">
              <span className="events-stat-num">{freeCount}</span>
              <span className="events-stat-label">Free</span>
            </div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="events-filters">
          <button
            className={`events-filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            <i className="fa-solid fa-layer-group"></i> All Events
          </button>
          <button
            className={`events-filter-btn ${filter === 'free' ? 'active' : ''}`}
            onClick={() => setFilter('free')}
          >
            <i className="fa-solid fa-gift"></i> Free
          </button>
          <button
            className={`events-filter-btn ${filter === 'paid' ? 'active' : ''}`}
            onClick={() => setFilter('paid')}
          >
            <i className="fa-solid fa-ticket"></i> Paid
          </button>
        </div>

        {/* Events Grid */}
        {filtered.length === 0 ? (
          <div className="events-empty">
            <i className="fa-solid fa-calendar-xmark"></i>
            <h3>No {filter !== 'all' ? filter : ''} events found</h3>
            <p>Check back later for upcoming events!</p>
          </div>
        ) : (
          <div className="events-grid">
            {filtered.map((event, index) => {
              const isPaid = event.event_type === 'paid';

              return (
                <div
                  className={`event-card ${isPaid ? 'event-card--paid' : 'event-card--free'}`}
                  key={event.id}
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  {/* Badge */}
                  <div className={`event-badge ${isPaid ? 'event-badge--paid' : 'event-badge--free'}`}>
                    <i className={`fa-solid ${isPaid ? 'fa-crown' : 'fa-gift'}`}></i>
                    {isPaid ? 'PAID' : 'FREE'}
                  </div>

                  {/* Image */}
                  <div className="event-card-image">
                    {event.image_path ? (
                      <img src={`http://localhost:3000${event.image_path}`} alt={event.title} />
                    ) : (
                      <div className="event-card-placeholder">
                        <i className="fa-solid fa-calendar-day"></i>
                      </div>
                    )}
                    {/* Category tag */}
                    <span className="event-card-category">
                      {event.category || 'General'}
                    </span>
                  </div>

                  {/* Body */}
                  <div className="event-card-body">
                    <h3 className="event-card-title">{event.title}</h3>
                    <p className="event-card-desc">
                      {event.description?.length > 100
                        ? event.description.slice(0, 100) + '…'
                        : event.description}
                    </p>

                    {/* Meta */}
                    <div className="event-card-meta">
                      <span className="event-card-date">
                        <i className="fa-regular fa-calendar"></i>
                        {formatDate(event.event_date)}
                      </span>
                      {event.event_date && (
                        <span className="event-card-time">
                          <i className="fa-regular fa-clock"></i>
                          {formatTime(event.event_date)}
                        </span>
                      )}
                    </div>

                    {/* Price (INR) */}
                    <div className="event-card-price-section">
                      {isPaid ? (
                        <div className="event-card-price">
                          <span className="price-inr-label">
                            <i className="fa-solid fa-indian-rupee-sign"></i> Ticket Price
                          </span>
                          <span className="price-amount">₹{event.price}</span>
                        </div>
                      ) : (
                        <div className="event-card-price event-card-price--free">
                          <span className="price-amount">Free Entry</span>
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="event-card-actions">
                      <Link to={`/event/${event.id}`} className="btn event-btn-details">
                        <i className="fa-solid fa-circle-info"></i> Details
                      </Link>
                      {isPaid ? (
                        <button className="btn event-btn-buy" onClick={() => setRegEvent(event)}>
                          <i className="fa-solid fa-bag-shopping"></i> Buy Ticket
                        </button>
                      ) : (
                        <button className="btn event-btn-register" onClick={() => setRegEvent(event)}>
                          <i className="fa-solid fa-user-plus"></i> Register
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Registration Modal */}
      {regEvent && (
        <EventRegistrationModal
          event={regEvent}
          onClose={() => setRegEvent(null)}
        />
      )}
    </div>
  );
}
