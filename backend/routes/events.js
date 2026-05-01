const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { Event, EventRegistration } = require('../database');
const router = express.Router();

// ── File upload config ───────────────────────────────────
const eventStorage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, path.join(__dirname, '..', 'uploads')),
    filename: (req, file, cb) => {
        const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, unique + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: eventStorage,
    limits: { fileSize: 100 * 1024 * 1024 } // 100 MB max
});

const eventUploadFields = upload.fields([
    { name: 'image', maxCount: 1 },
    { name: 'rulebook', maxCount: 1 }
]);

// ── Auth middleware ──────────────────────────────────────
function requirePresident(req, res, next) {
    if (!req.session.userId)
        return res.status(401).json({ error: 'Login required' });
    if (req.session.userRole !== 'president')
        return res.status(403).json({ error: 'Only the President can manage events' });
    next();
}

// ── Helper: remove uploaded file safely ─────────────────
function removeFile(filePath) {
    if (!filePath) return;
    const full = path.join(__dirname, '..', filePath);
    fs.unlink(full, () => {}); // ignore errors
}

// ── GET /api/events — Fetch all events ──────────────────
// Optional query: ?type=paid | ?type=free
router.get('/', async (req, res) => {
    try {
        const filter = {};
        if (req.query.type === 'paid') filter.event_type = 'paid';
        else if (req.query.type === 'free') filter.event_type = 'free';

        const events = await Event.find(filter).sort({ event_date: -1, created_at: -1 });
        res.json(events.map(e => ({ ...e.toObject(), id: e._id })));
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// ── GET /api/events/:id — Fetch single event ───────────
router.get('/:id', async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);
        if (!event) return res.status(404).json({ error: 'Event not found' });
        res.json({ ...event.toObject(), id: event._id });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'Server error' });
    }
});

// ── POST /api/events — Create new event (admin only) ───
router.post('/', requirePresident, (req, res, next) => {
    eventUploadFields(req, res, function (err) {
        if (err) return res.status(400).json({ error: err.message });
        next();
    });
}, async (req, res) => {
    try {
        const { title, description, price, event_type, category, event_date } = req.body;
        if (!title || !description)
            return res.status(400).json({ error: 'Title and description are required' });

        const imageFile = req.files?.image?.[0];
        const rulebookFile = req.files?.rulebook?.[0];

        const image_path = imageFile ? '/uploads/' + imageFile.filename : null;
        const rulebook_path = rulebookFile ? '/uploads/' + rulebookFile.filename : null;

        const newEvent = await Event.create({
            title,
            description,
            image_path,
            rulebook_path,
            price: event_type === 'paid' ? (parseFloat(price) || 0) : 0,
            currency: 'INR',
            event_type: event_type || 'free',
            category: category || 'General',
            event_date: event_date ? new Date(event_date) : null
        });

        res.json({ message: 'Event created successfully', id: newEvent._id });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'Server error: ' + e.message });
    }
});

// ── PUT /api/events/:id — Update event (admin only) ────
router.put('/:id', requirePresident, (req, res, next) => {
    eventUploadFields(req, res, function (err) {
        if (err) return res.status(400).json({ error: err.message });
        next();
    });
}, async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);
        if (!event) return res.status(404).json({ error: 'Event not found' });

        const { title, description, price, event_type, category, event_date } = req.body;

        if (title) event.title = title;
        if (description) event.description = description;
        if (event_type) {
            event.event_type = event_type;
            event.price = event_type === 'paid' ? (parseFloat(price) || 0) : 0;
        }
        if (category) event.category = category;
        if (event_date) event.event_date = new Date(event_date);

        // Replace image if new one uploaded
        const imageFile = req.files?.image?.[0];
        if (imageFile) {
            removeFile(event.image_path);
            event.image_path = '/uploads/' + imageFile.filename;
        }

        // Replace rulebook if new one uploaded
        const rulebookFile = req.files?.rulebook?.[0];
        if (rulebookFile) {
            removeFile(event.rulebook_path);
            event.rulebook_path = '/uploads/' + rulebookFile.filename;
        }

        await event.save();
        res.json({ message: 'Event updated successfully', id: event._id });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'Server error: ' + e.message });
    }
});

// ── POST /api/events/:id/register — Public event registration ──
router.post('/:id/register', async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);
        if (!event) return res.status(404).json({ error: 'Event not found' });

        const { name, email, phone, notes } = req.body;
        if (!name || !name.trim()) return res.status(400).json({ error: 'Name is required' });
        if (!email || !email.trim()) return res.status(400).json({ error: 'Email is required' });
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email.trim())) return res.status(400).json({ error: 'Invalid email format' });

        // Check for duplicate registration
        const existing = await EventRegistration.findOne({ event_id: req.params.id, email: email.trim().toLowerCase() });
        if (existing) return res.status(409).json({ error: 'You have already registered for this event' });

        const registration = await EventRegistration.create({
            event_id: event._id,
            event_title: event.title,
            name: name.trim(),
            email: email.trim().toLowerCase(),
            phone: phone ? phone.trim() : '',
            notes: notes ? notes.trim() : ''
        });

        res.json({ message: 'Registration successful!', id: registration._id });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'Server error: ' + e.message });
    }
});

// ── GET /api/events/registrations — All registrations (admin only) ──
router.get('/all/registrations', requirePresident, async (req, res) => {
    try {
        const regs = await EventRegistration.find().sort({ registered_at: -1 });
        res.json(regs.map(r => ({ ...r.toObject(), id: r._id })));
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'Server error' });
    }
});

// ── PUT /api/events/registrations/:id/payment — Update payment status (admin only) ──
router.put('/registrations/:id/payment', requirePresident, async (req, res) => {
    try {
        const { payment_status } = req.body;
        if (!['pending', 'paid', 'waived'].includes(payment_status)) {
            return res.status(400).json({ error: 'Invalid payment status. Must be pending, paid, or waived.' });
        }

        const reg = await EventRegistration.findById(req.params.id);
        if (!reg) return res.status(404).json({ error: 'Registration not found' });

        reg.payment_status = payment_status;
        await reg.save();

        res.json({ message: 'Payment status updated', id: reg._id, payment_status: reg.payment_status });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'Server error: ' + e.message });
    }
});

// ── DELETE /api/events/:id — Delete event (admin only) ──
router.delete('/:id', requirePresident, async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);
        if (!event) return res.status(404).json({ error: 'Event not found' });

        // Clean up files
        removeFile(event.image_path);
        removeFile(event.rulebook_path);

        await Event.findByIdAndDelete(req.params.id);
        res.json({ message: 'Event deleted successfully' });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'Server error: ' + e.message });
    }
});

module.exports = router;
