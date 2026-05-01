import { useState, useEffect } from 'react';
import './AddEventModal.css';

const CATEGORIES = ['General', 'Workshop', 'Hackathon', 'Seminar', 'Competition', 'Webinar', 'Meetup'];

export default function AddEventModal({ onClose, onEventAdded, editEvent = null }) {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [eventType, setEventType] = useState('free');
    const [price, setPrice] = useState('');
    const [category, setCategory] = useState('General');
    const [eventDate, setEventDate] = useState('');
    const [image, setImage] = useState(null);
    const [rulebook, setRulebook] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Pre-fill if editing
    useEffect(() => {
        if (editEvent) {
            setTitle(editEvent.title || '');
            setDescription(editEvent.description || '');
            setEventType(editEvent.event_type || 'free');
            setPrice(editEvent.price?.toString() || '');
            setCategory(editEvent.category || 'General');
            if (editEvent.event_date) {
                // Format for datetime-local input
                const d = new Date(editEvent.event_date);
                const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000)
                    .toISOString().slice(0, 16);
                setEventDate(local);
            }
        }
    }, [editEvent]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        if (!title.trim() || !description.trim()) {
            setError('Title and description are required');
            setLoading(false);
            return;
        }

        if (eventType === 'paid' && (!price || parseFloat(price) <= 0)) {
            setError('Please enter a valid price for paid events');
            setLoading(false);
            return;
        }

        const formData = new FormData();
        formData.append('title', title.trim());
        formData.append('description', description.trim());
        formData.append('event_type', eventType);
        formData.append('price', eventType === 'paid' ? price : '0');
        formData.append('category', category);
        if (eventDate) formData.append('event_date', eventDate);
        if (image) formData.append('image', image);
        if (rulebook) formData.append('rulebook', rulebook);

        try {
            const url = editEvent
                ? `/api/events/${editEvent.id || editEvent._id}`
                : '/api/events';
            const method = editEvent ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method,
                credentials: 'include',
                body: formData
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || 'Failed to save event');
            }

            onEventAdded();
            onClose();
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const isEdit = !!editEvent;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content event-modal" onClick={(e) => e.stopPropagation()}>
                <button className="modal-close" onClick={onClose}>
                    <i className="fa-solid fa-times"></i>
                </button>
                <h2>
                    <i className={`fa-solid ${isEdit ? 'fa-pen-to-square' : 'fa-calendar-plus'}`}></i>
                    {isEdit ? ' Edit Event' : ' Add New Event'}
                </h2>
                {error && <div className="error-alert">{error}</div>}

                <form onSubmit={handleSubmit} className="add-event-form">
                    {/* Title */}
                    <div className="form-group">
                        <label>Event Title *</label>
                        <input
                            type="text"
                            required
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="e.g. AI Workshop 2026"
                        />
                    </div>

                    {/* Description */}
                    <div className="form-group">
                        <label>Description *</label>
                        <textarea
                            required
                            rows="4"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Event details, schedule, etc."
                        ></textarea>
                    </div>

                    {/* Event Type Toggle */}
                    <div className="form-group">
                        <label>Event Type</label>
                        <div className="event-type-toggle">
                            <button
                                type="button"
                                className={`type-btn ${eventType === 'free' ? 'type-btn--active-free' : ''}`}
                                onClick={() => setEventType('free')}
                            >
                                <i className="fa-solid fa-gift"></i> Free
                            </button>
                            <button
                                type="button"
                                className={`type-btn ${eventType === 'paid' ? 'type-btn--active-paid' : ''}`}
                                onClick={() => setEventType('paid')}
                            >
                                <i className="fa-solid fa-ticket"></i> Paid
                            </button>
                        </div>
                    </div>

                    {/* Price (paid only) */}
                    {eventType === 'paid' && (
                        <div className="form-group price-group">
                            <label>Price (₹ INR) *</label>
                            <div className="price-input-wrap">
                                <span className="price-symbol">₹</span>
                                <input
                                    type="number"
                                    min="1"
                                    step="1"
                                    value={price}
                                    onChange={(e) => setPrice(e.target.value)}
                                    placeholder="500"
                                    required
                                />
                            </div>
                        </div>
                    )}

                    {/* Category + Date Row */}
                    <div className="form-row-two">
                        <div className="form-group">
                            <label>Category</label>
                            <select value={category} onChange={(e) => setCategory(e.target.value)}>
                                {CATEGORIES.map(c => (
                                    <option key={c} value={c}>{c}</option>
                                ))}
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Event Date & Time</label>
                            <input
                                type="datetime-local"
                                value={eventDate}
                                onChange={(e) => setEventDate(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* File uploads */}
                    <div className="form-group file-group">
                        <label>
                            <i className="fa-solid fa-image"></i> Event Image
                            {isEdit && ' (leave empty to keep current)'}
                        </label>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => setImage(e.target.files[0])}
                        />
                    </div>
                    <div className="form-group file-group">
                        <label>
                            <i className="fa-solid fa-file-pdf"></i> Rulebook (PDF/DOCX)
                        </label>
                        <input
                            type="file"
                            accept=".pdf,.doc,.docx"
                            onChange={(e) => setRulebook(e.target.files[0])}
                        />
                    </div>

                    <button type="submit" className="btn btn-primary modal-submit-btn" disabled={loading}>
                        {loading ? (
                            <><i className="fa-solid fa-spinner fa-spin"></i> {isEdit ? 'Updating...' : 'Creating...'}</>
                        ) : (
                            <><i className={`fa-solid ${isEdit ? 'fa-check' : 'fa-plus'}`}></i> {isEdit ? 'Update Event' : 'Create Event'}</>
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
}
