import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useTheme } from '../context/ThemeContext';
import Footer from './Footer';

export default function Layout({ darkMode = false }) {
  const { user, logout, isPresident } = useAuth();
  const { showToast } = useToast();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (q) navigate(`/videos?search=${encodeURIComponent(q)}`);
  };

  const handleSignOut = async () => {
    await logout();
    showToast('Signed out successfully', 'success');
    setTimeout(() => navigate('/'), 1200);
  };

  const roleBadge = isPresident
    ? <span className="role-badge club-member" style={{ background: 'linear-gradient(135deg, rgba(255,215,0,0.2), rgba(255,170,0,0.15))', color: '#ffd700', borderColor: 'rgba(255,215,0,0.3)' }}>👑 President</span>
    : <span className="role-badge club-member">🎬 Club Member</span>;

  return (
    <>
      {/* NAVBAR */}
      <nav className="navbar" style={darkMode ? { background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255,255,255,0.07)' } : undefined}>
        {/* Hamburger Toggle */}
        <button
          id="sidebar-toggle-btn"
          className={`sidebar-toggle-btn ${sidebarOpen ? 'sidebar-toggle-btn--open' : ''}`}
          onClick={() => setSidebarOpen(prev => !prev)}
          aria-label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
          title={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
        >
          <span className="hamburger-line"></span>
          <span className="hamburger-line"></span>
          <span className="hamburger-line"></span>
        </button>

        <NavLink to="/" className="nav-logo">
          <img src="/Capture.PNG" alt="AiMSA Logo" />
          <span>AiMSA<br />Video Platform</span>
        </NavLink>

        <form className="nav-search" onSubmit={handleSearch}>
          <input type="search" placeholder="Search videos…" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
          <button type="submit"><i className="fa fa-search"></i> Search</button>
        </form>

        <div className="nav-right">
          <NavLink to="/videos" className="nav-icon" title="Browse Videos">
            <i className="fa-solid fa-play-circle"></i>
          </NavLink>
          <a href="#" className="nav-icon" title="Notifications">
            <i className="fa-solid fa-bell"></i>
          </a>

          {/* ── THEME TOGGLE ── */}
          <button
            id="theme-toggle-btn"
            className="theme-toggle"
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle theme"
          >
            <span>{theme === 'dark' ? '🌙' : '☀️'}</span>
            <span className="toggle-track">
              <span className="toggle-thumb"></span>
            </span>
            <span>{theme === 'dark' ? 'Dark' : 'Light'}</span>
          </button>

          <div id="nav-auth">
            {user ? (
              <>
                <span className="nav-user">
                  <i className="fa-solid fa-circle-user"></i>{user.name}
                  {darkMode && roleBadge}
                </span>
                <span className="nav-signout" onClick={handleSignOut}>
                  <i className="fa-solid fa-right-from-bracket"></i> Sign Out
                </span>
              </>
            ) : (
              <NavLink to="/signin" className={`nav-btn ${darkMode ? 'btn-glow' : ''}`}>
                <i className="fa-solid fa-right-to-bracket"></i> Sign In
              </NavLink>
            )}
          </div>
        </div>
      </nav>

      {/* SIDEBAR */}
      <div
        className={`sidebar ${sidebarOpen ? 'sidebar--open' : 'sidebar--collapsed'}`}
        style={darkMode ? { background: 'linear-gradient(180deg, rgba(0,26,60,0.92), rgba(0,15,40,0.95))', backdropFilter: 'blur(16px)', borderRight: '1px solid rgba(31,160,255,0.15)' } : undefined}
      >
        <nav>
          <ul>
            <li><NavLink to="/" end className={({ isActive }) => isActive ? 'active' : ''}><i className="fa fa-house"></i><span className="sidebar-label">Home</span></NavLink></li>
            <li><NavLink to="/videos" className={({ isActive }) => isActive ? 'active' : ''}><i className="fa-solid fa-film"></i><span className="sidebar-label">Videos</span></NavLink></li>
            <li><NavLink to="/upload" className={({ isActive }) => isActive ? 'active' : ''}><i className="fa-solid fa-cloud-arrow-up"></i><span className="sidebar-label">Upload</span></NavLink></li>
            <li><NavLink to="/blog" className={({ isActive }) => isActive ? 'active' : ''}><i className="fa fa-blog"></i><span className="sidebar-label">Blog</span></NavLink></li>
            <li><NavLink to="/events" className={({ isActive }) => isActive ? 'active' : ''}><i className="fa-solid fa-calendar-days"></i><span className="sidebar-label">Events</span></NavLink></li>
            <li><NavLink to="/about" className={({ isActive }) => isActive ? 'active' : ''}><i className="fa fa-circle-info"></i><span className="sidebar-label">About AiMSA</span></NavLink></li>
            <li><NavLink to="/contact" className={({ isActive }) => isActive ? 'active' : ''}><i className="fa fa-envelope"></i><span className="sidebar-label">Contact Us</span></NavLink></li>
            {user && ['club_member', 'president'].includes(user.role) && (
              <li><NavLink to="/messages" className={({ isActive }) => isActive ? 'active' : ''}><i className="fa-solid fa-inbox"></i><span className="sidebar-label">Inbox</span></NavLink></li>
            )}
            {isPresident && (
              <li><NavLink to="/admin" className={({ isActive }) => isActive ? 'active' : ''} style={{ color: '#ffd700' }}><i className="fa-solid fa-crown"></i><span className="sidebar-label">Admin Dashboard</span></NavLink></li>
            )}
          </ul>
        </nav>
      </div>

      {/* CONTENT */}
      <div className={`page-content-wrapper ${sidebarOpen ? '' : 'sidebar-collapsed'}`}>
        <Outlet />
        {/* FOOTER */}
        <Footer />
      </div>
    </>
  );
}
