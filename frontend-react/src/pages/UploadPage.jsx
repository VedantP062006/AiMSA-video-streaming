import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Link } from 'react-router-dom';

export default function UploadPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [videoFile, setVideoFile] = useState(null);
  const [thumbFile, setThumbFile] = useState(null);
  const [thumbPreview, setThumbPreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('');

  const handleThumbChange = (e) => {
    const file = e.target.files[0];
    setThumbFile(file);
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => setThumbPreview(ev.target.result);
      reader.readAsDataURL(file);
    } else {
      setThumbPreview(null);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!user) { showToast('Please sign in first', 'error'); return; }
    if (!title.trim() || !category || !videoFile) {
      showToast('Please fill all required fields', 'error'); return;
    }

    const formData = new FormData();
    formData.append('title', title.trim());
    formData.append('description', description.trim());
    formData.append('category', category);
    formData.append('video', videoFile);
    if (thumbFile) formData.append('thumbnail', thumbFile);

    setUploading(true);
    setProgress(0);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/videos/upload');
    xhr.withCredentials = true;

    xhr.upload.addEventListener('progress', (e) => {
      if (e.lengthComputable) {
        const pct = Math.round((e.loaded / e.total) * 100);
        setProgress(pct);
        setStatus(`Uploading… ${pct}%`);
      }
    });

    xhr.addEventListener('load', () => {
      if (xhr.status === 200) {
        showToast('Video uploaded successfully! 🎉', 'success');
        setStatus('Upload complete!');
        setTimeout(() => { window.location.href = '/videos'; }, 1500);
      } else {
        let msg = 'Upload failed';
        try { msg = JSON.parse(xhr.responseText).error || msg; } catch (_) {}
        showToast(msg, 'error');
        setUploading(false);
      }
    });

    xhr.addEventListener('error', () => {
      showToast('Network error. Please try again.', 'error');
      setUploading(false);
    });

    xhr.send(formData);
  };

  return (
    <div className="page-content">
      <div className="page-header">
        <h1><i className="fa-solid fa-cloud-arrow-up"></i> Upload Video</h1>
        <p>Share your departmental videos, lectures, and events with the AiMSA community</p>
      </div>

      <div className="form-card">
        <h2><i className="fa-solid fa-video"></i> Video Details</h2>

        {/* Not logged in notice */}
        {!user && (
          <div style={{ display: 'flex', background: '#fff3cd', border: '1px solid #ffc107', borderRadius: '10px', padding: '18px 22px', marginBottom: '20px', color: '#856404', alignItems: 'flex-start', gap: '12px' }}>
            <i className="fa-solid fa-triangle-exclamation" style={{ fontSize: '22px' }}></i>
            <div><strong>Sign in required</strong><br />You must <Link to="/signin" style={{ color: 'var(--blue)', fontWeight: 600 }}>sign in</Link> as an AiMSA Club Member to upload videos.</div>
          </div>
        )}

        {user && (
          <form onSubmit={handleSubmit} autoComplete="off">
            <div className="form-group">
              <label>Video Title <span style={{ color: '#e03e3e' }}>*</span></label>
              <input type="text" placeholder="e.g. Introduction to Machine Learning — Workshop 2024" value={title} onChange={e => setTitle(e.target.value)} required />
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea placeholder="Describe the video content, event details, speaker info…" value={description} onChange={e => setDescription(e.target.value)} />
            </div>

            <div className="form-group">
              <label>Category <span style={{ color: '#e03e3e' }}>*</span></label>
              <select value={category} onChange={e => setCategory(e.target.value)} required>
                <option value="">— Select a category —</option>
                <option value="Workshop">Workshop</option>
                <option value="Event">Event</option>
                <option value="Tutorial">Tutorial</option>
                <option value="Seminar">Seminar</option>
                <option value="Lecture">Lecture</option>
                <option value="Hackathon">Hackathon</option>
                <option value="General">General</option>
              </select>
            </div>

            <div className="form-group">
              <label>Video File <span style={{ color: '#e03e3e' }}>*</span> <small style={{ color: '#888' }}>(MP4/WebM/OGG, max 2GB)</small></label>
              <input type="file" accept="video/mp4,video/webm,video/ogg,video/quicktime" onChange={e => setVideoFile(e.target.files[0])} required />
              {uploading && (
                <>
                  <div className="progress-wrap" style={{ display: 'block' }}>
                    <div className="progress-bar" style={{ width: progress + '%' }}></div>
                  </div>
                  <div style={{ fontSize: '13px', color: '#888', marginTop: '4px' }}>{status}</div>
                </>
              )}
            </div>

            <div className="form-group">
              <label>Thumbnail <small style={{ color: '#888' }}>(optional — JPG/PNG)</small></label>
              <input type="file" accept="image/*" onChange={handleThumbChange} />
              {thumbPreview && (
                <div style={{ marginTop: '10px' }}>
                  <img src={thumbPreview} alt="Thumbnail preview" style={{ maxWidth: '200px', maxHeight: '120px', borderRadius: '8px', border: '2px solid #e0e6f0' }} />
                </div>
              )}
            </div>

            <button type="submit" className="btn btn-primary" style={{ marginTop: '8px' }} disabled={uploading}>
              {uploading
                ? <><i className="fa-solid fa-spinner fa-spin"></i> Uploading…</>
                : <><i className="fa-solid fa-cloud-arrow-up"></i> Upload Video</>}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
