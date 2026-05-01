import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';


function formatDate(d) {
  if (!d) return '';
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function escHtml(str) {
  const d = document.createElement('div');
  d.textContent = str || '';
  return d.innerHTML;
}

export default function PlayerPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isPresident } = useAuth();
  const { showToast } = useToast();

  const [video, setVideo] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Feedback
  const [feedbacks, setFeedbacks] = useState([]);
  const [selectedRating, setSelectedRating] = useState(5);
  const [comment, setComment] = useState('');
  const [guestName, setGuestName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!id) { setError(true); setLoading(false); return; }
    setLoading(true);
    setError(false);
    fetch(`/api/videos/${id}`)
      .then(r => { if (!r.ok) throw new Error(); return r.json(); })
      .then(data => {
        setVideo(data.video);
        setRelated(data.related || []);
        setLoading(false);
        document.title = data.video.title + ' — AiMSA Platform';
        loadFeedback(id);
      })
      .catch(() => { setError(true); setLoading(false); });
  }, [id]);

  const canDelete = video
    ? (isPresident || String(video.uploaded_by) === String(user?.id) || String(video.uploaded_by) === String(user?._id))
    : false;

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const res = await fetch(`/api/videos/${id}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      const data = await res.json();
      if (res.ok) {
        showToast('Video deleted successfully', 'success');
        navigate('/videos');
      } else {
        showToast(data.error || 'Failed to delete', 'error');
        setShowDeleteConfirm(false);
      }
    } catch (_) {
      showToast('Cannot connect to server', 'error');
      setShowDeleteConfirm(false);
    } finally {
      setDeleting(false);
    }
  };

  const loadFeedback = async (videoId) => {
    try {
      const res = await fetch(`/api/feedback/${videoId}`);
      if (!res.ok) { setFeedbacks([]); return; }
      const items = await res.json();
      setFeedbacks(Array.isArray(items) ? items : []);
    } catch (_) { setFeedbacks([]); }
  };

  const submitFeedback = async () => {
    if (!comment.trim()) { showToast('Please write a comment', 'error'); return; }
    setSubmitting(true);
    try {
      const res = await fetch(`/api/feedback/${id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ comment, rating: selectedRating, name: guestName })
      });
      const data = await res.json();
      if (res.ok) {
        showToast('Feedback submitted! Thank you 🎉', 'success');
        setComment('');
        setSelectedRating(5);
        loadFeedback(id);
      } else {
        showToast(data.error || 'Failed to submit', 'error');
      }
    } catch (_) {
      showToast('Cannot connect to server', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="page-content"><div className="spinner"></div></div>;
  if (error) return (
    <div className="page-content">
      <div className="empty-state">
        <i className="fa-solid fa-circle-xmark"></i>
        <h3>Video Not Found</h3>
        <p>This video may have been removed or the link is incorrect.<br />
          <Link to="/videos" style={{ color: 'var(--blue)', fontWeight: 600 }}>Browse all videos</Link>
        </p>
      </div>
    </div>
  );

  return (
    <>
      <div className="page-content">
        <Link to="/videos" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '14px', color: 'var(--blue)', fontWeight: 600, marginBottom: '20px' }}>
          <i className="fa-solid fa-arrow-left"></i> Back to Videos
        </Link>

        <div className="player-layout" style={{ display: 'grid' }}>
          {/* Left: player + info */}
          <div>
            <div className="player-main">
              <video controls preload="auto" style={{ background: '#000', width: '100%' }} src={video.video_path.startsWith('/') ? `http://localhost:3000${video.video_path}` : video.video_path}>
                Your browser does not support HTML5 video.
              </video>
            </div>
            <div className="player-info">
              <div className="player-meta">
                <span className="badge">{video.category}</span>
                <span><i className="fa-solid fa-user"></i> {video.uploader_name || 'AiMSA'}</span>
                <span><i className="fa-solid fa-calendar"></i> {formatDate(video.created_at)}</span>
                <span><i className="fa-solid fa-eye"></i> {video.views} views</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
                <h2 style={{ margin: 0, flex: 1 }}>{video.title}</h2>
                {canDelete && user && (
                  <button
                    onClick={() => setShowDeleteConfirm(true)}
                    title="Delete this video"
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: '8px',
                      padding: '10px 18px', borderRadius: '10px',
                      background: 'rgba(220,38,38,0.15)', color: '#f87171',
                      cursor: 'pointer', fontSize: '14px', fontWeight: 600,
                      fontFamily: 'var(--font-body)', flexShrink: 0,
                      border: '1px solid rgba(220,38,38,0.3)',
                      transition: 'background 0.2s'
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(220,38,38,0.28)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'rgba(220,38,38,0.15)'}
                  >
                    <i className="fa-solid fa-trash"></i> Delete Video
                  </button>
                )}
              </div>
              <p style={{ whiteSpace: 'pre-wrap' }}>{video.description || 'No description provided.'}</p>
            </div>
          </div>

          {/* Right: related */}
          <div className="related-panel">
            <h3><i className="fa-solid fa-list"></i> Related Videos</h3>
            <div>
              {related.length === 0 ? (
                <p style={{ color: '#aaa', fontSize: '13px', textAlign: 'center' }}>No related videos</p>
              ) : (
                related.map(r => (
                  <div className="related-item" key={r.id} onClick={() => navigate(`/player/${r.id}`)}>
                    <div className="related-thumb">
                      {r.thumbnail
                        ? <img src={r.thumbnail.startsWith('/') ? `http://localhost:3000${r.thumbnail}` : r.thumbnail} alt={r.title} onError={e => { e.target.style.display = 'none'; }} />
                        : <i className="fa-solid fa-play"></i>}
                    </div>
                    <div className="related-info">
                      <h4>{r.title}</h4>
                      <span>{r.uploader_name || 'AiMSA'} · {formatDate(r.created_at)}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Feedback Section */}
        <div style={{ marginTop: '32px', maxWidth: '800px' }}>
          <div style={{ 
            background: 'rgba(10, 17, 34, 0.6)', 
            backdropFilter: 'blur(16px)',
            border: '1px solid var(--glass-border)',
            borderRadius: '16px', 
            padding: '32px', 
            boxShadow: 'var(--card-shadow)' 
          }}>
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '20px', fontWeight: 700, color: '#fff', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <i className="fa-solid fa-comments" style={{ color: 'var(--blue)' }}></i> Student Feedback
              <span style={{ fontSize: '14px', fontWeight: 500, color: 'rgba(255,255,255,0.5)' }}>
                {feedbacks.length ? `(${feedbacks.length})` : '(none yet)'}
              </span>
            </h3>

            {/* Submit form */}
            <div style={{ background: 'rgba(0,0,0,0.3)', borderRadius: '12px', padding: '24px', marginBottom: '32px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <div style={{ fontFamily: 'var(--font-heading)', fontSize: '15px', fontWeight: 600, color: '#fff', marginBottom: '12px' }}>Rate this video:</div>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', fontSize: '28px', cursor: 'pointer' }}>
                {[1, 2, 3, 4, 5].map(v => (
                  <span
                    key={v}
                    onClick={() => setSelectedRating(v)}
                    style={{ 
                      color: v <= selectedRating ? '#00e1ff' : 'rgba(255,255,255,0.15)',
                      textShadow: v <= selectedRating ? '0 0 12px rgba(0,225,255,0.6)' : 'none',
                      transition: 'var(--transition)'
                    }}
                    onMouseEnter={(e) => { e.target.style.transform = 'scale(1.2)'; }}
                    onMouseLeave={(e) => { e.target.style.transform = 'scale(1)'; }}
                  >
                    {v <= selectedRating ? '★' : '☆'}
                  </span>
                ))}
              </div>

              {!user && (
                <div className="form-group" style={{ marginBottom: '16px' }}>
                  <input
                    type="text"
                    placeholder="Your Name (Optional)"
                    value={guestName}
                    onChange={e => setGuestName(e.target.value)}
                    style={{ maxWidth: '300px' }}
                  />
                </div>
              )}

              <div className="form-group">
                <textarea
                  placeholder="Share your thoughts on this video…"
                  value={comment}
                  onChange={e => setComment(e.target.value)}
                />
              </div>
              
              <button className="btn btn-primary" style={{ marginTop: '4px' }} onClick={submitFeedback} disabled={submitting}>
                {submitting
                  ? <><i className="fa-solid fa-spinner fa-spin"></i> Submitting…</>
                  : <><i className="fa-solid fa-paper-plane"></i> Submit Feedback</>}
              </button>
            </div>

            {/* Feedback list */}
            <div>
              {feedbacks.length === 0 ? (
                <div className="empty-state" style={{ padding: '30px 0' }}>
                  <i className="fa-regular fa-comment" style={{ fontSize: '42px', color: 'rgba(255,255,255,0.1)' }}></i>
                  <p style={{ color: 'rgba(255,255,255,0.5)', marginTop: '14px', fontSize: '15px' }}>No feedback yet. Be the first to review!</p>
                </div>
              ) : (
                feedbacks.map((fb, idx) => {
                  const stars = '★'.repeat(fb.rating) + '☆'.repeat(5 - fb.rating);
                  const roleLabel = fb.user_role === 'club_member' ? '🎬 Club Member' : '🎓 Student';
                  const roleColor = fb.user_role === 'club_member' ? '#00e1ff' : '#4ade80';
                  return (
                    <div key={idx} style={{ padding: '20px 0', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                      <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: 'linear-gradient(135deg,#00e1ff,#0044cc)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: '18px', flexShrink: 0, boxShadow: '0 4px 12px rgba(0,225,255,0.3)' }}>
                        {(fb.user_name || '?')[0].toUpperCase()}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                          <strong style={{ fontFamily: 'var(--font-heading)', fontSize: '15px', color: '#fff' }}>{fb.user_name}</strong>
                          <span style={{ fontSize: '11px', fontWeight: 700, color: roleColor, background: 'rgba(255,255,255,0.05)', padding: '2px 8px', borderRadius: '12px' }}>{roleLabel}</span>
                          <span style={{ fontSize: '13px', color: '#00e1ff', textShadow: '0 0 8px rgba(0,225,255,0.4)', letterSpacing: '2px' }}>{stars}</span>
                          <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', marginLeft: 'auto' }}>{formatDate(fb.created_at)}</span>
                        </div>
                        <p style={{ fontSize: '15px', color: 'rgba(255,255,255,0.7)', lineHeight: 1.6, margin: 0 }}>{fb.comment}</p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 1000,
          background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(6px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }} onClick={() => setShowDeleteConfirm(false)}>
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
              This will permanently remove <strong style={{color:'#fff'}}>"{video.title}"</strong> and its thumbnail. This action cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button
                onClick={() => setShowDeleteConfirm(false)}
                disabled={deleting}
                style={{
                  padding: '10px 24px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.15)',
                  background: 'rgba(255,255,255,0.07)', color: '#fff', cursor: 'pointer',
                  fontSize: '14px', fontWeight: 600, fontFamily: 'var(--font-body)'
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                style={{
                  padding: '10px 24px', borderRadius: '10px', border: 'none',
                  background: 'linear-gradient(135deg, #dc2626, #991b1b)',
                  color: '#fff', cursor: 'pointer', fontSize: '14px', fontWeight: 700,
                  fontFamily: 'var(--font-body)', boxShadow: '0 4px 16px rgba(220,38,38,0.4)',
                  opacity: deleting ? 0.7 : 1
                }}
              >
                {deleting
                  ? <><i className="fa-solid fa-spinner fa-spin" style={{ marginRight: '6px' }}></i> Deleting…</>
                  : <><i className="fa-solid fa-trash" style={{ marginRight: '6px' }}></i> Yes, Delete</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
