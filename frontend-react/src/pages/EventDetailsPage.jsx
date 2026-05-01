import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import EventRegistrationModal from '../components/EventRegistrationModal';
import './EventDetailsPage.css';

export default function EventDetailsPage() {
    const { id } = useParams();
    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showRegModal, setShowRegModal] = useState(false);

    useEffect(() => {
        fetch(`/api/events/${id}`)
            .then(res => {
                if (!res.ok) throw new Error('Failed to fetch event details');
                return res.json();
            })
            .then(data => {
                setEvent(data);
                setLoading(false);
            })
            .catch(err => {
                setError(err.message);
                setLoading(false);
            });
    }, [id]);

    if (loading) return (
        <div className="page-content">
            <div className="event-detail-loading">
                <i className="fa-solid fa-spinner fa-spin fa-3x"></i>
                <p>Loading event...</p>
            </div>
        </div>
    );

    if (error || !event) return (
        <div className="page-content">
            <div className="event-detail-error">
                <i className="fa-solid fa-triangle-exclamation"></i>
                <h2>{error || 'Event not found'}</h2>
                <Link to="/events" className="btn btn-primary">
                    <i className="fa-solid fa-arrow-left"></i> Back to Events
                </Link>
            </div>
        </div>
    );

    const isPaid = event.event_type === 'paid';

    const formatDate = (d) => {
        if (!d) return 'To Be Announced';
        return new Date(d).toLocaleDateString('en-IN', {
            weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
        });
    };

    const formatTime = (d) => {
        if (!d) return '';
        return new Date(d).toLocaleTimeString('en-IN', {
            hour: '2-digit', minute: '2-digit'
        });
    };

    return (
        <div className="page-content fade-in-up">
            <div className="event-detail">
                {/* Back Navigation */}
                <Link to="/events" className="event-detail-back">
                    <i className="fa-solid fa-arrow-left"></i> Back to Events
                </Link>

                {/* Hero Image */}
                {event.image_path && (
                    <div className="event-detail-hero">
                        <img src={`http://localhost:3000${event.image_path}`} alt={event.title} />
                        <div className="event-detail-hero-overlay">
                            <div className={`event-detail-badge ${isPaid ? 'badge--paid' : 'badge--free'}`}>
                                <i className={`fa-solid ${isPaid ? 'fa-crown' : 'fa-gift'}`}></i>
                                {isPaid ? 'PAID EVENT' : 'FREE EVENT'}
                            </div>
                        </div>
                    </div>
                )}

                {/* Main Content */}
                <div className="event-detail-content">
                    {/* Title & Meta */}
                    <div className="event-detail-header">
                        <h1>{event.title}</h1>
                        <div className="event-detail-meta-row">
                            <span className="event-detail-meta-item">
                                <i className="fa-regular fa-calendar"></i>
                                {formatDate(event.event_date)}
                            </span>
                            {event.event_date && (
                                <span className="event-detail-meta-item">
                                    <i className="fa-regular fa-clock"></i>
                                    {formatTime(event.event_date)}
                                </span>
                            )}
                            <span className="event-detail-meta-item">
                                <i className="fa-solid fa-tag"></i>
                                {event.category || 'General'}
                            </span>
                        </div>
                    </div>

                    {/* Two-column layout */}
                    <div className="event-detail-grid">
                        {/* Left: Description */}
                        <div className="event-detail-description">
                            <h3><i className="fa-solid fa-circle-info"></i> About this Event</h3>
                            <p>{event.description}</p>
                        </div>

                        {/* Right: Price / Actions Sidebar */}
                        <div className="event-detail-sidebar">
                            {/* Price Card */}
                            <div className={`event-detail-price-card ${isPaid ? 'price-card--paid' : 'price-card--free'}`}>
                                <div className="price-card-label">
                                    {isPaid ? 'Ticket Price' : 'Entry'}
                                </div>
                                <div className="price-card-amount">
                                    {isPaid ? (
                                        <span className="price-card-inr">
                                            <i className="fa-solid fa-indian-rupee-sign"></i>
                                            {event.price}
                                            <span className="price-card-currency-tag">INR</span>
                                        </span>
                                    ) : 'Free'}
                                </div>

                                {/* CTA Button */}
                                {isPaid ? (
                                    <button className="btn event-detail-cta event-detail-cta--buy" onClick={() => setShowRegModal(true)}>
                                        <i className="fa-solid fa-bag-shopping"></i> Buy Ticket
                                    </button>
                                ) : (
                                    <button className="btn event-detail-cta event-detail-cta--register" onClick={() => setShowRegModal(true)}>
                                        <i className="fa-solid fa-user-plus"></i> Register Now
                                    </button>
                                )}
                            </div>

                            {/* Rulebook Download */}
                            {event.rulebook_path && (
                                <a
                                    href={`http://localhost:3000${event.rulebook_path}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="btn event-detail-rulebook"
                                >
                                    <i className="fa-solid fa-file-pdf"></i> Download Rulebook
                                </a>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Registration Modal */}
            {showRegModal && (
                <EventRegistrationModal
                    event={event}
                    onClose={() => setShowRegModal(false)}
                />
            )}
        </div>
    );
}
