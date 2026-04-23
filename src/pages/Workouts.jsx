import React, { useState, useEffect } from 'react';
import { FaDumbbell, FaRunning, FaBiking, FaSwimmer, FaTrash, FaFire, FaClock, FaPlus, FaTimes } from 'react-icons/fa';
import { GlassCard, Button, Input, BackgroundGlow, EmptyState, StatCard } from '../components/DesignSystem';
import api from '../services/api';

const ACTIVITIES = [
    { name: 'Running', icon: '🏃', base_cal: 9 },
    { name: 'Walking', icon: '🚶', base_cal: 4 },
    { name: 'Cycling', icon: '🚴', base_cal: 7 },
    { name: 'Swimming', icon: '🏊', base_cal: 8 },
    { name: 'Weight Training', icon: '🏋️', base_cal: 5 },
    { name: 'HIIT', icon: '⚡', base_cal: 10 },
    { name: 'Yoga', icon: '🧘', base_cal: 3 },
    { name: 'Basketball', icon: '🏀', base_cal: 8 },
    { name: 'Football', icon: '⚽', base_cal: 8 },
    { name: 'Skipping / Jump Rope', icon: '🪢', base_cal: 11 },
];

const Workouts = () => {
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [workouts, setWorkouts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);

    // Form fields
    const [activity, setActivity] = useState(ACTIVITIES[0].name);
    const [duration, setDuration] = useState('');
    const [calories, setCalories] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => { fetchWorkouts(); }, [date]);

    const fetchWorkouts = async () => {
        setLoading(true);
        try {
            const res = await api.get(`/api/workouts?date=${date}`);
            setWorkouts(res.data.workouts || []);
        } catch (e) {
            console.error('Fetch workouts error', e);
        } finally {
            setLoading(false);
        }
    };

    const estimateCalories = (act, mins) => {
        const found = ACTIVITIES.find(a => a.name === act);
        return found ? Math.round(found.base_cal * (Number(mins) || 0)) : 0;
    };

    const handleActivityChange = (name) => {
        setActivity(name);
        if (duration) setCalories(String(estimateCalories(name, duration)));
    };

    const handleDurationChange = (val) => {
        setDuration(val);
        setCalories(String(estimateCalories(activity, val)));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!duration) return;
        setSubmitting(true);
        try {
            await api.post('/api/workouts', {
                activity_name: activity,
                duration_minutes: Number(duration),
                calories_burned: Number(calories) || estimateCalories(activity, duration),
                log_date: date,
            });
            setShowForm(false);
            setDuration('');
            setCalories('');
            fetchWorkouts();
        } catch (e) {
            console.error('Log workout error', e);
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Remove this workout?')) return;
        try {
            await api.delete(`/api/workouts/${id}`);
            fetchWorkouts();
        } catch (e) {
            console.error('Delete error', e);
        }
    };

    const totalMinutes = workouts.reduce((s, w) => s + (w.duration_minutes || 0), 0);
    const totalCalories = workouts.reduce((s, w) => s + (w.calories_burned || 0), 0);

    const getActivityMeta = (name) => ACTIVITIES.find(a => a.name === name) || { icon: '💪' };

    return (
        <div style={{ padding: '32px', paddingBottom: '64px', maxWidth: '900px', margin: '0 auto' }} className="animate-in">
            <BackgroundGlow />

            {/* ─── Header ──────────────────────────────────────────── */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '32px' }}>
                <div>
                    <h1 style={{ fontSize: '2.2rem', marginBottom: '6px' }}>Workout <span className="gradient-text">Log</span></h1>
                    <p style={{ color: 'var(--text-muted)' }}>Track your activity and calories burned.</p>
                </div>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
                    <input
                        type="date"
                        value={date}
                        onChange={e => setDate(e.target.value)}
                        className="input-premium"
                        style={{ width: 'auto', padding: '10px 16px' }}
                    />
                    <Button onClick={() => setShowForm(!showForm)} className="gap-2">
                        {showForm ? <><FaTimes /> Cancel</> : <><FaPlus /> Log Workout</>}
                    </Button>
                </div>
            </div>

            {/* ─── Stats Row ─────────────────────────────────────────── */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '28px' }}>
                <GlassCard style={{ padding: '20px', textAlign: 'center' }}>
                    <div style={{ fontSize: '2rem', marginBottom: '4px' }}>🏋️</div>
                    <p style={{ fontSize: '2rem', fontWeight: 900, letterSpacing: '-0.04em', lineHeight: 1 }}>{workouts.length}</p>
                    <p style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-dim)', marginTop: '6px' }}>Sessions</p>
                </GlassCard>
                <GlassCard style={{ padding: '20px', textAlign: 'center' }}>
                    <div style={{ fontSize: '2rem', marginBottom: '4px' }}>⏱️</div>
                    <p style={{ fontSize: '2rem', fontWeight: 900, letterSpacing: '-0.04em', lineHeight: 1 }}>{totalMinutes}</p>
                    <p style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-dim)', marginTop: '6px' }}>Minutes</p>
                </GlassCard>
                <GlassCard style={{ padding: '20px', textAlign: 'center' }}>
                    <div style={{ fontSize: '2rem', marginBottom: '4px' }}>🔥</div>
                    <p style={{ fontSize: '2rem', fontWeight: 900, letterSpacing: '-0.04em', lineHeight: 1 }}>{Math.round(totalCalories)}</p>
                    <p style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-dim)', marginTop: '6px' }}>Burned</p>
                </GlassCard>
            </div>

            {/* ─── Add Workout Form ─────────────────────────────────── */}
            {showForm && (
                <GlassCard style={{ marginBottom: '24px' }} className="animate-scale">
                    <h3 style={{ fontWeight: 800, marginBottom: '20px', fontSize: '1.1rem' }}>Log a workout</h3>

                    {/* Activity picker */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '8px', marginBottom: '20px' }}>
                        {ACTIVITIES.map(a => (
                            <button
                                key={a.name}
                                type="button"
                                onClick={() => handleActivityChange(a.name)}
                                style={{
                                    padding: '10px 8px',
                                    borderRadius: '12px',
                                    border: `1px solid ${activity === a.name ? 'var(--primary)' : 'var(--border-glass)'}`,
                                    background: activity === a.name ? 'rgba(16,185,129,0.12)' : 'rgba(255,255,255,0.02)',
                                    color: activity === a.name ? 'var(--primary)' : 'var(--text-muted)',
                                    fontWeight: 700,
                                    fontSize: '0.8rem',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    gap: '6px',
                                }}
                            >
                                <span style={{ fontSize: '1.5rem' }}>{a.icon}</span>
                                {a.name}
                            </button>
                        ))}
                    </div>

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                            <Input
                                label="Duration (minutes)"
                                type="number"
                                value={duration}
                                onChange={e => handleDurationChange(e.target.value)}
                                placeholder="30"
                                required
                                min="1"
                            />
                            <Input
                                label="Calories Burned (auto-estimated)"
                                type="number"
                                value={calories}
                                onChange={e => setCalories(e.target.value)}
                                placeholder="Auto"
                            />
                        </div>
                        <div style={{ display: 'flex', gap: '12px' }}>
                            <Button type="submit" loading={submitting} className="flex-1">
                                Save Workout
                            </Button>
                            <Button type="button" variant="secondary" onClick={() => setShowForm(false)}>
                                Cancel
                            </Button>
                        </div>
                    </form>
                </GlassCard>
            )}

            {/* ─── Workout List ─────────────────────────────────────── */}
            {loading ? (
                <div className="flex-center" style={{ padding: '48px' }}>
                    <div className="spinner" />
                </div>
            ) : workouts.length === 0 ? (
                <EmptyState
                    icon="🏋️"
                    title="No workouts logged"
                    message={`No activity recorded for ${new Date(date + 'T00:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}.`}
                    action={<Button onClick={() => setShowForm(true)} className="gap-2"><FaPlus /> Log Your First Workout</Button>}
                />
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {workouts.map(w => {
                        const meta = getActivityMeta(w.activity_name);
                        return (
                            <div
                                key={w.workout_id}
                                className="glass-card animate-in"
                                style={{ padding: '18px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px' }}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                    <div style={{ width: '52px', height: '52px', borderRadius: '16px', background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.6rem', flexShrink: 0 }}>
                                        {meta.icon}
                                    </div>
                                    <div>
                                        <p style={{ fontWeight: 800, fontSize: '1rem', marginBottom: '4px' }}>{w.activity_name}</p>
                                        <div style={{ display: 'flex', gap: '16px' }}>
                                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                <FaClock style={{ fontSize: '0.7rem' }} /> {w.duration_minutes} min
                                            </span>
                                            <span style={{ fontSize: '0.8rem', color: 'var(--accent-amber)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                <FaFire style={{ fontSize: '0.7rem' }} /> {Math.round(w.calories_burned || 0)} kcal
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleDelete(w.workout_id)}
                                    style={{ padding: '10px', borderRadius: '12px', border: 'none', background: 'transparent', color: 'rgba(244,63,94,0.4)', cursor: 'pointer', transition: 'all 0.2s', fontSize: '0.9rem' }}
                                    onMouseEnter={e => { e.currentTarget.style.background = 'rgba(244,63,94,0.1)'; e.currentTarget.style.color = 'var(--accent-rose)'; }}
                                    onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'rgba(244,63,94,0.4)'; }}
                                >
                                    <FaTrash />
                                </button>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default Workouts;
