import { Link } from 'react-router-dom';
import './AboutPage.css';

export default function AboutPage() {
  return (
    <div className="page-content fade-in-up">
      {/* Hero */}
      <div className="hero-banner">
        <div>
          <h1><span>AiMSA</span></h1>
          <p>Artificial Intelligence &amp; Machine Learning Students Association<br />
            CSE — AI &amp; ML Dept. | PCCOE, Pune</p>
        </div>
      </div>

      {/* Author info */}
      <div className="pub-info">
        <div className="pub-avatar"><i className="fa-solid fa-brain"></i></div>
        <div>
          <h4>Published by AiMSA Team &nbsp;·&nbsp; PCCOE, Pune</h4>
          <p>
            <i className="fa-solid fa-calendar"></i> Established December 2022 &nbsp;&nbsp;
            <i className="fa-solid fa-users"></i> CSE (AI &amp; ML) Dept. &nbsp;&nbsp;
            <i className="fa-brands fa-nvidia" style={{ color: '#76b900' }}></i> NVIDIA Student Network Member
          </p>
        </div>
      </div>

      {/* About */}
      <div className="about-card">
        <h2><i className="fa-solid fa-circle-info"></i> About AiMSA</h2>
        <p>
          <strong>AiMSA (Artificial Intelligence and Machine Learning Students Association)</strong> is a student-driven association of the Department of Computer Science &amp; Engineering (AI &amp; ML) at <strong>PCCOE, Pune</strong>. It was established in <strong>December 2022</strong> under the guidance of <strong>Dr. Anuradha Thakare</strong>.
        </p>
        <p>
          The objective of AiMSA is to create a dynamic platform where students enhance their technical expertise, leadership qualities, and innovation mindset through curricular and extracurricular activities.
        </p>
        <p>
          AiMSA manages and organizes departmental events, workshops, hackathons, seminars, and student-centric initiatives. It is a proud member of the <strong>NVIDIA Student Network</strong> — one of the most prestigious global AI education alliances.
        </p>
        <p>
          This Video Streaming Platform is AiMSA's latest initiative — a central digital media hub where all departmental content is archived, accessible, and shareable for students and faculty.
        </p>
      </div>

      {/* Info boxes */}
      <div className="info-grid">
        {[
          { icon: 'fa-brain', title: 'AI & ML Focus', desc: 'Hands-on learning, workshops, and real-world exposure to AI/ML technologies.' },
          { icon: 'fa-users', title: 'Student Community', desc: 'Driven by students, for students. A truly student-led initiative at PCCOE.' },
          { icon: 'fa-lightbulb', title: 'Innovation Hub', desc: 'Encouraging creativity, problem-solving, and out-of-the-box thinking.' },
          { icon: 'fa-handshake', title: 'Industry Connect', desc: 'Collaborations, NVIDIA partnership, and industry-oriented initiatives.' },
          { icon: 'fa-trophy', title: 'Hackathons', desc: 'Regular hackathons and competitive programming events for students.' },
          { icon: 'fa-chalkboard-teacher', title: 'Expert Seminars', desc: 'Guest lectures and seminars from industry experts and researchers.' },
        ].map((item, i) => (
          <div className="info-box" key={i}>
            <i className={`fa-solid ${item.icon}`}></i>
            <h3>{item.title}</h3>
            <p>{item.desc}</p>
          </div>
        ))}
      </div>

      <div style={{ textAlign: 'center', paddingBottom: '20px' }}>
        <Link to="/videos" className="btn btn-primary"><i className="fa-solid fa-play"></i> Watch AiMSA Videos</Link>
        &nbsp;&nbsp;
        <Link to="/contact" className="btn btn-outline"><i className="fa-solid fa-envelope"></i> Contact Us</Link>
      </div>
    </div>
  );
}
