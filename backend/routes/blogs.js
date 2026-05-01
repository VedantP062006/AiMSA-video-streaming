const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { Blog } = require('../database');
const router = express.Router();

// ── File upload config ───────────────────────────────────
const blogStorage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, path.join(__dirname, '..', 'uploads')),
    filename: (req, file, cb) => {
        const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, 'blog-' + unique + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: blogStorage,
    limits: { fileSize: 10 * 1024 * 1024 } // 10 MB max for images
});

// ── Auth middleware ──────────────────────────────────────
function requirePresident(req, res, next) {
    if (!req.session.userId)
        return res.status(401).json({ error: 'Login required' });
    if (req.session.userRole !== 'president')
        return res.status(403).json({ error: 'Only the President can manage blogs' });
    next();
}

// ── Helper: remove uploaded file safely ─────────────────
function removeFile(filePath) {
    if (!filePath) return;
    const full = path.join(__dirname, '..', filePath);
    fs.unlink(full, () => {});
}

// ── GET /api/blogs — Fetch all blogs ────────────────────
// Query params: ?category=Latest+Trends  ?search=keyword  ?sort=oldest
router.get('/', async (req, res) => {
    try {
        const filter = {};

        // Category filter
        if (req.query.category && req.query.category !== 'All') {
            filter.category = req.query.category;
        }

        // Search filter (title or content)
        if (req.query.search) {
            const regex = new RegExp(req.query.search, 'i');
            filter.$or = [{ title: regex }, { content: regex }, { tags: regex }];
        }

        // Sort order
        let sortObj = { publish_date: -1 }; // default: latest first
        if (req.query.sort === 'oldest') sortObj = { publish_date: 1 };

        const blogs = await Blog.find(filter).sort(sortObj);
        res.json(blogs.map(b => ({ ...b.toObject(), id: b._id })));
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// ── GET /api/blogs/categories — Get distinct categories ─
router.get('/categories', async (req, res) => {
    try {
        const cats = await Blog.distinct('category');
        // Always include default categories
        const defaults = ['Latest Trends', 'History', 'Events', 'Technology', 'Announcements'];
        const merged = [...new Set([...defaults, ...cats])];
        res.json(merged);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// ── GET /api/blogs/:id — Fetch single blog ──────────────
router.get('/:id', async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id);
        if (!blog) return res.status(404).json({ error: 'Blog not found' });
        res.json({ ...blog.toObject(), id: blog._id });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'Server error' });
    }
});

// ── POST /api/blogs — Create new blog (admin only) ──────
router.post('/', requirePresident, upload.single('image'), async (req, res) => {
    try {
        const { title, content, category, tags, author, publish_date, featured } = req.body;
        if (!title || !content)
            return res.status(400).json({ error: 'Title and content are required' });

        const image_path = req.file ? '/uploads/' + req.file.filename : null;

        // Parse tags from comma-separated string
        const parsedTags = tags ? tags.split(',').map(t => t.trim()).filter(Boolean) : [];

        const newBlog = await Blog.create({
            title,
            content,
            image_path,
            category: category || 'Latest Trends',
            tags: parsedTags,
            author: author || 'AiMSA Team',
            featured: featured === 'true' || featured === true,
            publish_date: publish_date ? new Date(publish_date) : new Date()
        });

        res.json({ message: 'Blog created successfully', id: newBlog._id });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'Server error: ' + e.message });
    }
});

// ── PUT /api/blogs/:id — Update blog (admin only) ───────
router.put('/:id', requirePresident, upload.single('image'), async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id);
        if (!blog) return res.status(404).json({ error: 'Blog not found' });

        const { title, content, category, tags, author, publish_date, featured } = req.body;

        if (title) blog.title = title;
        if (content) blog.content = content;
        if (category) blog.category = category;
        if (author) blog.author = author;
        if (publish_date) blog.publish_date = new Date(publish_date);
        if (featured !== undefined) blog.featured = featured === 'true' || featured === true;

        if (tags !== undefined) {
            blog.tags = tags ? tags.split(',').map(t => t.trim()).filter(Boolean) : [];
        }

        // Replace image if new one uploaded
        if (req.file) {
            removeFile(blog.image_path);
            blog.image_path = '/uploads/' + req.file.filename;
        }

        await blog.save();
        res.json({ message: 'Blog updated successfully', id: blog._id });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'Server error: ' + e.message });
    }
});

// ── DELETE /api/blogs/:id — Delete blog (admin only) ────
router.delete('/:id', requirePresident, async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id);
        if (!blog) return res.status(404).json({ error: 'Blog not found' });

        removeFile(blog.image_path);
        await Blog.findByIdAndDelete(req.params.id);
        res.json({ message: 'Blog deleted successfully' });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'Server error: ' + e.message });
    }
});

module.exports = router;
