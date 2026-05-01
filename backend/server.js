const express = require('express');
const session = require('express-session');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const authRouter = require('./routes/auth');
const videosRouter = require('./routes/videos');
const contactRouter = require('./routes/contact');
const feedbackRouter = require('./routes/feedback');
const eventsRouter = require('./routes/events');
const blogsRouter = require('./routes/blogs');

const app = express();
const PORT = 3000;

// ── Ensure upload dirs exist ──────────────────────────
['uploads', 'thumbnails'].forEach(d => {
    const p = path.join(__dirname, d);
    if (!fs.existsSync(p)) fs.mkdirSync(p, { recursive: true });
});

// ── Middleware ────────────────────────────────────────
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({
    secret: 'aimsa-secret-key-pccoe-2024',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 24 * 60 * 60 * 1000 } // 1 day
}));

// ── Static files ──────────────────────────────────────
const FRONTEND = path.join(__dirname, '..', 'frontend-react', 'dist');
app.use(express.static(FRONTEND));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/thumbnails', express.static(path.join(__dirname, 'thumbnails')));

// ── API Routes ────────────────────────────────────────
app.use('/api/auth', authRouter);
app.use('/api/videos', videosRouter);
app.use('/api/contact', contactRouter);
app.use('/api/feedback', feedbackRouter);
app.use('/api/events', eventsRouter);
app.use('/api/blogs', blogsRouter);

// ── Catch-all → React index.html (for client-side routing) ──
app.get('*', (req, res) => {
    res.sendFile(path.join(FRONTEND, 'index.html'));
});

// ── Start ─────────────────────────────────────────────
app.listen(PORT, () => {
    console.log(`\n🎬  AiMSA Video Streaming Platform`);
    console.log(`🚀  Server running at http://localhost:${PORT}\n`);
});
