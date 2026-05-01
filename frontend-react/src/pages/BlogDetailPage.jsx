import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import './BlogDetailPage.css';

export default function BlogDetailPage() {
    const { id } = useParams();
    const [blog, setBlog] = useState(null);
    const [relatedBlogs, setRelatedBlogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetch(`/api/blogs/${id}`)
            .then(res => {
                if (!res.ok) throw new Error('Blog not found');
                return res.json();
            })
            .then(data => {
                setBlog(data);
                setLoading(false);
                // Fetch related blogs from same category
                if (data.category) {
                    fetch(`/api/blogs?category=${encodeURIComponent(data.category)}`)
                        .then(r => r.ok ? r.json() : [])
                        .then(all => setRelatedBlogs(all.filter(b => b.id !== data.id).slice(0, 3)))
                        .catch(() => {});
                }
            })
            .catch(err => {
                setError(err.message);
                setLoading(false);
            });
    }, [id]);

    if (loading) return (
        <div className="page-content">
            <div className="blog-detail-loading">
                <i className="fa-solid fa-spinner fa-spin fa-3x"></i>
                <p>Loading article...</p>
            </div>
        </div>
    );

    if (error || !blog) return (
        <div className="page-content">
            <div className="blog-detail-error">
                <i className="fa-solid fa-triangle-exclamation"></i>
                <h2>{error || 'Blog not found'}</h2>
                <Link to="/blog" className="btn btn-primary">
                    <i className="fa-solid fa-arrow-left"></i> Back to Blog
                </Link>
            </div>
        </div>
    );

    const formatDate = (d) => {
        if (!d) return '';
        return new Date(d).toLocaleDateString('en-IN', {
            weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
        });
    };

    const getReadTime = (content) => {
        if (!content) return '1 min read';
        const words = content.split(/\s+/).length;
        return Math.max(1, Math.ceil(words / 200)) + ' min read';
    };

    // Render content with paragraph breaks
    const renderContent = (text) => {
        if (!text) return null;
        return text.split('\n').map((para, i) => {
            if (!para.trim()) return <br key={i} />;
            return <p key={i}>{para}</p>;
        });
    };

    return (
        <div className="page-content fade-in-up">
            <article className="blog-detail">
                {/* Back */}
                <Link to="/blog" className="blog-detail-back">
                    <i className="fa-solid fa-arrow-left"></i> Back to Blog
                </Link>

                {/* Hero Image */}
                {blog.image_path && (
                    <div className="blog-detail-hero">
                        <img src={`http://localhost:3000${blog.image_path}`} alt={blog.title} />
                    </div>
                )}

                {/* Article Header */}
                <header className="blog-detail-header">
                    <div className="blog-detail-meta-top">
                        <span className="blog-detail-category">{blog.category}</span>
                        {blog.featured && (
                            <span className="blog-detail-featured">
                                <i className="fa-solid fa-star"></i> Featured
                            </span>
                        )}
                    </div>
                    <h1>{blog.title}</h1>
                    <div className="blog-detail-meta">
                        <span><i className="fa-solid fa-user-pen"></i> {blog.author}</span>
                        <span><i className="fa-regular fa-calendar"></i> {formatDate(blog.publish_date)}</span>
                        <span><i className="fa-solid fa-clock"></i> {getReadTime(blog.content)}</span>
                    </div>
                    {blog.tags?.length > 0 && (
                        <div className="blog-detail-tags">
                            {blog.tags.map(t => (
                                <span key={t} className="blog-tag">{t}</span>
                            ))}
                        </div>
                    )}
                </header>

                {/* Article Body */}
                <div className="blog-detail-body">
                    {renderContent(blog.content)}
                </div>

                {/* Author Card */}
                <div className="blog-detail-author-card">
                    <div className="author-avatar">
                        <i className="fa-solid fa-user-pen"></i>
                    </div>
                    <div>
                        <div className="author-name">{blog.author}</div>
                        <div className="author-label">AiMSA Content Writer</div>
                    </div>
                </div>

                {/* Related Articles */}
                {relatedBlogs.length > 0 && (
                    <div className="blog-detail-related">
                        <h3><i className="fa-solid fa-newspaper"></i> Related Articles</h3>
                        <div className="related-grid">
                            {relatedBlogs.map(rb => (
                                <Link to={`/blog/${rb.id}`} key={rb.id} className="related-card">
                                    <div className="related-card-image">
                                        {rb.image_path ? (
                                            <img src={`http://localhost:3000${rb.image_path}`} alt={rb.title} />
                                        ) : (
                                            <div className="related-card-placeholder">
                                                <i className="fa-solid fa-file-lines"></i>
                                            </div>
                                        )}
                                    </div>
                                    <div className="related-card-body">
                                        <h4>{rb.title}</h4>
                                        <span className="related-date">
                                            {new Date(rb.publish_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                                        </span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                )}
            </article>
        </div>
    );
}
