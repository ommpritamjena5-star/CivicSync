import { useLocation, Link, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle, Navigation } from 'lucide-react';

const ComplaintSuccess = () => {
    const location = useLocation();
    const complaintId = location.state?.complaintId;
    const email = location.state?.email;

    if (!complaintId) {
        return <Navigate to="/register-complaint" replace />;
    }

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-panel"
            style={{ maxWidth: '600px', margin: '40px auto', padding: '60px 40px', textAlign: 'center' }}
        >
            <CheckCircle size={80} color="var(--success-green)" style={{ margin: '0 auto 24px' }} />
            <h2 className="page-title" style={{ fontSize: '2rem' }}>Complaint Submitted!</h2>
            <p className="page-subtitle" style={{ fontSize: '1.2rem', marginBottom: '24px' }}>
                Your complaint has been successfully registered.
            </p>

            <div className="glass-card" style={{ padding: '24px', background: 'rgba(52, 199, 89, 0.1)', borderColor: 'rgba(52, 199, 89, 0.3)', marginBottom: '32px' }}>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '8px' }}>Complaint ID</p>
                <p style={{ fontSize: '2rem', fontWeight: 700, letterSpacing: '2px', color: 'white' }}>{complaintId}</p>
            </div>

            <div style={{ marginBottom: '32px', padding: '20px', background: 'rgba(0, 240, 255, 0.05)', borderRadius: '12px', border: '1px solid rgba(0, 240, 255, 0.1)' }}>
                <p style={{ color: 'white', fontWeight: 500, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent-cyan)', display: 'inline-block' }} />
                    Confirmation message sent to {email}
                </p>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '8px' }}>Please check your inbox for the tracking details.</p>
            </div>

            <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
                <Link to="/register-complaint" className="btn-primary" style={{ textDecoration: 'none' }}>
                    Register Another Issue
                </Link>
                <Link
                    to="/track-complaint"
                    state={{ searchId: complaintId }}
                    className="glass-card"
                    style={{ padding: '12px 24px', color: 'white', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px', transition: 'all 0.3s' }}
                >
                    Track Status
                    <Navigation size={18} />
                </Link>
            </div>
        </motion.div>
    );
};

export default ComplaintSuccess;
