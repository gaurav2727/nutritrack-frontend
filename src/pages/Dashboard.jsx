import React, { useEffect, useState } from 'react';
import {
    Chart as ChartJS,
    ArcElement, Tooltip, Legend,
    CategoryScale, LinearScale,
    BarElement
} from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';
import { useAuth } from '../context/AuthContext';
import { FaFire, FaAppleAlt, FaBreadSlice, FaDrumstickBite, FaPlus, FaCalendarAlt, FaBolt, FaLeaf, FaEdit, FaCog } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { GlassCard, Button, Progress, BackgroundGlow, StatCard, EmptyState, Spinner } from '../components/DesignSystem';
import { profileAPI } from '../services/api';
import EditGoalsModal from '../components/Profile/EditGoalsModal';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

const Dashboard = () => {
    const { user } = useAuth();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    const [isEditModalOpen, setIsEditModalOpen] = useState(false);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const response = await (import('../services/api').then(m => m.default.get('/api/analytics/dashboard')));
            setData(response.data);
        } catch (error) {
            console.error('Dashboard fetch error', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return (
        <div className="flex-center" style={{ minHeight: '60vh' }}>
            <div style={{ textAlign: 'center' }}>
                <div className="spinner" style={{ margin: '0 auto 16px' }} />
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Loading your dashboard…</p>
            </div>
        </div>
    );

    if (!data) return (
        <div style={{ padding: '48px', textAlign: 'center' }}>
            <EmptyState icon="⚠️" title="Couldn't load dashboard" message="Please refresh the page or check your connection." />
        </div>
    );

    const { todayTotals, targets, caloriesBurned, insights, streak, weeklyData } = data;

    const calorieRingData = {
        labels: ['Consumed', 'Remaining'],
        datasets: [{
            data: [
                todayTotals.calories,
                Math.max(0, targets.calories - todayTotals.calories)
            ],
            backgroundColor: ['#10b981', 'rgba(255,255,255,0.05)'],
            borderWidth: 0,
            hoverOffset: 4,
        }]
    };

    const weeklyChartData = {
        labels: weeklyData?.map(d => d.label) || [],
        datasets: [{
            label: 'Calories',
            data: weeklyData?.map(d => d.calories) || [],
            backgroundColor: weeklyData?.map((d, i) =>
                i === (weeklyData.length - 1)
                    ? '#10b981'
                    : 'rgba(16, 185, 129, 0.25)'
            ) || [],
            borderRadius: 8,
            borderSkipped: false,
        }]
    };

    const weeklyChartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: {
                callbacks: {
                    label: (ctx) => ` ${Math.round(ctx.raw)} kcal`,
                }
            }
        },
        scales: {
            x: { grid: { display: false }, ticks: { color: '#64748b', font: { size: 11, weight: '600' } } },
            y: {
                grid: { color: 'rgba(255,255,255,0.04)', drawBorder: false },
                ticks: { color: '#64748b', font: { size: 11 } },
                border: { display: false }
            }
        }
    };

    const netCalories = Math.round((todayTotals.calories || 0) - (caloriesBurned || 0));
    const calPct = targets.calories ? Math.min(Math.round((todayTotals.calories / targets.calories) * 100), 100) : 0;

    return (
        <div style={{ padding: '32px', paddingBottom: '64px', maxWidth: '1280px', margin: '0 auto' }} className="animate-in">
            <BackgroundGlow />

            {/* ─── Header ────────────────────────────────────────── */}
            <header className="flex flex-wrap justify-between items-end gap-6 mb-12 stagger">
                <div>
                    <h1 className="text-5xl font-black tracking-tighter mb-2">
                        Hey, <span className="gradient-text">{user?.name?.split(' ')[0]}</span>! 👋
                    </h1>
                    <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">
                        {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                    </p>
                </div>
                <div className="flex items-center gap-4">
                    {streak > 0 && (
                        <div className="flex items-center gap-3 px-6 py-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl shadow-lg">
                            <FaFire className="text-amber-500 text-xl" />
                            <div className="text-left">
                                <p className="text-2xl font-black leading-none text-white">{streak}</p>
                                <p className="text-[10px] font-black uppercase tracking-widest text-amber-500/60">Day Streak</p>
                            </div>
                        </div>
                    )}
                    <Link to="/log-meal">
                        <button className="btn-premium px-8 py-5 flex items-center gap-3">
                            <FaPlus className="text-xs" />
                            <span>Log Meal</span>
                        </button>
                    </Link>
                </div>
            </header>

            {/* ─── Main Grid ─────────────────────────────────────── */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px', marginBottom: '28px' }}>

                {/* Calorie Ring */}
                <GlassCard className="animate-scale relative !p-10 flex flex-col items-center justify-center" style={{ minHeight: '420px', border: '1px solid rgba(255,255,255,0.05)', transition: 'all 0.25s ease' }}>
                    <div style={{ position: 'absolute', top: '24px', right: '24px' }}>
                        <button 
                            onClick={() => setIsEditModalOpen(true)}
                            style={{
                                padding: '10px 14px',
                                background: 'rgba(16,185,129,0.1)',
                                border: '1px solid rgba(16,185,129,0.2)',
                                borderRadius: '12px',
                                color: 'var(--primary)',
                                cursor: 'pointer',
                                transition: 'all 0.25s ease',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                fontSize: '11px',
                                fontWeight: 800,
                                textTransform: 'uppercase',
                                letterSpacing: '0.06em',
                            }}
                        >
                            <FaCog size={12} /> Edit
                        </button>
                    </div>

                    <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-8 flex items-center gap-2">
                        <FaFire className="text-rose-500" /> Daily Metabolism
                    </h3>

                    <div className="relative w-56 h-56 mb-8 group-hover:scale-105 transition-transform duration-500">
                        <Doughnut
                            data={calorieRingData}
                            options={{
                                cutout: '82%',
                                plugins: { legend: { display: false }, tooltip: { enabled: false } },
                                maintainAspectRatio: false
                            }}
                        />
                        <div className="flex-center absolute inset-0 flex-col">
                            <span className="text-6xl font-black tracking-tighter text-white leading-none">
                                {Math.round(todayTotals.calories)}
                            </span>
                            <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest mt-2">
                                of {targets.calories}
                            </span>
                            <div className="flex items-center gap-1 mt-4">
                                <span className={`text-sm font-black ${calPct >= 100 ? 'text-rose-400' : 'text-emerald-400'}`}>
                                    {calPct}%
                                </span>
                                <div className="w-1.5 h-1.5 rounded-full bg-slate-800" />
                                <span className="text-[9px] font-black text-slate-600 uppercase">Target</span>
                            </div>
                        </div>
                    </div>

                    {caloriesBurned > 0 && (
                        <div className="flex items-center gap-3 px-5 py-3 bg-cyan-400/5 rounded-2xl border border-cyan-400/10 animate-in">
                            <FaBolt className="text-cyan-400 text-xs" />
                            <span className="text-[10px] font-black text-cyan-400 uppercase tracking-widest">
                                {caloriesBurned} kcal active • Net: {netCalories}
                            </span>
                        </div>
                    )}
                </GlassCard>

                {/* Macros */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <MacroCard icon={<FaDrumstickBite />} label="Protein" current={todayTotals.protein} target={targets.protein} unit="g" color="var(--accent-rose)" onEdit={() => setIsEditModalOpen(true)} />
                    <MacroCard icon={<FaBreadSlice />}   label="Carbs"   current={todayTotals.carbs}   target={targets.carbs}   unit="g" color="#f59e0b" onEdit={() => setIsEditModalOpen(true)} />
                    <MacroCard icon={<FaAppleAlt />}     label="Fats"    current={todayTotals.fats}    target={targets.fats}    unit="g" color="var(--secondary)" onEdit={() => setIsEditModalOpen(true)} />
                </div>
            </div>

            {/* ─── Edit Daily Targets Button ─────────────────────── */}
            <div style={{
                display: 'flex',
                justifyContent: 'center',
                marginBottom: '28px',
            }}>
                <button
                    onClick={() => setIsEditModalOpen(true)}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        padding: '14px 28px',
                        background: 'linear-gradient(135deg, rgba(16,185,129,0.12), rgba(6,182,212,0.08))',
                        border: '1px solid rgba(16,185,129,0.2)',
                        borderRadius: '16px',
                        color: 'var(--primary)',
                        cursor: 'pointer',
                        fontSize: '0.85rem',
                        fontWeight: 800,
                        transition: 'all 0.25s ease',
                        letterSpacing: '0.02em',
                    }}
                >
                    <FaCog /> Customize Daily Nutrient Targets
                </button>
            </div>

            <EditGoalsModal 
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                currentGoals={data.targets}
                onUpdate={(newGoals) => {
                    fetchData();
                }}
            />

            {/* ─── Quick Log Banner ───────────────────────────────── */}
            <div style={{ position: 'relative', overflow: 'hidden', padding: '28px 32px', borderRadius: '24px', background: 'linear-gradient(135deg, rgba(16,185,129,0.12), rgba(6,182,212,0.08))', border: '1px solid rgba(16,185,129,0.2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '24px', flexWrap: 'wrap', marginBottom: '28px' }}>
                <div>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '6px' }}>Keep the momentum going!</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Log your meals and workouts to stay on track with your goals.</p>
                </div>
                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                    <Link to="/log-meal"><Button className="gap-2"><FaPlus /> Log Food</Button></Link>
                    <Link to="/workouts"><Button variant="secondary" className="gap-2"><FaBolt /> Log Workout</Button></Link>
                </div>
                <div style={{ position: 'absolute', top: '-50%', right: '-5%', width: '200px', height: '200px', background: 'rgba(16,185,129,0.08)', borderRadius: '50%', filter: 'blur(40px)', pointerEvents: 'none' }} />
            </div>

            {/* ─── Bottom Row: Weekly Chart + Insights ───────────── */}
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.5fr) minmax(0,1fr)', gap: '24px' }}>

                {/* Weekly Calorie Chart */}
                <GlassCard>
                    <h3 style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-dim)', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <FaCalendarAlt style={{ color: 'var(--primary)' }} /> Weekly Overview
                    </h3>
                    <div style={{ height: '180px' }}>
                        {weeklyData && weeklyData.length > 0 ? (
                            <Bar data={weeklyChartData} options={weeklyChartOptions} />
                        ) : (
                            <EmptyState icon="📊" title="No data yet" message="Start logging meals to see your weekly chart." />
                        )}
                    </div>
                </GlassCard>

                {/* Daily Insights */}
                <GlassCard>
                    <h3 style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-dim)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <FaLeaf style={{ color: 'var(--primary)' }} /> Insights
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {insights && insights.length > 0 ? insights.map((insight, i) => (
                            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '12px', background: 'rgba(255,255,255,0.025)', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.04)' }}>
                                <span style={{ fontSize: '1.3rem', lineHeight: 1 }}>{insight.icon}</span>
                                <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>{insight.message}</p>
                            </div>
                        )) : (
                            <EmptyState icon="✨" title="Great job!" message="All your metrics look on track today." />
                        )}
                    </div>
                </GlassCard>
            </div>
        </div>
    );
};

