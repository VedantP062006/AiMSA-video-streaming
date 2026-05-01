import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ThemeProvider } from './context/ThemeContext';
import Layout from './components/Layout';

import HomePage from './pages/HomePage';
import VideosPage from './pages/VideosPage';
import PlayerPage from './pages/PlayerPage';
import UploadPage from './pages/UploadPage';
import SignInPage from './pages/SignInPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import EventDetailsPage from './pages/EventDetailsPage';
import EventsPage from './pages/EventsPage';
import BlogPage from './pages/BlogPage';
import BlogDetailPage from './pages/BlogDetailPage';
import MessagesPage from './pages/MessagesPage';

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <ToastProvider>
            <Routes>
              {/* Auth pages — no Layout wrapper */}
              <Route path="/signin" element={<SignInPage />} />
              <Route path="/forgot" element={<ForgotPasswordPage />} />

              {/* Home uses dark mode Layout */}
              <Route element={<Layout darkMode={true} />}>
                <Route path="/" element={<HomePage />} />
              </Route>

              {/* Normal pages with standard Layout */}
              <Route element={<Layout />}>
                <Route path="/videos" element={<VideosPage />} />
                <Route path="/player/:id" element={<PlayerPage />} />
                <Route path="/upload" element={<UploadPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/blog" element={<BlogPage />} />
                <Route path="/blog/:id" element={<BlogDetailPage />} />
                <Route path="/events" element={<EventsPage />} />
                <Route path="/event/:id" element={<EventDetailsPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/messages" element={<MessagesPage />} />
                <Route path="/admin" element={<AdminDashboardPage />} />
              </Route>
            </Routes>
          </ToastProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
