import { motion } from 'framer-motion';

interface LoadingSpinnerProps {
    size?: number;
    color?: string;
    label?: string;
}

export const LoadingSpinner = ({ size = 40, color = 'var(--accent-cyan)', label }: LoadingSpinnerProps) => {
    return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16px' }}>
            <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                style={{
                    width: size,
                    height: size,
                    border: `3px solid rgba(255, 255, 255, 0.1)`,
                    borderTop: `3px solid ${color}`,
                    borderRadius: '50%',
                    boxShadow: `0 0 15px ${color}33`
                }}
            />
            {label && <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: 500, margin: 0, letterSpacing: '0.5px' }}>{label}</p>}
        </div>
    );
};

export const LoadingOverlay = ({ label = "Establishing Secure Connection..." }: { label?: string }) => {
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'rgba(5, 14, 26, 0.8)',
                backdropFilter: 'blur(12px)',
                zIndex: 9999,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
            }}
        >
            <LoadingSpinner size={60} label={label} />
        </motion.div>
    );
};