const MacroCard = ({ icon, label, current, target, unit, color, onEdit }) => (
    <GlassCard className="!p-6 relative overflow-hidden" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', border: '1px solid rgba(255,255,255,0.05)', transition: 'all 0.25s ease' }}>
        <div style={{ position: 'absolute', top: '8px', right: '8px' }}>
            <button onClick={onEdit} style={{ padding: '8px', color: 'var(--text-dim)', background: 'rgba(255,255,255,0.05)', border: 'none', borderRadius: '8px', cursor: 'pointer', transition: 'all 0.25s ease', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><FaEdit size={10} /></button>
        </div>
        
        <div className="flex justify-between items-start mb-6">
            <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-lg" style={{ background: `${color}15`, color }}>{icon}</div>
                <div>
                    <h4 className="text-sm font-black tracking-tight text-white uppercase">{label}</h4>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">Daily Cap: {target}{unit}</p>
                </div>
            </div>
            <div className="text-right">
                <p className="text-2xl font-black tracking-tighter text-white leading-none">
                    {Math.round(current)}<span className="text-xs text-slate-600 ml-1">{unit}</span>
                </p>
                <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest mt-1">{Math.round((current/target)*100)}%</p>
            </div>
        </div>
        <Progress value={current} max={target} color={color} showLabel={false} />
    </GlassCard>
);

export default Dashboard;
