import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Navigate } from 'react-router-dom';
import { getComplaints, updateComplaintsStatus, API_URL } from '../store/mockData';
import type { Complaint } from '../store/mockData';
import { CheckCircle2, MapPin, User, ArrowLeft, Eye } from 'lucide-react';
import { BarChart as ReBarChart, Bar as ReBar, XAxis as ReXAxis, YAxis as ReYAxis, CartesianGrid as ReCartesianGrid, Tooltip as ReTooltip, ResponsiveContainer as ReResponsiveContainer, Cell as ReCell } from 'recharts';
import { isAuthenticated, getDepartment } from '../store/auth';
import { LoadingSpinner } from '../components/shared/Loading';
import { ComplaintModal } from '../components/shared/ComplaintModal';
import { useNavigate } from 'react-router-dom';

const DepartmentDashboard = () => {
    const isAuth = isAuthenticated();
    const userDept = getDepartment();
    const navigate = useNavigate();

    const [complaints, setComplaints] = useState<Complaint[]>([]);
    const [isUpdating, setIsUpdating] = useState<string | null>(null);
    const [showSuccess, setShowSuccess] = useState(false);
    const [fetchLoading, setFetchLoading] = useState(true);
    const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);

    const refreshData = useCallback(async () => {
        try {
            setFetchLoading(true);
            const data = await getComplaints(userDept);
            setComplaints(Array.isArray(data) ? data : []);
        } finally {
            setFetchLoading(false);
        }
    }, [userDept]);

    useEffect(() => {
        if (isAuth && userDept !== 'All') {
            refreshData();

            // Real-time synchronization via SSE
            const eventSource = new EventSource(`${API_URL.replace('/api', '')}/api/events`);

            eventSource.onmessage = (event) => {
                const data = JSON.parse(event.data);
                // Refresh if it's a new complaint for this department or status update
                if (
                    (data.type === 'NEW_COMPLAINT' && data.complaint.category === userDept) ||
                    data.type === 'STATUS_UPDATE'
                ) {
                    refreshData();
                }
            };

            return () => eventSource.close();
        }
    }, [isAuth, userDept, refreshData]);

    // Security check: Department users only
    if (!isAuth || userDept === 'All') {
        return <Navigate to="/portal" replace />;
    }

    const handleResolve = async (id: string) => {
        setIsUpdating(id);
        try {
            await updateComplaintsStatus([id], 'Resolved');
            await refreshData();
            setShowSuccess(true);
            setTimeout(() => setShowSuccess(false), 3000);
        } finally {
            setIsUpdating(null);
        }
    };

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ paddingBottom: '40px' }}>
            <ComplaintModal complaint={selectedComplaint} onClose={() => setSelectedComplaint(null)} />

            <AnimatePresence>
                {showSuccess && (
                    <motion.div
                        initial={{ opacity: 0, y: -50 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -50 }}
                        style={{ position: 'fixed', top: '100px', left: '50%', transform: 'translateX(-50%)', zIndex: 9999, background: 'rgba(52, 199, 89, 0.95)', backdropFilter: 'blur(10px)', color: 'white', padding: '16px 32px', borderRadius: '50px', display: 'flex', alignItems: 'center', gap: '12px' }}
                    >
                        <CheckCircle2 size={24} />
                        <span style={{ fontWeight: 600 }}>Complaint Marked as Resolved!</span>
                    </motion.div>
                )}
            </AnimatePresence>

            <div style={{ marginBottom: '40px', display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
                <button 
                    onClick={() => navigate('/')} 
                    className="btn-primary" 
                    style={{ padding: '8px', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)' }}
                >
                    <ArrowLeft size={24} />
                </button>
                <div>
                    <h2 className="page-title" style={{ fontSize: '2.5rem', marginBottom: '8px', marginTop: 0 }}>{userDept} Portal</h2>
                    <p className="page-subtitle" style={{ margin: 0 }}>Action terminal for resolving department-specific issues.</p>
                </div>
            </div>

            {!fetchLoading && complaints.length > 0 && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '24px', marginBottom: '40px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div className="glass-card" style={{ padding: '16px', borderLeft: '4px solid var(--warning-yellow)' }}>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', margin: '0 0 8px 0' }}>PENDING</p>
                            <p style={{ fontSize: '1.8rem', fontWeight: 700, margin: 0 }}>{complaints.filter(c => c.status === 'Pending').length}</p>
                        </div>
                        <div className="glass-card" style={{ padding: '16px', borderLeft: '4px solid var(--accent-red)' }}>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', margin: '0 0 8px 0' }}>ESCALATED</p>
                            <p style={{ fontSize: '1.8rem', fontWeight: 700, margin: 0 }}>{complaints.filter(c => c.status === 'Escalated').length}</p>
                        </div>
                        <div className="glass-card" style={{ padding: '16px', borderLeft: '4px solid var(--accent-cyan)' }}>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', margin: '0 0 8px 0' }}>IN PROGRESS</p>
                            <p style={{ fontSize: '1.8rem', fontWeight: 700, margin: 0 }}>{complaints.filter(c => c.status === 'In Progress').length}</p>
                        </div>
                        <div className="glass-card" style={{ padding: '16px', borderLeft: '4px solid var(--success-green)' }}>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', margin: '0 0 8px 0' }}>RESOLVED</p>
                            <p style={{ fontSize: '1.8rem', fontWeight: 700, margin: 0 }}>{complaints.filter(c => c.status === 'Resolved').length}</p>
                        </div>
                    </div>
                    <div className="glass-panel" style={{ padding: '24px' }}>
                        <h4 style={{ marginBottom: '20px', fontSize: '1rem', color: 'var(--text-secondary)' }}>Status Overview</h4>
                        <div style={{ height: '320px', width: '100%' }}>
                            <ReResponsiveContainer width="100%" height="100%">
                                <ReBarChart
                                    data={[
                                        { name: 'Pending', value: complaints.filter(c => c.status === 'Pending').length, color: '#f39c12' },
                                        { name: 'Escalated', value: complaints.filter(c => c.status === 'Escalated').length, color: '#ff3b30' },
                                        { name: 'In Progress', value: complaints.filter(c => c.status === 'In Progress').length, color: '#00f0ff' },
                                        { name: 'Resolved', value: complaints.filter(c => c.status === 'Resolved').length, color: '#2ecc71' }
                                    ]}
                                    margin={{ top: 10, right: 10, left: -20, bottom: 20 }}
                                >
                                    <ReCartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                                    <ReXAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'var(--text-secondary)', fontSize: 10 }} angle={-25} textAnchor="end" />
                                    <ReYAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--text-secondary)', fontSize: 10 }} />
                                    <ReTooltip
                                        contentStyle={{ background: 'rgba(5, 26, 41, 0.9)', border: '1px solid rgba(0, 240, 255, 0.2)', borderRadius: '8px' }}
                                        itemStyle={{ color: 'white' }}
                                    />
                                    <ReBar dataKey="value" radius={[4, 4, 0, 0]} barSize={40}>
                                        {[0, 1, 2, 3].map((_entry, index) => (
                                            <ReCell key={`cell-${index}`} fill={['#f39c12', '#ff3b30', '#00f0ff', '#2ecc71'][index]} />
                                        ))}
                                    </ReBar>
                                </ReBarChart>
                            </ReResponsiveContainer>
                        </div>
                    </div>
                </div>
            )}

            {fetchLoading ? (
                <div style={{ padding: '80px 0' }}>
                    <LoadingSpinner label={`Loading ${userDept} queue...`} />
                </div>
            ) : (
                <>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '24px' }}>
                        {complaints.filter(c => c.status !== 'Resolved').map(c => (
                            <motion.div key={c.id} layout className="glass-panel" style={{ padding: '24px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                                    <span style={{ color: 'var(--accent-cyan)', fontWeight: 700 }}>#{c.id}</span>
                                    <span className={`status-badge status-${c.status.toLowerCase().replace(' ', '-')}`}>{c.status}</span>
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'white' }}>
                                        <User size={18} color="var(--text-secondary)" />
                                        <span>{c.citizenName}</span>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'white' }}>
                                        <MapPin size={18} color="var(--text-secondary)" />
                                        <span>{c.location}</span>
                                    </div>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.5, marginTop: '8px', whiteSpace: 'pre-wrap', wordWrap: 'break-word' }}>
                                        {c.description || "The citizen has requested immediate attention to this departmental issue."}
                                    </p>
                                </div>

                                <button
                                    className="btn-primary"
                                    style={{ width: '100%', background: 'var(--success-green)', marginBottom: '12px' }}
                                    onClick={() => handleResolve(c.id)}
                                    disabled={isUpdating === c.id}
                                >
                                    {isUpdating === c.id ? 'Updating...' : 'Mark as Resolved'}
                                </button>
                                <button
                                    className="btn-secondary"
                                    style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.2)', padding: '12px', borderRadius: '8px', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', cursor: 'pointer', transition: 'all 0.2s', fontWeight: 600 }}
                                    onClick={() => setSelectedComplaint(c)}
                                >
                                    <Eye size={18} /> View Full Details
                                </button>
                            </motion.div>
                        ))}

                        {complaints.filter(c => c.status !== 'Resolved').length === 0 && (
                            <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '80px 0' }}>
                                <CheckCircle2 size={60} color="var(--success-green)" style={{ opacity: 0.3, marginBottom: '20px' }} />
                                <h3 style={{ color: 'var(--text-secondary)' }}>All clear! No pending issues for {userDept}.</h3>
                            </div>
                        )}
                    </div>

                    {complaints.some(c => c.status === 'Resolved') && (
                        <div style={{ marginTop: '60px' }}>
                            <h3 style={{ marginBottom: '24px' }}>Recently Resolved</h3>
                            <div style={{ opacity: 0.6 }}>
                                {complaints.filter(c => c.status === 'Resolved').slice(0, 5).map(c => (
                                    <div key={c.id} className="glass-card" style={{ padding: '16px 24px', marginBottom: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <span>#{c.id} - {c.citizenName}</span>
                                        <span style={{ color: 'var(--success-green)' }}>Resolved on {c.date}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </>
            )}
        </motion.div>
    );
};

export default DepartmentDashboard;
