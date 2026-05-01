import { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

function escHtml(str) {
  const d = document.createElement('div');
  d.textContent = str || '';
  return d.innerHTML;
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export default function VideosPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, isPresident } = useAuth();
  const { showToast } = useToast();
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('latest');
  const searchTimer = useRef(null);
  const [deletingId, setDeletingId] = useState(null);
  const [confirmId, setConfirmId] = useState(null);

  const loadVideos = useCallback(async (searchVal, catVal, sortVal) => {
    setLoading(true);
    const params = new URLSearchParams();
    if (searchVal) params.set('search', searchVal);
    if (catVal && catVal !== 'All') params.set('category', catVal);
    params.set('sort', sortVal);

    try {
      const res = await fetch('/api/videos?' + params.toString());
      if (!res.ok) throw new Error('API error');
      const data = await res.json();
      setVideos(data);
    } catch (e) {
      setVideos([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleDeleteClick = (e, videoId) => {
    e.stopPropagation();
    setConfirmId(videoId);
  };

  const confirmDelete = async () => {
    if (!confirmId) return;
    setDeletingId(confirmId);
    setConfirmId(null);
    try {
      const res = await fetch(`/api/videos/${confirmId}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      const data = await res.json();
      if (res.ok) {
        showToast('Video deleted successfully', 'success');
        setVideos(prev => prev.filter(v => v.id !== confirmId && String(v._id) !== String(confirmId)));
      } else {
        showToast(data.error || 'Failed to delete video', 'error');
      }
    } catch (_) {
      showToast('Cannot connect to server', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  const canDelete = (video) => {
    if (!user) return false;
    if (isPresident) return true;
    return String(video.uploaded_by) === String(user.id) || String(video.uploaded_by) === String(user._id);
  };

  useEffect(() => {
    loadVideos(search, category, sort);
  }, [category, sort, loadVideos]);

  const handleSearchInput = (val) => {
    setSearch(val);
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => loadVideos(val, category, sort), 400);
  };

  return (
    <>
    <div className="page-content">
      <div className="page-header">
        <h1><i className="fa-solid fa-film"></i> Browse Videos</h1>
        <p>Explore departmental videos, lectures, workshops and events from the AiMSA community</p>
      </div>

      {/* Search & Filter */}
      <div className="search-glass-pill" style={{
        background: 'rgba(10, 17, 34, 0.6)',
        backdropFilter: 'blur(16px)',
        border: '1px solid rgba(255,255,255,0.1)',
        padding: '16px 24px',
        borderRadius: '24px',
        display: 'flex',
        gap: '16px',
        flexWrap: 'wrap',
        alignItems: 'center',
        marginBottom: '24px',
        boxShadow: '0 12px 40px rgba(0,0,0,0.3), inset 0 0 20px rgba(255,255,255,0.02)'
      }}>
        <input
          type="search"
          placeholder="🔍  Search by title, description or uploader…"
          value={search}
          onChange={e => handleSearchInput(e.target.value)}
          style={{
            flex: 1, minWidth: '250px',
            background: 'rgba(0,0,0,0.4)',
            border: '1px solid rgba(255,255,255,0.1)',
            padding: '12px 20px',
            borderRadius: '12px',
            color: '#fff',
            outline: 'none',
            fontFamily: 'var(--font-body)'
          }}
        />
        <select 
          value={category} 
          onChange={e => setCategory(e.target.value)}
          style={{
            background: 'rgba(0,0,0,0.4)',
            border: '1px solid rgba(255,255,255,0.1)',
            padding: '12px 20px',
            borderRadius: '12px',
            color: '#fff',
            outline: 'none',
            cursor: 'pointer'
          }}
        >
          <option value="All" style={{color:'#000'}}>All Categories</option>
          <option style={{color:'#000'}}>Workshop</option>
          <option style={{color:'#000'}}>Event</option>
          <option style={{color:'#000'}}>Tutorial</option>
          <option style={{color:'#000'}}>Seminar</option>
          <option style={{color:'#000'}}>Lecture</option>
          <option style={{color:'#000'}}>Hackathon</option>
          <option style={{color:'#000'}}>General</option>
        </select>
        <select 
          value={sort} 
          onChange={e => setSort(e.target.value)}
          style={{
            background: 'rgba(0,0,0,0.4)',
            border: '1px solid rgba(255,255,255,0.1)',
            padding: '12px 20px',
            borderRadius: '12px',
            color: '#fff',
            outline: 'none',
            cursor: 'pointer'
          }}
        >
          <option value="latest" style={{color:'#000'}}>Latest First</option>
          <option value="popular" style={{color:'#000'}}>Most Popular</option>
        </select>
        <button className="btn btn-primary" onClick={() => loadVideos(search, category, sort)}>
          <i className="fa fa-search"></i> Filter
        </button>
        <Link className="btn btn-outline" to="/upload">
          <i className="fa-solid fa-cloud-arrow-up"></i> Upload
        </Link>
      </div>

      {/* Results count */}
      <div style={{ fontSize: '13px', color: '#888', marginBottom: '4px' }}>
        {!loading && (videos.length === 0 ? 'No videos found' : `${videos.length} video${videos.length > 1 ? 's' : ''} found`)}
      </div>

      {/* Videos grid */}
      <div className="videos-grid">
        {loading ? (
          <div className="spinner"></div>
        ) : videos.length === 0 ? (
          <div className="empty-state" style={{ gridColumn: '1/-1' }}>
            <i className="fa-solid fa-video-slash"></i>
            <h3>No videos yet</h3>
            <p>Be the first to <Link to="/upload" style={{ color: 'var(--blue)', fontWeight: 600 }}>upload a video</Link>!</p>
          </div>
        ) : (
          videos.map(v => (
            <div className="video-card" key={v.id} onClick={() => navigate(`/player/${v.id}`)} style={{ position: 'relative' }}>
              {canDelete(v) && (
                <button
                  onClick={(e) => handleDeleteClick(e, v.id)}
                  disabled={deletingId === v.id}
                  title="Delete video"
                  style={{
                    position: 'absolute', top: '10px', right: '10px', zIndex: 10,
                    background: 'rgba(220,38,38,0.85)', border: 'none', borderRadius: '8px',
                    width: '34px', height: '34px', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: '#fff', fontSize: '14px', backdropFilter: 'blur(4px)',
                    transition: 'background 0.2s, transform 0.15s',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.4)'
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(185,28,28,0.95)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(220,38,38,0.85)'}
                >
                  {deletingId === v.id
                    ? <i className="fa-solid fa-spinner fa-spin"></i>
                    : <i className="fa-solid fa-trash"></i>}
                </button>
              )}
              <div className="video-card-thumb">
                {v.thumbnail
                  ? <img src={v.thumbnail.startsWith('/') ? `http://localhost:3000${v.thumbnail}` : v.thumbnail} alt={v.title} onError={e => { e.target.style.display = 'none'; e.target.parentElement.innerHTML = '<i class="fa-solid fa-play" style="font-size:40px;color:rgba(255,255,255,0.2)"></i>'; }} />
                  : <i className="fa-solid fa-play" style={{ fontSize: '40px', color: 'rgba(255,255,255,0.2)' }}></i>}
              </div>
              <div className="video-card-body">
                <div className="video-card-title">{v.title}</div>
                <div className="video-card-meta">
                  <span><i className="fa-solid fa-user"></i> {v.uploader_name || 'AiMSA'}</span>
                  <span><i className="fa-solid fa-calendar"></i> {formatDate(v.created_at)}</span>
                  <span><i className="fa-solid fa-eye"></i> {v.views} view{v.views !== 1 ? 's' : ''}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto' }}>
                  <span className="badge">{v.category}</span>
                  <button className="btn btn-primary" style={{ height: '36px', fontSize: '13px', padding: '0 16px', borderRadius: '10px' }}>
                    <i className="fa-solid fa-play"></i> Watch
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>

    {/* Delete Confirmation Modal */}
    {confirmId && (
      <div style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center'
      }} onClick={() => setConfirmId(null)}>
        <div style={{
          background: 'linear-gradient(135deg, rgba(10,17,34,0.98), rgba(5,10,20,0.98))',
          border: '1px solid rgba(220,38,38,0.4)',
          borderRadius: '20px', padding: '36px 40px', maxWidth: '420px', width: '90%',
          boxShadow: '0 20px 60px rgba(0,0,0,0.6), 0 0 40px rgba(220,38,38,0.1)',
          textAlign: 'center'
        }} onClick={e => e.stopPropagation()}>
          <div style={{
            width: '64px', height: '64px', borderRadius: '50%',
            background: 'rgba(220,38,38,0.15)', border: '2px solid rgba(220,38,38,0.4)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 20px', fontSize: '26px', color: '#ef4444'
          }}>
            <i className="fa-solid fa-triangle-exclamation"></i>
          </div>
          <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '20px', fontWeight: 700, color: '#fff', marginBottom: '10px' }}>
            Delete Video?
          </h3>
          <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: '14px', lineHeight: 1.6, marginBottom: '28px' }}>
            This will permanently remove the video and its thumbnail. This action cannot be undone.
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
            <button
              onClick={() => setConfirmId(null)}
              style={{
                padding: '10px 24px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.15)',
                background: 'rgba(255,255,255,0.07)', color: '#fff', cursor: 'pointer',
                fontSize: '14px', fontWeight: 600, fontFamily: 'var(--font-body)'
              }}
            >
              Cancel
            </button>
            <button
              onClick={confirmDelete}
              style={{
                padding: '10px 24px', borderRadius: '10px', border: 'none',
                background: 'linear-gradient(135deg, #dc2626, #991b1b)',
                color: '#fff', cursor: 'pointer', fontSize: '14px', fontWeight: 700,
                fontFamily: 'var(--font-body)', boxShadow: '0 4px 16px rgba(220,38,38,0.4)'
              }}
            >
              <i className="fa-solid fa-trash" style={{ marginRight: '6px' }}></i> Yes, Delete
            </button>
          </div>
        </div>
      </div>
    )}
    </>
  );
}
