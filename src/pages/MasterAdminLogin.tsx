import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Crown, ArrowLeft } from 'lucide-react';
import { login } from '../store/auth';
import { LoadingOverlay } from '../components/shared/Loading';
import { AnimatePresence } from 'framer-motion';

const MasterAdminLogin = () => {
    const navigate = useNavigate();
    const [pin, setPin] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        const expectedPin = import.meta.env.VITE_MASTER_ADMIN_PIN || 'demo_admin';
        if (pin === expectedPin) {
            login('All');
            navigate('/master-admin');
        } else {
            setError('Invalid System PIN. Access Denied.');
            setIsLoading(false);
        }
    };

    return (
        <>
            <AnimatePresence>
                {isLoading && <LoadingOverlay label="Authenticating System..." />}
            </AnimatePresence>
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="glass-panel"
                style={{ maxWidth: '400px', margin: '100px auto', padding: '40px', textAlign: 'center', borderTop: '4px solid var(--accent-cyan)' }}
            >
                <div style={{ position: 'relative' }}>
                    <button 
                        onClick={() => navigate('/')} 
                        className="btn-primary" 
                        style={{ position: 'absolute', top: '-20px', left: '-20px', padding: '8px', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)' }}
                    >
                        <ArrowLeft size={24} />
                    </button>
                    <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'rgba(0, 240, 255, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
                        <Crown size={40} color="var(--accent-cyan)" />
                    </div>
                </div>
                <h2 className="page-title" style={{ fontSize: '1.8rem' }}>Master Admin</h2>
                <p className="page-subtitle" style={{ marginBottom: '32px' }}>System-wide oversight & control</p>

                <form onSubmit={handleLogin} style={{ textAlign: 'left' }}>
                    <div className="form-group">
                        <label className="form-label">System Authentication PIN</label>
                        <input
                            type="password"
                            className="form-input"
                            placeholder="Enter Admin Password"
                            value={pin}
                            onChange={(e) => setPin(e.target.value)}
                            required
                            autoFocus
                        />
                        {error && <p style={{ color: 'var(--accent-red)', fontSize: '0.85rem', marginTop: '8px' }}>{error}</p>}
                    </div>
                    <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '10px' }}>Authorize Access</button>
                </form>
            </motion.div>
        </>
    );
};

export default MasterAdminLogin;
