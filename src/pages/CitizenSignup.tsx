import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { UserPlus, ArrowLeft, Navigation, MapPin } from 'lucide-react';
import { registerCitizen, loginCitizen, resetPassword } from '../store/auth';
import type { CitizenData } from '../store/auth';
import { LoadingOverlay } from '../components/shared/Loading';

const CitizenSignup = () => {
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const [isFetchingLocation, setIsFetchingLocation] = useState(false);
    const [isLoginMode, setIsLoginMode] = useState(false);
    const [isForgotPasswordMode, setIsForgotPasswordMode] = useState(false);
    const [isResetVerified, setIsResetVerified] = useState(false);
    
    const [loginEmail, setLoginEmail] = useState('');
    const [loginPassword, setLoginPassword] = useState('');
    const [loginError, setLoginError] = useState('');
    
    const [resetEmail, setResetEmail] = useState('');
    const [resetPhone, setResetPhone] = useState('');
    const [newPassword, setNewPassword] = useState('');
    
    const [formData, setFormData] = useState<CitizenData>({
        name: '',
        email: '',
        password: '',
        phone: '',
        emergencyName: '',
        emergencyContact: '',
        emergencyEmail: '',
        bloodGroup: '',
        location: ''
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const fetchLocation = () => {
        if (!navigator.geolocation) {
            alert('Geolocation is not supported by your browser');
            return;
        }
        setIsFetchingLocation(true);
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                setFormData(prev => ({ ...prev, location: `${latitude.toFixed(4)}, ${longitude.toFixed(4)}` }));
                setIsFetchingLocation(false);
            },
            () => {
                alert('Unable to retrieve your location. Please ensure you have granted location permissions.');
                setIsFetchingLocation(false);
            }
        );
    };

    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoginError('');
        setIsLoading(true);
        
        if (isLoginMode) {
            const result = await loginCitizen({ email: loginEmail, password: loginPassword });
            if (result.success) {
                navigate('/');
            } else {
                setLoginError(result.error || 'Invalid email or password');
                setIsLoading(false);
            }
        } else {
            const result = await registerCitizen(formData);
            if (result.success) {
                navigate('/');
            } else {
                setLoginError(result.error || 'Registration failed. Please try again.');
                setIsLoading(false);
            }
        }
    };

    const handleResetPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoginError('');
        setIsLoading(true);
        
        if (!isResetVerified) {
            const result = await loginCitizen({ email: resetEmail, phone: resetPhone, isResetVerification: true });
            if (result.success) {
                setIsResetVerified(true);
                setIsLoading(false);
            } else {
                setLoginError(result.error || 'No matching account found with that email and phone number.');
                setIsLoading(false);
            }
        } else {
            const result = await resetPassword(resetEmail, newPassword);
            if (result.success) {
                navigate('/');
            } else {
                setLoginError(result.error || 'Failed to update password. Please try again.');
                setIsLoading(false);
            }
        }
    };

    return (
        <>
            <AnimatePresence>
                {isLoading && <LoadingOverlay label="Creating Citizen Profile..." />}
            </AnimatePresence>
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="glass-panel"
                style={{ maxWidth: '600px', margin: '60px auto', padding: '40px', textAlign: 'center', borderTop: '4px solid var(--accent-cyan)' }}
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
                        <UserPlus size={40} color="var(--accent-cyan)" />
                    </div>
                </div>
                <h2 className="page-title" style={{ fontSize: '1.8rem', marginBottom: '8px' }}>
                    {isForgotPasswordMode ? 'Reset Password' : isLoginMode ? 'Citizen Sign In' : 'Citizen Registration'}
                </h2>
                <p className="page-subtitle" style={{ marginBottom: '32px' }}>
                    {isForgotPasswordMode ? 'Enter your details to create a new password.' : isLoginMode ? 'Welcome back! Sign in to continue.' : 'Join the platform to file complaints and receive updates.'}
                </p>

                <form onSubmit={isForgotPasswordMode ? handleResetPassword : handleSignup} style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    
                    {loginError && (
                        <div style={{ padding: '12px', background: 'rgba(255, 59, 48, 0.1)', border: '1px solid rgba(255, 59, 48, 0.3)', borderRadius: '8px', color: 'var(--accent-red)', fontSize: '0.9rem', textAlign: 'center' }}>
                            {loginError}
                        </div>
                    )}

                    {isForgotPasswordMode ? (
                        <>
                            {!isResetVerified ? (
                                <>
                                    <div className="form-group" style={{ marginBottom: 0 }}>
                                        <label className="form-label">Registered Email</label>
                                        <input type="email" className="form-input" name="resetEmail" placeholder="rahul@example.com" value={resetEmail} onChange={(e) => setResetEmail(e.target.value)} required />
                                    </div>
                                    <div className="form-group" style={{ marginBottom: 0 }}>
                                        <label className="form-label">Registered Phone Number</label>
                                        <input type="tel" className="form-input" name="resetPhone" placeholder="+91 9876543210" value={resetPhone} onChange={(e) => setResetPhone(e.target.value)} required />
                                    </div>
                                </>
                            ) : (
                                <div className="form-group" style={{ marginBottom: 0 }}>
                                    <label className="form-label">New Password</label>
                                    <input type="password" className="form-input" name="newPassword" placeholder="Create a new password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required minLength={6} />
                                </div>
                            )}
                        </>
                    ) : isLoginMode ? (
                        <>
                            <div className="form-group" style={{ marginBottom: 0 }}>
                                <label className="form-label">Email Address</label>
                                <input type="email" className="form-input" name="loginEmail" placeholder="rahul@example.com" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} required />
                            </div>
                            <div className="form-group" style={{ marginBottom: 0 }}>
                                <label className="form-label">Password</label>
                                <input type="password" className="form-input" name="loginPassword" placeholder="••••••••" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} required />
                            </div>
                        </>
                    ) : (
                        <>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                                <div className="form-group" style={{ marginBottom: 0 }}>
                                    <label className="form-label">Full Name</label>
                                    <input type="text" className="form-input" name="name" placeholder="Rahul Sharma" value={formData.name} onChange={handleChange} required />
                                </div>
                                <div className="form-group" style={{ marginBottom: 0 }}>
                                    <label className="form-label">Email Address</label>
                                    <input type="email" className="form-input" name="email" placeholder="rahul@example.com" value={formData.email} onChange={handleChange} required />
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                                <div className="form-group" style={{ marginBottom: 0 }}>
                                    <label className="form-label">Mobile Number</label>
                                    <input type="tel" className="form-input" name="phone" placeholder="+91 9876543210" value={formData.phone} onChange={handleChange} required />
                                </div>
                                <div className="form-group" style={{ marginBottom: 0 }}>
                                    <label className="form-label">Password</label>
                                    <input type="password" className="form-input" name="password" placeholder="Create a password" value={formData.password} onChange={handleChange} required minLength={6} />
                                </div>
                            </div>
                            
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                            <label className="form-label">Emergency Contact Name</label>
                            <input type="text" className="form-input" name="emergencyName" placeholder="Priya Verma" value={formData.emergencyName} onChange={handleChange} required />
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                            <label className="form-label">Emergency Contact No.</label>
                            <input type="tel" className="form-input" name="emergencyContact" placeholder="Family/Friend No." value={formData.emergencyContact} onChange={handleChange} required />
                        </div>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                            <label className="form-label">Emergency Contact Email</label>
                            <input type="email" className="form-input" name="emergencyEmail" placeholder="family@example.com" value={formData.emergencyEmail} onChange={handleChange} required />
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                            <label className="form-label">Blood Group</label>
                            <select className="form-select" name="bloodGroup" value={formData.bloodGroup} onChange={handleChange} required>
                                <option value="" disabled>Select Blood Group</option>
                                <option value="A+">A+</option>
                                <option value="A-">A-</option>
                                <option value="B+">B+</option>
                                <option value="B-">B-</option>
                                <option value="O+">O+</option>
                                <option value="O-">O-</option>
                                <option value="AB+">AB+</option>
                                <option value="AB-">AB-</option>
                            </select>
                        </div>
                    </div>

                    <div className="form-group" style={{ marginBottom: 0 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                            <label className="form-label" style={{ marginBottom: 0 }}>Area / Location</label>
                            <button
                                type="button"
                                onClick={fetchLocation}
                                disabled={isFetchingLocation}
                                style={{ background: 'none', border: 'none', color: 'var(--accent-cyan)', cursor: 'pointer', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '4px' }}
                            >
                                <Navigation size={12} />
                                {isFetchingLocation ? 'Locating...' : 'Auto-Locate'}
                            </button>
                        </div>
                        <div style={{ position: 'relative' }}>
                            <input type="text" className="form-input" name="location" value={formData.location} onChange={handleChange} placeholder="Address or Coordinates" style={{ paddingLeft: '40px' }} required />
                            <MapPin size={18} color="var(--text-secondary)" style={{ position: 'absolute', left: '14px', top: '14px' }} />
                        </div>
                    </div>
                        </>
                    )}

                    <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '16px', padding: '16px', fontSize: '1.05rem' }}>
                        {isForgotPasswordMode ? (isResetVerified ? 'Set New Password' : 'Verify Details') : isLoginMode ? 'Sign In' : 'Complete Registration'}
                    </button>
                    
                    <div style={{ textAlign: 'center', marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {isLoginMode && !isForgotPasswordMode && (
                            <button 
                                type="button" 
                                onClick={() => { setIsForgotPasswordMode(true); setLoginError(''); setIsResetVerified(false); }} 
                                style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '0.9rem' }}
                                className="hover-glow"
                            >
                                Forgot Password?
                            </button>
                        )}
                        <button 
                            type="button" 
                            onClick={() => { setIsLoginMode(!isLoginMode); setIsForgotPasswordMode(false); setLoginError(''); setIsResetVerified(false); }} 
                            style={{ background: 'none', border: 'none', color: 'var(--accent-cyan)', cursor: 'pointer', fontSize: '0.95rem', textDecoration: 'underline' }}
                        >
                            {isForgotPasswordMode ? 'Back to Sign In' : isLoginMode ? 'Need an account? Sign Up' : 'Already registered? Sign In'}
                        </button>
                    </div>
                </form>
            </motion.div>
        </>
    );
};

export default CitizenSignup;
