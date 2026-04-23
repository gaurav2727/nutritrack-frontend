import React, { useState } from 'react';
import { FaTimes, FaSave, FaMagic, FaUserEdit } from 'react-icons/fa';
import { profileAPI } from '../../services/api';

const EditGoalsModal = ({ isOpen, onClose, currentGoals, onUpdate }) => {
    const [mode, setMode] = useState('smart'); // 'smart' or 'manual'
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        goalType: currentGoals?.goal_type || 'weight_loss',
        desiredWeight: currentGoals?.desired_weight || '',
        speedKgsPerWeek: currentGoals?.speed_kg_per_week || 0.5,
        dailyCalories: currentGoals?.daily_calories || '',
        dailyProtein: currentGoals?.daily_protein || '',
        dailyCarbs: currentGoals?.daily_carbs || '',
        dailyFats: currentGoals?.daily_fats || '',
        isCustom: currentGoals?.is_custom || false
    });

    const handleChange = (e) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'number' || type === 'range' ? Number(value) : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const payload = mode === 'smart' 
                ? { 
                    goalType: formData.goalType, 
                    desiredWeight: formData.desiredWeight, 
                    speedKgsPerWeek: formData.speedKgsPerWeek,
                    isCustom: false 
                  }
                : {
                    dailyCalories: formData.dailyCalories,
                    dailyProtein: formData.dailyProtein,
                    dailyCarbs: formData.dailyCarbs,
                    dailyFats: formData.dailyFats,
                    isCustom: true
                  };
                  
            const res = await profileAPI.updateGoals(payload);
            onUpdate(res.data.goals);
            onClose();
        } catch (err) {
            alert('Failed to update goals');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/70 backdrop-blur-md" onClick={onClose} />
            
            <div className="glass-card w-full max-w-lg animate-in shadow-2xl border border-white/10 overflow-hidden">
                <div className="p-8 border-b border-white/5 bg-white/5 flex justify-between items-center">
                    <div>
                        <h2 className="text-2xl font-black gradient-text">Target Control</h2>
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mt-1">Refine your daily objectives</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full text-slate-400"><FaTimes /></button>
                </div>

                <div className="p-8">
                    {/* Mode Toggle */}
                    <div className="flex bg-black/20 p-1 rounded-xl mb-8">
                        <button 
                            onClick={() => setMode('smart')}
                            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${mode === 'smart' ? 'bg-emerald-500 text-black shadow-lg' : 'text-slate-500'}`}
                        >
                            <FaMagic /> AI Calculation
                        </button>
                        <button 
                            onClick={() => setMode('manual')}
                            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${mode === 'manual' ? 'bg-emerald-500 text-black shadow-lg' : 'text-slate-500'}`}
                        >
                            <FaUserEdit /> Custom Set
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {mode === 'smart' ? (
                            <div className="space-y-6 stagger">
                                <div className="form-group">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2 block">Objective</label>
                                    <select name="goalType" value={formData.goalType} onChange={handleChange} className="input-premium">
                                        <option value="weight_loss">Weight Loss</option>
                                        <option value="weight_gain">Weight Gain</option>
                                        <option value="maintain">Maintenance</option>
                                    </select>
                                </div>
                                
                                <div className="form-group">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2 block">Ideal Weight (kg)</label>
                                    <input type="number" name="desiredWeight" value={formData.desiredWeight} onChange={handleChange} className="input-premium" step="0.1" />
                                </div>

                                <div className="form-group">
                                    <div className="flex justify-between items-center mb-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Pace</label>
                                        <span className="text-sm font-black text-emerald-400">{formData.speedKgsPerWeek} kg/week</span>
                                    </div>
                                    <input type="range" name="speedKgsPerWeek" value={formData.speedKgsPerWeek} onChange={handleChange} min="0.2" max="4.0" step="0.1" className="w-full" />
                                </div>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 gap-4 stagger">
                                <div className="form-group col-span-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Daily Calories (kcal)</label>
                                    <input type="number" name="dailyCalories" value={formData.dailyCalories} onChange={handleChange} className="input-premium" />
                                </div>
                                <div className="form-group">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Protein (g)</label>
                                    <input type="number" name="dailyProtein" value={formData.dailyProtein} onChange={handleChange} className="input-premium" />
                                </div>
                                <div className="form-group">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Carbs (g)</label>
                                    <input type="number" name="dailyCarbs" value={formData.dailyCarbs} onChange={handleChange} className="input-premium" />
                                </div>
                                <div className="form-group">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Fats (g)</label>
                                    <input type="number" name="dailyFats" value={formData.dailyFats} onChange={handleChange} className="input-premium" />
                                </div>
                            </div>
                        )}

                        <button 
                            type="submit" 
                            disabled={loading}
                            className="btn-premium w-full mt-6 py-4 flex items-center justify-center gap-3"
                        >
                            {loading ? <div className="spinner-sm" /> : <FaSave />}
                            <span>Commit Changes</span>
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default EditGoalsModal;
