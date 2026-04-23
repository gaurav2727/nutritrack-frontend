import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { profileAPI } from '../services/api';
import './Onboarding.css';

const Onboarding = () => {
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const { completeOnboarding } = useAuth();

    const [formData, setFormData] = useState({
        goal_type: 'weight_loss',
        target_weight: '',
        speed_kg_per_week: 0.5,
        workout_days_per_week: 3,
        meals_per_day: 3,
    });

    const handleChange = (e) => {
        const { name, value, type } = e.target;
        setFormData({
            ...formData,
            [name]: type === 'number' ? Number(value) : value,
        });
    };

    const handleSubmit = async () => {
        setLoading(true);
        setError('');

        try {
            const response = await profileAPI.completeOnboarding(formData);
            updateUser({ hasCompletedOnboarding: true });
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to complete onboarding');
        } finally {
            setLoading(false);
        }
    };

    const nextStep = () => {
        if (step < 4) setStep(step + 1);
        else handleSubmit();
    };

    const prevStep = () => {
        if (step > 1) setStep(step - 1);
    };

    const renderStep = () => {
        switch (step) {
            case 1:
                return (
                    <div className="onboarding-step animate-fade-in">
                        <h2>What's Your Goal?</h2>
                        <p className="step-description">Choose your primary fitness objective</p>

                        <div className="goal-options">
                            <label className={`goal-card ${formData.goal_type === 'weight_loss' ? 'selected' : ''}`}>
                                <input
                                    type="radio"
                                    name="goal_type"
                                    value="weight_loss"
                                    checked={formData.goal_type === 'weight_loss'}
                                    onChange={handleChange}
                                />
                                <div className="goal-icon">🏃</div>
                                <h4>Weight Loss</h4>
                                <p>Shed pounds and get lean</p>
                            </label>
                            <label className={`goal-card ${formData.goal_type === 'weight_gain' ? 'selected' : ''}`}>
                                <input
                                    type="radio"
                                    name="goal_type"
                                    value="weight_gain"
                                    checked={formData.goal_type === 'weight_gain'}
                                    onChange={handleChange}
                                />
                                <div className="goal-icon">💪</div>
                                <h4>Weight Gain</h4>
                                <p>Build muscle and mass</p>
                            </label>
                            <label className={`goal-card ${formData.goal_type === 'high_protein' ? 'selected' : ''}`}>
                                <input
                                    type="radio"
                                    name="goal_type"
                                    value="high_protein"
                                    checked={formData.goal_type === 'high_protein'}
                                    onChange={handleChange}
                                />
                                <div className="goal-icon">🥩</div>
                                <h4>High Protein</h4>
                                <p>Maintain with protein focus</p>
                            </label>
                        </div>
                    </div>
                );

            case 2:
                return (
                    <div className="onboarding-step animate-fade-in">
                        <h2 className="text-3xl font-black mb-2">Set Your Target</h2>
                        <p className="step-description">Define your weight goal and the intensity of your journey.</p>

                        <div className="space-y-8 mt-8">
                            <div className="form-group">
                                <label className="text-sm font-black text-slate-500 uppercase tracking-widest">Target Weight (kg)</label>
                                <input
                                    className="input-premium"
                                    type="number"
                                    name="target_weight"
                                    value={formData.target_weight}
                                    onChange={handleChange}
                                    step="0.1"
                                    placeholder="e.g. 70.0"
                                    required
                                />
                            </div>

                            {formData.goal_type === 'weight_loss' && (
                                <div className="form-group">
                                    <div className="flex justify-between items-end mb-2">
                                        <label className="text-sm font-black text-slate-500 uppercase tracking-widest">Weight Loss Speed</label>
                                        <span className="text-xl font-black text-emerald-400">{formData.speed_kg_per_week} kg/week</span>
                                    </div>
                                    <input
                                        type="range"
                                        name="speed_kg_per_week"
                                        value={formData.speed_kg_per_week}
                                        onChange={handleChange}
                                        min="0.2"
                                        max="4.0"
                                        step="0.1"
                                        className="w-full"
                                    />
                                    <div className="flex justify-between mt-2 text-[10px] font-bold text-slate-500 uppercase tracking-tighter">
                                        <span>Sustainable (0.2kg)</span>
                                        <span>Extreme (4.0kg)</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                );

            case 3:
                return (
                    <div className="onboarding-step animate-fade-in">
                        <h2>Workout Plan</h2>
                        <p className="step-description">How often do you exercise?</p>

                        <div className="input-group">
                            <label htmlFor="workout_days_per_week">Workout Days per Week</label>
                            <input
                                type="range"
                                id="workout_days_per_week"
                                name="workout_days_per_week"
                                value={formData.workout_days_per_week}
                                onChange={handleChange}
                                min="0"
                                max="7"
                            />
                            <div className="range-value">{formData.workout_days_per_week} days/week</div>
                        </div>

                        {formData.workoutDaysPerWeek > 0 && (
                            <div className="input-grid">
                                <div className="input-group">
                                    <label htmlFor="cardioDays">Cardio Days</label>
                                    <input
                                        type="number"
                                        id="cardioDays"
                                        name="cardioDays"
                                        value={formData.cardioDays}
                                        onChange={handleChange}
                                        min="0"
                                        max={formData.workoutDaysPerWeek}
                                    />
                                </div>

                                <div className="input-group">
                                    <label htmlFor="strengthDays">Strength Days</label>
                                    <input
                                        type="number"
                                        id="strengthDays"
                                        name="strengthDays"
                                        value={formData.strengthDays}
                                        onChange={handleChange}
                                        min="0"
                                        max={formData.workoutDaysPerWeek}
                                    />
                                </div>

                                <div className="input-group">
                                    <label htmlFor="bothDays">Both (Cardio + Strength)</label>
                                    <input
                                        type="number"
                                        id="bothDays"
                                        name="bothDays"
                                        value={formData.bothDays}
                                        onChange={handleChange}
                                        min="0"
                                        max={formData.workoutDaysPerWeek}
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                );

            case 4:
                return (
                    <div className="onboarding-step animate-fade-in">
                        <h2>Meal Preferences</h2>
                        <p className="step-description">How many meals do you eat per day?</p>

                        <div className="input-group">
                            <label htmlFor="meals_per_day">Meals per Day</label>
                            <select
                                id="meals_per_day"
                                name="meals_per_day"
                                value={formData.meals_per_day}
                                onChange={handleChange}
                            >
                                <option value={2}>2 meals</option>
                                <option value={3}>3 meals</option>
                                <option value={4}>4 meals</option>
                                <option value={5}>5 meals</option>
                                <option value={6}>6 meals</option>
                            </select>
                        </div>

                        <div className="summary-card glass-card p-8 stagger">
                            <h3 className="text-2xl font-black mb-6 gradient-text">Your Vision</h3>
                            
                            <div className="summary-item border-b border-white/5 py-4 flex justify-between">
                                <span className="text-slate-500 font-bold uppercase tracking-widest text-xs">Primary Goal</span>
                                <strong className="text-white">{formData.goal_type?.replace('_', ' ').toUpperCase()}</strong>
                            </div>
                            
                            <div className="summary-item border-b border-white/5 py-4 flex justify-between">
                                <span className="text-slate-500 font-bold uppercase tracking-widest text-xs">Target Weight</span>
                                <strong className="text-white">{formData.target_weight} kg</strong>
                            </div>

                            {formData.goal_type === 'weight_loss' && (
                                <div className="summary-item border-b border-white/5 py-4 flex justify-between">
                                    <span className="text-slate-500 font-bold uppercase tracking-widest text-xs">Weekly Pace</span>
                                    <strong className="text-emerald-400">{formData.speed_kg_per_week} kg/week</strong>
                                </div>
                            )}
                            
                            <div className="summary-item border-b border-white/5 py-4 flex justify-between">
                                <span className="text-slate-500 font-bold uppercase tracking-widest text-xs">Activity Level</span>
                                <strong className="text-white">{formData.workout_days_per_week} days/week</strong>
                            </div>
                            
                            <div className="summary-item py-4 flex justify-between">
                                <span className="text-slate-500 font-bold uppercase tracking-widest text-xs">Frequency</span>
                                <strong className="text-white">{formData.meals_per_day} meals/day</strong>
                            </div>
                        </div>
                    </div>
                );

            default:
                return null;
        }
    };

    return (
        <div className="onboarding-page">
            <div className="onboarding-container">
                <div className="onboarding-header">
                    <h1 className="gradient-text">Complete Your Profile</h1>
                    <div className="progress-steps">
                        {[1, 2, 3, 4].map((s) => (
                            <div key={s} className={`progress-step ${step >= s ? 'active' : ''}`}>
                                {s}
                            </div>
                        ))}
                    </div>
                </div>

                <div className="onboarding-card card-glass">
                    {renderStep()}

                    {error && <div className="error-message">{error}</div>}

                    <div className="onboarding-actions">
                        {step > 1 && (
                            <button className="btn btn-outline" onClick={prevStep}>
                                Back
                            </button>
                        )}
                        <button
                            className="btn btn-primary"
                            onClick={nextStep}
                            disabled={loading || (step === 1 && !formData.goal_type)}
                            style={{ marginLeft: 'auto' }}
                        >
                            {loading ? (
                                <>
                                    <div className="spinner" style={{ width: '20px', height: '20px' }}></div>
                                    Processing...
                                </>
                            ) : step === 4 ? (
                                'Complete Setup'
                            ) : (
                                'Next'
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Onboarding;
