import React from 'react';

/**
 * NutriTrack Premium Component Library
 * Glassmorphic + animated UI primitives
 */

// ─── GlassCard ────────────────────────────────────────────────────
export const GlassCard = ({ children, className = '', interactive = false, ...props }) => (
    <div
        className={`glass-card p-6 animate-in ${interactive ? 'glass-card-interactive cursor-pointer' : ''} ${className}`}
        {...props}
    >
        {children}
    </div>
);

// ─── Button ───────────────────────────────────────────────────────
export const Button = ({ children, variant = 'primary', className = '', loading = false, ...props }) => {
    const baseClass =
        variant === 'primary' ? 'btn-premium' :
        variant === 'danger'  ? 'btn-premium btn-danger' :
        'btn-premium btn-secondary';

    return (
        <button
            className={`${baseClass} px-6 py-3 rounded-xl transition-all ${className}`}
            disabled={loading || props.disabled}
            {...props}
        >
            {loading ? (
                <>
                    <span className="spinner spinner-sm" />
                    <span>Loading…</span>
                </>
            ) : children}
        </button>
    );
};

// ─── Input ────────────────────────────────────────────────────────
export const Input = ({ label, error, className = '', ...props }) => (
    <div className="form-group animate-in">
        {label && <label>{label}</label>}
        <input
            className={`input-premium ${error ? 'border-rose-500 focus:border-rose-500' : ''} ${className}`}
            {...props}
        />
        {error && <p style={{ color: 'var(--accent-rose)', fontSize: '0.75rem', marginTop: '4px' }}>{error}</p>}
    </div>
);

// ─── Progress ─────────────────────────────────────────────────────
export const Progress = ({ value = 0, max = 100, color = 'var(--primary)', showLabel = true }) => {
    const pct = Math.min(Math.round((value / max) * 100), 100);
    const isOver = pct >= 100;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {showLabel && (
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-dim)' }}>
                    <span>Progress</span>
                    <span style={{ color: isOver ? 'var(--accent-rose)' : 'inherit' }}>{pct}%</span>
                </div>
            )}
            <div className="progress-container">
                <div
                    className="progress-bar"
                    style={{
                        width: `${pct}%`,
                        background: isOver
                            ? 'linear-gradient(90deg, var(--accent-rose), #ff6b6b)'
                            : `linear-gradient(90deg, ${color}, var(--accent-cyan))`,
                    }}
                />
            </div>
        </div>
    );
};

// ─── Badge ────────────────────────────────────────────────────────
export const Badge = ({ children, type = 'info' }) => (
    <span className={`badge badge-${type}`}>{children}</span>
);

// ─── StatCard ─────────────────────────────────────────────────────
export const StatCard = ({ icon, label, value, unit, sublabel, color = 'var(--primary)', className = '' }) => (
    <GlassCard className={`relative overflow-hidden ${className}`}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
            <div style={{ padding: '10px', background: `${color}15`, borderRadius: '12px', fontSize: '1.2rem' }}>
                {icon}
            </div>
        </div>
        <p style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-dim)', marginBottom: '6px' }}>
            {label}
        </p>
        <p style={{ fontSize: '1.8rem', fontWeight: 800, letterSpacing: '-0.03em', color: 'var(--text-main)', lineHeight: 1 }}>
            {value}
            {unit && <span style={{ fontSize: '0.9rem', color: 'var(--text-dim)', fontWeight: 600, marginLeft: '4px' }}>{unit}</span>}
        </p>
        {sublabel && <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '6px' }}>{sublabel}</p>}
        {/* Decorative glow */}
        <div style={{
            position: 'absolute', top: '-30%', right: '-20%',
            width: '80px', height: '80px', borderRadius: '50%',
            background: `${color}15`, filter: 'blur(20px)', pointerEvents: 'none'
        }} />
    </GlassCard>
);

// ─── Spinner ──────────────────────────────────────────────────────
export const Spinner = ({ size = 'md' }) => (
    <div className={`spinner ${size === 'sm' ? 'spinner-sm' : ''}`} />
);

// ─── EmptyState ───────────────────────────────────────────────────
export const EmptyState = ({ icon = '📭', title, message, action }) => (
    <div style={{ textAlign: 'center', padding: '48px 24px' }}>
        <div style={{ fontSize: '3rem', marginBottom: '16px', opacity: 0.6 }}>{icon}</div>
        {title && <p style={{ fontWeight: 700, color: 'var(--text-muted)', marginBottom: '8px' }}>{title}</p>}
        {message && <p style={{ fontSize: '0.85rem', color: 'var(--text-dim)', marginBottom: '20px' }}>{message}</p>}
        {action}
    </div>
);

// ─── BackgroundGlow ───────────────────────────────────────────────
export const BackgroundGlow = () => (
    <>
        <div className="bg-glow" style={{ width: '50vw', height: '50vw', top: '-15%', left: '-15%', background: 'var(--primary-glow)' }} />
        <div className="bg-glow" style={{ width: '40vw', height: '40vw', bottom: '-15%', right: '-15%', background: 'var(--secondary-glow)', animationDelay: '5s' }} />
    </>
);

// ─── Divider ──────────────────────────────────────────────────────
export const Divider = ({ label }) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', margin: '8px 0' }}>
        <div className="divider" />
        {label && <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)', fontWeight: 600, whiteSpace: 'nowrap', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{label}</span>}
        <div className="divider" />
    </div>
);
