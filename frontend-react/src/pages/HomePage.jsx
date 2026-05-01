import { useEffect, useRef, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './HomePage.css';

export default function HomePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const particlesRef = useRef(null);
  const [statVideos, setStatVideos] = useState('—');
  const [statViews, setStatViews] = useState('—');
  const [openFaq, setOpenFaq] = useState(null);

  // Particles
  useEffect(() => {
    const container = particlesRef.current;
    if (!container) return;
    for (let i = 0; i < 30; i++) {
      const p = document.createElement('div');
      p.className = 'particle';
      const size = Math.random() * 5 + 2;
      p.style.cssText = `width:${size}px;height:${size}px;left:${Math.random() * 100}%;animation-duration:${Math.random() * 10 + 8}s;animation-delay:${Math.random() * -12}s;opacity:${Math.random() * 0.5 + 0.2};`;
      container.appendChild(p);
    }
    return () => { container.innerHTML = ''; };
  }, []);

  // Stats
  const animateCount = useCallback((setter, target) => {
    let start = 0;
    const step = target / 40;
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setter(target); clearInterval(timer); }
      else setter(Math.floor(start));
    }, 30);
  }, []);

  useEffect(() => {
    fetch('/api/videos')
      .then(r => r.ok ? r.json() : [])
      .then(vids => {
        const totalViews = vids.reduce((s, v) => s + (v.views || 0), 0);
        animateCount(setStatVideos, vids.length);
        animateCount(setStatViews, totalViews);
      })
      .catch(() => { setStatVideos('0'); setStatViews('0'); });
  }, [animateCount]);

  const toggleFaq = (index) => {
    setOpenFaq(prev => prev === index ? null : index);
  };

  const faqItems = [
    { q: 'How do I upload a video?', a: 'Only AiMSA club members can upload videos. Sign in with your club member account, then click the Upload button in the sidebar or the upload ring on the homepage.' },
    { q: 'Do I need an account to watch videos?', a: 'No! Everyone can browse and watch videos without an account. Accounts are only needed for club members who upload content.' },
    { q: 'What video formats are supported?', a: 'We support MP4, WebM, and MKV formats. MP4 is recommended for the best compatibility across all browsers.' },
    { q: 'How can I join AiMSA?', a: 'Click the "Join AiMSA" button on the homepage or visit the Sign Up page. Membership is open to students of the CSE (AI & ML) Department at PCCOE, Pune.' },
    { q: 'Can I leave feedback on videos?', a: 'Yes! Anyone can rate and leave feedback on all videos without needing an account. Just open a video and scroll to the feedback section.' },
  ];

  return (
    <>
      {/* ANIMATED BACKGROUND */}
      <div className="hero-bg">
        <div className="orb orb-1"></div>
        <div className="orb orb-2"></div>
        <div className="orb orb-3"></div>
      </div>

      {/* PARTICLES */}
      <div id="particles" ref={particlesRef}></div>

      {/* MAIN CONTENT */}
      <div className="home-page">
        <div className="upload-center">
          <div className="orbit"></div>
          <div className="orbit-2"></div>
          <Link to="/upload" className="upload-ring-outer" title="Upload a Video">
            <div className="upload-ring-inner">
              <img src="/upload.png" alt="Upload" />
              <span>Upload</span>
            </div>
          </Link>
          <div className="upload-hint-text">Click to share your videos</div>
        </div>

        {/* Hero text */}
        <div className="hero-section">
          <div className="hero-chips">
            <span className="chip"><i className="fa-solid fa-brain"></i> AI &amp; ML Dept.</span>
            <span className="chip"><i className="fa-solid fa-building-columns"></i> PCCOE, Pune</span>
            <span className="chip"><i className="fa-brands fa-nvidia" style={{ color: '#76b900' }}></i> NVIDIA Student Network</span>
          </div>
          <h1 className="hero-title">Welcome to<br /><span className="hl">AiMSA Video Platform</span></h1>
          <p className="hero-sub">
            The central digital media hub for the Department of CSE (AI &amp; ML) at PCCOE, Pune.
            Watch lectures, workshops, seminars and student activities — all in one place.
          </p>
          <div className="hero-actions">
            <Link to="/videos" className="btn btn-glow"><i className="fa-solid fa-play"></i> Browse Videos</Link>
            {!user && <Link to="/signup" className="btn btn-glass"><i className="fa-solid fa-user-plus"></i> Join AiMSA</Link>}
            <Link to="/about" className="btn btn-glass"><i className="fa-solid fa-circle-info"></i> About AiMSA</Link>
          </div>
        </div>

        {/* Stats */}
        <div className="stats-row">
          <div className="stat-card">
            <i className="fa-solid fa-video"></i>
            <div className="stat-num">{statVideos}</div>
            <div className="stat-label">Videos</div>
          </div>
          <div className="stat-card">
            <i className="fa-solid fa-eye"></i>
            <div className="stat-num">{statViews}</div>
            <div className="stat-label">Total Views</div>
          </div>
          <div className="stat-card">
            <i className="fa-solid fa-layer-group"></i>
            <div className="stat-num">5+</div>
            <div className="stat-label">Categories</div>
          </div>
          <div className="stat-card">
            <i className="fa-solid fa-star"></i>
            <div className="stat-num">∞</div>
            <div className="stat-label">Community</div>
          </div>
        </div>

        {/* Features */}
        <div className="features-section">
          <h2><i className="fa-solid fa-sparkles"></i> Platform Features</h2>
          <div className="features-grid">
            <div className="feature-card">
              <i className="fa-solid fa-play-circle"></i>
              <h4>HD Video Streaming</h4>
              <p>Watch departmental content with the HTML5 native video player</p>
            </div>
            <div className="feature-card">
              <i className="fa-solid fa-cloud-arrow-up"></i>
              <h4>Club Member Upload</h4>
              <p>AiMSA club members can upload and manage video content</p>
            </div>
            <div className="feature-card">
              <i className="fa-solid fa-comments"></i>
              <h4>Open Feedback</h4>
              <p>Anyone can rate and leave feedback on all videos without an account</p>
            </div>
            <div className="feature-card">
              <i className="fa-solid fa-magnifying-glass"></i>
              <h4>Smart Search</h4>
              <p>Find videos by title, category, uploader, or keyword</p>
            </div>
          </div>
        </div>

        {/* FAQ */}
        <div className="faq-section">
          <h2><i className="fa-solid fa-circle-question"></i> Frequently Asked Questions</h2>
          {faqItems.map((item, i) => (
            <div className={`faq-item ${openFaq === i ? 'open' : ''}`} key={i}>
              <button className="faq-question" onClick={() => toggleFaq(i)}>
                <span>{item.q}</span>
                <i className="fa-solid fa-chevron-down"></i>
              </button>
              <div className="faq-answer">
                <p>{item.a}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
