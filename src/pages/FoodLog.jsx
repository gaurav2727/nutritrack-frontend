import React, { useState, useEffect } from 'react';
import { FaTrash, FaPlus, FaChevronDown, FaUtensils, FaHistory, FaBullseye } from 'react-icons/fa';
import { GlassCard, Button, BackgroundGlow } from '../components/DesignSystem';
import { foodAPI } from '../services/api';
import QuickLogModal from '../components/Food/QuickLogModal';

const MEAL_ICONS = { breakfast: '🌅', lunch: '☀️', dinner: '🌙', snack: '🍎' };

const FoodLog = () => {
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [logs, setLogs] = useState({ breakfast: [], lunch: [], dinner: [], snack: [] });
    const [totals, setTotals] = useState({ calories: 0, protein: 0, carbs: 0, fats: 0 });
    const [targets, setTargets] = useState({ calories: 2000, protein: 120 });
    const [expanded, setExpanded] = useState({ breakfast: true, lunch: true, dinner: true, snack: true });
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [activeMeal, setActiveMeal] = useState('breakfast');

    useEffect(() => { fetchLogs(); }, [date]);

    const fetchLogs = async () => {
        setLoading(true);
        try {
            const resLogs = await foodAPI.getDailyLogs(date);
            setLogs(resLogs.data.logs || { breakfast: [], lunch: [], dinner: [], snack: [] });
            setTotals(resLogs.data.totals || { calories: 0, protein: 0, carbs: 0, fats: 0 });
            setTargets(resLogs.data.targets || { calories: 2000, protein: 120 });
        } catch (e) {
            console.error('Fetch logs error', e);
        } finally {
            setLoading(false);
        }
    };

    const openLogModal = (meal) => {
        setActiveMeal(meal);
        setIsModalOpen(true);
    };

    const handleDelete = async (logId) => {
        if (!confirm('Remove this entry?')) return;
        try {
            await foodAPI.delete(logId);
            fetchLogs();
        } catch (e) {
            console.error('Delete error', e);
        }
    };

    const toggle = (meal) => setExpanded(p => ({ ...p, [meal]: !p[meal] }));

    const calPct = targets.calories ? Math.min(Math.round((totals.calories / targets.calories) * 100), 100) : 0;

    return (
        <div style={{ padding: '32px', paddingBottom: '64px', maxWidth: '860px', margin: '0 auto' }} className="animate-in">
            <BackgroundGlow />

            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '32px' }}>
                <div>
                    <h1 style={{ fontSize: '2.2rem', marginBottom: '6px' }}>Daily <span className="gradient-text">Journal</span></h1>
                    <p style={{ color: 'var(--text-muted)' }}>Every meal, tracked with precision.</p>
                </div>
                <input
                    type="date"
                    value={date}
                    onChange={e => setDate(e.target.value)}
                    className="input-premium"
                    style={{ width: 'auto', padding: '10px 16px' }}
                />
            </div>

            {/* Summary Banner */}
            {!loading && (
                <div style={{
                    position: 'relative',
                    overflow: 'hidden',
                    borderRadius: '24px',
                    padding: '40px',
                    marginBottom: '40px',
                    color: 'white',
                    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.4)',
                    background: 'linear-gradient(135deg, #10b981, #0d9488, #059669)',
                }}>
                    {/* Decorative circles */}
                    <div style={{ position: 'absolute', top: '-40%', right: '-8%', width: '200px', height: '200px', borderRadius: '50%', background: 'rgba(255,255,255,0.08)', filter: 'blur(40px)', pointerEvents: 'none' }} />
                    <div style={{ position: 'absolute', bottom: '-30%', left: '-5%', width: '150px', height: '150px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)', filter: 'blur(30px)', pointerEvents: 'none' }} />

                    <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '32px' }}>
                        <div>
                            <p style={{ fontSize: '10px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.12em', opacity: 0.8, marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <FaBullseye style={{ opacity: 0.4 }} /> Intake Overview
                            </p>
                            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                                <h2 style={{ fontSize: '3.75rem', fontWeight: 900, letterSpacing: '-0.04em', lineHeight: 1 }}>
                                    {Math.round(totals.calories)}
                                </h2>
                                <span style={{ fontSize: '1.25rem', fontWeight: 700, opacity: 0.7 }}>kcal</span>
                            </div>
                            <div style={{ marginTop: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div style={{ height: '8px', width: '128px', background: 'rgba(0,0,0,0.2)', borderRadius: '9999px', overflow: 'hidden' }}>
                                    <div style={{
                                        height: '100%',
                                        background: 'white',
                                        boxShadow: '0 0 12px rgba(255,255,255,0.5)',
                                        transition: 'width 1s ease',
                                        width: `${calPct}%`,
                                        borderRadius: '9999px',
                                    }} />
                                </div>
                                <p style={{ fontSize: '0.875rem', fontWeight: 900, color: 'rgba(0,0,0,0.6)' }}>{calPct}% of {targets.calories} goal</p>
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '40px' }}>
                            {[
                                { l: 'Protein', v: `${Math.round(totals.protein)}g`, icon: '🥩' },
                                { l: 'Carbs', v: `${Math.round(totals.carbs)}g`, icon: '🌾' },
                                { l: 'Fats', v: `${Math.round(totals.fats)}g`, icon: '🥑' },
                            ].map(m => (
                                <div key={m.l} style={{ textAlign: 'center' }}>
                                    <div style={{ fontSize: '1.5rem', marginBottom: '4px' }}>{m.icon}</div>
                                    <p style={{ fontSize: '1.5rem', fontWeight: 900, letterSpacing: '-0.04em', color: 'white', lineHeight: 1 }}>{m.v}</p>
                                    <p style={{ fontSize: '10px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.12em', opacity: 0.6, marginTop: '4px' }}>{m.l}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {loading ? (
                <div className="flex-center" style={{ padding: '80px 0' }}><div className="spinner" /></div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {['breakfast', 'lunch', 'dinner', 'snack'].map(meal => (
                        <MealSection
                            key={meal}
                            meal={meal}
                            items={logs[meal] || []}
                            expanded={expanded[meal]}
                            onToggle={() => toggle(meal)}
                            onDelete={handleDelete}
                            onAdd={() => openLogModal(meal)}
                        />
                    ))}
                </div>
            )}

            <QuickLogModal 
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onLogSuccess={() => {
                    fetchLogs();
                }}
                mealType={activeMeal}
                selectedDate={date}
            />
        </div>
    );
};

const MealSection = ({ meal, items, expanded, onToggle, onDelete, onAdd }) => {
    const totalCals = items.reduce((s, i) => s + (i.calories || 0), 0);
    const icon = MEAL_ICONS[meal] || '🍽️';
    const label = meal.charAt(0).toUpperCase() + meal.slice(1);

    return (
        <GlassCard className="!p-0 overflow-hidden" style={{ borderRadius: 'var(--radius-lg)', border: '1px solid rgba(255,255,255,0.05)' }}>
            <div
                onClick={onToggle}
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '20px 24px',
                    cursor: 'pointer',
                    transition: 'background var(--transition-smooth)',
                }}
                className="glass-card-interactive"
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <span style={{ fontSize: '1.5rem' }}>{icon}</span>
                    <span style={{ fontSize: '1rem', fontWeight: 900, letterSpacing: '-0.01em' }}>{label}</span>
                    <span style={{
                        fontSize: '10px',
                        fontWeight: 900,
                        padding: '4px 10px',
                        background: 'rgba(255,255,255,0.05)',
                        borderRadius: '9999px',
                        color: 'var(--text-dim)',
                        textTransform: 'uppercase',
                        letterSpacing: '0.12em',
                    }}>
                        {Math.round(totalCals)} kcal
                    </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <button 
                        onClick={(e) => { e.stopPropagation(); onAdd(); }}
                        style={{
                            padding: '8px',
                            background: 'rgba(16,185,129,0.1)',
                            color: 'var(--primary)',
                            borderRadius: '8px',
                            border: 'none',
                            cursor: 'pointer',
                            transition: 'all var(--transition-smooth)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                    >
                        <FaPlus size={12} />
                    </button>
                    <FaChevronDown style={{
                        color: 'var(--text-dim)',
                        transition: 'transform 0.3s ease',
                        transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
                    }} />
                </div>
            </div>

            {expanded && (
                <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', padding: '16px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {items.length > 0 ? items.map(item => (
                            <div
                                key={item.log_id}
                                style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    padding: '16px',
                                    borderRadius: '12px',
                                    background: 'rgba(255,255,255,0.01)',
                                    border: '1px solid transparent',
                                    transition: 'all var(--transition-smooth)',
                                }}
                                className="glass-card-interactive"
                            >
                                <div>
                                    <p style={{ fontSize: '0.875rem', fontWeight: 700, color: 'white', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '-0.01em' }}>{item.name}</p>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '10px', fontWeight: 900, color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.12em' }}>
                                        <span style={{ color: 'rgba(16,185,129,0.8)' }}>{Math.round(item.calories)} kcal</span>
                                        <span>P:{Math.round(item.protein)}g</span>
                                        <span>C:{Math.round(item.carbs)}g</span>
                                        <span>F:{Math.round(item.fats)}g</span>
                                    </div>
                                </div>
                                <button
                                    onClick={() => onDelete(item.log_id)}
                                    style={{
                                        padding: '12px',
                                        color: 'var(--text-dim)',
                                        background: 'transparent',
                                        border: 'none',
                                        borderRadius: '12px',
                                        cursor: 'pointer',
                                        transition: 'all var(--transition-smooth)',
                                    }}
                                >
                                    <FaTrash size={12} />
                                </button>
                            </div>
                        )) : (
                            <div style={{ padding: '40px 0', textAlign: 'center' }}>
                                <p style={{ fontSize: '10px', fontWeight: 900, color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.12em' }}>Empty Inventory</p>
                            </div>
                        )}
                    </div>

                    <button 
                        onClick={onAdd}
                        style={{
                            width: '100%',
                            padding: '16px',
                            borderRadius: '12px',
                            border: '1px dashed rgba(255,255,255,0.1)',
                            fontSize: '10px',
                            fontWeight: 900,
                            color: 'var(--text-dim)',
                            textTransform: 'uppercase',
                            letterSpacing: '0.12em',
                            background: 'transparent',
                            cursor: 'pointer',
                            transition: 'all var(--transition-smooth)',
                            marginTop: '8px',
                        }}
                    >
                        + Access Database
                    </button>
                </div>
            )}
        </GlassCard>
    );
};

export default FoodLog;
