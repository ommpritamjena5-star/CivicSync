import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Navigate } from 'react-router-dom';
import { getComplaints, getStats, updateComplaintsStatus, escalateComplaint, API_URL } from '../store/mockData';
import type { Complaint } from '../store/mockData';
import { CheckCircle2, Search, ArrowLeft, Eye } from 'lucide-react';
import { BarChart as ReBarChart, Bar as ReBar, XAxis as ReXAxis, YAxis as ReYAxis, CartesianGrid as ReCartesianGrid, Tooltip as ReTooltip, ResponsiveContainer as ReResponsiveContainer, Cell as ReCell } from 'recharts';
import { isAuthenticated, getDepartment } from '../store/auth';
import { LoadingSpinner } from '../components/shared/Loading';
import { ComplaintModal } from '../components/shared/ComplaintModal';
import { useNavigate } from 'react-router-dom';

const MasterAdminDashboard = () => {
    const isAuth = isAuthenticated();
    const userDept = getDepartment();
    const navigate = useNavigate();

    const [complaints, setComplaints] = useState<Complaint[]>([]);
    const [stats, setStats] = useState({ total: 0, pending: 0, inProgress: 0, resolved: 0, avgResolution: '' });
    const [filterCategory, setFilterCategory] = useState<string>('All');
    const [filterStatus, setFilterStatus] = useState<string>('Pending');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [isSending, setIsSending] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [fetchLoading, setFetchLoading] = useState(true);
    const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);

    const refreshData = useCallback(async () => {
        try {
            setFetchLoading(true);
            const [complaintsData, statsData] = await Promise.all([
                getComplaints(),
                getStats()
            ]);
            setComplaints(complaintsData);
            setStats(statsData);
        } catch (error) {
            console.error(error);
        } finally {
            setFetchLoading(false);
        }
    }, []);

    useEffect(() => {
        if (isAuth && userDept === 'All') {
            refreshData();

            // Real-time synchronization via SSE
            const eventSource = new EventSource(`${API_URL.replace('/api', '')}/api/events`);

            eventSource.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    if (data.type === 'NEW_COMPLAINT' || data.type === 'STATUS_UPDATE') {
                        refreshData();
                    }
                } catch (e) {
                    console.error("SSE parse error", e);
                }
            };

            eventSource.onerror = () => {
                console.warn("SSE connection lost. Reconnecting...");
            };

            return () => eventSource.close();
        }
    }, [isAuth, userDept, refreshData]);

    // Security check: Only master admin can access this
    if (!isAuth || userDept !== 'All') {
        return <Navigate to="/admin-login" replace />;
    }

    const filteredComplaints = useMemo(() => {
        if (!Array.isArray(complaints)) return [];
        return complaints.filter(c => {
            const matchesCategory = filterCategory === 'All' || c.category === filterCategory;
            const matchesStatus = filterStatus === 'All' || c.status === filterStatus;

            const idMatch = c.id?.toLowerCase().includes(searchQuery.toLowerCase()) || false;
            const nameMatch = c.citizenName?.toLowerCase().includes(searchQuery.toLowerCase()) || false;
            const locMatch = c.location?.toLowerCase().includes(searchQuery.toLowerCase()) || false;

            return matchesCategory && matchesStatus && (idMatch || nameMatch || locMatch);
        });
    }, [complaints, filterCategory, filterStatus, searchQuery]);

    const handleDispatch = async (type: 'dept' | 'higher') => {
        if (selectedIds.length === 0) return;
        setIsSending(true);
        try {
            // Optimistic UI Update: Instantly clear from current view
            setComplaints(prev => prev.map(c => {
                if (!selectedIds.includes(c.id)) return c;
                if (type === 'dept') return { ...c, status: 'In Progress' };
                return { ...c, status: 'Escalated' as any, department: `Higher Authority - ${c.department}` };
            }));

            if (type === 'dept') {
                await updateComplaintsStatus(selectedIds, 'In Progress');
            } else {
                for (const id of selectedIds) {
                    await escalateComplaint(id);
                }
            }
            // Fetch true state from backend
            await refreshData();
            setSelectedIds([]);
            setShowSuccess(true);
            setTimeout(() => setShowSuccess(false), 3000);
        } catch(err) {
            console.error("Failed to dispatch:", err);
        } finally {
            setIsSending(false);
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
                        <span style={{ fontWeight: 600 }}>Action Successful!</span>
                    </motion.div>
                )}
            </AnimatePresence>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '40px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <button 
                        onClick={() => navigate('/')} 
                        className="btn-primary" 
                        style={{ padding: '8px', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)' }}
                    >
                        <ArrowLeft size={24} />
                    </button>
                    <div>
                        <h2 className="page-title" style={{ fontSize: '2.5rem', marginBottom: '8px', marginTop: 0 }}>Master Admin Console</h2>
                        <p className="page-subtitle" style={{ margin: 0 }}>Central oversight of all registered civic grievances across all departments.</p>
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '24px', marginBottom: '40px' }}>
                <div className="glass-card" style={{ padding: '24px', borderLeft: '4px solid var(--accent-cyan)' }}>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>TOTAL COMPLAINTS</p>
                    <p style={{ fontSize: '3rem', fontWeight: 700, color: 'white' }}>{stats.total || 0}</p>
                </div>
                <div className="glass-card" style={{ padding: '24px', borderLeft: '4px solid var(--warning-yellow)' }}>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>PENDING REVIEW</p>
                    <p style={{ fontSize: '3rem', fontWeight: 700, color: 'var(--warning-yellow)' }}>{stats.pending || 0}</p>
                </div>
                <div className="glass-card" style={{ padding: '24px', borderLeft: '4px solid var(--success-green)' }}>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>RESOLVED TOTAL</p>
                    <p style={{ fontSize: '3rem', fontWeight: 700, color: 'var(--success-green)' }}>{stats.resolved || 0}</p>
                </div>
            </div>

            <div className="glass-panel" style={{ padding: '32px', marginBottom: '40px' }}>
                <h3 style={{ marginBottom: '24px', fontSize: '1.2rem', color: 'var(--text-secondary)' }}>Status Distribution</h3>
                <div style={{ height: '300px', width: '100%' }}>
                    <ReResponsiveContainer width="100%" height="100%">
                        <ReBarChart
                            data={[
                                { name: 'New/Pending', value: stats.pending || 0, color: '#f39c12' },
                                { name: 'In Progress', value: stats.inProgress || 0, color: '#00f0ff' },
                                { name: 'Resolved', value: stats.resolved || 0, color: '#2ecc71' }
                            ]}
                            margin={{ top: 20, right: 30, left: 0, bottom: 0 }}
                        >
                            <ReCartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                            <ReXAxis
                                dataKey="name"
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                            />
                            <ReYAxis
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                            />
                            <ReTooltip
                                contentStyle={{
                                    background: 'rgba(5, 26, 41, 0.9)',
                                    border: '1px solid rgba(0, 240, 255, 0.2)',
                                    borderRadius: '8px',
                                    backdropFilter: 'blur(10px)'
                                }}
                                itemStyle={{ color: 'white' }}
                            />
                            <ReBar dataKey="value" radius={[6, 6, 0, 0]} barSize={60}>
                                {[
                                    { name: 'New/Pending', value: stats.pending || 0, color: '#f39c12' },
                                    { name: 'In Progress', value: stats.inProgress || 0, color: '#00f0ff' },
                                    { name: 'Resolved', value: stats.resolved || 0, color: '#2ecc71' }
                                ].map((entry, index) => (
                                    <ReCell key={`cell-${index}`} fill={entry.color} />
                                ))}
                            </ReBar>
                        </ReBarChart>
                    </ReResponsiveContainer>
                </div>
            </div>

            <div className="glass-panel" style={{ padding: '32px' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '20px', marginBottom: '32px' }}>
                    <div style={{ display: 'flex', gap: '16px', flex: 1, minWidth: '300px' }}>
                        <div style={{ position: 'relative', flex: 1 }}>
                            <Search size={18} color="var(--text-secondary)" style={{ position: 'absolute', left: '12px', top: '12px' }} />
                            <input
                                type="text"
                                className="form-input"
                                placeholder="Search by ID, Name or Location..."
                                style={{ paddingLeft: '40px' }}
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <select
                            className="form-select"
                            style={{ width: '180px' }}
                            value={filterCategory}
                            onChange={(e) => setFilterCategory(e.target.value)}
                        >
                            <option value="All">All Categories</option>
                            <option value="Road/Infrastructure">Roads</option>
                            <option value="Water Supply">Water</option>
                            <option value="Electricity">Electricity</option>
                            <option value="Sanitation">Sanitation</option>
                            <option value="Public Security">Security</option>
                        </select>
                        <select
                            className="form-select"
                            style={{ width: '150px' }}
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                        >
                            <option value="All">All Status</option>
                            <option value="Pending">Pending</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Resolved">Resolved</option>
                        </select>
                    </div>
                    {selectedIds.length > 0 && (
                        <div style={{ display: 'flex', gap: '12px' }}>
                            <button className="btn-primary" onClick={() => handleDispatch('dept')} disabled={isSending}>
                                {isSending ? 'Dispatching...' : `Dispatch to Dept`}
                            </button>
                            <button 
                                className="btn-primary" 
                                onClick={() => handleDispatch('higher')} 
                                disabled={isSending}
                                style={{ background: 'var(--accent-red)', borderColor: 'var(--accent-red)' }}
                            >
                                {isSending ? 'Escalating...' : `Dispatch to Higher Authority`}
                            </button>
                        </div>
                    )}
                </div>

                {fetchLoading ? (
                    <div style={{ padding: '60px 0' }}>
                        <LoadingSpinner label="Synchronizing Government Records..." />
                    </div>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead style={{ borderBottom: '1px solid rgba(0,240,255,0.2)' }}>
                                <tr>
                                    <th style={{ padding: '16px' }}>Select</th>
                                    <th style={{ padding: '16px' }}>ID</th>
                                    <th style={{ padding: '16px' }}>Citizen</th>
                                    <th style={{ padding: '16px' }}>Category</th>
                                    <th style={{ padding: '16px' }}>Description</th>
                                    <th style={{ padding: '16px' }}>Assigned Dept</th>
                                    <th style={{ padding: '16px' }}>Status</th>
                                    <th style={{ padding: '16px' }}>Date</th>
                                    <th style={{ padding: '16px' }}>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredComplaints.length > 0 ? filteredComplaints.map(c => {
                                    const isSelectable = ['Pending', 'In Progress'].includes(c.status || 'Pending');
                                    const isSelected = selectedIds.includes(c.id);

                                    return (
                                        <tr 
                                            key={c.id} 
                                            style={{ 
                                                borderBottom: '1px solid rgba(255,255,255,0.05)', 
                                                transition: 'background 0.2s',
                                                background: isSelected ? 'rgba(0, 240, 255, 0.1)' : 'transparent'
                                            }} 
                                            className="table-row-hover"
                                        >
                                            <td style={{ padding: '0px' }}>
                                                {isSelectable && (
                                                    <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%', minHeight: '60px', cursor: 'pointer' }}>
                                                        <input
                                                            type="checkbox"
                                                            checked={isSelected}
                                                            onChange={(e) => {
                                                                const checked = e.target.checked;
                                                                setSelectedIds(prev => checked ? [...prev, c.id] : prev.filter(i => i !== c.id));
                                                            }}
                                                            style={{ width: '22px', height: '22px', cursor: 'pointer', accentColor: 'var(--accent-cyan)', margin: 0 }}
                                                        />
                                                    </label>
                                                )}
                                            </td>
                                        <td style={{ padding: '16px', fontWeight: 600, color: 'var(--accent-cyan)' }}>{c.id}</td>
                                        <td style={{ padding: '16px' }}>{c.citizenName}</td>
                                        <td style={{ padding: '16px' }}>{c.category}</td>
                                        <td style={{ padding: '16px', maxWidth: '300px', wordWrap: 'break-word', whiteSpace: 'pre-wrap' }}>
                                            {c.description || "No description provided."}
                                        </td>
                                        <td style={{ padding: '16px' }}>
                                            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', background: 'rgba(255,255,255,0.05)', padding: '4px 8px', borderRadius: '4px' }}>
                                                {c.department || 'Awaiting Dispatch'}
                                            </span>
                                        </td>
                                        <td style={{ padding: '16px' }}>
                                            <span className={`status-badge status-${(c.status || 'Pending').toLowerCase().replace(' ', '-')}`}>
                                                {c.status || 'Pending'}
                                            </span>
                                        </td>
                                        <td style={{ padding: '16px', color: 'var(--text-secondary)' }}>
                                            {new Date(c.date).toLocaleDateString()}
                                        </td>
                                        <td style={{ padding: '16px' }}>
                                            <button 
                                                onClick={(e) => { e.stopPropagation(); setSelectedComplaint(c); }} 
                                                className="btn-primary" 
                                                style={{ padding: '8px 16px', fontSize: '0.85rem', background: 'rgba(0, 240, 255, 0.1)', border: '1px solid rgba(0, 240, 255, 0.3)', display: 'flex', alignItems: 'center', gap: '6px' }}
                                            >
                                                <Eye size={14} /> View
                                            </button>
                                        </td>
                                    </tr>
                                );}) : (
                                    <tr>
                                        <td colSpan={9} style={{ padding: '60px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                                            No complaints found matching your criteria.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </motion.div>
    );
};

export default MasterAdminDashboard;
