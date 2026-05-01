const express = require('express');
const { Feedback, Video } = require('../database');
const router = express.Router();

// ── GET /api/feedback/:videoId ─────────────────────
router.get('/:videoId', async (req, res) => {
    try {
        const rows = await Feedback.find({ video_id: req.params.videoId })
            .sort({ created_at: -1 });
        res.json(rows);
    } catch (e) {
        console.error('Feedback GET error:', e);
        res.status(500).json({ error: 'Server error' });
    }
});

// ── POST /api/feedback/:videoId ────────────────────
router.post('/:videoId', async (req, res) => {
    const { comment, rating = 5, name } = req.body;
    if (!comment?.trim())
        return res.status(400).json({ error: 'Comment is required' });

    const ratingNum = Math.min(5, Math.max(1, parseInt(rating) || 5));

    // Use session if logged in, else use provided name or default to 'Student'
    const userId = req.session.userId || null;
    let userName = req.session.userName;
    let userRole = req.session.userRole;

    if (!userId) {
        userName = name?.trim() || 'Student';
        userRole = 'student';
    }

    try {
        const video = await Video.findById(req.params.videoId);
        if (!video) return res.status(404).json({ error: 'Video not found' });

        await Feedback.create({
            video_id: req.params.videoId,
            user_id: userId,
            user_name: userName,
            user_role: userRole,
            rating: ratingNum,
            comment: comment.trim()
        });
        res.json({ message: 'Feedback submitted!' });
    } catch (e) {
        console.error('Feedback POST error:', e);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
