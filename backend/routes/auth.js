const express = require('express');
const bcrypt = require('bcryptjs');
const { User } = require('../database');
const router = express.Router();

function requirePresident(req, res, next) {
  if (!req.session.userId)
    return res.status(401).json({ error: 'Not authenticated' });
  if (req.session.userRole !== 'president')
    return res.status(403).json({ error: 'Only the President can perform this action' });
  next();
}

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ error: 'Email and password required' });

  const user = await User.findOne({ email });
  if (!user || !bcrypt.compareSync(password, user.password))
    return res.status(401).json({ error: 'Invalid credentials' });

  if (user.status !== 'active')
    return res.status(403).json({ error: 'Your account has been deactivated. Contact the President for access.' });

  req.session.userId = user._id; // Mongoose primary key is _id
  req.session.userName = user.name;
  req.session.userRole = user.role;
  res.json({ message: 'Login successful', name: user.name, role: user.role });
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => res.json({ message: 'Logged out' }));
});

router.get('/me', (req, res) => {
  if (!req.session.userId)
    return res.status(401).json({ error: 'Not authenticated' });
  res.json({
    id: req.session.userId,
    name: req.session.userName,
    role: req.session.userRole
  });
});

// member management
router.get('/members', requirePresident, async (req, res) => {
  try {
    const members = await User.find({ role: { $ne: 'president' } }).sort({ created_at: -1 }).select('-password');
    // Map _id to id so frontend still works without changes if it expected id (though usually it handles it)
    res.json(members.map(m => ({
      id: m._id, name: m.name, email: m.email, role: m.role, status: m.status, created_at: m.created_at
    })));
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/members', requirePresident, async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password)
    return res.status(400).json({ error: 'Name, email, and password are required' });

  try {
    const exists = await User.findOne({ email });
    if (exists) return res.status(409).json({ error: 'Email already registered' });

    const hash = bcrypt.hashSync(password, 10);
    const user = await User.create({ name, email, password: hash, role: 'club_member', status: 'active' });

    res.json({ message: 'Member added successfully', id: user._id });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Server error' });
  }
});

router.put('/members/:id/status', requirePresident, async (req, res) => {
  const { status } = req.body;
  if (!['active', 'deactivated'].includes(status))
    return res.status(400).json({ error: 'Status must be "active" or "deactivated"' });

  try {
    const member = await User.findById(req.params.id);
    if (!member) return res.status(404).json({ error: 'Member not found' });
    if (member.role === 'president')
      return res.status(403).json({ error: 'Cannot change president status' });

    member.status = status;
    await member.save();
    res.json({ message: `Member ${status === 'active' ? 'activated' : 'deactivated'} successfully` });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Server error' });
  }
});

router.delete('/members/:id', requirePresident, async (req, res) => {
  try {
    const member = await User.findById(req.params.id);
    if (!member) return res.status(404).json({ error: 'Member not found' });
    if (member.role === 'president')
      return res.status(403).json({ error: 'Cannot delete president account' });

    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'Member deleted successfully' });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Server error' });
  }
});

// ── Update President Account ─────────────────────────
router.get('/president', requirePresident, async (req, res) => {
  try {
    const president = await User.findById(req.session.userId).select('-password');
    if (!president) return res.status(404).json({ error: 'President not found' });
    res.json({ id: president._id, name: president.name, email: president.email });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Server error' });
  }
});

router.put('/president', requirePresident, async (req, res) => {
  const { name, email, currentPassword, newPassword } = req.body;

  try {
    const president = await User.findById(req.session.userId);
    if (!president) return res.status(404).json({ error: 'President not found' });

    // Verify current password before making any changes
    if (!currentPassword || !bcrypt.compareSync(currentPassword, president.password))
      return res.status(401).json({ error: 'Current password is incorrect' });

    // Check email conflict
    if (email && email !== president.email) {
      const exists = await User.findOne({ email });
      if (exists) return res.status(409).json({ error: 'Email already in use by another account' });
      president.email = email;
    }

    if (name && name.trim()) president.name = name.trim();

    // Update password if provided
    if (newPassword) {
      if (newPassword.length < 6)
        return res.status(400).json({ error: 'New password must be at least 6 characters' });
      president.password = bcrypt.hashSync(newPassword, 10);
    }

    await president.save();

    // Update session with new name
    req.session.userName = president.name;

    res.json({ message: 'President account updated successfully', name: president.name, email: president.email });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
