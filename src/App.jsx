import { useState, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import VideoIntro from './components/VideoIntro';
import PhotoCanvas from './components/PhotoCanvas';
import ParticleBackground from './components/ui/ParticleBackground';
import Orb from './components/ui/Orb';
import CardNav from './components/ui/CardNav';
import HeroSection from './components/HeroSection';
import WorkShowcase from './components/WorkShowcase';
import AchievementsSection from './components/AchievementsSection';
import ProjectsSection from './components/ProjectsSection';
import ContactSection from './components/ContactSection';
import AdminPanel from './admin/AdminPanel';
import { usePortfolioData } from './hooks/usePortfolioData';
import VideoModal from './components/ui/VideoModal';
import './App.css';

const NAV_ITEMS = [
  {
    label: 'About',
    accentColor: 'hsl(260, 100%, 60%)',
    links: [
      { label: 'Who I am', ariaLabel: 'About me', href: '#hero' },
      { label: 'My Story', ariaLabel: 'My background', href: '#hero' },
    ],
  },
  {
    label: 'Work',
    accentColor: 'hsl(220, 100%, 60%)',
    links: [
      { label: 'Projects', ariaLabel: 'View projects', href: '#projects' },
      { label: 'Showreel', ariaLabel: 'Watch showreel', action: 'showreel' },
      { label: 'Achievements', ariaLabel: 'Achievements', href: '#achievements' },
    ],
  },
  {
    label: 'Contact',
    accentColor: 'hsl(320, 95%, 60%)',
    links: [
      { label: 'Email me', ariaLabel: 'Send an email', href: '#contact' },
      { label: 'LinkedIn', ariaLabel: 'LinkedIn profile', href: '#contact' },
      { label: 'GitHub', ariaLabel: 'GitHub profile', href: '#contact' },
    ],
  },
];

function PortfolioView() {
  const [showIntro, setShowIntro] = useState(true);
  const [isShowreelOpen, setIsShowreelOpen] = useState(false);
  // Live data — updates instantly when admin saves
  const { personal, achievements, projects, videos } = usePortfolioData();

  const handleIntroComplete = () => {
    setShowIntro(false);
  };

  return (
    <Suspense fallback={<div className="loading-fallback" style={{ background: '#000', height: '100vh' }} />}>
      {showIntro && (
        <VideoIntro
          onComplete={handleIntroComplete}
          name={personal?.name || 'Vishnu'}
          role="Developer · Creator"
        />
      )}

      {!showIntro && (
        <div className="portfolio-container">
          <PhotoCanvas photoUrl={personal?.photo} />

          <div className="background-orb-container" style={{
            position: 'fixed',
            inset: 0,
            zIndex: -2,
            pointerEvents: 'none',
            opacity: 0.8
          }}>
            <Orb
              hue={260}
              hoverIntensity={0.5}
              rotateOnHover={true}
            />
          </div>


          {/* Navigation */}
          <CardNav
            name={personal?.name}
            items={NAV_ITEMS.map(item => ({
              ...item,
              links: item.links.map(link => ({
                ...link,
                onClick: link.action === 'showreel' ? () => setIsShowreelOpen(true) : null
              }))
            }))}
            ease="power3.out"
          />

          <VideoModal
            isOpen={isShowreelOpen}
            onClose={() => setIsShowreelOpen(false)}
            videoUrl={personal?.showreel}
            title="Main Showreel"
          />

          <main className="portfolio-main">
            <section id="hero"><HeroSection personal={personal} /></section>
            <section id="work"><WorkShowcase videos={videos} showreel={personal?.showreel} /></section>
            <section id="achievements"><AchievementsSection achievements={achievements} /></section>
            <section id="projects"><ProjectsSection projects={projects} /></section>
            <section id="contact"><ContactSection personal={personal} /></section>
          </main>
        </div>
      )}
    </Suspense>
  );
}

function AdminProtection({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();
    const adminPassword = import.meta.env.VITE_ADMIN_PASSWORD || 'checkoU1234';

    if (password === adminPassword) {
      setIsAuthenticated(true);
      setError('');
    } else {
      setError('Incorrect password');
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="admin-login">
        <div className="login-card">
          <h2>Admin Login</h2>
          <form onSubmit={handleLogin}>
            <input
              type="password"
              placeholder="Enter admin password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoFocus
            />
            <button type="submit">Login</button>
            {error && <p className="error">{error}</p>}
          </form>
          <a href="/" className="back-link">← Back to Portfolio</a>
        </div>
      </div>
    );
  }

  return children;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PortfolioView />} />
        <Route
          path="/admin"
          element={
            <AdminProtection>
              <AdminPanel />
            </AdminProtection>
          }
        />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
