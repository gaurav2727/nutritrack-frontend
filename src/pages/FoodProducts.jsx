import React, { useState, useEffect, useRef } from 'react';
import { FaSearch, FaPlus, FaLeaf, FaCheck, FaFire, FaEgg } from 'react-icons/fa';
import { GlassCard, Button, Input, BackgroundGlow, EmptyState, Spinner, Badge } from '../components/DesignSystem';
import { foodAPI } from '../services/api';

const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack'];

const FoodProducts = () => {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [searching, setSearching] = useState(false);
    const [selected, setSelected] = useState(null);
    const [quantity, setQuantity] = useState('1');
    const [mealType, setMealType] = useState('lunch');
    const [logDate, setLogDate] = useState(new Date().toISOString().split('T')[0]);
    const [logging, setLogging] = useState(false);
    const [loggedId, setLoggedId] = useState(null);
    const [showCustomForm, setShowCustomForm] = useState(false);

    // Custom food form
    const [customFood, setCustomFood] = useState({ name: '', calories: '', protein: '', carbs: '', fats: '', serving_size: '100g' });
    const [creatignCustom, setCreatingCustom] = useState(false);

    const debounceRef = useRef(null);

    useEffect(() => {
        clearTimeout(debounceRef.current);
        debounceRef.current = setTimeout(() => searchFood(query), 350);
        return () => clearTimeout(debounceRef.current);
    }, [query]);

    const searchFood = async (q) => {
        setSearching(true);
        try {
            const res = await foodAPI.search(q);
            setResults(res.data.products || []);
        } catch (e) {
            console.error('Search error', e);
        } finally {
            setSearching(false);
        }
    };

    const handleLog = async () => {
        if (!selected || !quantity) return;
        setLogging(true);
        try {
            await foodAPI.log({
                food_item_id: selected.item_id,
                quantity: Number(quantity),
                meal_type: mealType,
                log_date: logDate,
            });
            setLoggedId(selected.item_id);
            setTimeout(() => { setLoggedId(null); setSelected(null); setQuantity('1'); }, 1800);
        } catch (e) {
            console.error('Log error', e);
        } finally {
            setLogging(false);
        }
    };

    const handleCreateCustom = async (e) => {
        e.preventDefault();
        setCreatingCustom(true);
        try {
            await foodAPI.createCustom({
                name: customFood.name,
                calories: Number(customFood.calories),
                protein: Number(customFood.protein) || 0,
                carbs: Number(customFood.carbs) || 0,
                fats: Number(customFood.fats) || 0,
                serving_size: customFood.serving_size,
            });
            setShowCustomForm(false);
            setCustomFood({ name: '', calories: '', protein: '', carbs: '', fats: '', serving_size: '100g' });
            searchFood(query);
        } catch (e) {
            console.error('Create food error', e);
        } finally {
            setCreatingCustom(false);
        }
    };

    const macroPreview = selected ? {
        cal: Math.round((selected.calories || 0) * Number(quantity || 1)),
        pro: Math.round((selected.protein || 0) * Number(quantity || 1)),
        crb: Math.round((selected.carbs || 0) * Number(quantity || 1)),
        fat: Math.round((selected.fats || 0) * Number(quantity || 1)),
    } : null;

    return (
        <div style={{ padding: '32px', paddingBottom: '64px', maxWidth: '900px', margin: '0 auto' }} className="animate-in">
            <BackgroundGlow />

            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '28px' }}>
                <div>
                    <h1 style={{ fontSize: '2.2rem', marginBottom: '6px' }}>Food <span className="gradient-text">Database</span></h1>
                    <p style={{ color: 'var(--text-muted)' }}>Search, select, and log your meals.</p>
                </div>
                <Button variant="secondary" onClick={() => setShowCustomForm(!showCustomForm)} className="gap-2">
                    <FaPlus /> Add Custom Food
                </Button>
            </div>

            {/* Custom Food Form */}
            {showCustomForm && (
                <GlassCard style={{ marginBottom: '24px' }} className="animate-scale">
                    <h3 style={{ fontWeight: 800, marginBottom: '20px' }}>Create Custom Food</h3>
                    <form onSubmit={handleCreateCustom} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                            <Input label="Food Name" value={customFood.name} onChange={e => setCustomFood(p => ({ ...p, name: e.target.value }))} placeholder="e.g. My Protein Bar" required style={{ gridColumn: '1/-1' }} />
                            <Input label="Calories (per serving)" type="number" value={customFood.calories} onChange={e => setCustomFood(p => ({ ...p, calories: e.target.value }))} placeholder="250" required />
                            <Input label="Serving Size" value={customFood.serving_size} onChange={e => setCustomFood(p => ({ ...p, serving_size: e.target.value }))} placeholder="100g" />
                            <Input label="Protein (g)" type="number" value={customFood.protein} onChange={e => setCustomFood(p => ({ ...p, protein: e.target.value }))} placeholder="0" />
                            <Input label="Carbs (g)" type="number" value={customFood.carbs} onChange={e => setCustomFood(p => ({ ...p, carbs: e.target.value }))} placeholder="0" />
                            <Input label="Fats (g)" type="number" value={customFood.fats} onChange={e => setCustomFood(p => ({ ...p, fats: e.target.value }))} placeholder="0" />
                        </div>
                        <div style={{ display: 'flex', gap: '12px' }}>
                            <Button type="submit" loading={creatignCustom}>Save Food</Button>
                            <Button type="button" variant="secondary" onClick={() => setShowCustomForm(false)}>Cancel</Button>
                        </div>
                    </form>
                </GlassCard>
            )}

            {/* Search */}
            <div style={{ position: 'relative', marginBottom: '20px' }}>
                <FaSearch style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)', fontSize: '0.9rem' }} />
                <input
                    className="input-premium"
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    placeholder="Search foods — try rice, chicken, banana..."
                    style={{ paddingLeft: '44px' }}
                    autoFocus
                />
            </div>

            {/* Log Controls (visible after selection) */}
            {selected && (
                <GlassCard style={{ marginBottom: '20px', borderColor: 'rgba(16,185,129,0.3)' }} className="animate-scale">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '16px' }}>
                        <div>
                            <p style={{ fontWeight: 800, fontSize: '1.1rem', marginBottom: '4px' }}>{selected.name}</p>
                            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Serving: {selected.serving_size}</p>
                        </div>
                        <button onClick={() => setSelected(null)} style={{ background: 'none', border: 'none', color: 'var(--text-dim)', cursor: 'pointer', fontSize: '1.2rem' }}>✕</button>
                    </div>

                    {macroPreview && (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginBottom: '18px' }}>
                            {[
                                { l: 'Calories', v: `${macroPreview.cal}`, c: 'var(--primary)' },
                                { l: 'Protein', v: `${macroPreview.pro}g`, c: 'var(--accent-rose)' },
                                { l: 'Carbs', v: `${macroPreview.crb}g`, c: '#f59e0b' },
                                { l: 'Fats', v: `${macroPreview.fat}g`, c: 'var(--secondary)' },
                            ].map(m => (
                                <div key={m.l} style={{ textAlign: 'center', padding: '10px', background: `${m.c}10`, borderRadius: '12px', border: `1px solid ${m.c}22` }}>
                                    <p style={{ fontWeight: 900, fontSize: '1.1rem', color: m.c }}>{m.v}</p>
                                    <p style={{ fontSize: '0.65rem', color: 'var(--text-dim)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{m.l}</p>
                                </div>
                            ))}
                        </div>
                    )}

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px', marginBottom: '16px' }}>
                        <Input label="Servings" type="number" value={quantity} onChange={e => setQuantity(e.target.value)} min="0.1" step="0.5" />
                        <div className="form-group">
                            <label>Meal</label>
                            <select className="input-premium" value={mealType} onChange={e => setMealType(e.target.value)} style={{ textTransform: 'capitalize' }}>
                                {MEAL_TYPES.map(m => <option key={m} value={m} style={{ textTransform: 'capitalize' }}>{m}</option>)}
                            </select>
                        </div>
                        <Input label="Date" type="date" value={logDate} onChange={e => setLogDate(e.target.value)} />
                    </div>

                    <Button onClick={handleLog} loading={logging} className="w-full gap-2" style={{ width: '100%', justifyContent: 'center' }}>
                        {loggedId === selected?.item_id ? <><FaCheck /> Logged!</> : <><FaPlus /> Add to Log</>}
                    </Button>
                </GlassCard>
            )}

            {/* Results */}
            {searching ? (
                <div className="flex-center" style={{ padding: '48px' }}>
                    <div className="spinner" />
                </div>
            ) : results.length === 0 && query.length >= 2 ? (
                <EmptyState icon="🔍" title="No foods found" message={`No results for "${query}". Try a different term or create a custom food.`} />
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {results.map(food => {
                        const isSelected = selected?.item_id === food.item_id;
                        const wasLogged = loggedId === food.item_id;
                        return (
                            <div
                                key={food.item_id}
                                onClick={() => { setSelected(isSelected ? null : food); setQuantity('1'); }}
                                className="glass-card"
                                style={{
                                    padding: '16px 20px',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    gap: '16px',
                                    borderColor: isSelected ? 'rgba(16,185,129,0.4)' : '',
                                    background: isSelected ? 'rgba(16,185,129,0.06)' : '',
                                    transition: 'all 0.2s',
                                }}
                            >
                                <div style={{ flex: 1 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px', flexWrap: 'wrap' }}>
                                        <p style={{ fontWeight: 700, fontSize: '0.95rem' }}>{food.name}</p>
                                        {food.is_verified && <Badge type="success">✓ Verified</Badge>}
                                    </div>
                                    <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>{food.serving_size}</p>
                                </div>
                                <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexShrink: 0 }}>
                                    {[
                                        { v: `${Math.round(food.calories)} kcal`, c: 'var(--primary)' },
                                        { v: `P: ${Math.round(food.protein)}g`, c: 'var(--accent-rose)' },
                                        { v: `C: ${Math.round(food.carbs)}g`, c: '#f59e0b' },
                                    ].map(m => (
                                        <span key={m.v} style={{ fontSize: '0.75rem', fontWeight: 700, color: m.c, whiteSpace: 'nowrap' }}>{m.v}</span>
                                    ))}
                                    <div style={{
                                        width: '32px', height: '32px', borderRadius: '10px', flexShrink: 0,
                                        background: wasLogged ? 'var(--primary)' : isSelected ? 'rgba(16,185,129,0.2)' : 'rgba(255,255,255,0.04)',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        color: wasLogged ? '#000' : isSelected ? 'var(--primary)' : 'var(--text-dim)',
                                        fontSize: '0.8rem',
                                    }}>
                                        {wasLogged ? <FaCheck /> : <FaPlus />}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default FoodProducts;
