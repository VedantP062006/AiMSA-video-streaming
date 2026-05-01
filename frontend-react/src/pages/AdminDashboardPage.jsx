import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import AddEventModal from '../components/AddEventModal';
import AddBlogModal from '../components/AddBlogModal';
import './AdminDashboardPage.css';

export default function AdminDashboardPage() {
  const { user, isPresident, getMembers, addMember, updateMemberStatus, deleteMember, getPresident, updatePresident } = useAuth();
  const { showToast } = useToast();

  // ── Tab State ──────────────────────────────────────
  const [activeTab, setActiveTab] = useState('members');

  // ── Members State ──────────────────────────────────
  const [members, setMembers] = useState([]);
  const [loadingMembers, setLoadingMembers] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [addError, setAddError] = useState('');
  const [addSuccess, setAddSuccess] = useState('');
  const [adding, setAdding] = useState(false);

  // ── Events State ───────────────────────────────────
  const [events, setEvents] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [showEventModal, setShowEventModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);

  // ── Blogs State ───────────────────────────────────────
  const [blogs, setBlogs] = useState([]);
  const [loadingBlogs, setLoadingBlogs] = useState(true);
  const [showBlogModal, setShowBlogModal] = useState(false);
  const [editingBlog, setEditingBlog] = useState(null);

  // ── Registrations State ───────────────────────────────
  const [registrations, setRegistrations] = useState([]);
  const [loadingRegs, setLoadingRegs] = useState(true);
  const [regSearch, setRegSearch] = useState('');
  const [regPaymentFilter, setRegPaymentFilter] = useState('all');

  // ── President Settings State ───────────────────────
  const [presName, setPresName] = useState('');
  const [presEmail, setPresEmail] = useState('');
  const [presCurrPwd, setPresCurrPwd] = useState('');
  const [presNewPwd, setPresNewPwd] = useState('');
  const [presConfirmPwd, setPresConfirmPwd] = useState('');
  const [presError, setPresError] = useState('');
  const [presSuccess, setPresSuccess] = useState('');
  const [presLoading, setPresLoading] = useState(false);
  const [showCurrPwd, setShowCurrPwd] = useState(false);
  const [showNewPwd, setShowNewPwd] = useState(false);

  // ── Fetchers ───────────────────────────────────────
  const fetchMembers = useCallback(async () => {
    const { ok, data } = await getMembers();
    if (ok) setMembers(data);
    setLoadingMembers(false);
  }, [getMembers]);

  const fetchEvents = useCallback(async () => {
    try {
      const res = await fetch('/api/events', { credentials: 'include' });
      if (res.ok) setEvents(await res.json());
    } catch (err) { console.error(err); }
    setLoadingEvents(false);
  }, []);

  const fetchBlogs = useCallback(async () => {
    try {
      const res = await fetch('/api/blogs', { credentials: 'include' });
      if (res.ok) setBlogs(await res.json());
    } catch (err) { console.error(err); }
    setLoadingBlogs(false);
  }, []);

  const fetchRegistrations = useCallback(async () => {
    try {
      const res = await fetch('/api/events/all/registrations', { credentials: 'include' });
      if (res.ok) setRegistrations(await res.json());
    } catch (err) { console.error(err); }
    setLoadingRegs(false);
  }, []);

  useEffect(() => {
    if (isPresident) {
      fetchMembers();
      fetchEvents();
      fetchBlogs();
      fetchRegistrations();
    } else {
      setLoadingMembers(false);
      setLoadingEvents(false);
      setLoadingBlogs(false);
      setLoadingRegs(false);
    }
  }, [isPresident, fetchMembers, fetchEvents, fetchBlogs, fetchRegistrations]);

  // Load president data when settings tab is opened
  useEffect(() => {
    if (activeTab === 'settings' && isPresident) {
      getPresident().then(({ ok, data }) => {
        if (ok) {
          setPresName(data.name || '');
          setPresEmail(data.email || '');
        }
      });
    }
  }, [activeTab, isPresident, getPresident]);

  // ── Member handlers ────────────────────────────────
  const handleAdd = async (e) => {
    e.preventDefault();
    setAddError(''); setAddSuccess('');
    if (!name.trim() || !email.trim() || !password) { setAddError('All fields are required'); return; }
    if (password.length < 6) { setAddError('Password must be at least 6 characters'); return; }
    setAdding(true);
    try {
      const { ok, data } = await addMember(name.trim(), email.trim(), password);
      if (ok) {
        setAddSuccess(`✅ ${name.trim()} added successfully!`);
        showToast(`Member "${name.trim()}" added! 🎉`, 'success');
        setName(''); setEmail(''); setPassword('');
        fetchMembers();
      } else { setAddError(data.error || 'Failed to add member'); }
    } catch (_) { setAddError('Cannot connect to server'); }
    setAdding(false);
  };

  const handleToggleStatus = async (member) => {
    const newStatus = member.status === 'active' ? 'deactivated' : 'active';
    const { ok } = await updateMemberStatus(member.id, newStatus);
    if (ok) {
      showToast(`${member.name} ${newStatus === 'active' ? 'activated' : 'deactivated'}`, 'success');
      fetchMembers();
    }
  };

  const handleDelete = async (member) => {
    if (!window.confirm(`Delete "${member.name}" permanently?`)) return;
    const { ok } = await deleteMember(member.id);
    if (ok) { showToast(`${member.name} removed`, 'success'); fetchMembers(); }
  };

  // ── Event handlers ─────────────────────────────────
  const handleDeleteEvent = async (event) => {
    if (!window.confirm(`Delete event "${event.title}"?`)) return;
    try {
      const res = await fetch(`/api/events/${event.id || event._id}`, { method: 'DELETE', credentials: 'include' });
      if (res.ok) { showToast(`Event deleted`, 'success'); fetchEvents(); }
      else { const d = await res.json(); showToast(d.error || 'Failed', 'error'); }
    } catch (_) { showToast('Cannot connect', 'error'); }
  };

  const handleEditEvent = (ev) => { setEditingEvent(ev); setShowEventModal(true); };
  const handleEventModalClose = () => { setShowEventModal(false); setEditingEvent(null); };

  // ── Blog handlers ──────────────────────────────────
  const handleDeleteBlog = async (blog) => {
    if (!window.confirm(`Delete blog "${blog.title}"?`)) return;
    try {
      const res = await fetch(`/api/blogs/${blog.id || blog._id}`, { method: 'DELETE', credentials: 'include' });
      if (res.ok) { showToast(`Blog deleted`, 'success'); fetchBlogs(); }
      else { const d = await res.json(); showToast(d.error || 'Failed', 'error'); }
    } catch (_) { showToast('Cannot connect', 'error'); }
  };

  const handleEditBlog = (b) => { setEditingBlog(b); setShowBlogModal(true); };
  const handleBlogModalClose = () => { setShowBlogModal(false); setEditingBlog(null); };

  // ── Payment status handler ─────────────────────────
  const handlePaymentStatusChange = async (regId, newStatus) => {
    try {
      const res = await fetch(`/api/events/registrations/${regId}/payment`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ payment_status: newStatus })
      });
      if (res.ok) {
        setRegistrations(prev => prev.map(r =>
          (r.id === regId || r._id === regId) ? { ...r, payment_status: newStatus } : r
        ));
        const label = newStatus === 'paid' ? '✅ Paid' : newStatus === 'waived' ? '🎁 Waived' : '⏳ Pending';
        showToast(`Payment marked as ${label}`, 'success');
      } else {
        const d = await res.json();
        showToast(d.error || 'Failed to update', 'error');
      }
    } catch (_) {
      showToast('Cannot connect to server', 'error');
    }
  };

  // ── President update handler ────────────────────────
  const handlePresidentUpdate = async (e) => {
    e.preventDefault();
    setPresError(''); setPresSuccess('');

    if (!presName.trim()) { setPresError('Name is required'); return; }
    if (!presEmail.trim()) { setPresError('Email is required'); return; }
    if (!presCurrPwd) { setPresError('Current password is required to make changes'); return; }
    if (presNewPwd && presNewPwd.length < 6) { setPresError('New password must be at least 6 characters'); return; }
    if (presNewPwd && presNewPwd !== presConfirmPwd) { setPresError('New passwords do not match'); return; }

    setPresLoading(true);
    try {
      const { ok, data } = await updatePresident(presName.trim(), presEmail.trim(), presCurrPwd, presNewPwd || undefined);
      if (ok) {
        setPresSuccess('✅ Account updated successfully!');
        showToast('President account updated! 🎉', 'success');
        setPresCurrPwd(''); setPresNewPwd(''); setPresConfirmPwd('');
      } else {
        setPresError(data.error || 'Failed to update account');
      }
    } catch (_) {
      setPresError('Cannot connect to server');
    }
    setPresLoading(false);
  };

  // ── Access denied ──────────────────────────────────
  if (!user || !isPresident) {
    return (
      <div className="page-content">
        <div className="admin-denied">
          <i className="fa-solid fa-lock"></i>
          <h2>Access Denied</h2>
          <p>Only the Club President can access this dashboard. <Link to="/" style={{ color: 'var(--blue, #1fa0ff)' }}>Go Home</Link></p>
        </div>
      </div>
    );
  }

  const activeCount = members.filter(m => m.status === 'active').length;
  const inactiveCount = members.filter(m => m.status !== 'active').length;
  const paidEventsCount = events.filter(e => e.event_type === 'paid').length;
  const freeEventsCount = events.filter(e => e.event_type !== 'paid').length;
  const featuredBlogsCount = blogs.filter(b => b.featured).length;

  return (
    <div className="page-content">
      <div className="admin-dashboard">
        {/* Header */}
        <div className="page-header">
          <h1><i className="fa-solid fa-crown" style={{ color: '#ffd700' }}></i> President Dashboard</h1>
          <p>Manage members, events, and blog posts</p>
        </div>

        {/* Tab Navigation */}
        <div className="admin-tabs">
          <button className={`admin-tab ${activeTab === 'members' ? 'admin-tab--active' : ''}`} onClick={() => setActiveTab('members')}>
            <i className="fa-solid fa-users"></i> Members
          </button>
          <button className={`admin-tab ${activeTab === 'events' ? 'admin-tab--active' : ''}`} onClick={() => setActiveTab('events')}>
            <i className="fa-solid fa-calendar-days"></i> Events
          </button>
          <button className={`admin-tab ${activeTab === 'registrations' ? 'admin-tab--active' : ''}`} onClick={() => setActiveTab('registrations')}>
            <i className="fa-solid fa-clipboard-list"></i> Registrations
            {registrations.length > 0 && <span className="admin-tab-badge">{registrations.length}</span>}
          </button>
          <button className={`admin-tab ${activeTab === 'blogs' ? 'admin-tab--active' : ''}`} onClick={() => setActiveTab('blogs')}>
            <i className="fa-solid fa-newspaper"></i> Blog
          </button>
          <button className={`admin-tab ${activeTab === 'settings' ? 'admin-tab--active' : ''}`} onClick={() => setActiveTab('settings')}>
            <i className="fa-solid fa-gear"></i> Settings
          </button>
        </div>

        {/* ═══════════ MEMBERS TAB ═══════════ */}
        {activeTab === 'members' && (
          <>
            <div className="admin-stats">
              <div className="admin-stat-card"><i className="fa-solid fa-users stat-icon"></i><div className="stat-label">Total Members</div><div className="stat-value">{members.length}</div></div>
              <div className="admin-stat-card"><i className="fa-solid fa-circle-check stat-icon" style={{ color: 'rgba(40,200,120,0.5)' }}></i><div className="stat-label">Active</div><div className="stat-value">{activeCount}</div></div>
              <div className="admin-stat-card"><i className="fa-solid fa-circle-xmark stat-icon" style={{ color: 'rgba(224,62,62,0.4)' }}></i><div className="stat-label">Deactivated</div><div className="stat-value">{inactiveCount}</div></div>
            </div>

            <div className="admin-add-form">
              <h3><i className="fa-solid fa-user-plus"></i> Add New Member</h3>
              <form onSubmit={handleAdd} autoComplete="off">
                <div className="admin-form-row">
                  <div className="form-group"><label>Full Name</label><input type="text" placeholder="John Doe" value={name} onChange={e => setName(e.target.value)} /></div>
                  <div className="form-group"><label>Email</label><input type="email" placeholder="john@email.com" value={email} onChange={e => setEmail(e.target.value)} /></div>
                  <div className="form-group"><label>Password</label><input type="password" placeholder="Min. 6 characters" value={password} onChange={e => setPassword(e.target.value)} /></div>
                  <button type="submit" className="admin-add-btn" disabled={adding}>
                    {adding ? <><i className="fa-solid fa-spinner fa-spin"></i> Adding…</> : <><i className="fa-solid fa-plus"></i> Add Member</>}
                  </button>
                </div>
                {addError && <div className="admin-error">{addError}</div>}
                {addSuccess && <div className="admin-success">{addSuccess}</div>}
              </form>
            </div>

            <div className="admin-table-wrap">
              <h3><i className="fa-solid fa-users-rectangle"></i> Club Members</h3>
              {loadingMembers ? (
                <div className="admin-empty"><i className="fa-solid fa-spinner fa-spin"></i> Loading…</div>
              ) : members.length === 0 ? (
                <div className="admin-empty"><i className="fa-solid fa-user-slash"></i> No members yet.</div>
              ) : (
                <table className="admin-table">
                  <thead><tr><th>Name</th><th>Email</th><th>Status</th><th>Joined</th><th>Actions</th></tr></thead>
                  <tbody>
                    {members.map(m => (
                      <tr key={m.id}>
                        <td>{m.name}</td>
                        <td><span className="member-email">{m.email}</span></td>
                        <td><span className={`status-badge ${m.status}`}>{m.status === 'active' ? '● Active' : '● Deactivated'}</span></td>
                        <td style={{ fontSize: '13px', color: 'rgba(255,255,255,0.45)' }}>{new Date(m.created_at).toLocaleDateString()}</td>
                        <td>
                          <div className="action-btns">
                            <button className={`action-btn ${m.status === 'active' ? 'toggle-active' : 'toggle-deactivated'}`} onClick={() => handleToggleStatus(m)}>
                              {m.status === 'active' ? <><i className="fa-solid fa-ban"></i> Deactivate</> : <><i className="fa-solid fa-check"></i> Activate</>}
                            </button>
                            <button className="action-btn delete-btn" onClick={() => handleDelete(m)}><i className="fa-solid fa-trash"></i></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}

        {/* ═══════════ EVENTS TAB ═══════════ */}
        {activeTab === 'events' && (
          <>
            <div className="admin-stats">
              <div className="admin-stat-card"><i className="fa-solid fa-calendar-days stat-icon"></i><div className="stat-label">Total Events</div><div className="stat-value">{events.length}</div></div>
              <div className="admin-stat-card"><i className="fa-solid fa-ticket stat-icon" style={{ color: 'rgba(255,170,0,0.5)' }}></i><div className="stat-label">Paid</div><div className="stat-value">{paidEventsCount}</div></div>
              <div className="admin-stat-card"><i className="fa-solid fa-gift stat-icon" style={{ color: 'rgba(40,200,120,0.5)' }}></i><div className="stat-label">Free</div><div className="stat-value">{freeEventsCount}</div></div>
            </div>
            <div className="admin-events-header">
              <h3><i className="fa-solid fa-calendar-plus"></i> Event Management</h3>
              <button className="admin-add-btn" onClick={() => { setEditingEvent(null); setShowEventModal(true); }}><i className="fa-solid fa-plus"></i> Add Event</button>
            </div>
            <div className="admin-table-wrap">
              {loadingEvents ? (
                <div className="admin-empty"><i className="fa-solid fa-spinner fa-spin"></i> Loading…</div>
              ) : events.length === 0 ? (
                <div className="admin-empty"><i className="fa-solid fa-calendar-xmark"></i> No events yet.</div>
              ) : (
                <table className="admin-table">
                  <thead><tr><th>Title</th><th>Type</th><th>Price</th><th>Category</th><th>Date</th><th>Actions</th></tr></thead>
                  <tbody>
                    {events.map(ev => (
                      <tr key={ev.id || ev._id}>
                        <td><div className="event-title-cell">{ev.image_path && <img src={`http://localhost:3000${ev.image_path}`} alt="" className="event-thumb-mini" />}<span>{ev.title}</span></div></td>
                        <td><span className={`event-type-badge ${ev.event_type === 'paid' ? 'event-type--paid' : 'event-type--free'}`}>{ev.event_type === 'paid' ? '💰 Paid' : '🎁 Free'}</span></td>
                        <td>{ev.event_type === 'paid' ? `₹${ev.price}` : '—'}</td>
                        <td>{ev.category || 'General'}</td>
                        <td style={{ fontSize: '13px', color: 'rgba(255,255,255,0.45)' }}>{ev.event_date ? new Date(ev.event_date).toLocaleDateString() : 'TBA'}</td>
                        <td>
                          <div className="action-btns">
                            <button className="action-btn edit-btn" onClick={() => handleEditEvent(ev)}><i className="fa-solid fa-pen"></i> Edit</button>
                            <button className="action-btn delete-btn" onClick={() => handleDeleteEvent(ev)}><i className="fa-solid fa-trash"></i></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}

        {/* ═══════════ REGISTRATIONS TAB ═══════════ */}
        {activeTab === 'registrations' && (
          <>
            <div className="admin-stats">
              <div className="admin-stat-card"><i className="fa-solid fa-clipboard-list stat-icon" style={{ color: 'rgba(0,225,255,0.5)' }}></i><div className="stat-label">Total Registrations</div><div className="stat-value">{registrations.length}</div></div>
              <div className="admin-stat-card"><i className="fa-solid fa-circle-check stat-icon" style={{ color: 'rgba(40,200,120,0.5)' }}></i><div className="stat-label">Paid</div><div className="stat-value">{registrations.filter(r => r.payment_status === 'paid').length}</div></div>
              <div className="admin-stat-card"><i className="fa-solid fa-clock stat-icon" style={{ color: 'rgba(255,170,0,0.5)' }}></i><div className="stat-label">Pending</div><div className="stat-value">{registrations.filter(r => !r.payment_status || r.payment_status === 'pending').length}</div></div>
              <div className="admin-stat-card"><i className="fa-solid fa-gift stat-icon" style={{ color: 'rgba(160,100,255,0.5)' }}></i><div className="stat-label">Waived</div><div className="stat-value">{registrations.filter(r => r.payment_status === 'waived').length}</div></div>
            </div>
            <div className="admin-events-header">
              <h3><i className="fa-solid fa-clipboard-list"></i> Event Registrations</h3>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                <select
                  value={regPaymentFilter}
                  onChange={e => setRegPaymentFilter(e.target.value)}
                  style={{
                    background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.1)',
                    padding: '8px 14px', borderRadius: '8px', color: '#fff', fontSize: '13px',
                    cursor: 'pointer', outline: 'none'
                  }}
                >
                  <option value="all" style={{color:'#000'}}>All Payments</option>
                  <option value="pending" style={{color:'#000'}}>⏳ Pending</option>
                  <option value="paid" style={{color:'#000'}}>✅ Paid</option>
                  <option value="waived" style={{color:'#000'}}>🎁 Waived</option>
                </select>
                <input
                  type="text"
                  placeholder="Search by name, email or event…"
                  value={regSearch}
                  onChange={e => setRegSearch(e.target.value)}
                  className="admin-search-input"
                />
              </div>
            </div>
            <div className="admin-table-wrap">
              {loadingRegs ? (
                <div className="admin-empty"><i className="fa-solid fa-spinner fa-spin"></i> Loading…</div>
              ) : registrations.length === 0 ? (
                <div className="admin-empty"><i className="fa-solid fa-clipboard"></i> No registrations yet.</div>
              ) : (() => {
                const filtered = registrations.filter(r => {
                  const matchesSearch =
                    r.name?.toLowerCase().includes(regSearch.toLowerCase()) ||
                    r.email?.toLowerCase().includes(regSearch.toLowerCase()) ||
                    r.event_title?.toLowerCase().includes(regSearch.toLowerCase());
                  const status = r.payment_status || 'pending';
                  const matchesPayment = regPaymentFilter === 'all' || status === regPaymentFilter;
                  return matchesSearch && matchesPayment;
                });
                return filtered.length === 0 ? (
                  <div className="admin-empty"><i className="fa-solid fa-magnifying-glass"></i> No results found</div>
                ) : (
                  <table className="admin-table">
                    <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Event</th><th>Payment</th><th>Notes</th><th>Registered At</th></tr></thead>
                    <tbody>
                      {filtered.map(r => {
                        const status = r.payment_status || 'pending';
                        const statusConfig = {
                          pending: { label: '⏳ Pending', bg: 'rgba(255,170,0,0.15)', color: '#ffaa00', border: 'rgba(255,170,0,0.3)' },
                          paid:    { label: '✅ Paid',    bg: 'rgba(40,200,120,0.15)', color: '#28c878', border: 'rgba(40,200,120,0.3)' },
                          waived:  { label: '🎁 Waived',  bg: 'rgba(160,100,255,0.15)', color: '#a064ff', border: 'rgba(160,100,255,0.3)' }
                        };
                        const sc = statusConfig[status];
                        return (
                          <tr key={r.id || r._id}>
                            <td><strong>{r.name}</strong></td>
                            <td><span className="member-email">{r.email}</span></td>
                            <td style={{ fontSize: '13px', color: 'rgba(255,255,255,0.6)' }}>{r.phone || '—'}</td>
                            <td>
                              <span className="blog-cat-badge" style={{ fontSize: '12px' }}>{r.event_title || '—'}</span>
                            </td>
                            <td>
                              <select
                                value={status}
                                onChange={e => handlePaymentStatusChange(r.id || r._id, e.target.value)}
                                style={{
                                  background: sc.bg, color: sc.color, border: `1px solid ${sc.border}`,
                                  padding: '5px 10px', borderRadius: '8px', fontSize: '12px',
                                  fontWeight: 700, cursor: 'pointer', outline: 'none',
                                  appearance: 'none', WebkitAppearance: 'none',
                                  textAlign: 'center', minWidth: '100px'
                                }}
                              >
                                <option value="pending" style={{color:'#000'}}>⏳ Pending</option>
                                <option value="paid" style={{color:'#000'}}>✅ Paid</option>
                                <option value="waived" style={{color:'#000'}}>🎁 Waived</option>
                              </select>
                            </td>
                            <td style={{ fontSize: '12px', color: 'rgba(255,255,255,0.45)', maxWidth: '140px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.notes || '—'}</td>
                            <td style={{ fontSize: '12px', color: 'rgba(255,255,255,0.45)' }}>{r.registered_at ? new Date(r.registered_at).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                );
              })()}
            </div>
          </>
        )}

        {/* ═══════════ BLOGS TAB ═══════════ */}
        {activeTab === 'blogs' && (
          <>
            <div className="admin-stats">
              <div className="admin-stat-card"><i className="fa-solid fa-newspaper stat-icon"></i><div className="stat-label">Total Posts</div><div className="stat-value">{blogs.length}</div></div>
              <div className="admin-stat-card"><i className="fa-solid fa-star stat-icon" style={{ color: 'rgba(255,215,0,0.5)' }}></i><div className="stat-label">Featured</div><div className="stat-value">{featuredBlogsCount}</div></div>
              <div className="admin-stat-card"><i className="fa-solid fa-folder stat-icon" style={{ color: 'rgba(100,60,255,0.5)' }}></i><div className="stat-label">Categories</div><div className="stat-value">{[...new Set(blogs.map(b => b.category))].length}</div></div>
            </div>
            <div className="admin-events-header">
              <h3><i className="fa-solid fa-file-pen"></i> Blog Management</h3>
              <button className="admin-add-btn" onClick={() => { setEditingBlog(null); setShowBlogModal(true); }}><i className="fa-solid fa-plus"></i> New Blog Post</button>
            </div>
            <div className="admin-table-wrap">
              {loadingBlogs ? (
                <div className="admin-empty"><i className="fa-solid fa-spinner fa-spin"></i> Loading…</div>
              ) : blogs.length === 0 ? (
                <div className="admin-empty"><i className="fa-solid fa-newspaper"></i> No blog posts yet. Write your first article!</div>
              ) : (
                <table className="admin-table">
                  <thead><tr><th>Title</th><th>Category</th><th>Author</th><th>Featured</th><th>Published</th><th>Actions</th></tr></thead>
                  <tbody>
                    {blogs.map(b => (
                      <tr key={b.id || b._id}>
                        <td>
                          <div className="event-title-cell">
                            {b.image_path && <img src={`http://localhost:3000${b.image_path}`} alt="" className="event-thumb-mini" />}
                            <span>{b.title}</span>
                          </div>
                        </td>
                        <td><span className="blog-cat-badge">{b.category}</span></td>
                        <td style={{ fontSize: '13px', color: 'rgba(255,255,255,0.7)' }}>{b.author}</td>
                        <td>{b.featured ? <span style={{ color: '#ffd700' }}>⭐ Yes</span> : <span style={{ color: 'rgba(255,255,255,0.3)' }}>No</span>}</td>
                        <td style={{ fontSize: '13px', color: 'rgba(255,255,255,0.45)' }}>{b.publish_date ? new Date(b.publish_date).toLocaleDateString() : '—'}</td>
                        <td>
                          <div className="action-btns">
                            <button className="action-btn edit-btn" onClick={() => handleEditBlog(b)}><i className="fa-solid fa-pen"></i> Edit</button>
                            <button className="action-btn delete-btn" onClick={() => handleDeleteBlog(b)}><i className="fa-solid fa-trash"></i></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}

        {/* ═══════════ SETTINGS TAB ═══════════ */}
        {activeTab === 'settings' && (
          <>
            <div className="admin-settings-section">
              <div className="admin-settings-card">
                <div className="admin-settings-header">
                  <div className="settings-avatar">
                    <i className="fa-solid fa-crown"></i>
                  </div>
                  <div>
                    <h3>President Account</h3>
                    <p>Update your credentials and profile information</p>
                  </div>
                </div>

                <form onSubmit={handlePresidentUpdate} className="admin-settings-form" autoComplete="off">
                  {/* Name */}
                  <div className="settings-form-group">
                    <label><i className="fa-solid fa-user"></i> Full Name</label>
                    <input type="text" value={presName} onChange={e => setPresName(e.target.value)} placeholder="President Name" />
                  </div>

                  {/* Email */}
                  <div className="settings-form-group">
                    <label><i className="fa-solid fa-envelope"></i> Login Email</label>
                    <input type="email" value={presEmail} onChange={e => setPresEmail(e.target.value)} placeholder="admin@example.com" />
                  </div>

                  <div className="settings-divider">
                    <span>Password</span>
                  </div>

                  {/* Current Password */}
                  <div className="settings-form-group">
                    <label><i className="fa-solid fa-lock"></i> Current Password *</label>
                    <div className="settings-pwd-wrap">
                      <input
                        type={showCurrPwd ? 'text' : 'password'}
                        value={presCurrPwd}
                        onChange={e => setPresCurrPwd(e.target.value)}
                        placeholder="Required to save changes"
                      />
                      <button type="button" className="pwd-toggle" onClick={() => setShowCurrPwd(!showCurrPwd)}>
                        <i className={`fa-solid ${showCurrPwd ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                      </button>
                    </div>
                  </div>

                  {/* New Password */}
                  <div className="settings-form-group">
                    <label><i className="fa-solid fa-key"></i> New Password <span className="optional-label">(leave blank to keep current)</span></label>
                    <div className="settings-pwd-wrap">
                      <input
                        type={showNewPwd ? 'text' : 'password'}
                        value={presNewPwd}
                        onChange={e => setPresNewPwd(e.target.value)}
                        placeholder="Min. 6 characters"
                      />
                      <button type="button" className="pwd-toggle" onClick={() => setShowNewPwd(!showNewPwd)}>
                        <i className={`fa-solid ${showNewPwd ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                      </button>
                    </div>
                  </div>

                  {/* Confirm New Password */}
                  {presNewPwd && (
                    <div className="settings-form-group">
                      <label><i className="fa-solid fa-check-double"></i> Confirm New Password</label>
                      <input
                        type="password"
                        value={presConfirmPwd}
                        onChange={e => setPresConfirmPwd(e.target.value)}
                        placeholder="Re-enter new password"
                      />
                    </div>
                  )}

                  {presError && <div className="admin-error">{presError}</div>}
                  {presSuccess && <div className="admin-success">{presSuccess}</div>}

                  <button type="submit" className="admin-add-btn settings-save-btn" disabled={presLoading}>
                    {presLoading
                      ? <><i className="fa-solid fa-spinner fa-spin"></i> Saving...</>
                      : <><i className="fa-solid fa-floppy-disk"></i> Save Changes</>
                    }
                  </button>
                </form>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Modals */}
      {showEventModal && (
        <AddEventModal
          onClose={handleEventModalClose}
          onEventAdded={() => { fetchEvents(); showToast(editingEvent ? 'Event updated! ✅' : 'Event created! 🎉', 'success'); }}
          editEvent={editingEvent}
        />
      )}
      {showBlogModal && (
        <AddBlogModal
          onClose={handleBlogModalClose}
          onBlogSaved={() => { fetchBlogs(); showToast(editingBlog ? 'Blog updated! ✅' : 'Blog published! 🎉', 'success'); }}
          editBlog={editingBlog}
        />
      )}
    </div>
  );
}
