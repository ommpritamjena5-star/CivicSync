import { useEffect } from 'react';
import { Link, BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import Home from './pages/Home';
import RegisterComplaint from './pages/RegisterComplaint';
import TrackComplaint from './pages/TrackComplaint';
import MasterAdminDashboard from './pages/MasterAdminDashboard';
import DepartmentDashboard from './pages/DepartmentDashboard';
import MasterAdminLogin from './pages/MasterAdminLogin';
import DepartmentLogin from './pages/DepartmentLogin';
import ComplaintSuccess from './pages/ComplaintSuccess';
import CitizenSignup from './pages/CitizenSignup';
import { EarthScene } from './components/3d/EarthScene';
import { ShieldCheck } from 'lucide-react';
import { SOSButton } from './components/shared/SOSButton';
import { Chatbot } from './components/shared/Chatbot';
import { isAuthenticated, isCitizenAuthenticated } from './store/auth';

// Scroll to top on route change
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function AppContent() {
  const location = useLocation();
  const isAuth = isAuthenticated();
  const isCitizenAuth = isCitizenAuthenticated();

  // Define routes that shouldn't show the footer or the floating admin button
  const isPortalOrDashboard = [
    '/admin-login',
    '/dept-login',
    '/master-admin',
    '/department'
  ].includes(location.pathname);

  const showFooter = !isPortalOrDashboard;
  const showAdminLogin = !isAuth && !isCitizenAuth && location.pathname === '/';

  return (
    <div style={{ position: 'relative', width: '100%', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <EarthScene style={{ position: 'fixed', zIndex: -1 }} />
      <Navbar />
      <main className="page-container" style={{ flex: 1 }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/signup" element={<CitizenSignup />} />
          <Route path="/register-complaint" element={<RegisterComplaint />} />
          <Route path="/track-complaint" element={<TrackComplaint />} />

          {/* Admin & Department Routes */}
          <Route path="/admin-login" element={<MasterAdminLogin />} />
          <Route path="/dept-login" element={<DepartmentLogin />} />
          <Route path="/admin" element={<Navigate to="/admin-login" replace />} />
          <Route path="/portal" element={<Navigate to="/dept-login" replace />} />

          <Route path="/master-admin" element={<MasterAdminDashboard />} />
          <Route path="/department" element={<DepartmentDashboard />} />

          <Route path="/complaint-success" element={<ComplaintSuccess />} />
        </Routes>
      </main>

      {showAdminLogin && (
        <Link
          to="/admin-login"
          style={{
            position: 'fixed',
            bottom: '24px',
            right: '24px',
            zIndex: 100,
            color: 'rgba(0, 240, 255, 0.6)',
            textDecoration: 'none',
            fontSize: '0.85rem',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '12px 20px',
            background: 'rgba(5, 26, 41, 0.8)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(0, 240, 255, 0.2)',
            borderRadius: '12px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
            transition: 'all 0.3s ease'
          }}
          className="admin-login-float"
        >
          <ShieldCheck size={16} /> Admin Portal
        </Link>
      )}

      {/* Global Emergency SOS Button */}
      {(!isPortalOrDashboard && isCitizenAuth) && <SOSButton />}

      {/* Global CivicBot Assistant */}
      <Chatbot />

      {showFooter && <Footer />}
    </div>
  );
}

function App() {
  return (
    <Router>
      <ScrollToTop />
      <AppContent />
    </Router>
  );
}

export default App;
