import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './BlogPage.css';

const ITEMS_PER_PAGE = 9;

export default function BlogPage() {
  const { user } = useAuth();
  const [blogs, setBlogs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState('latest');
  const [page, setPage] = useState(1);

  // Fetch blogs
  const fetchBlogs = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (activeCategory !== 'All') params.set('category', activeCategory);
    if (searchQuery.trim()) params.set('search', searchQuery.trim());
    if (sortOrder === 'oldest') params.set('sort', 'oldest');

    fetch(`/api/blogs?${params}`)
      .then(r => r.ok ? r.json() : [])
      .then(data => {
        setBlogs(data);
        setLoading(false);
        setPage(1);
      })
      .catch(() => setLoading(false));
  }, [activeCategory, searchQuery, sortOrder]);

  useEffect(() => { fetchBlogs(); }, [fetchBlogs]);

  // Fetch categories
  useEffect(() => {
    fetch('/api/blogs/categories')
      .then(r => r.ok ? r.json() : [])
      .then(cats => setCategories(['All', ...cats]))
      .catch(() => setCategories(['All', 'Latest Trends', 'History', 'Events']));
  }, []);

  // Pagination
  const totalPages = Math.ceil(blogs.length / ITEMS_PER_PAGE);
  const paginatedBlogs = blogs.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  // Featured blog (first featured blog or first blog overall)
  const featuredBlog = blogs.find(b => b.featured) || (blogs.length > 0 ? blogs[0] : null);
  const regularBlogs = paginatedBlogs.filter(b => featuredBlog ? b.id !== featuredBlog.id : true);

  const formatDate = (d) => {
    if (!d) return '';
    return new Date(d).toLocaleDateString('en-IN', {
      day: 'numeric', month: 'short', year: 'numeric'
    });
  };

  const getReadTime = (content) => {
    if (!content) return '1 min';
    const words = content.split(/\s+/).length;
    return Math.max(1, Math.ceil(words / 200)) + ' min read';
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchBlogs();
  };

  return (
    <div className="page-content fade-in-up">
      <div className="blog-page">
        {/* Header */}
        <div className="blog-page-header">
          <div className="blog-page-header-text">
            <h1><i className="fa-solid fa-newspaper"></i> Blog</h1>
            <p>Articles, updates, and insights from the AiMSA community</p>
          </div>
          <div className="blog-page-header-stats">
            <span><strong>{blogs.length}</strong> articles</span>
          </div>
        </div>

        {/* Search + Sort Bar */}
        <div className="blog-toolbar">
          <form className="blog-search" onSubmit={handleSearch}>
            <i className="fa-solid fa-magnifying-glass"></i>
            <input
              type="text"
              placeholder="Search articles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </form>
          <select
            className="blog-sort"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
          >
            <option value="latest">🕐 Latest First</option>
            <option value="oldest">📅 Oldest First</option>
          </select>
        </div>

        {/* Category Filter Tabs */}
        <div className="blog-categories">
          {categories.map(cat => (
            <button
              key={cat}
              className={`blog-cat-btn ${activeCategory === cat ? 'blog-cat-btn--active' : ''}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="blog-loading">
            <i className="fa-solid fa-spinner fa-spin fa-3x"></i>
            <p>Loading articles...</p>
          </div>
        ) : blogs.length === 0 ? (
          <div className="blog-empty">
            <i className="fa-solid fa-newspaper"></i>
            <h3>No articles found</h3>
            <p>{searchQuery ? `No results for "${searchQuery}"` : 'Check back later for new content!'}</p>
          </div>
        ) : (
          <>
            {/* Featured Blog (only on first page) */}
            {page === 1 && featuredBlog && (
              <Link to={`/blog/${featuredBlog.id}`} className="blog-featured-card">
                <div className="blog-featured-image">
                  {featuredBlog.image_path ? (
                    <img src={`http://localhost:3000${featuredBlog.image_path}`} alt={featuredBlog.title} />
                  ) : (
                    <div className="blog-featured-placeholder">
                      <i className="fa-solid fa-newspaper"></i>
                    </div>
                  )}
                  {featuredBlog.featured && (
                    <span className="blog-featured-badge">
                      <i className="fa-solid fa-star"></i> Featured
                    </span>
                  )}
                </div>
                <div className="blog-featured-body">
                  <span className="blog-card-category">{featuredBlog.category}</span>
                  <h2>{featuredBlog.title}</h2>
                  <p className="blog-featured-summary">
                    {featuredBlog.content?.length > 200
                      ? featuredBlog.content.slice(0, 200) + '…'
                      : featuredBlog.content}
                  </p>
                  <div className="blog-card-meta">
                    <span><i className="fa-solid fa-user-pen"></i> {featuredBlog.author}</span>
                    <span><i className="fa-regular fa-calendar"></i> {formatDate(featuredBlog.publish_date)}</span>
                    <span><i className="fa-solid fa-clock"></i> {getReadTime(featuredBlog.content)}</span>
                  </div>
                  {featuredBlog.tags?.length > 0 && (
                    <div className="blog-card-tags">
                      {featuredBlog.tags.slice(0, 3).map(t => (
                        <span key={t} className="blog-tag">{t}</span>
                      ))}
                    </div>
                  )}
                </div>
              </Link>
            )}

            {/* Blog Grid */}
            <div className="blog-grid">
              {regularBlogs.map((blog, index) => (
                <Link
                  to={`/blog/${blog.id}`}
                  className="blog-card"
                  key={blog.id}
                  style={{ animationDelay: `${index * 0.04}s` }}
                >
                  <div className="blog-card-image">
                    {blog.image_path ? (
                      <img src={`http://localhost:3000${blog.image_path}`} alt={blog.title} />
                    ) : (
                      <div className="blog-card-placeholder">
                        <i className="fa-solid fa-file-lines"></i>
                      </div>
                    )}
                    <span className="blog-card-category-badge">{blog.category}</span>
                  </div>
                  <div className="blog-card-body">
                    <h3 className="blog-card-title">{blog.title}</h3>
                    <p className="blog-card-summary">
                      {blog.content?.length > 120
                        ? blog.content.slice(0, 120) + '…'
                        : blog.content}
                    </p>
                    <div className="blog-card-meta">
                      <span><i className="fa-solid fa-user-pen"></i> {blog.author}</span>
                      <span><i className="fa-regular fa-calendar"></i> {formatDate(blog.publish_date)}</span>
                    </div>
                    {blog.tags?.length > 0 && (
                      <div className="blog-card-tags">
                        {blog.tags.slice(0, 2).map(t => (
                          <span key={t} className="blog-tag">{t}</span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="blog-card-footer">
                    <span className="blog-read-more">
                      Read More <i className="fa-solid fa-arrow-right"></i>
                    </span>
                    <span className="blog-read-time">{getReadTime(blog.content)}</span>
                  </div>
                </Link>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="blog-pagination">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage(p => p - 1)}
                  className="blog-page-btn"
                >
                  <i className="fa-solid fa-chevron-left"></i> Prev
                </button>
                <div className="blog-page-nums">
                  {Array.from({ length: totalPages }, (_, i) => (
                    <button
                      key={i + 1}
                      className={`blog-page-num ${page === i + 1 ? 'blog-page-num--active' : ''}`}
                      onClick={() => setPage(i + 1)}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage(p => p + 1)}
                  className="blog-page-btn"
                >
                  Next <i className="fa-solid fa-chevron-right"></i>
                </button>
              </div>
            )}

            {/* Events CTA Banner */}
            <Link to="/events" className="events-cta-banner" style={{ marginTop: '32px' }}>
              <div className="events-cta-content">
                <i className="fa-solid fa-calendar-star"></i>
                <div>
                  <h3>Explore All Events</h3>
                  <p>Browse free & paid events, workshops, and hackathons</p>
                </div>
              </div>
              <i className="fa-solid fa-arrow-right events-cta-arrow"></i>
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
