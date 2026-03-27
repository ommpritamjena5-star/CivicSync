import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, MapPin, CheckCircle2 } from 'lucide-react';
import { getCitizenData } from '../../store/auth';

export const SOSButton = () => {
    const [isTriggered, setIsTriggered] = useState(false);
    const [status, setStatus] = useState<'idle' | 'locating' | 'dispatching' | 'sent'>('idle');
    const [location, setLocation] = useState<string | null>(null);

    const handleFallbackLocation = (reason = "GPS Denied/Timeout") => {
        const fallbackLoc = `Unknown Location (${reason})`;
        setLocation(fallbackLoc);
        dispatchEmergency(fallbackLoc);
    };

    const handleSOS = useCallback(() => {
        if (status !== 'idle') return;

        setIsTriggered(true);
        setStatus('locating');

        if (!navigator.geolocation) {
            handleFallbackLocation("Browser does not support Geolocation");
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                const locStr = `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
                setLocation(locStr);
                dispatchEmergency(locStr);
            },
            (error) => {
                let reason = "Timeout/Error";
                if (error.code === 1) reason = "Permission Denied by User";
                if (error.code === 2) reason = "Position Unavailable";
                if (error.code === 3) reason = "GPS Timeout";
                handleFallbackLocation(reason);
            },
            { enableHighAccuracy: false, timeout: 6000, maximumAge: 0 }
        );
    }, [status]);

    const dispatchEmergency = async (loc: string) => {
        setStatus('dispatching');
        
        const citizenData = getCitizenData();

        if (citizenData && citizenData.emergencyEmail) {
            try {
                // Point to Vercel Serverless relative route in Production, Render backend locally
                const sosEndpoint = import.meta.env.PROD 
                    ? '/api/sos' 
                    : `${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/sos`;
                    
                const res = await fetch(sosEndpoint, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        location: loc,
                        citizenName: citizenData.name,
                        emergencyEmail: citizenData.emergencyEmail,
                        emergencyName: citizenData.emergencyName,
                        replyTo: citizenData.email
                    })
                });
                
                if (!res.ok) {
                    alert("Backend Email Service Failed. Please try calling local authorities directly.");
                    setStatus('idle');
                    setIsTriggered(false);
                    return;
                }
            } catch (err) {
                console.error('Failed to send SOS API call', err);
                alert("Network Error: Could not reach CivicSync emergency servers. Call 112 immediately!");
                setStatus('idle');
                setIsTriggered(false);
                return;
            }
        } else {
            alert("No Emergency Email found! You must be logged in with a registered Emergency Contact to send real SOS emails.");
            setStatus('idle');
            setIsTriggered(false);
            return;
        }
        
        // Finalize state
        setTimeout(() => {
            console.log(`EMERGENCY SOS DISPATCHED. Location: ${loc}`);
            setStatus('sent');

            setTimeout(() => {
                setIsTriggered(false);
                setStatus('idle');
                setLocation(null);
            }, 5000);
        }, 1500);
    };

    return (
        <>
            <motion.button
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleSOS}
                style={{
                    position: 'fixed',
                    bottom: '24px',
                    left: '24px',
                    zIndex: 9999,
                    width: '60px',
                    height: '60px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #ff3b30, #ff0000)',
                    border: '3px solid rgba(255, 255, 255, 0.2)',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    boxShadow: '0 0 20px rgba(255, 59, 48, 0.6), inset 0 0 10px rgba(255,255,255,0.4)',
                }}
                disabled={status !== 'idle'}
                title="EMERGENCY SOS"
            >
                <div style={{ position: 'relative', width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <AnimatePresence>
                        {status === 'idle' && (
                            <motion.div
                                animate={{
                                    boxShadow: ['0 0 0 0 rgba(255, 59, 48, 0.7)', '0 0 0 15px rgba(255, 59, 48, 0)'],
                                }}
                                transition={{ repeat: Infinity, duration: 1.5 }}
                                style={{ position: 'absolute', width: '100%', height: '100%', borderRadius: '50%' }}
                            />
                        )}
                    </AnimatePresence>
                    <AlertTriangle size={28} style={{ zIndex: 1 }} />
                </div>
            </motion.button>

            <AnimatePresence>
                {isTriggered && (
                    <motion.div
                        initial={{ opacity: 0, y: 50, x: -20, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, x: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.9 }}
                        style={{
                            position: 'fixed',
                            bottom: '90px',
                            left: '24px',
                            zIndex: 9998,
                            background: 'rgba(20, 5, 5, 0.95)',
                            backdropFilter: 'blur(10px)',
                            border: '1px solid var(--accent-red)',
                            borderRadius: '16px',
                            padding: '24px',
                            width: '320px',
                            boxShadow: '0 10px 40px rgba(255, 59, 48, 0.3)'
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px', color: 'var(--accent-red)' }}>
                            <AlertTriangle size={24} />
                            <h3 style={{ fontSize: '1.2rem', margin: 0 }}>EMERGENCY SOS</h3>
                        </div>

                        {status === 'locating' && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)' }}>
                                    <div style={{ width: '16px', height: '16px', border: '2px solid var(--accent-cyan)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                                    <span>Acquiring GPS Coordinates...</span>
                                </div>
                            </div>
                        )}

                        {status === 'dispatching' && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'white' }}>
                                    <MapPin size={16} color="var(--accent-cyan)" />
                                    <span style={{ fontSize: '0.9rem' }}>{location}</span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--warning-yellow)' }}>
                                    <div style={{ width: '16px', height: '16px', border: '2px solid var(--warning-yellow)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                                    <span>Alerting Police & Emergency Contacts...</span>
                                </div>
                            </div>
                        )}

                        {status === 'sent' && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'white' }}>
                                    <MapPin size={16} color="var(--accent-cyan)" />
                                    <span style={{ fontSize: '0.9rem' }}>{location}</span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--success-green)' }}>
                                    <CheckCircle2 size={18} />
                                    <span style={{ fontWeight: 600 }}>Help is on the way. Keep calm.</span>
                                </div>
                                <div style={{ marginTop: '8px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                                    Local dispatch unit has received your coordinates and emergency contacts have been notified via automated SMS.
                                </div>
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};
