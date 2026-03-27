import { Link, useNavigate } from 'react-router-dom';
import { UserCircle, LogOut } from 'lucide-react';
import { motion } from 'framer-motion';
import { logout, isAuthenticated, getDepartment, isCitizenAuthenticated, getCitizenData, logoutCitizen } from '../../store/auth';

const Navbar = () => {
    const navigate = useNavigate();
    const isAuth = isAuthenticated();
    const userDept = getDepartment();
    const isCitizen = isCitizenAuthenticated();
    const citizenData = getCitizenData();

    const getDashboardLink = () => {
        if (userDept === 'All') return '/master-admin';
        return '/department';
    };

    return (
        <motion.nav
            initial={{ y: -100 }} animate={{ y: 0 }} transition={{ duration: 0.5 }}
            style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100, background: 'rgba(10, 47, 80, 0.85)', backdropFilter: 'blur(16px)', borderBottom: '1px solid rgba(0, 240, 255, 0.1)', padding: '14px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
        >
            <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '16px', textDecoration: 'none' }}>
                <img
                    src="/logo.png"
                    alt="CivicSync Logo"
                    style={{
                        height: '60px',
                        width: '60px',
                        borderRadius: '50%',
                        objectFit: 'cover',
                        objectPosition: 'center 15%',
                        border: '2px solid rgba(0, 240, 255, 0.3)'
                    }}
                />
                <h1 style={{ color: 'white', fontSize: '1.6rem', fontWeight: 800, margin: 0, letterSpacing: '-0.5px' }}>CivicSync</h1>
            </Link>

            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                {!isAuth && !isCitizen ? (
                    <div style={{ display: 'flex', gap: '12px' }}>
                        <Link to="/signup" style={{ color: 'white', textDecoration: 'none', fontWeight: 600, fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', background: 'rgba(52, 199, 89, 0.2)', border: '1px solid rgba(52, 199, 89, 0.4)', borderRadius: '8px', transition: 'all 0.2s' }} className="hover-glow">
                            <UserCircle size={20} color="var(--success-green)" />
                            Citizen Signup
                        </Link>
                        <Link to="/dept-login" style={{ color: 'white', textDecoration: 'none', fontWeight: 600, fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', background: 'rgba(0, 240, 255, 0.1)', border: '1px solid rgba(0, 240, 255, 0.3)', borderRadius: '8px', transition: 'all 0.2s' }} className="hover-glow">
                            <UserCircle size={20} color="var(--accent-cyan)" />
                            Dept Login
                        </Link>
                    </div>
                ) : isCitizen ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                        <span style={{ color: 'var(--success-green)', fontWeight: 600, fontSize: '0.95rem' }}>
                            Welcome, {citizenData?.name.split(' ')[0]}
                        </span>
                        <button
                            onClick={() => { logoutCitizen(); navigate('/'); window.location.reload(); }}
                            style={{ background: 'none', border: 'none', color: 'var(--accent-red)', cursor: 'pointer', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}
                        >
                            <LogOut size={18} /> Logout
                        </button>
                    </div>
                ) : (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                        <Link to={getDashboardLink()} style={{ color: 'var(--accent-cyan)', textDecoration: 'none', fontWeight: 600, fontSize: '0.95rem' }}>
                            {userDept === 'All' ? 'Admin Console' : 'My Department'}
                        </Link>
                        <button
                            onClick={() => { logout(); navigate('/'); window.location.reload(); }}
                            style={{ background: 'none', border: 'none', color: 'var(--accent-red)', cursor: 'pointer', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}
                        >
                            <LogOut size={18} /> Logout
                        </button>
                    </div>
                )}
            </div>
        </motion.nav>
    );
};

export default Navbar;
