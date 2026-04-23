import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { GlassCard, Button, Input, BackgroundGlow } from '../components/DesignSystem';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsSubmitting(true);

        const result = await login(email, password);

        if (result.success) {
            navigate('/');
        } else {
            setError(result.error);
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-dark">
            <BackgroundGlow />
            
            <div className="container-tight">
                <div className="text-center mb-10 animate-in">
                    <h1 className="text-5xl mb-2">Nutri<span className="gradient-text">Track</span></h1>
                    <p className="text-slate-400 font-medium">Elevate your health journey</p>
                </div>

                <GlassCard>
                    <div className="mb-8">
                        <h2 className="text-2xl font-bold mb-1">Welcome Back</h2>
                        <p className="text-sm text-slate-400">Please enter your details to sign in.</p>
                    </div>

                    {error && (
                        <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-xl text-sm mb-6 animate-in">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <Input
                            label="Email Address"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="name@example.com"
                            required
                        />

                        <Input
                            label="Password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            required
                        />

                        <Button type="submit" className="w-full" disabled={isSubmitting}>
                            {isSubmitting ? 'Verifying...' : 'Sign In'}
                        </Button>
                    </form>

                    <div className="mt-8 pt-8 border-t border-slate-800 text-center">
                        <p className="text-sm text-slate-500">
                            New here? <Link to="/signup" className="text-emerald-400 font-semibold hover:text-emerald-300 transition-colors">Create an account</Link>
                        </p>
                    </div>
                </GlassCard>
            </div>
        </div>
    );
};

export default Login;
