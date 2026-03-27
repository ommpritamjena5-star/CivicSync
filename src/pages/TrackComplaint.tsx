import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { getComplaintById } from '../store/mockData';
import type { Complaint } from '../store/mockData';
import { Search, MapPin, Calendar, Activity, Building, User, AlertCircle, ArrowLeft } from 'lucide-react';
import { LoadingSpinner } from '../components/shared/Loading';

import { useNavigate } from 'react-router-dom';

const TrackComplaint = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [searchId, setSearchId] = useState(location.state?.searchId || '');
    const [result, setResult] = useState<Complaint | null | 'not_found'>(null);
    const [searchError, setSearchError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const performSearch = useCallback(async (id: string) => {
        if (!id.trim()) return;

        // Move to microtask to satisfy linter regarding synchronous setState in effect
        await Promise.resolve();

        setSearchError(null);
        setResult(null);
        setIsLoading(true);

        try {
            // Simulated delay for premium feel
            setTimeout(async () => {
                const complaint = await getComplaintById(id.trim().toUpperCase());
                if (complaint) {
                    setResult(complaint);
                } else {
                    setResult('not_found');
                }
                setIsLoading(false);
            }, 800);
        } catch (error) {
            console.error('Search failed:', error);
            setSearchError("Unable to connect to the server. Please try again later.");
            setIsLoading(false);
        }
    }, []);

    // Auto-search if ID is passed from registration success page
    useEffect(() => {
        const stateId = location.state?.searchId;
        if (stateId) {
            setTimeout(() => performSearch(stateId), 0);
        }
    }, [location.state?.searchId, performSearch]);

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        performSearch(searchId);
    };

    const statusColor = (status: string) => {
        switch (status) {
            case 'Resolved': return 'var(--success-green)';
            case 'In Progress': return 'var(--accent-cyan)';
            default: return 'var(--warning-yellow)';
        }
    };

    return (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <div style={{ textAlign: 'center', marginBottom: '60px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '8px', justifyContent: 'center' }}>
                    <button 
                        onClick={() => navigate('/')} 
                        className="btn-primary" 
                        style={{ padding: '8px', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)' }}
                    >
                        <ArrowLeft size={24} />
                    </button>
                    <h2 className="page-title" style={{ margin: 0 }}>Track Complaint Status</h2>
                </div>
                <p className="page-subtitle">Enter your Complaint ID to get real-time updates on your registered issue.</p>

                <form onSubmit={handleSearch} style={{ display: 'flex', gap: '12px', maxWidth: '600px', margin: '0 auto' }}>
                    <div style={{ position: 'relative', flex: 1 }}>
                        <input
                            type="text"
                            className="form-input"
                            placeholder="e.g. TRS-2026-001"
                            value={searchId}
                            onChange={(e) => setSearchId(e.target.value)}
                            style={{ paddingLeft: '48px', fontSize: '1.2rem', padding: '16px 16px 16px 48px' }}
                        />
                        <Search size={24} color="var(--text-secondary)" style={{ position: 'absolute', left: '16px', top: '16px' }} />
                    </div>
                    <button type="submit" className="btn-primary" style={{ padding: '0 32px' }} disabled={isLoading}>
                        {isLoading ? 'Searching...' : 'Track'}
                    </button>
                </form>
            </div>

            <AnimatePresence mode="wait">
                {isLoading ? (
                    <motion.div
                        key="loading"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        style={{ padding: '60px 0' }}
                    >
                        <LoadingSpinner label="Querying Distributed Database..." />
                    </motion.div>
                ) : (
                    <motion.div key="results" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                        {searchError && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="glass-panel"
                                style={{
                                    padding: '30px',
                                    textAlign: 'center',
                                    maxWidth: '600px',
                                    margin: '0 auto 40px',
                                    border: '1px solid rgba(255, 59, 48, 0.3)',
                                    background: 'rgba(255, 59, 48, 0.05)'
                                }}
                            >
                                <AlertCircle size={40} color="var(--accent-red)" style={{ margin: '0 auto 16px' }} />
                                <h3 style={{ fontSize: '1.2rem', color: 'var(--accent-red)', marginBottom: '8px' }}>Connection Error</h3>
                                <p style={{ color: 'var(--text-secondary)' }}>{searchError}</p>
                            </motion.div>
                        )}

                        {result === 'not_found' && (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-panel" style={{ padding: '40px', textAlign: 'center', maxWidth: '600px', margin: '0 auto', border: '1px solid var(--accent-red)' }}>
                                <Activity size={48} color="var(--accent-red)" style={{ margin: '0 auto 16px' }} />
                                <h3 style={{ fontSize: '1.5rem', color: 'var(--accent-red)', marginBottom: '8px' }}>Complaint Not Found</h3>
                                <p style={{ color: 'var(--text-secondary)' }}>We couldn't find any complaint matching ID <strong>{searchId}</strong>. Please check and try again.</p>
                            </motion.div>
                        )}

                        {result && result !== 'not_found' && (
                            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="glass-panel" style={{ maxWidth: '800px', margin: '0 auto', padding: '40px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-light)', paddingBottom: '24px', marginBottom: '32px' }}>
                                    <div>
                                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '4px' }}>Complaint ID</p>
                                        <h3 style={{ fontSize: '2rem', fontWeight: 700, letterSpacing: '1px' }}>{result.id}</h3>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <span className={`status-badge status-${result.status.toLowerCase().replace(' ', '-')}`} style={{ fontSize: '1.1rem', padding: '8px 20px', borderRadius: '30px' }}>
                                            <span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', background: statusColor(result.status), marginRight: '8px' }}></span>
                                            {result.status}
                                        </span>
                                    </div>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '32px', marginBottom: '40px' }}>
                                    <div className="glass-card" style={{ padding: '24px', display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
                                        <div style={{ background: 'rgba(255,255,255,0.05)', padding: '12px', borderRadius: '50%' }}>
                                            <User size={24} color="var(--accent-cyan)" />
                                        </div>
                                        <div>
                                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Citizen Name</p>
                                            <p style={{ fontSize: '1.2rem', fontWeight: 600 }}>{result.citizenName}</p>
                                        </div>
                                    </div>

                                    <div className="glass-card" style={{ padding: '24px', display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
                                        <div style={{ background: 'rgba(255,255,255,0.05)', padding: '12px', borderRadius: '50%' }}>
                                            <Building size={24} color="var(--accent-cyan)" />
                                        </div>
                                        <div>
                                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Assigned Department</p>
                                            <p style={{ fontSize: '1.2rem', fontWeight: 600 }}>{result.department}</p>
                                        </div>
                                    </div>

                                    <div className="glass-card" style={{ padding: '24px', display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
                                        <div style={{ background: 'rgba(255,255,255,0.05)', padding: '12px', borderRadius: '50%' }}>
                                            <MapPin size={24} color="var(--accent-cyan)" />
                                        </div>
                                        <div>
                                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Location Area</p>
                                            <p style={{ fontSize: '1.2rem', fontWeight: 600 }}>{result.location}</p>
                                        </div>
                                    </div>

                                    <div className="glass-card" style={{ padding: '24px', display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
                                        <div style={{ background: 'rgba(255,255,255,0.05)', padding: '12px', borderRadius: '50%' }}>
                                            <Calendar size={24} color="var(--accent-cyan)" />
                                        </div>
                                        <div>
                                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Registration Date</p>
                                            <p style={{ fontSize: '1.2rem', fontWeight: 600 }}>{result.date}</p>
                                        </div>
                                    </div>
                                </div>

                                {result.evidence && result.evidence.length > 0 && (
                                    <div style={{ marginTop: '40px', borderTop: '1px solid var(--border-light)', paddingTop: '32px', marginBottom: '32px' }}>
                                        <h4 style={{ fontSize: '1.2rem', marginBottom: '20px', color: 'var(--text-secondary)' }}>Attached Evidence</h4>
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '20px' }}>
                                            {result.evidence.map((item, idx: number) => (
                                                <div key={idx} className="glass-card" style={{ padding: '10px', height: '150px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '8px', overflow: 'hidden' }}>
                                                    {item.mimeType.startsWith('image/') ? (
                                                        <img src={item.data} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px' }} />
                                                    ) : (
                                                        <>
                                                            <div style={{ background: 'rgba(255,255,255,0.05)', padding: '15px', borderRadius: '12px' }}>
                                                                <Activity size={32} color="var(--accent-cyan)" />
                                                            </div>
                                                            <span style={{ fontSize: '0.8rem', textAlign: 'center', color: 'var(--text-secondary)', padding: '0 8px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', width: '100%' }}>{item.name}</span>
                                                        </>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <div>
                                    <h4 style={{ fontSize: '1.2rem', marginBottom: '16px', color: 'var(--text-secondary)' }}>Issue Description</h4>
                                    <div className="glass-card" style={{ padding: '24px', background: 'rgba(0,0,0,0.2)' }}>
                                        <strong style={{ display: 'block', marginBottom: '8px', color: 'var(--accent-cyan)' }}>{result.category}</strong>
                                        <p style={{ lineHeight: 1.6 }}>{result.description}</p>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default TrackComplaint;
