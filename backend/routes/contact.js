const express = require('express');
const { Message } = require('../database');
const router = express.Router();

function requireClubMember(req, res, next) {
    if (!req.session.userId) return res.status(401).json({ error: 'Login required' });
    if (!['club_member', 'president'].includes(req.session.userRole))
        return res.status(403).json({ error: 'Only club members can view messages' });
    next();
}

// GET /api/contact
router.get('/', requireClubMember, async (req, res) => {
    try {
        const messages = await Message.find().sort({ created_at: -1 });
        res.json(messages);
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'Server error while fetching messages' });
    }
});

// POST /api/contact
router.post('/', async (req, res) => {
    const { name, email, subject, message } = req.body;

    if (!name?.trim() || !email?.trim() || !message?.trim())
        return res.status(400).json({ error: 'Name, email, and message are required' });

    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRe.test(email))
        return res.status(400).json({ error: 'Invalid email address' });

    try {
        await Message.create({
            name: name.trim(),
            email: email.trim(),
            subject: subject?.trim() || '',
            message: message.trim()
        });
        res.json({ message: 'Your message has been sent successfully!' });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
