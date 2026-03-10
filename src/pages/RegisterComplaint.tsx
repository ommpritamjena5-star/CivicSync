import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { saveComplaint } from '../store/mockData';
import type { ComplaintCategory } from '../store/mockData';
import { MapPin, FileText, Camera, Navigation, AlertCircle, X, Image as ImageIcon, File } from 'lucide-react';
import { LoadingOverlay } from '../components/shared/Loading';
import { AnimatePresence } from 'framer-motion';

const RegisterComplaint = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        citizenName: '',
        email: '',
        phone: '',
        location: '',
        category: 'Road/Infrastructure' as ComplaintCategory,
        description: ''
    });

    const [isFetchingLocation, setIsFetchingLocation] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [emailError, setEmailError] = useState<string | null>(null);
    const [evidence, setEvidence] = useState<{ file: File; preview: string; type: string }[]>([]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files) return;

        const newFiles = Array.from(e.target.files).map(file => ({
            file,
            preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : '',
            type: file.type
        }));

        setEvidence(prev => [...prev, ...newFiles]);
        e.target.value = '';
    };

    const removeFile = (index: number) => {
        setEvidence(prev => {
            const newEvidence = [...prev];
            if (newEvidence[index].preview) {
                URL.revokeObjectURL(newEvidence[index].preview);
            }
            newEvidence.splice(index, 1);
            return newEvidence;
        });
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

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setEmailError(null);

        try {
            // Convert files to base64 for storage
            const processedEvidence: { name: string; data: string; mimeType: string }[] = await Promise.all(evidence.map(async (item) => {
                return new Promise<{ name: string; data: string; mimeType: string }>((resolve) => {
                    const reader = new FileReader();
                    reader.onloadend = () => {
                        resolve({
                            name: item.file.name,
                            mimeType: item.type,
                            data: reader.result as string
                        });
                    };
                    reader.readAsDataURL(item.file);
                });
            }));

            const payload = {
                ...formData,
                evidence: processedEvidence
            };

            const newComplaint = await saveComplaint(payload);
            const serviceId = 'service_civicsync_comp';
            const templateId = 'template_civicsync_reg';
            const publicKey = 'YOUR_EMAILJS_PUBLIC_KEY';

            const emailjs = (await import('@emailjs/browser')).default;

            try {
                await emailjs.send(
                    serviceId,
                    templateId,
                    {
                        to_email: formData.email,
                        to_name: formData.citizenName,
                        complaint_id: newComplaint.id,
                        complaint_category: formData.category,
                        complaint_location: formData.location
                    },
                    publicKey
                );
            } catch (err) {
                console.error('Email failed (keys missing):', err);
            }

            navigate('/complaint-success', {
                state: {
                    complaintId: newComplaint.id,
                    email: formData.email
                }
            });
        } catch {
            setEmailError("An error occurred while registering your complaint.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    return (
        <>
            <AnimatePresence>
                {isSubmitting && <LoadingOverlay label="Encrypting & Filing Complaint..." />}
            </AnimatePresence>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
                <h2 className="page-title">Register a Complaint</h2>
                <p className="page-subtitle">Submit your civic issues and help improve our community.</p>

                <div className="glass-panel" style={{ padding: '40px', maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '30px' }}>
                    <form onSubmit={handleSubmit}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '24px', marginBottom: '24px' }}>
                            <div className="form-group" style={{ marginBottom: 0 }}>
                                <label className="form-label">Full Name</label>
                                <input type="text" className="form-input" name="citizenName" value={formData.citizenName} onChange={handleChange} required placeholder="John Doe" />
                            </div>
                            <div className="form-group" style={{ marginBottom: 0 }}>
                                <label className="form-label">Email Address</label>
                                <input type="email" className="form-input" name="email" value={formData.email} onChange={handleChange} required placeholder="john@example.com" />
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '24px', marginBottom: '24px' }}>
                            <div className="form-group" style={{ marginBottom: 0 }}>
                                <label className="form-label">Phone Number</label>
                                <input type="tel" className="form-input" name="phone" value={formData.phone} onChange={handleChange} required placeholder="+91 9876543210" />
                            </div>
                            <div className="form-group" style={{ marginBottom: 0 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                    <label className="form-label" style={{ marginBottom: 0 }}>Location (Optional)</label>
                                    <button
                                        type="button"
                                        onClick={fetchLocation}
                                        disabled={isFetchingLocation}
                                        style={{ background: 'none', border: 'none', color: 'var(--accent-cyan)', cursor: 'pointer', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '4px' }}
                                    >
                                        <Navigation size={12} />
                                        {isFetchingLocation ? 'Locating...' : 'Use Current Location'}
                                    </button>
                                </div>
                                <div style={{ position: 'relative' }}>
                                    <input type="text" className="form-input" name="location" value={formData.location} onChange={handleChange} placeholder="Street address or GPS coordinates" style={{ paddingLeft: '40px' }} />
                                    <MapPin size={18} color="var(--text-secondary)" style={{ position: 'absolute', left: '14px', top: '14px' }} />
                                </div>
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Complaint Category</label>
                            <select className="form-select" name="category" value={formData.category} onChange={handleChange}>
                                <option value="Road/Infrastructure">Road & Infrastructure issue</option>
                                <option value="Water Supply">Water Supply & Leakage</option>
                                <option value="Electricity">Electricity & Street Lights</option>
                                <option value="Sanitation">Sanitation & Garbage</option>
                                <option value="Public Security">Public Security Incident</option>
                                <option value="Other">Other Issues</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Description</label>
                            <textarea className="form-textarea" name="description" value={formData.description} onChange={handleChange} required placeholder="Describe the issue in detail..."></textarea>
                        </div>

                        <div className="form-group" style={{ marginBottom: '40px' }}>
                            <label className="form-label">Upload Evidence (Optional)</label>
                            <input
                                type="file"
                                id="evidence-upload"
                                multiple
                                hidden
                                onChange={handleFileChange}
                                accept="image/*,.pdf,.doc,.docx"
                            />
                            <div
                                className="form-input"
                                style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', borderStyle: 'dashed' }}
                                onClick={() => document.getElementById('evidence-upload')?.click()}
                            >
                                <Camera size={20} color="var(--accent-cyan)" />
                                <span style={{ color: 'var(--text-secondary)' }}>Click to upload Image or Document</span>
                            </div>

                            {evidence.length > 0 && (
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '16px', marginTop: '20px' }}>
                                    {evidence.map((item, index) => (
                                        <motion.div
                                            initial={{ opacity: 0, scale: 0.9 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            key={index}
                                            style={{ position: 'relative', height: '120px', borderRadius: '12px', overflow: 'hidden', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-light)' }}
                                        >
                                            {item.preview ? (
                                                <img src={item.preview} alt="Evidence preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                            ) : (
                                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '8px', color: 'var(--text-secondary)' }}>
                                                    {item.type.includes('pdf') ? <File size={24} /> : <ImageIcon size={24} />}
                                                    <span style={{ fontSize: '0.7rem', padding: '0 8px', textAlign: 'center' }}>{item.file.name}</span>
                                                </div>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => removeFile(index)}
                                                style={{ position: 'absolute', top: '5px', right: '5px', background: 'rgba(0,0,0,0.6)', border: 'none', color: 'white', borderRadius: '50%', width: '24px', height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                                            >
                                                <X size={14} />
                                            </button>
                                        </motion.div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <button type="submit" className="btn-primary" style={{ width: '100%', fontSize: '1.1rem', padding: '16px' }} disabled={isSubmitting}>
                            {isSubmitting ? (
                                <>
                                    <div style={{ width: '20px', height: '20px', border: '3px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                                    Sending...
                                </>
                            ) : (
                                <>
                                    <FileText size={20} />
                                    Submit Complaint
                                </>
                            )}
                        </button>
                        {emailError && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                style={{
                                    marginTop: '20px',
                                    padding: '16px',
                                    background: 'rgba(255, 59, 48, 0.1)',
                                    border: '1px solid rgba(255, 59, 48, 0.3)',
                                    borderRadius: '12px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '12px',
                                    color: 'var(--accent-red)'
                                }}
                            >
                                <AlertCircle size={20} />
                                <p style={{ margin: 0, fontSize: '0.95rem', fontWeight: 500 }}>{emailError}</p>
                            </motion.div>
                        )}
                    </form>
                </div>
            </motion.div>
        </>
    );
};

export default RegisterComplaint;
