import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Building2 } from 'lucide-react';
import { login } from '../store/auth';
import { LoadingOverlay } from '../components/shared/Loading';

const DepartmentLogin = () => {
    const navigate = useNavigate();
    const [selectedDept, setSelectedDept] = useState('Road/Infrastructure');
    const [pin, setPin] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        if (pin === '1234') {
            login(selectedDept);
            navigate('/department');
        } else {
            setError('Invalid PIN code. Please use 1234 for demo.');
            setIsLoading(false);
        }
    };

    return (
        <>
            <AnimatePresence>
                {isLoading && <LoadingOverlay label={`Accessing ${selectedDept} Terminal...`} />}
            </AnimatePresence>
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-panel"
                style={{ maxWidth: '450px', margin: '80px auto', padding: '40px', textAlign: 'center' }}
            >
                <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'rgba(0, 240, 255, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', border: '1px solid rgba(0, 240, 255, 0.3)' }}>
                    <Building2 size={40} color="var(--accent-cyan)" />
                </div>
                <h2 className="page-title" style={{ fontSize: '1.8rem' }}>Department Portal</h2>
                <p className="page-subtitle" style={{ marginBottom: '32px' }}>Login to your specific department workspace</p>

                <form onSubmit={handleLogin} style={{ textAlign: 'left' }}>
                    <div className="form-group">
                        <label className="form-label">Select Your Department</label>
                        <select
                            className="form-select"
                            value={selectedDept}
                            onChange={(e) => setSelectedDept(e.target.value)}
                            style={{ marginBottom: '20px' }}
                        >
                            <option value="Road/Infrastructure">Road & Infrastructure</option>
                            <option value="Water Supply">Water Supply</option>
                            <option value="Electricity">Electricity</option>
                            <option value="Sanitation">Sanitation</option>
                            <option value="Public Security">Public Security</option>
                            <option value="Other">Other Departments</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label className="form-label">Department Access PIN</label>
                        <input
                            type="password"
                            className="form-input"
                            placeholder="Enter PIN (1234)"
                            value={pin}
                            onChange={(e) => setPin(e.target.value)}
                            required
                        />
                        {error && <p style={{ color: 'var(--accent-red)', fontSize: '0.85rem', marginTop: '8px', margin: 0 }}>{error}</p>}
                    </div>
                    <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '10px' }}>Enter Workspace</button>
                </form>
            </motion.div>
        </>
    );
};

export default DepartmentLogin;
