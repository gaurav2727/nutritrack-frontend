import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { useAuth } from '../context/AuthContext';
import { FaRobot, FaPaperPlane, FaUser } from 'react-icons/fa';
import { GlassCard, BackgroundGlow } from '../components/DesignSystem';
import api from '../services/api';

const SUGGESTIONS = [
    "What should I eat for muscle gain?",
    "Give me a high protein meal plan",
    "How many calories should I eat today?",
    "What's a good post-workout meal?",
];

const AICoach = () => {
    const { user } = useAuth();
    const [messages, setMessages] = useState([
        {
            role: 'assistant',
            content: `Hi **${user?.name?.split(' ')[0] || 'there'}**! 👋 I'm your NutriTrack AI Coach powered by Gemini.\n\nAsk me anything about nutrition, workouts, or your diet plan — I'm here to help! 🍎`
        }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSend = async (text) => {
        const msg = (text || input).trim();
        if (!msg) return;

        setMessages(prev => [...prev, { role: 'user', content: msg }]);
        setInput('');
        setLoading(true);

        try {
            const res = await api.post('/api/ai/chat', { message: msg });
            setMessages(prev => [...prev, { role: 'assistant', content: res.data.reply }]);
        } catch (e) {
            setMessages(prev => [...prev, { role: 'assistant', content: "Sorry, I couldn't reach the server. Please check your connection and try again. 🤖" }]);
        } finally {
            setLoading(false);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 72px)', position: 'relative' }}>
            <BackgroundGlow />

            {/* Header */}
            <div style={{ padding: '24px 32px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'rgba(5,5,7,0.5)', backdropFilter: 'blur(16px)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', maxWidth: '900px', margin: '0 auto' }}>
                    <div style={{ width: '44px', height: '44px', borderRadius: '14px', background: 'linear-gradient(135deg, var(--primary), var(--accent-cyan))', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <FaRobot style={{ color: '#000', fontSize: '1.1rem' }} />
                    </div>
                    <div>
                        <h2 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '2px' }}>NutriTrack AI Coach</h2>
                        <p style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 600 }}>● Online — Powered by Gemini</p>
                    </div>
                </div>
            </div>

            {/* Messages */}
            <div className="custom-scrollbar" style={{ flex: 1, overflowY: 'auto', padding: '24px 32px' }}>
                <div style={{ maxWidth: '900px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>

                    {/* Suggestions (shown initially) */}
                    {messages.length === 1 && (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px', marginBottom: '8px' }}>
                            {SUGGESTIONS.map(s => (
                                <button
                                    key={s}
                                    onClick={() => handleSend(s)}
                                    style={{ padding: '12px 16px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '14px', color: 'var(--text-muted)', fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s', lineHeight: 1.4 }}
                                    onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(16,185,129,0.35)'; e.currentTarget.style.color = 'var(--primary)'; e.currentTarget.style.background = 'rgba(16,185,129,0.05)'; }}
                                    onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; }}
                                >
                                    {s}
                                </button>
                            ))}
                        </div>
                    )}

                    {messages.map((msg, idx) => {
                        const isAI = msg.role === 'assistant';
                        return (
                            <div
                                key={idx}
                                style={{ display: 'flex', gap: '14px', flexDirection: isAI ? 'row' : 'row-reverse', alignItems: 'flex-start' }}
                                className="animate-in"
                            >
                                <div style={{
                                    width: '36px', height: '36px', borderRadius: '12px', flexShrink: 0,
                                    background: isAI ? 'linear-gradient(135deg, var(--primary), var(--accent-cyan))' : 'rgba(255,255,255,0.08)',
                                    border: isAI ? 'none' : '1px solid rgba(255,255,255,0.1)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                }}>
                                    {isAI ? <FaRobot style={{ color: '#000', fontSize: '0.9rem' }} /> : <FaUser style={{ color: 'var(--primary)', fontSize: '0.8rem' }} />}
                                </div>

                                <div style={{
                                    maxWidth: '78%',
                                    padding: '14px 18px',
                                    borderRadius: isAI ? '4px 20px 20px 20px' : '20px 4px 20px 20px',
                                    background: isAI ? 'rgba(255,255,255,0.04)' : 'rgba(16,185,129,0.12)',
                                    border: `1px solid ${isAI ? 'rgba(255,255,255,0.06)' : 'rgba(16,185,129,0.25)'}`,
                                    fontSize: '0.88rem',
                                    lineHeight: 1.7,
                                    color: isAI ? 'var(--text-muted)' : 'var(--primary)',
                                }}>
                                    {isAI ? (
                                        <div className="markdown-content">
                                            <ReactMarkdown
                                                components={{
                                                    p: ({ children }) => <p style={{ marginBottom: '10px', lastChild: { marginBottom: 0 }, color: 'var(--text-muted)' }}>{children}</p>,
                                                    ul: ({ children }) => <ul style={{ paddingLeft: '20px', marginBottom: '10px', listStyleType: 'disc' }}>{children}</ul>,
                                                    ol: ({ children }) => <ol style={{ paddingLeft: '20px', marginBottom: '10px' }}>{children}</ol>,
                                                    li: ({ children }) => <li style={{ marginBottom: '4px', color: 'var(--text-muted)' }}>{children}</li>,
                                                    strong: ({ children }) => <strong style={{ color: 'var(--primary)', fontWeight: 700 }}>{children}</strong>,
                                                    h3: ({ children }) => <h3 style={{ color: 'var(--text-main)', fontSize: '0.95rem', fontWeight: 800, marginBottom: '8px', marginTop: '14px' }}>{children}</h3>,
                                                }}
                                            >
                                                {msg.content}
                                            </ReactMarkdown>
                                        </div>
                                    ) : msg.content}
                                </div>
                            </div>
                        );
                    })}

                    {loading && (
                        <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }} className="animate-in">
                            <div style={{ width: '36px', height: '36px', borderRadius: '12px', background: 'linear-gradient(135deg, var(--primary), var(--accent-cyan))', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                <FaRobot style={{ color: '#000', fontSize: '0.9rem' }} />
                            </div>
                            <div style={{ padding: '16px 20px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '4px 20px 20px 20px' }}>
                                <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                                    {[0, 0.2, 0.4].map((delay, i) => (
                                        <div key={i} style={{ width: '7px', height: '7px', borderRadius: '50%', background: 'var(--primary)', opacity: 0.6, animation: `bounce-dots 1.2s ${delay}s infinite` }} />
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    <div ref={messagesEndRef} />
                </div>
            </div>

            {/* Input Area */}
            <div style={{ padding: '16px 32px 24px', borderTop: '1px solid rgba(255,255,255,0.06)', background: 'rgba(5,5,7,0.6)', backdropFilter: 'blur(16px)' }}>
                <div style={{ maxWidth: '900px', margin: '0 auto' }}>
                    <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <input
                            type="text"
                            value={input}
                            onChange={e => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Ask about your diet, workouts, or nutrition goals..."
                            className="input-premium"
                            style={{ paddingRight: '56px', borderRadius: '16px' }}
                        />
                        <button
                            onClick={() => handleSend()}
                            disabled={!input.trim() || loading}
                            style={{
                                position: 'absolute', right: '6px', top: '50%', transform: 'translateY(-50%)',
                                width: '40px', height: '40px', borderRadius: '12px',
                                background: input.trim() && !loading ? 'var(--primary)' : 'rgba(255,255,255,0.06)',
                                border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                color: input.trim() && !loading ? '#000' : 'var(--text-dim)',
                                cursor: input.trim() && !loading ? 'pointer' : 'not-allowed',
                                transition: 'all 0.2s', flexShrink: 0,
                            }}
                        >
                            <FaPaperPlane style={{ fontSize: '0.85rem' }} />
                        </button>
                    </div>
                    <p style={{ fontSize: '0.7rem', color: 'var(--text-dim)', textAlign: 'center', marginTop: '10px' }}>
                        Press Enter to send · Shift+Enter for new line
                    </p>
                </div>
            </div>
        </div>
    );
};

export default AICoach;
