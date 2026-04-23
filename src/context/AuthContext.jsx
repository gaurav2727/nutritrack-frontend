import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            fetchUser();
        } else {
            setLoading(false);
        }
    }, []);

    const fetchUser = async () => {
        try {
            const response = await api.get('/api/auth/me');
            setUser(response.data.user);
        } catch (error) {
            console.error('Auth check failed', error);
            localStorage.removeItem('token');
            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    const login = async (email, password) => {
        try {
            const response = await api.post('/api/auth/signin', { email, password });
            const { token, user: userData } = response.data;
            localStorage.setItem('token', token);
            setUser(userData);
            return { success: true };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.detail || error.response?.data?.error || 'Login failed. Please check your credentials.'
            };
        }
    };

    const signup = async (userData) => {
        try {
            const response = await api.post('/api/auth/signup', userData);
            const { token, user: newUser } = response.data;
            localStorage.setItem('token', token);
            setUser(newUser);
            return { success: true };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.detail || error.response?.data?.error || 'Signup failed. Please try again.'
            };
        }
    };

    const completeOnboarding = async (onboardingData) => {
        try {
            const response = await api.post('/api/profile/complete-onboarding', onboardingData);
            setUser(prev => ({ ...prev, onboarding_completed: true }));
            return { success: true, targets: response.data.targets };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.detail || 'Onboarding setup failed.'
            };
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        setUser(null);
    };

    const value = { user, loading, login, signup, completeOnboarding, logout };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};
