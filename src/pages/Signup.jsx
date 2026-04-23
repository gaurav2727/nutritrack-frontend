import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { GlassCard, Button, Input, Progress, BackgroundGlow } from '../components/DesignSystem';

const Signup = () => {
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        name: '',
        age: '',
        gender: 'male',
        height: '', // cm
        currentWeight: '', // kg
        desiredWeight: '', // kg
        workoutFrequency: '3_times_week',
        goalType: 'weight_loss' // weight_loss, muscle_gain, maintain
    });
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const { signup, completeOnboarding } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const nextStep = () => setStep(prev => prev + 1);
    const prevStep = () => setStep(prev => prev - 1);

    const handleSignup = async () => {
        try {
            setError('');
            setIsSubmitting(true);

            const signupResult = await signup({
                email: formData.email,
                password: formData.password,
                name: formData.name,
                age: formData.age,
                gender: formData.gender,
                currentWeight: formData.currentWeight,
                height: formData.height
            });

            if (!signupResult.success) {
                throw new Error(signupResult.error);
            }

            const onboardingData = {
                goal_type: formData.goalType,
                starting_weight: Number(formData.currentWeight),
                desired_weight: Number(formData.desiredWeight),
                workout_frequency: formData.workoutFrequency,
            };

            const onboardingResult = await completeOnboarding(onboardingData);

            if (!onboardingResult.success) {
                console.warn("Onboarding failed but account created", onboardingResult.error);
            }

            navigate('/');

        } catch (err) {
            setError(err.message);
            setIsSubmitting(false);
        }
    };

    const parseWorkoutFrequency = (freq) => {
        switch (freq) {
            case 'sedentary': return 0;
            case '1_2_times_week': return 2;
            case '3_times_week': return 3;
            case '4_5_times_week': return 5;
            case 'everyday': return 7;
            default: return 3;
        }
    };

    const renderStep1 = () => (
        <div className="space-y-6">
            <div className="text-center mb-8">
                <h2 className="text-2xl font-bold mb-1">Create Account</h2>
                <p className="text-slate-400 text-sm">Start your journey with NutriTrack</p>
            </div>

            <Input label="Full Name" name="name" value={formData.name} onChange={handleChange} placeholder="John Doe" required />
            <Input label="Email" name="email" type="email" value={formData.email} onChange={handleChange} placeholder="john@example.com" required />
            <Input label="Password" name="password" type="password" value={formData.password} onChange={handleChange} placeholder="Min 6 characters" required />
            
            <Button className="w-full" onClick={nextStep} disabled={!formData.name || !formData.email || !formData.password}>
                Next: Personal Details
            </Button>
            
            <div className="text-center mt-6">
                <p className="text-sm text-slate-500">
                    Already have an account? <Link to="/login" className="text-emerald-400 font-semibold">Login</Link>
                </p>
            </div>
        </div>
    );

    const renderStep2 = () => (
        <div className="space-y-6">
            <div className="text-center mb-8">
                <h2 className="text-2xl font-bold mb-1">About You</h2>
                <p className="text-slate-400 text-sm">Help us calculate your needs</p>
            </div>

            <div className="flex gap-4">
                <Input label="Age" name="age" type="number" value={formData.age} onChange={handleChange} placeholder="25" required />
                <div className="form-group w-full">
                    <label className="block text-sm font-medium text-slate-400 mb-2">Gender</label>
                    <select name="gender" value={formData.gender} onChange={handleChange} className="input-premium">
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                    </select>
                </div>
            </div>

            <div className="flex gap-4">
                <Input label="Height (cm)" name="height" type="number" value={formData.height} onChange={handleChange} placeholder="175" required />
                <Input label="Weight (kg)" name="currentWeight" type="number" value={formData.currentWeight} onChange={handleChange} placeholder="70" required />
            </div>

            <div className="flex gap-4 pt-4">
                <Button variant="secondary" className="w-full" onClick={prevStep}>Back</Button>
                <Button className="w-full" onClick={nextStep} disabled={!formData.age || !formData.height || !formData.currentWeight}>
                    Next: Goals
                </Button>
            </div>
        </div>
    );

    const renderStep3 = () => (
        <div className="space-y-6">
            <div className="text-center mb-8">
                <h2 className="text-2xl font-bold mb-1">Your Goals</h2>
                <p className="text-slate-400 text-sm">What do you want to achieve?</p>
            </div>

            <div className="form-group">
                <label className="block text-sm font-medium text-slate-400 mb-2">Main Goal</label>
                <select name="goalType" value={formData.goalType} onChange={handleChange} className="input-premium">
                    <option value="weight_loss">Lose Weight</option>
                    <option value="muscle_gain">Build Muscle</option>
                    <option value="maintain">Maintain Weight</option>
                </select>
            </div>

            <Input label="Desired Weight (kg)" name="desiredWeight" type="number" value={formData.desiredWeight} onChange={handleChange} placeholder="65" required />

            <div className="flex gap-4 pt-4">
                <Button variant="secondary" className="w-full" onClick={prevStep}>Back</Button>
                <Button className="w-full" onClick={nextStep} disabled={!formData.desiredWeight}>
                    Next: Activity
                </Button>
            </div>
        </div>
    );

    const renderStep4 = () => (
        <div className="space-y-6">
            <div className="text-center mb-8">
                <h2 className="text-2xl font-bold mb-1">Activity Level</h2>
                <p className="text-slate-400 text-sm">How active are you?</p>
            </div>

            <div className="form-group">
                <label className="block text-sm font-medium text-slate-400 mb-2">Workout Frequency</label>
                <select name="workoutFrequency" value={formData.workoutFrequency} onChange={handleChange} className="input-premium">
                    <option value="sedentary">Little or no exercise</option>
                    <option value="1_2_times_week">Light (1-2 days/week)</option>
                    <option value="3_times_week">Moderate (3 days/week)</option>
                    <option value="4_5_times_week">Active (4-5 days/week)</option>
                    <option value="everyday">Very Active (Every day)</option>
                </select>
            </div>

            <div className="flex gap-4 pt-4">
                <Button variant="secondary" className="w-full" onClick={prevStep}>Back</Button>
                <Button className="w-full" onClick={handleSignup} disabled={isSubmitting}>
                    {isSubmitting ? 'Creating Profile...' : 'Complete Signup'}
                </Button>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-dark">
            <BackgroundGlow />
            <div className="container-tight">
                <div className="text-center mb-10 animate-in">
                    <h1 className="text-4xl mb-2">Join <span className="gradient-text">NutriTrack</span></h1>
                </div>

                <GlassCard>
                    <div className="mb-10">
                        <Progress value={step} max={4} />
                    </div>

                    {error && (
                        <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-xl text-sm mb-6 animate-in">
                            {error}
                        </div>
                    )}

                    {step === 1 && renderStep1()}
                    {step === 2 && renderStep2()}
                    {step === 3 && renderStep3()}
                    {step === 4 && renderStep4()}
                </GlassCard>
            </div>
        </div>
    );
};

export default Signup;
