import React, { useState, useEffect } from 'react';
import { FaSearch, FaHistory, FaPlus, FaTimes, FaFire, FaCheck } from 'react-icons/fa';
import { foodAPI } from '../../services/api';

const QuickLogModal = ({ isOpen, onClose, onLogSuccess, mealType, selectedDate }) => {
    const [activeTab, setActiveTab] = useState('recent');
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [recentFoods, setRecentFoods] = useState([]);
    const [loading, setLoading] = useState(false);
    const [loggingId, setLoggingId] = useState(null);
    const [customFood, setCustomFood] = useState({
        name: '',
        calories: '',
        protein: '',
        carbs: '',
        fats: '',
        servingSize: '1 serving'
    });

    useEffect(() => {
        if (isOpen) {
            fetchRecent();
        }
    }, [isOpen]);

    const fetchRecent = async () => {
        setLoading(true);
        try {
            const res = await foodAPI.getRecent();
            setRecentFoods(res.data.products);
        } catch (err) {
            console.error('Failed to fetch recent foods', err);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = async (e) => {
        const q = e.target.value;
        setSearchQuery(q);
        if (q.length > 1) {
            setLoading(true);
            try {
                const res = await foodAPI.search(q);
                setSearchResults(res.data.products);
            } catch (err) {
                console.error('Search failed', err);
            } finally {
                setLoading(false);
            }
        } else {
            setSearchResults([]);
        }
    };

    const handleLog = async (food) => {
        setLoggingId(food.item_id);
        try {
            await foodAPI.log({
                food_item_id: food.item_id,
                quantity: 1, 
                meal_type: mealType || 'snack',
                log_date: selectedDate || new Date().toISOString().split('T')[0]
            });
            onLogSuccess();
            // Show success briefly before closing? 
            // For now just close or keep open for more logging
        } catch (err) {
            alert('Failed to log food');
        } finally {
            setLoggingId(null);
        }
    };

    const handleCustomSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await foodAPI.createCustom(customFood);
            await handleLog(res.data.product);
            setCustomFood({ name: '', calories: '', protein: '', carbs: '', fats: '', servingSize: '1 serving' });
            setActiveTab('recent');
        } catch (err) {
            alert('Failed to create custom food');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-100 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
            
            <div className="glass-card w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden animate-in shadow-2xl border border-white/10">
                {/* Header */}
                <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
                    <div>
                        <h2 className="text-2xl font-black gradient-text">Add to {mealType || 'Day'}</h2>
                        <p className="text-xs text-slate-500 uppercase font-bold tracking-widest mt-1">Quick Log Food</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors text-slate-400">
                        <FaTimes size={20} />
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-white/5 bg-white/[0.02]">
                    <button 
                        onClick={() => setActiveTab('recent')}
                        className={`flex-1 py-4 text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all ${activeTab === 'recent' ? 'text-emerald-400 border-b-2 border-emerald-400 bg-white/5' : 'text-slate-500 hover:text-slate-300'}`}
                    >
                        <FaHistory /> Recents
                    </button>
                    <button 
                        onClick={() => setActiveTab('search')}
                        className={`flex-1 py-4 text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all ${activeTab === 'search' ? 'text-emerald-400 border-b-2 border-emerald-400 bg-white/5' : 'text-slate-500 hover:text-slate-300'}`}
                    >
                        <FaSearch /> Search
                    </button>
                    <button 
                        onClick={() => setActiveTab('custom')}
                        className={`flex-1 py-4 text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all ${activeTab === 'custom' ? 'text-emerald-400 border-b-2 border-emerald-400 bg-white/5' : 'text-slate-500 hover:text-slate-300'}`}
                    >
                        <FaPlus /> Custom
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6 custom-scrollbar min-h-[400px]">
                    {activeTab === 'recent' && (
                        <div className="space-y-3">
                            {loading && recentFoods.length === 0 ? (
                                <div className="flex justify-center py-12"><div className="spinner" /></div>
                            ) : recentFoods.length > 0 ? (
                                recentFoods.map(food => (
                                    <FoodItemRow 
                                        key={food.item_id} 
                                        food={food} 
                                        onLog={() => handleLog(food)} 
                                        isLogging={loggingId === food.item_id} 
                                    />
                                ))
                            ) : (
                                <div className="text-center py-12">
                                    <p className="text-slate-500 text-sm">No recent items found.</p>
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'search' && (
                        <div className="space-y-4">
                            <div className="relative">
                                <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                                <input 
                                    type="text"
                                    placeholder="Search 10,000+ foods..."
                                    className="input-premium pl-12"
                                    value={searchQuery}
                                    onChange={handleSearch}
                                    autoFocus
                                />
                            </div>
                            
                            <div className="space-y-3">
                                {loading && searchResults.length === 0 ? (
                                    <div className="flex justify-center py-12"><div className="spinner" /></div>
                                ) : searchResults.length > 0 ? (
                                    searchResults.map(food => (
                                        <FoodItemRow 
                                            key={food.item_id} 
                                            food={food} 
                                            onLog={() => handleLog(food)}
                                            isLogging={loggingId === food.item_id} 
                                        />
                                    ))
                                ) : searchQuery.length > 1 ? (
                                    <div className="text-center py-12">
                                        <p className="text-slate-500 text-sm">No results for "{searchQuery}"</p>
                                    </div>
                                ) : (
                                    <div className="text-center py-12">
                                        <p className="text-slate-500 text-sm">Start typing to search...</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {activeTab === 'custom' && (
                        <form onSubmit={handleCustomSubmit} className="space-y-4 stagger">
                            <div className="form-group">
                                <label className="text-[10px] uppercase font-black tracking-widest text-slate-500">Food Name</label>
                                <input 
                                    type="text" 
                                    className="input-premium" 
                                    placeholder="e.g. Grandma's Secret Cookie"
                                    value={customFood.name}
                                    onChange={e => setCustomFood({...customFood, name: e.target.value})}
                                    required
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="form-group">
                                    <label className="text-[10px] uppercase font-black tracking-widest text-slate-500">Calories</label>
                                    <input 
                                        type="number" 
                                        className="input-premium" 
                                        placeholder="0"
                                        value={customFood.calories}
                                        onChange={e => setCustomFood({...customFood, calories: e.target.value})}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="text-[10px] uppercase font-black tracking-widest text-slate-500">Protein (g)</label>
                                    <input 
                                        type="number" 
                                        className="input-premium" 
                                        placeholder="0"
                                        value={customFood.protein}
                                        onChange={e => setCustomFood({...customFood, protein: e.target.value})}
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="text-[10px] uppercase font-black tracking-widest text-slate-500">Carbs (g)</label>
                                    <input 
                                        type="number" 
                                        className="input-premium" 
                                        placeholder="0"
                                        value={customFood.carbs}
                                        onChange={e => setCustomFood({...customFood, carbs: e.target.value})}
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="text-[10px] uppercase font-black tracking-widest text-slate-500">Fats (g)</label>
                                    <input 
                                        type="number" 
                                        className="input-premium" 
                                        placeholder="0"
                                        value={customFood.fats}
                                        onChange={e => setCustomFood({...customFood, fats: e.target.value})}
                                    />
                                </div>
                            </div>
                            <button 
                                type="submit" 
                                disabled={loading}
                                className="btn-premium w-full mt-4 py-4"
                            >
                                {loading ? 'Saving...' : 'Create & Log Food'}
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
};

const FoodItemRow = ({ food, onLog, isLogging }) => (
    <div className="group flex items-center justify-between p-4 rounded-xl glass-card border border-white/5 hover:border-emerald-500/30 transition-all hover:bg-emerald-500/[0.02]">
        <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white/5 rounded-lg flex flex-col items-center justify-center border border-white/5 group-hover:border-emerald-500/20">
                <span className="text-xs font-black text-white">{Math.round(food.calories)}</span>
                <span className="text-[8px] uppercase tracking-tighter text-slate-500">Kcal</span>
            </div>
            <div>
                <h4 className="text-sm font-bold text-white group-hover:text-emerald-400 transition-colors uppercase tracking-tight">{food.name}</h4>
                <div className="flex items-center gap-3 mt-1 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                    <span>P: {Math.round(food.protein)}g</span>
                    <span>C: {Math.round(food.carbs)}g</span>
                    <span>F: {Math.round(food.fats)}g</span>
                </div>
            </div>
        </div>
        <button 
            onClick={onLog}
            disabled={isLogging}
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                isLogging 
                ? 'bg-white/10 text-slate-500 cursor-not-allowed' 
                : 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500 hover:text-black border border-emerald-500/20'
            }`}
        >
            {isLogging ? <div className="spinner-sm" /> : <FaPlus />}
        </button>
    </div>
);

export default QuickLogModal;
