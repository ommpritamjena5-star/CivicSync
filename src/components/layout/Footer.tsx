import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin } from 'lucide-react';

const Footer = () => {
    return (
        <footer style={{
            background: 'rgba(5, 26, 41, 0.95)',
            backdropFilter: 'blur(20px)',
            borderTop: '1px solid rgba(0,240,255,0.1)',
            padding: '60px 40px 30px',
            marginTop: '60px'
        }}>
            <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '40px', marginBottom: '48px' }}>

                    {/* Brand column */}
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '16px' }}>
                            <img
                                src="/logo.png"
                                alt="CivicSync Logo"
                                style={{
                                    height: '50px',
                                    width: '50px',
                                    borderRadius: '50%',
                                    objectFit: 'cover',
                                    objectPosition: 'center 15%',
                                    border: '2px solid rgba(0, 240, 255, 0.2)'
                                }}
                            />
                            <span style={{ fontSize: '1.4rem', fontWeight: 800, color: 'white' }}>CivicSync</span>
                        </div>
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, fontSize: '0.95rem' }}>
                            India's smart civic complaint platform. Bridging citizens with government for a safer, cleaner city.
                        </p>
                    </div>

                    {/* Navigation */}
                    <div>
                        <h4 style={{ color: 'white', fontWeight: 600, marginBottom: '20px', fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Platform</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {[
                                { label: 'Home', to: '/' },
                                { label: 'Register Complaint', to: '/register-complaint' },
                                { label: 'Track Complaint', to: '/track-complaint' },
                                { label: 'Admin Dashboard', to: '/admin' },
                            ].map(l => (
                                <Link key={l.to} to={l.to} style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.95rem', transition: 'color 0.2s' }}
                                    onMouseEnter={e => (e.currentTarget.style.color = 'var(--accent-cyan)')}
                                    onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-secondary)')}
                                >
                                    {l.label}
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* Departments */}
                    <div>
                        <h4 style={{ color: 'white', fontWeight: 600, marginBottom: '20px', fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Departments</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {['Public Works', 'Water Board', 'Power Board', 'Sanitation Dept.', 'Local Police'].map(d => (
                                <span key={d} style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>{d}</span>
                            ))}
                        </div>
                    </div>

                    {/* Contact */}
                    <div>
                        <h4 style={{ color: 'white', fontWeight: 600, marginBottom: '20px', fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Contact</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                                <Phone size={16} color="var(--accent-cyan)" /> <a href="tel:1800CIVICSYNCHELP" style={{ color: 'inherit', textDecoration: 'none' }}>1800-CIVICSYNC-HELP</a>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                                <Mail size={16} color="var(--accent-cyan)" /> <a href="mailto:support@civicsync.gov.in" style={{ color: 'inherit', textDecoration: 'none' }}>support@civicsync.gov.in</a>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                                <MapPin size={16} color="var(--accent-cyan)" style={{ flexShrink: 0, marginTop: '2px' }} />
                                Civic Centre, Block 4, New Delhi — 110001
                            </div>
                        </div>
                    </div>
                </div>

                <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                        © 2026 CivicSync. All rights reserved. A Government of India Initiative.
                    </p>
                    <div style={{ display: 'flex', gap: '24px' }}>
                        {['Privacy Policy', 'Terms of Use', 'Accessibility'].map(t => (
                            <span key={t} style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', cursor: 'pointer' }}>{t}</span>
                        ))}
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
