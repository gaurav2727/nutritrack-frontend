import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import './Auth.css';

const Auth = () => {
    const [isSignUp, setIsSignUp] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const { login } = useAuth();

    const [formData, setFormData] = useState({
        email: '',
        password: '',
        name: '',
        phone: '',
        age: '',
        currentWeight: '',
    });

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            let response;
            if (isSignUp) {
                response = await authAPI.signup(formData);
            } else {
                response = await authAPI.signin({
                    email: formData.email,
                    password: formData.password,
                });
            }

            const { token, user } = response.data;
            login(token, user);

            if (user.hasCompletedOnboarding) {
                navigate('/dashboard');
            } else {
                navigate('/onboarding');
            }
        } catch (err) {
            setError(err.response?.data?.error || 'An error occurred');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-container">
                <div className="auth-header">
                    <h1 className="auth-title">
                        <span className="gradient-text">NutriTrack</span>
                    </h1>
                    <p className="auth-subtitle">
                        Your personal nutrition companion for a healthier life
                    </p>
                </div>

                <div className="auth-card card-glass">
                    <div className="auth-tabs">
                        <button
                            className={`auth-tab ${!isSignUp ? 'active' : ''}`}
                            onClick={() => setIsSignUp(false)}
                        >
                            Sign In
                        </button>
                        <button
                            className={`auth-tab ${isSignUp ? 'active' : ''}`}
                            onClick={() => setIsSignUp(true)}
                        >
                            Sign Up
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="auth-form">
                        {isSignUp && (
                            <>
                                <div className="input-group">
                                    <label htmlFor="name">Full Name</label>
                                    <input
                                        type="text"
                                        id="name"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        required
                                        placeholder="John Doe"
                                    />
                                </div>

                                <div className="grid grid-2">
                                    <div className="input-group">
                                        <label htmlFor="phone">Phone</label>
                                        <input
                                            type="tel"
                                            id="phone"
                                            name="phone"
                                            value={formData.phone}
                                            onChange={handleChange}
                                            placeholder="+1234567890"
                                        />
                                    </div>

                                    <div className="input-group">
                                        <label htmlFor="age">Age</label>
                                        <input
                                            type="number"
                                            id="age"
                                            name="age"
                                            value={formData.age}
                                            onChange={handleChange}
                                            min="1"
                                            max="120"
                                            placeholder="25"
                                        />
                                    </div>
                                </div>

                                <div className="input-group">
                                    <label htmlFor="currentWeight">Current Weight (kg)</label>
                                    <input
                                        type="number"
                                        id="currentWeight"
                                        name="currentWeight"
                                        value={formData.currentWeight}
                                        onChange={handleChange}
                                        step="0.1"
                                        min="1"
                                        placeholder="70"
                                    />
                                </div>
                            </>
                        )}

                        <div className="input-group">
                            <label htmlFor="email">Email</label>
                            <input
                                type="email"
                                id="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                                placeholder="you@example.com"
                            />
                        </div>

                        <div className="input-group">
                            <label htmlFor="password">Password</label>
                            <input
                                type="password"
                                id="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                required
                                minLength="6"
                                placeholder="••••••••"
                            />
                        </div>

                        {error && <div className="error-message">{error}</div>}

                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={loading}
                            style={{ width: '100%', marginTop: '1rem' }}
                        >
                            {loading ? (
                                <>
                                    <div className="spinner" style={{ width: '20px', height: '20px' }}></div>
                                    Processing...
                                </>
                            ) : isSignUp ? (
                                'Create Account'
                            ) : (
                                'Sign In'
                            )}
                        </button>
                    </form>
                </div>

                <div className="auth-features">
                    <div className="feature-item">
                        <span className="feature-icon">🍽️</span>
                        <span>Track Daily Meals</span>
                    </div>
                    <div className="feature-item">
                        <span className="feature-icon">📊</span>
                        <span>View Analytics</span>
                    </div>
                    <div className="feature-item">
                        <span className="feature-icon">🎯</span>
                        <span>Achieve Goals</span>
                    </div>
                    <div className="feature-item">
                        <span className="feature-icon">🔔</span>
                        <span>Smart Reminders</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Auth;
