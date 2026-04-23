import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import AppShell from './components/Layout/AppShell';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import FoodLog from './pages/FoodLog';
import FoodProducts from './pages/FoodProducts';
import Workouts from './pages/Workouts';
import AICoach from './pages/AICoach';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
    const { user, loading } = useAuth();
    if (loading) return <div className="flex items-center justify-center h-screen"><div className="spinner"></div></div>;
    if (!user) return <Navigate to="/login" />;
    return children;
};

// Route wrapper for AppShell
const ShellRoute = ({ component: Component }) => (
    <ProtectedRoute>
        <AppShell>
            <Component />
        </AppShell>
    </ProtectedRoute>
);

function App() {
    return (
        <Router>
            <AuthProvider>
                <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/signup" element={<Signup />} />

                    {/* Protected Routes with AppShell */}
                    <Route path="/" element={<ShellRoute component={Dashboard} />} />
                    <Route path="/log-meal" element={<ShellRoute component={FoodLog} />} />
                    <Route path="/food-products" element={<ShellRoute component={FoodProducts} />} />
                    <Route path="/workouts" element={<ShellRoute component={Workouts} />} />
                    <Route path="/ai-coach" element={<ShellRoute component={AICoach} />} />

                    {/* Fallback */}
                    <Route path="*" element={<Navigate to="/" />} />
                </Routes>
            </AuthProvider>
        </Router>
    );
}

export default App;
