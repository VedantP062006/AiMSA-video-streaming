const express = require('express');
const multer = require('multer');
const path = require('path');
const { Video } = require('../database');
const router = express.Router();

// ── Multer config ─────────────────────────────────────
const videoStorage = multer.diskStorage({
    destination: (req, file, cb) =>
        cb(null, path.join(__dirname, '..', file.fieldname === 'thumbnail' ? 'thumbnails' : 'uploads')),
    filename: (req, file, cb) => {
        const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, unique + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: videoStorage,
    limits: { fileSize: 2 * 1024 * 1024 * 1024 }, // 2 GB
    fileFilter: (req, file, cb) => {
        if (file.fieldname === 'video') {
            const ok = /video\/(mp4|webm|ogg|quicktime|x-matroska)/.test(file.mimetype);
            ok ? cb(null, true) : cb(new Error('Only video files allowed'));
        } else {
            cb(null, true); 
        }
    }
});

// Auth guards
function requireAuth(req, res, next) {
    if (!req.session.userId)
        return res.status(401).json({ error: 'Login required to upload videos' });
    next();
}

function requireClubMember(req, res, next) {
    if (!req.session.userId)
        return res.status(401).json({ error: 'Login required' });
    if (!['club_member', 'president'].includes(req.session.userRole))
        return res.status(403).json({ error: 'Only AiMSA Club Members can upload videos. Students have view-only access.' });
    next();
}

router.get('/', async (req, res) => {
    try {
        const { search = '', category = '', sort = 'latest' } = req.query;
        let query = {};

        if (search) {
            const regex = new RegExp(search, 'i');
            query.$or = [{ title: regex }, { description: regex }, { uploader_name: regex }];
        }
        if (category && category !== 'All') {
            query.category = category;
        }
        
        const sortOptions = sort === 'popular' ? { views: -1 } : { created_at: -1 };

        const rows = await Video.find(query).sort(sortOptions);
        // map _id to id
        res.json(rows.map(v => ({ ...v.toObject(), id: v._id })));
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'Server error' });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const video = await Video.findById(req.params.id);
        if (!video) return res.status(404).json({ error: 'Video not found' });

        // Increment view count
        video.views += 1;
        await video.save();

        // Fetch related videos (same category, different id)
        const related = await Video.find({ category: video.category, _id: { $ne: video._id } })
            .sort({ created_at: -1 })
            .limit(5);

        // map _id to id for backwards compatibility
        const videoData = { ...video.toObject(), id: video._id };
        const relatedData = related.map(v => ({ ...v.toObject(), id: v._id }));

        res.json({ video: videoData, related: relatedData });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'Server error' });
    }
});

const videoUploadFields = upload.fields([
    { name: 'video', maxCount: 1 },
    { name: 'thumbnail', maxCount: 1 }
]);

router.post('/upload', requireClubMember, (req, res, next) => {
    videoUploadFields(req, res, function (err) {
        if (err) {
            return res.status(400).json({ error: err.message });
        }
        next();
    });
}, async (req, res) => {
    try {
        const { title, description, category } = req.body;
        if (!title || !req.files?.video)
            return res.status(400).json({ error: 'Title and video file required' });

        const videoFile = req.files.video[0];
        const thumbFile = req.files.thumbnail?.[0];
        const videoPath = '/uploads/' + videoFile.filename;
        const thumbnailPath = thumbFile ? '/thumbnails/' + thumbFile.filename : null;

        const newVideo = await Video.create({
            title,
            description: description || '',
            category: category || 'General',
            thumbnail: thumbnailPath,
            video_path: videoPath,
            uploaded_by: req.session.userId, // Requires valid mongoose ID string or ObjectID
            uploader_name: req.session.userName
        });

        res.json({ message: 'Video uploaded successfully', id: newVideo._id });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'Server error: ' + e.message });
    }
});

// ── DELETE /api/videos/:id — Delete video (uploader or president) ──
router.delete('/:id', requireAuth, async (req, res) => {
    const fs = require('fs');
    try {
        const video = await Video.findById(req.params.id);
        if (!video) return res.status(404).json({ error: 'Video not found' });

        // Only the uploader or a president can delete
        const isPresident = req.session.userRole === 'president';
        const isUploader = String(video.uploaded_by) === String(req.session.userId);
        if (!isPresident && !isUploader) {
            return res.status(403).json({ error: 'You can only delete your own videos' });
        }

        // Delete video file
        if (video.video_path) {
            const vPath = path.join(__dirname, '..', video.video_path);
            fs.unlink(vPath, () => {});
        }
        // Delete thumbnail file
        if (video.thumbnail) {
            const tPath = path.join(__dirname, '..', video.thumbnail);
            fs.unlink(tPath, () => {});
        }

        await Video.findByIdAndDelete(req.params.id);
        res.json({ message: 'Video deleted successfully' });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'Server error: ' + e.message });
    }
});

module.exports = router;

