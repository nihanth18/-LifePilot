import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Home, Utensils, Dumbbell, Settings as SettingsIcon } from 'lucide-react';
import { isSetupComplete } from './services/storage';
import { startScheduler, requestNotificationPermission } from './services/scheduler';
import Welcome from './pages/Welcome';
import Setup from './pages/Setup';
import Dashboard from './pages/Dashboard';
import Meals from './pages/Meals';
import Workout from './pages/Workout';
import Settings from './pages/Settings';

function NavBar() {
    const location = useLocation();
    const navigate = useNavigate();

    const navItems = [
        { path: '/dashboard', icon: Home, label: 'Home' },
        { path: '/meals', icon: Utensils, label: 'Meals' },
        { path: '/workout', icon: Dumbbell, label: 'Workout' },
        { path: '/settings', icon: SettingsIcon, label: 'Settings' },
    ];

    // Hide navbar on welcome and setup pages
    if (location.pathname === '/' || location.pathname === '/setup') {
        return null;
    }

    return (
        <nav className="navbar">
            <div className="navbar-inner">
                {navItems.map(item => {
                    const isActive = location.pathname === item.path;
                    return (
                        <button
                            key={item.path}
                            className={`nav-item ${isActive ? 'active' : ''}`}
                            onClick={() => navigate(item.path)}
                            id={`nav-${item.label.toLowerCase()}`}
                        >
                            <div className="nav-icon-wrapper">
                                <item.icon size={20} />
                            </div>
                            <span>{item.label}</span>
                        </button>
                    );
                })}
            </div>
        </nav>
    );
}

function AppContent() {
    const setupComplete = isSetupComplete();
    const [reminder, setReminder] = useState(null);

    useEffect(() => {
        if (setupComplete) {
            requestNotificationPermission();
            const stop = startScheduler((reminderData) => {
                setReminder(reminderData);
                setTimeout(() => setReminder(null), 5000);
            });
            return stop;
        }
    }, [setupComplete]);

    return (
        <>
            {/* Toast Reminder */}
            {reminder && (
                <div className="toast-container">
                    <div className="toast toast-info animate-fade-in-down">
                        <span style={{ fontSize: 20 }}>{reminder.title.split(' ')[0]}</span>
                        <div>
                            <p className="font-semibold text-sm">{reminder.title}</p>
                            <p className="text-xs text-secondary">{reminder.body}</p>
                        </div>
                    </div>
                </div>
            )}

            <Routes>
                <Route path="/" element={setupComplete ? <Navigate to="/dashboard" replace /> : <Welcome />} />
                <Route path="/setup" element={<Setup />} />
                <Route path="/dashboard" element={setupComplete ? <Dashboard /> : <Navigate to="/" replace />} />
                <Route path="/meals" element={setupComplete ? <Meals /> : <Navigate to="/" replace />} />
                <Route path="/workout" element={setupComplete ? <Workout /> : <Navigate to="/" replace />} />
                <Route path="/settings" element={setupComplete ? <Settings /> : <Navigate to="/" replace />} />
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>

            <NavBar />
        </>
    );
}

export default function App() {
    return (
        <BrowserRouter>
            <AppContent />
        </BrowserRouter>
    );
}
