import { motion, AnimatePresence } from 'framer-motion';
import { X, User, MapPin, Calendar, Building, Activity, Phone, Mail } from 'lucide-react';
import type { Complaint } from '../../store/mockData';

interface Props {
    complaint: Complaint | null;
    onClose: () => void;
}

const statusColor = (status: string) => {
    switch (status) {
        case 'Resolved': return 'var(--success-green)';
        case 'In Progress': return 'var(--accent-cyan)';
        default: return 'var(--warning-yellow)';
    }
};

export const ComplaintModal = ({ complaint, onClose }: Props) => {
    if (!complaint) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                style={{
                    position: 'fixed',
                    top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.8)',
                    backdropFilter: 'blur(8px)',
                    zIndex: 99999,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '20px'
                }}
                onClick={onClose}
            >
                <motion.div
                    initial={{ scale: 0.9, y: 20 }}
                    animate={{ scale: 1, y: 0 }}
                    exit={{ scale: 0.9, y: 20 }}
                    onClick={e => e.stopPropagation()}
                    className="glass-panel"
                    style={{
                        width: '100%',
                        maxWidth: '800px',
                        maxHeight: '90vh',
                        overflowY: 'auto',
                        padding: '40px',
                        position: 'relative'
                    }}
                >
                    <button
                        onClick={onClose}
                        style={{
                            position: 'absolute', top: '20px', right: '20px',
                            background: 'rgba(255,255,255,0.1)', border: 'none',
                            color: 'white', borderRadius: '50%', width: '40px', height: '40px',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            cursor: 'pointer'
                        }}
                    >
                        <X size={24} />
                    </button>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-light)', paddingBottom: '24px', marginBottom: '32px' }}>
                        <div>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '4px' }}>Complaint ID</p>
                            <h3 style={{ fontSize: '2rem', fontWeight: 700, letterSpacing: '1px' }}>{complaint.id}</h3>
                        </div>
                        <div style={{ textAlign: 'right', marginRight: '40px' }}>
                            <span className={`status-badge status-${complaint.status.toLowerCase().replace(' ', '-')}`} style={{ fontSize: '1.1rem', padding: '8px 20px', borderRadius: '30px' }}>
                                <span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', background: statusColor(complaint.status), marginRight: '8px' }}></span>
                                {complaint.status}
                            </span>
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '24px', marginBottom: '40px' }}>
                        <div className="glass-card" style={{ padding: '20px', display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
                            <div style={{ background: 'rgba(255,255,255,0.05)', padding: '12px', borderRadius: '50%' }}>
                                <User size={24} color="var(--accent-cyan)" />
                            </div>
                            <div style={{ overflow: 'hidden' }}>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Citizen Details</p>
                                <p style={{ fontSize: '1.1rem', fontWeight: 600 }}>{complaint.citizenName}</p>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '8px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                    <Phone size={14} /> <span>{complaint.phone}</span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px', color: 'var(--text-secondary)', fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                    <Mail size={14} style={{ flexShrink: 0 }} /> <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{complaint.email}</span>
                                </div>
                            </div>
                        </div>

                        <div className="glass-card" style={{ padding: '20px', display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
                            <div style={{ background: 'rgba(255,255,255,0.05)', padding: '12px', borderRadius: '50%' }}>
                                <Building size={24} color="var(--accent-cyan)" />
                            </div>
                            <div>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Assigned Department</p>
                                <p style={{ fontSize: '1.1rem', fontWeight: 600 }}>{complaint.department}</p>
                            </div>
                        </div>

                        <div className="glass-card" style={{ padding: '20px', display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
                            <div style={{ background: 'rgba(255,255,255,0.05)', padding: '12px', borderRadius: '50%' }}>
                                <MapPin size={24} color="var(--accent-cyan)" />
                            </div>
                            <div>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Location Area</p>
                                <p style={{ fontSize: '1.1rem', fontWeight: 600 }}>{complaint.location}</p>
                            </div>
                        </div>

                        <div className="glass-card" style={{ padding: '20px', display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
                            <div style={{ background: 'rgba(255,255,255,0.05)', padding: '12px', borderRadius: '50%' }}>
                                <Calendar size={24} color="var(--accent-cyan)" />
                            </div>
                            <div>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Registration Date</p>
                                <p style={{ fontSize: '1.1rem', fontWeight: 600 }}>{complaint.date}</p>
                            </div>
                        </div>
                    </div>

                    <div>
                        <h4 style={{ fontSize: '1.2rem', marginBottom: '16px', color: 'var(--text-secondary)' }}>Issue Description</h4>
                        <div className="glass-card" style={{ padding: '24px', background: 'rgba(0,0,0,0.2)' }}>
                            <strong style={{ display: 'block', marginBottom: '8px', color: 'var(--accent-cyan)' }}>{complaint.category}</strong>
                            <p style={{ lineHeight: 1.6, whiteSpace: 'pre-wrap', wordWrap: 'break-word' }}>{complaint.description}</p>
                        </div>
                    </div>

                    {complaint.evidence && complaint.evidence.length > 0 && (
                        <div style={{ marginTop: '40px', borderTop: '1px solid var(--border-light)', paddingTop: '32px' }}>
                            <h4 style={{ fontSize: '1.2rem', marginBottom: '20px', color: 'var(--text-secondary)' }}>Attached Evidence</h4>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '20px' }}>
                                {complaint.evidence.map((item, idx: number) => (
                                    <div key={idx} className="glass-card" style={{ padding: '10px', height: '150px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '8px', overflow: 'hidden' }}>
                                        {item.mimeType.startsWith('image/') ? (
                                            <a href={item.data} target="_blank" rel="noreferrer" style={{ width: '100%', height: '100%', display: 'block' }}>
                                                <img src={item.data} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px' }} />
                                            </a>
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
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};
