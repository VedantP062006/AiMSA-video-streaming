import { useState, useEffect } from 'react';
import './AddBlogModal.css';

const DEFAULT_CATEGORIES = ['Latest Trends', 'History', 'Events', 'Technology', 'Announcements'];

export default function AddBlogModal({ onClose, onBlogSaved, editBlog = null }) {
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [category, setCategory] = useState('Latest Trends');
    const [tags, setTags] = useState('');
    const [author, setAuthor] = useState('AiMSA Team');
    const [publishDate, setPublishDate] = useState('');
    const [featured, setFeatured] = useState(false);
    const [image, setImage] = useState(null);
    const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Fetch dynamic categories
    useEffect(() => {
        fetch('/api/blogs/categories')
            .then(r => r.ok ? r.json() : DEFAULT_CATEGORIES)
            .then(cats => setCategories(cats))
            .catch(() => {});
    }, []);

    // Pre-fill if editing
    useEffect(() => {
        if (editBlog) {
            setTitle(editBlog.title || '');
            setContent(editBlog.content || '');
            setCategory(editBlog.category || 'Latest Trends');
            setTags(editBlog.tags ? editBlog.tags.join(', ') : '');
            setAuthor(editBlog.author || 'AiMSA Team');
            setFeatured(editBlog.featured || false);
            if (editBlog.publish_date) {
                const d = new Date(editBlog.publish_date);
                const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000)
                    .toISOString().slice(0, 16);
                setPublishDate(local);
            }
        }
    }, [editBlog]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        if (!title.trim() || !content.trim()) {
            setError('Title and content are required');
            setLoading(false);
            return;
        }

        const formData = new FormData();
        formData.append('title', title.trim());
        formData.append('content', content.trim());
        formData.append('category', category);
        formData.append('tags', tags);
        formData.append('author', author.trim() || 'AiMSA Team');
        formData.append('featured', featured);
        if (publishDate) formData.append('publish_date', publishDate);
        if (image) formData.append('image', image);

        try {
            const url = editBlog
                ? `/api/blogs/${editBlog.id || editBlog._id}`
                : '/api/blogs';
            const method = editBlog ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method,
                credentials: 'include',
                body: formData
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || 'Failed to save blog');
            }

            onBlogSaved();
            onClose();
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const isEdit = !!editBlog;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content blog-modal" onClick={(e) => e.stopPropagation()}>
                <button className="modal-close" onClick={onClose}>
                    <i className="fa-solid fa-times"></i>
                </button>
                <h2>
                    <i className={`fa-solid ${isEdit ? 'fa-pen-to-square' : 'fa-file-pen'}`}></i>
                    {isEdit ? ' Edit Blog Post' : ' New Blog Post'}
                </h2>
                {error && <div className="error-alert">{error}</div>}

                <form onSubmit={handleSubmit} className="blog-form">
                    {/* Title */}
                    <div className="form-group">
                        <label><i className="fa-solid fa-heading"></i> Title *</label>
                        <input
                            type="text"
                            required
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="e.g. The Future of AI in Education"
                        />
                    </div>

                    {/* Content */}
                    <div className="form-group">
                        <label><i className="fa-solid fa-align-left"></i> Content *</label>
                        <textarea
                            required
                            rows="8"
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            placeholder="Write your blog post content here... Supports paragraphs and formatting."
                            className="blog-content-textarea"
                        ></textarea>
                    </div>

                    {/* Category + Author Row */}
                    <div className="form-row-two">
                        <div className="form-group">
                            <label><i className="fa-solid fa-folder"></i> Category</label>
                            <select value={category} onChange={(e) => setCategory(e.target.value)}>
                                {categories.map(c => (
                                    <option key={c} value={c}>{c}</option>
                                ))}
                            </select>
                        </div>
                        <div className="form-group">
                            <label><i className="fa-solid fa-user-pen"></i> Author</label>
                            <input
                                type="text"
                                value={author}
                                onChange={(e) => setAuthor(e.target.value)}
                                placeholder="Author name"
                            />
                        </div>
                    </div>

                    {/* Tags + Date Row */}
                    <div className="form-row-two">
                        <div className="form-group">
                            <label><i className="fa-solid fa-tags"></i> Tags (comma-separated)</label>
                            <input
                                type="text"
                                value={tags}
                                onChange={(e) => setTags(e.target.value)}
                                placeholder="AI, Machine Learning, PCCOE"
                            />
                        </div>
                        <div className="form-group">
                            <label><i className="fa-regular fa-calendar"></i> Publish Date</label>
                            <input
                                type="datetime-local"
                                value={publishDate}
                                onChange={(e) => setPublishDate(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Featured Toggle */}
                    <div className="form-group">
                        <label className="blog-featured-toggle">
                            <input
                                type="checkbox"
                                checked={featured}
                                onChange={(e) => setFeatured(e.target.checked)}
                            />
                            <span className="featured-checkmark"></span>
                            <i className="fa-solid fa-star"></i> Mark as Featured Post
                        </label>
                    </div>

                    {/* Image Upload */}
                    <div className="form-group file-group">
                        <label>
                            <i className="fa-solid fa-image"></i> Featured Image
                            {isEdit && ' (leave empty to keep current)'}
                        </label>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => setImage(e.target.files[0])}
                        />
                    </div>

                    <button type="submit" className="btn btn-primary modal-submit-btn" disabled={loading}>
                        {loading ? (
                            <><i className="fa-solid fa-spinner fa-spin"></i> {isEdit ? 'Updating...' : 'Publishing...'}</>
                        ) : (
                            <><i className={`fa-solid ${isEdit ? 'fa-check' : 'fa-paper-plane'}`}></i> {isEdit ? 'Update Post' : 'Publish Post'}</>
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
}
