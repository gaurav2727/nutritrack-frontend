import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
    FaHome,
    FaUtensils,
    FaDumbbell,
    FaRobot,
    FaSignOutAlt,
    FaBell,
    FaPlusCircle,
    FaTimes,
    FaChevronRight
} from 'react-icons/fa';

const AppShell = ({ children }) => {
    const { user, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const [notifications, setNotifications] = useState([]);
    const [showNotifications, setShowNotifications] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    useEffect(() => {
        const checkNotifications = async () => {
            try {
                const response = await api.get('/api/notifications');
                setNotifications(response.data.notifications);
            } catch (error) {
                console.error("Notification check failed", error);
            }
        };

        if (user) {
            checkNotifications();
            const interval = setInterval(checkNotifications, 5 * 60 * 1000);
            return () => clearInterval(interval);
        }
    }, [user]);

    const navItems = [
        { name: 'Home', path: '/', icon: <FaHome />, description: 'Dashboard overview' },
        { name: 'Log Food', path: '/log-meal', icon: <FaPlusCircle />, description: 'Track your meals' },
        { name: 'Database', path: '/food-products', icon: <FaUtensils />, description: 'Browse foods' },
        { name: 'Workouts', path: '/workouts', icon: <FaDumbbell />, description: 'Exercise log' },
        { name: 'AI Coach', path: '/ai-coach', icon: <FaRobot />, description: 'Get personalized advice' },
    ];

    const currentTime = new Date();
    const greeting = currentTime.getHours() < 12 ? 'Good Morning' :
                     currentTime.getHours() < 17 ? 'Good Afternoon' : 'Good Evening';

    return (
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: 'var(--bg-dark)', color: '#e2e8f0' }}>
            {/* Top Navigation Bar */}
            <header style={{
                position: 'sticky',
                top: 0,
                zIndex: 100,
                background: 'rgba(255,255,255,0.03)',
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
                borderBottom: '1px solid rgba(255,255,255,0.08)',
                padding: '16px 32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{
                        width: '40px',
                        height: '40px',
                        background: 'var(--primary)',
                        borderRadius: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 4px 12px rgba(16,185,129,0.3)',
                    }}>
                        <FaUtensils style={{ color: '#000', fontSize: '1.1rem' }} />
                    </div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 900, letterSpacing: '-0.03em' }}>
                        Nutri<span className="gradient-text">Track</span>
                    </h1>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                    <div style={{ position: 'relative' }}>
                        <button 
                            style={{
                                padding: '12px',
                                borderRadius: '12px',
                                background: 'rgba(255,255,255,0.05)',
                                border: 'none',
                                cursor: 'pointer',
                                transition: 'all 0.25s ease',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}
                            onClick={() => setShowNotifications(!showNotifications)}
                        >
                            <FaBell style={{ color: '#94a3b8', fontSize: '1.1rem' }} />
                            {notifications.length > 0 && (
                                <span style={{
                                    position: 'absolute',
                                    top: '8px',
                                    right: '8px',
                                    width: '10px',
                                    height: '10px',
                                    background: 'var(--primary)',
                                    borderRadius: '50%',
                                    animation: 'pulse-glow 2s ease-in-out infinite',
                                }} />
                            )}
                        </button>

                        {showNotifications && (
                            <div className="glass-card animate-in" style={{
                                position: 'absolute',
                                top: '52px',
                                right: 0,
                                width: '320px',
                                border: '1px solid rgba(255,255,255,0.1)',
                                padding: '8px',
                                boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)',
                                zIndex: 100,
                            }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', borderBottom: '1px solid rgba(255,255,255,0.05)', marginBottom: '8px' }}>
                                    <h4 style={{ fontSize: '1rem', fontWeight: 700 }}>Alerts</h4>
                                    <button onClick={() => setShowNotifications(false)} style={{ color: 'var(--text-dim)', background: 'none', border: 'none', cursor: 'pointer' }}><FaTimes /></button>
                                </div>
                                <div style={{ maxHeight: '300px', overflowY: 'auto' }} className="custom-scrollbar">
                                    {notifications.length > 0 ? (
                                        notifications.map((note, idx) => (
                                            <div key={idx} style={{ padding: '16px', borderRadius: '12px', transition: 'background 0.2s', marginBottom: '4px' }}>
                                                <p style={{ fontSize: '0.875rem', color: '#cbd5e1', lineHeight: 1.5, marginBottom: '8px' }}>{note.message}</p>
                                                {note.actionLink && (
                                                    <Link 
                                                        to={note.actionLink} 
                                                        style={{ color: 'var(--primary)', fontSize: '0.75rem', fontWeight: 700 }}
                                                        onClick={() => setShowNotifications(false)}
                                                    >
                                                        Take Action →
                                                    </Link>
                                                )}
                                            </div>
                                        ))
                                    ) : (
                                        <p style={{ textAlign: 'center', padding: '40px 0', fontSize: '0.875rem', color: 'var(--text-dim)' }}>No new updates</p>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px', paddingLeft: '24px', borderLeft: '1px solid rgba(255,255,255,0.1)' }}>
                        <div style={{ textAlign: 'right' }}>
                            <p style={{ fontSize: '0.875rem', fontWeight: 700, color: 'white', lineHeight: 1, marginBottom: '4px' }}>{user?.name}</p>
                            <p style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.12em', color: 'var(--text-dim)', fontWeight: 900 }}>Pro Member</p>
                        </div>
                        <div style={{
                            width: '48px',
                            height: '48px',
                            borderRadius: '14px',
                            background: 'linear-gradient(135deg, #10b981, #0d9488)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 900,
                            color: '#000',
                            fontSize: '1rem',
                            boxShadow: '0 4px 12px rgba(16,185,129,0.2)',
                        }}>
                            {user?.name?.charAt(0) || 'U'}
                        </div>
                    </div>
                </div>
            </header>

            <div style={{ display: 'flex', flex: 1, position: 'relative', overflow: 'hidden' }}>
                {/* ═══════════════════════════════════════════════════════════
                    PREMIUM DESKTOP SIDEBAR
                   ═══════════════════════════════════════════════════════════ */}
                <aside className="hidden md:flex" style={{
                    width: '280px',
                    flexDirection: 'column',
                    background: 'linear-gradient(180deg, rgba(255,255,255,0.03) 0%, rgba(255,255,255,0.01) 100%)',
                    backdropFilter: 'blur(20px)',
                    WebkitBackdropFilter: 'blur(20px)',
                    borderRight: '1px solid rgba(255,255,255,0.06)',
                    height: 'calc(100vh - 80px)',
                    position: 'sticky',
                    top: '80px',
                    padding: '24px 16px',
                    overflowY: 'auto',
                }}>
                    {/* User Welcome Card */}
                    <div style={{
                        background: 'linear-gradient(135deg, rgba(16,185,129,0.1) 0%, rgba(6,182,212,0.06) 100%)',
                        border: '1px solid rgba(16,185,129,0.15)',
                        borderRadius: '16px',
                        padding: '20px',
                        marginBottom: '28px',
                        position: 'relative',
                        overflow: 'hidden',
                    }}>
                        <div style={{
                            position: 'absolute',
                            top: '-20px',
                            right: '-20px',
                            width: '80px',
                            height: '80px',
                            borderRadius: '50%',
                            background: 'rgba(16,185,129,0.1)',
                            filter: 'blur(20px)',
                        }} />
                        <p style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '4px' }}>
                            {greeting}
                        </p>
                        <p style={{ fontSize: '1.1rem', fontWeight: 900, color: 'white', letterSpacing: '-0.02em' }}>
                            {user?.name?.split(' ')[0]} 👋
                        </p>
                    </div>

                    {/* Navigation Label */}
                    <p style={{
                        fontSize: '10px',
                        fontWeight: 900,
                        textTransform: 'uppercase',
                        letterSpacing: '0.14em',
                        color: 'var(--text-dim)',
                        padding: '0 12px',
                        marginBottom: '12px',
                    }}>
                        Navigation
                    </p>

                    {/* Nav Items */}
                    <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        {navItems.map((item) => {
                            const isActive = location.pathname === item.path;
                            return (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '14px',
                                        padding: '14px 16px',
                                        borderRadius: '14px',
                                        textDecoration: 'none',
                                        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                        position: 'relative',
                                        overflow: 'hidden',
                                        ...(isActive ? {
                                            background: 'linear-gradient(135deg, rgba(16,185,129,0.15) 0%, rgba(16,185,129,0.08) 100%)',
                                            color: 'var(--primary)',
                                            border: '1px solid rgba(16,185,129,0.2)',
                                            boxShadow: '0 0 20px rgba(16,185,129,0.1), 0 4px 12px rgba(0,0,0,0.1)',
                                        } : {
                                            background: 'transparent',
                                            color: 'var(--text-dim)',
                                            border: '1px solid transparent',
                                        })
                                    }}
                                >
                                    {/* Active indicator line */}
                                    {isActive && (
                                        <div style={{
                                            position: 'absolute',
                                            left: 0,
                                            top: '50%',
                                            transform: 'translateY(-50%)',
                                            width: '3px',
                                            height: '60%',
                                            background: 'var(--primary)',
                                            borderRadius: '0 4px 4px 0',
                                            boxShadow: '0 0 8px var(--primary)',
                                        }} />
                                    )}
                                    <span style={{
                                        fontSize: '1.15rem',
                                        transition: 'transform 0.3s ease',
                                        transform: isActive ? 'scale(1.15)' : 'scale(1)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        filter: isActive ? 'drop-shadow(0 0 6px rgba(16,185,129,0.4))' : 'none',
                                    }}>
                                        {item.icon}
                                    </span>
                                    <div style={{ flex: 1 }}>
                                        <span style={{ fontSize: '0.9rem', fontWeight: isActive ? 800 : 600, letterSpacing: '-0.01em', display: 'block' }}>{item.name}</span>
                                        <span style={{ fontSize: '10px', color: isActive ? 'rgba(16,185,129,0.6)' : 'rgba(255,255,255,0.15)', fontWeight: 500, display: 'block', marginTop: '1px' }}>{item.description}</span>
                                    </div>
                                    {isActive && (
                                        <FaChevronRight style={{ fontSize: '0.65rem', opacity: 0.5 }} />
                                    )}
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Divider */}
                    <div style={{ height: '1px', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent)', margin: '20px 0' }} />

                    {/* Quick Stats Mini Card */}
                    <div style={{
                        background: 'rgba(255,255,255,0.02)',
                        border: '1px solid rgba(255,255,255,0.05)',
                        borderRadius: '14px',
                        padding: '16px',
                        marginBottom: '16px',
                    }}>
                        <p style={{ fontSize: '10px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.12em', color: 'var(--text-dim)', marginBottom: '12px' }}>
                            Today's Date
                        </p>
                        <p style={{ fontSize: '0.85rem', fontWeight: 700, color: 'white' }}>
                            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
                        </p>
                    </div>

                    {/* Logout Button */}
                    <button 
                        onClick={handleLogout} 
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '14px',
                            padding: '14px 16px',
                            borderRadius: '14px',
                            background: 'rgba(244,63,94,0.06)',
                            border: '1px solid rgba(244,63,94,0.1)',
                            color: 'var(--text-dim)',
                            cursor: 'pointer',
                            transition: 'all 0.3s ease',
                            width: '100%',
                            fontSize: '0.9rem',
                            fontWeight: 700,
                        }}
                    >
                        <FaSignOutAlt style={{ fontSize: '1.1rem' }} />
                        <span>End Session</span>
                    </button>
                </aside>

                {/* Main Viewport */}
                <main style={{ flex: 1, background: 'var(--bg-dark)', position: 'relative', paddingBottom: '96px', overflowY: 'auto' }} className="custom-scrollbar">
                    {children}
                </main>
            </div>

            {/* Mobile Bottom Navigation */}
            <nav className="md:hidden" style={{
                position: 'fixed',
                bottom: 0,
                left: 0,
                right: 0,
                background: 'rgba(5,5,7,0.9)',
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
                borderTop: '1px solid rgba(255,255,255,0.08)',
                padding: '12px 24px',
                display: 'flex',
                justifyContent: 'space-around',
                alignItems: 'center',
                zIndex: 100,
                boxShadow: '0 -4px 24px rgba(0,0,0,0.3)',
            }}>
                {navItems.map((item) => {
                    const isActive = location.pathname === item.path;
                    return (
                        <Link
                            key={item.path}
                            to={item.path}
                            style={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                gap: '4px',
                                textDecoration: 'none',
                                transition: 'all 0.3s ease',
                                color: isActive ? 'var(--primary)' : 'var(--text-dim)',
                                transform: isActive ? 'scale(1.1)' : 'scale(1)',
                                position: 'relative',
                            }}
                        >
                            {isActive && (
                                <div style={{
                                    position: 'absolute',
                                    top: '-12px',
                                    width: '24px',
                                    height: '3px',
                                    background: 'var(--primary)',
                                    borderRadius: '0 0 4px 4px',
                                    boxShadow: '0 2px 8px rgba(16,185,129,0.4)',
                                }} />
                            )}
                            <span style={{ fontSize: '1.4rem' }}>{item.icon}</span>
                            <span style={{ fontSize: '10px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.1em' }}>{item.name}</span>
                        </Link>
                    );
                })}
            </nav>
        </div>
    );
};

export default AppShell;
