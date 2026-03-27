import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, Bot, User } from 'lucide-react';
import { isCitizenAuthenticated, isAuthenticated, getCitizenData, getDepartment } from '../../store/auth';
import { getComplaintById, getStats } from '../../store/mockData';

interface Message {
    id: string;
    text: string;
    sender: 'bot' | 'user';
}

export const Chatbot = () => {
    const isCitizen = isCitizenAuthenticated();
    const isAdminMode = isAuthenticated();
    
    // Only show if the user is authenticated as one of the two roles
    if (!isCitizen && !isAdminMode) return null;

    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([
        {
            id: '1',
            text: isCitizen 
                ? `Hi ${getCitizenData()?.name || ''}! I'm CivicBot. Enter your Complaint ID (e.g., TRS-2026-001) to check its status, or ask me to "describe the problem".` 
                : `Hello ${getDepartment()}! I can provide complaint summaries ("stats") or lookup specific Complaint IDs.`,
            sender: 'bot'
        }
    ]);
    const [input, setInput] = useState('');
    const [contextId, setContextId] = useState<string | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        if (isOpen) {
            scrollToBottom();
        }
    }, [messages, isOpen]);

    const handleSendMessage = async (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!input.trim()) return;

        const userText = input.trim();
        const newMessage: Message = { id: Date.now().toString(), text: userText, sender: 'user' };
        setMessages(prev => [...prev, newMessage]);
        setInput('');

        // Parse Input
        const complaintIdMatch = userText.match(/TRS-\d{4}-\d{3}/i);
        const asksForStats = /(summary|stats|overview|count|all)/i.test(userText);
        const asksForDescription = /(describe|detail|more|explain|what is the issue|problem|what happened)/i.test(userText);
        
        const activeId = complaintIdMatch ? complaintIdMatch[0].toUpperCase() : contextId;
        
        if (complaintIdMatch) {
            setContextId(activeId);
        }

        setTimeout(async () => {
            let botResponse = "I'm sorry, I didn't understand that. Please provide a valid Complaint ID or try asking a specific question.";

            if (asksForStats) {
                if (isAdminMode) {
                    const stats = await getStats();
                    botResponse = `Here is the current summary:
Total Complaints: ${stats.total}
Pending: ${stats.pending}
In Progress: ${stats.inProgress}
Resolved: ${stats.resolved}
Avg Resolution Time: ${stats.avgResolution}`;
                } else {
                    botResponse = "I can only look up specific complaint statuses for citizens. Please provide a Complaint ID.";
                }
            } else if (activeId) {
                const complaint = await getComplaintById(activeId);
                
                if (!complaint) {
                    botResponse = `I couldn't find any records for Complaint ID: ${activeId}. Please double check the ID.`;
                    setContextId(null); // clear invalid context
                } else if (asksForDescription) {
                    // Deep description dive
                    botResponse = `For Complaint **${activeId}**:\n\n**Category:** ${complaint.category}\n**Description:** "${complaint.description}"\n**Location:** ${complaint.location}\n**Date Filed:** ${complaint.date}`;
                } else {
                    // General Status update (default behavior when just ID is given)
                    if (isCitizen) {
                        botResponse = `Complaint **${activeId}** regarding ${complaint.category} is currently **${complaint.status}**. It is assigned to the ${complaint.department}. (You can ask me to "describe the problem" for full details!)`;
                    } else {
                        botResponse = `Complaint **${activeId}** (${complaint.status}): Filed by ${complaint.citizenName}. Issue: "${complaint.description}". Category: ${complaint.category}.`;
                    }
                }
            } else if (asksForDescription) {
                botResponse = "Which complaint would you like me to describe? Please provide the Complaint ID first (e.g., TRS-2026-001).";
            } else if (isAdminMode) {
                botResponse = "Please provide a Complaint ID (e.g., TRS-2026-001) or ask for 'stats' to get an overview.";
            } else {
                botResponse = "To get started, please type your Complaint ID (e.g., TRS-2026-001).";
            }

            setMessages(prev => [...prev, { id: Date.now().toString(), text: botResponse, sender: 'bot' }]);
        }, 600);
    };

    return (
        <div style={{ position: 'fixed', bottom: '24px', right: '24px', zIndex: 9999 }}>
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.9 }}
                        style={{
                            position: 'absolute',
                            bottom: '80px',
                            right: '0',
                            width: '350px',
                            height: '500px',
                            backgroundColor: 'rgba(5, 26, 41, 0.95)',
                            backdropFilter: 'blur(16px)',
                            border: '1px solid rgba(0, 240, 255, 0.2)',
                            borderRadius: '16px',
                            display: 'flex',
                            flexDirection: 'column',
                            boxShadow: '0 10px 40px rgba(0, 0, 0, 0.5)'
                        }}
                    >
                        {/* Header */}
                        <div style={{ padding: '16px', borderBottom: '1px solid rgba(0, 240, 255, 0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-cyan)' }}>
                                <Bot size={24} />
                                <h3 style={{ margin: 0, fontSize: '1.1rem' }}>CivicBot</h3>
                            </div>
                            <button onClick={() => setIsOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                                <X size={20} />
                            </button>
                        </div>

                        {/* Messages Area */}
                        <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {messages.map(msg => (
                                <div key={msg.id} style={{ display: 'flex', flexDirection: msg.sender === 'user' ? 'row-reverse' : 'row', gap: '8px' }}>
                                    <div style={{ width: '30px', height: '30px', borderRadius: '50%', background: msg.sender === 'user' ? 'var(--dark-bg-80)' : 'rgba(0, 240, 255, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: msg.sender === 'user' ? 'white' : 'var(--accent-cyan)' }}>
                                        {msg.sender === 'user' ? <User size={16} /> : <Bot size={16} />}
                                    </div>
                                    <div style={{
                                        maxWidth: '75%',
                                        padding: '10px 14px',
                                        borderRadius: '12px',
                                        backgroundColor: msg.sender === 'user' ? 'rgba(0, 240, 255, 0.15)' : 'rgba(255, 255, 255, 0.05)',
                                        color: 'white',
                                        fontSize: '0.9rem',
                                        border: msg.sender === 'user' ? '1px solid rgba(0, 240, 255, 0.3)' : '1px solid transparent',
                                        whiteSpace: 'pre-wrap'
                                    }}>
                                        {msg.text}
                                    </div>
                                </div>
                            ))}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input Area */}
                        <form onSubmit={handleSendMessage} style={{ padding: '16px', borderTop: '1px solid rgba(0, 240, 255, 0.1)', display: 'flex', gap: '8px' }}>
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="Type a message..."
                                style={{
                                    flex: 1,
                                    background: 'rgba(255, 255, 255, 0.05)',
                                    border: '1px solid rgba(0, 240, 255, 0.2)',
                                    borderRadius: '8px',
                                    padding: '10px 14px',
                                    color: 'white',
                                    outline: 'none'
                                }}
                            />
                            <button type="submit" style={{ background: 'var(--accent-cyan)', color: '#000', border: 'none', borderRadius: '8px', width: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                                <Send size={18} />
                            </button>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>

            <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsOpen(!isOpen)}
                style={{
                    width: '60px',
                    height: '60px',
                    borderRadius: '50%',
                    background: 'var(--accent-cyan)',
                    border: 'none',
                    color: '#000',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    boxShadow: '0 0 20px rgba(0, 240, 255, 0.4)'
                }}
            >
                {isOpen ? <X size={28} /> : <Bot size={28} />}
            </motion.button>
        </div>
    );
};
