import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FileCheck, Radar, MapPin, Bell, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getStats } from '../store/mockData';
import { isCitizenAuthenticated } from '../store/auth';

const Home = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState({ total: 0, pending: 0, inProgress: 0, resolved: 0, avgResolution: '2.4 Days' });
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                setIsLoading(true);
                const data = await getStats();
                setStats(data);
            } catch (error) {
                console.error("Failed to fetch stats for home page:", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchStats();
    }, []);

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.15 } }
    };
    const itemVariants = {
        hidden: { y: 30, opacity: 0 },
        visible: { y: 0, opacity: 1, transition: { duration: 0.6, ease: 'easeOut' as const } }
    };

    const features = [
        { icon: <FileCheck size={28} color="var(--accent-cyan)" />, title: 'Smart Complaint Registration', desc: 'Submit civic issues with auto-location detect, multimedia evidence upload, and AI-based smart categorization.' },
        { icon: <Radar size={28} color="#9b59b6" />, title: 'Real-time Tracking', desc: 'Track your complaint status end-to-end with live updates as departments acknowledge and resolve issues.' },
        { icon: <MapPin size={28} color="var(--warning-yellow)" />, title: 'Location Intelligence', desc: 'Auto-detect your GPS location or manually pin your address for precise, location-aware complaint routing.' },
        { icon: <Bell size={28} color="var(--accent-cyan)" />, title: 'Smart Notifications', desc: 'Receive instant status updates via SMS and Email whenever your complaint progresses through the pipeline.' },
        { icon: <TrendingUp size={28} color="var(--success-green)" />, title: 'Transparent Analytics', desc: 'Administrators get a live analytics dashboard with charts, department performance metrics, and resolution trends.' },
    ];

    const steps = [
        { step: '01', title: 'Register Complaint', desc: 'Submit your civic issue with location, category, description and optional photo/document evidence.' },
        { step: '02', title: 'Auto-Routing', desc: 'The platform intelligently routes your complaint to the correct government department based on the category.' },
        { step: '03', title: 'Admin Review', desc: 'An admin reviews, verifies and officially dispatches the complaint to the relevant department authority.' },
        { step: '04', title: 'Resolution', desc: 'The department resolves the issue and the citizen receives a confirmation with resolution summary.' },
    ];

    return (
        <motion.div initial="hidden" animate="visible" variants={containerVariants}>

            {/* ── Hero Section ── */}
            <motion.section variants={itemVariants} style={{ textAlign: 'center', padding: '60px 0 80px', maxWidth: '900px', margin: '0 auto' }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', background: 'rgba(0,240,255,0.1)', border: '1px solid rgba(0,240,255,0.25)', borderRadius: '50px', padding: '8px 20px', marginBottom: '32px' }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent-cyan)', boxShadow: '0 0 10px var(--accent-cyan)', display: 'inline-block' }} />
                    <span style={{ color: 'var(--accent-cyan)', fontSize: '0.9rem', fontWeight: 600, letterSpacing: '1px', textTransform: 'uppercase' }}>India's Smart Grievance Platform</span>
                </div>

                <h1 className="page-title" style={{ fontSize: 'clamp(2.5rem, 6vw, 4.5rem)', lineHeight: 1.1, marginBottom: '24px' }}>
                    Smart Civic Complaint<br />Platform
                </h1>

                <p style={{ color: 'var(--text-secondary)', fontSize: 'clamp(1rem, 2vw, 1.3rem)', lineHeight: 1.7, marginBottom: '48px', maxWidth: '700px', margin: '0 auto 48px' }}>
                    CivicSync seamlessly integrates public grievance management and community feedback.
                    Report issues and track resolutions — all in one place.
                </p>

                <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', justifyContent: 'center' }}>
                    <button 
                        className="btn-primary" 
                        style={{ padding: '16px 36px', fontSize: '1.1rem' }} 
                        onClick={() => {
                            if (isCitizenAuthenticated()) {
                                navigate('/register-complaint');
                            } else {
                                navigate('/signup');
                            }
                        }}
                    >
                        <FileCheck size={20} /> Register a Complaint
                    </button>
                    <button className="glass-card" style={{ padding: '14px 28px', fontSize: '1.1rem', color: 'white', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }} onClick={() => navigate('/track-complaint')}>
                        <Radar size={20} /> Track My Complaint
                    </button>
                </div>
            </motion.section>

            {/* ── Live Stats Banner ── */}
            <motion.section
                variants={itemVariants}
                className="glass-panel"
                style={{
                    padding: '32px 40px',
                    marginBottom: '80px',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                    gap: '24px',
                    textAlign: 'center',
                    opacity: isLoading ? 0.6 : 1,
                    transition: 'opacity 0.3s'
                }}
            >
                {[
                    { label: 'Total Registered', value: stats.total || 0, color: 'white' },
                    { label: 'Under Review', value: (stats.pending || 0) + (stats.inProgress || 0), color: 'var(--warning-yellow)' },
                    { label: 'Resolved Issues', value: stats.resolved || 0, color: 'var(--success-green)' },
                    { label: 'Avg Resolution', value: stats.avgResolution || '0 Days', color: 'var(--accent-cyan)' },
                    { label: 'Active Depts', value: '5', color: 'var(--primary-blue-light)' },
                ].map((s, i) => (
                    <div key={i}>
                        <p style={{ fontSize: '2.5rem', fontWeight: 700, color: s.color, lineHeight: 1 }}>{s.value}</p>
                        <p style={{ color: 'var(--text-secondary)', marginTop: '8px', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{s.label}</p>
                    </div>
                ))}
            </motion.section>

            {/* ── Features Grid ── */}
            <motion.section variants={itemVariants} style={{ marginBottom: '80px' }}>
                <div style={{ textAlign: 'center', marginBottom: '48px' }}>
                    <h2 style={{ fontSize: '2.2rem', fontWeight: 700, color: 'white', marginBottom: '12px' }}>Everything You Need</h2>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>A complete civic technology platform for citizens and administrators.</p>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
                    {features.map((f, i) => (
                        <motion.div key={i} className="glass-card" style={{ padding: '32px', display: 'flex', flexDirection: 'column', gap: '16px' }}
                            whileHover={{ scale: 1.02 }}
                        >
                            <div style={{ width: '56px', height: '56px', borderRadius: '14px', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                {f.icon}
                            </div>
                            <h3 style={{ color: 'white', fontWeight: 600, fontSize: '1.1rem' }}>{f.title}</h3>
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6, fontSize: '0.95rem' }}>{f.desc}</p>
                        </motion.div>
                    ))}
                </div>
            </motion.section>

            {/* ── How It Works ── */}
            <motion.section variants={itemVariants} style={{ marginBottom: '80px' }}>
                <div style={{ textAlign: 'center', marginBottom: '48px' }}>
                    <h2 style={{ fontSize: '2.2rem', fontWeight: 700, color: 'white', marginBottom: '12px' }}>How It Works</h2>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>A simple, transparent 4-step process from complaint to resolution.</p>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '20px' }}>
                    {steps.map((item, idx) => (
                        <div key={idx} className="glass-card" style={{ padding: '32px', position: 'relative', overflow: 'hidden', borderTop: '3px solid var(--accent-cyan)' }}>
                            <div style={{ position: 'absolute', top: '-20px', right: '-10px', fontSize: '7rem', fontWeight: 900, color: 'rgba(255,255,255,0.03)', userSelect: 'none', lineHeight: 1 }}>{item.step}</div>
                            <div style={{ fontWeight: 700, fontSize: '1.5rem', color: 'var(--accent-cyan)', marginBottom: '16px' }}>{item.step}</div>
                            <h4 style={{ fontSize: '1.1rem', marginBottom: '10px', color: 'white' }}>{item.title}</h4>
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6, fontSize: '0.95rem' }}>{item.desc}</p>
                        </div>
                    ))}
                </div>
            </motion.section>


        </motion.div>
    );
};

export default Home;
