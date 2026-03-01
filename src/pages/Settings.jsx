import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Settings as SettingsIcon, User, Clock, Key, Trash2,
    Save, AlertTriangle, ChevronRight, Bell
} from 'lucide-react';
import {
    getProfile, saveProfile, getSchedule, saveSchedule,
    getApiConfig, saveApiConfig, clearAllData
} from '../services/storage';
import { requestNotificationPermission } from '../services/scheduler';
import './Settings.css';

export default function Settings() {
    const navigate = useNavigate();
    const [profile, setProfile] = useState(getProfile() || {});
    const [schedule, setSchedule] = useState(getSchedule() || {});
    const [apiConfig, setApiConfig] = useState(getApiConfig());
    const [activeSection, setActiveSection] = useState(null);
    const [showResetConfirm, setShowResetConfirm] = useState(false);
    const [saved, setSaved] = useState(false);

    const handleSave = () => {
        saveProfile(profile);
        saveSchedule(schedule);
        saveApiConfig(apiConfig);
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    const handleReset = () => {
        clearAllData();
        navigate('/');
        window.location.reload();
    };

    const handleNotifications = async () => {
        const granted = await requestNotificationPermission();
        if (granted) {
            alert('Notifications enabled! You\'ll receive reminders at your scheduled times.');
        } else {
            alert('Notifications blocked. Please enable them in your browser settings.');
        }
    };

    const sections = [
        {
            id: 'profile',
            title: 'Profile',
            icon: User,
            desc: 'Name, city, goals',
            content: (
                <div className="settings-fields">
                    <div className="input-group">
                        <label className="input-label">Name</label>
                        <input className="input" value={profile.name || ''} onChange={e => setProfile({ ...profile, name: e.target.value })} />
                    </div>
                    <div className="input-group">
                        <label className="input-label">City</label>
                        <input className="input" value={profile.city || ''} onChange={e => setProfile({ ...profile, city: e.target.value })} />
                    </div>
                    <div className="input-group">
                        <label className="input-label">Age</label>
                        <input className="input" type="number" value={profile.age || ''} onChange={e => setProfile({ ...profile, age: e.target.value })} />
                    </div>
                    <div className="input-group">
                        <label className="input-label">Fitness Goal</label>
                        <select className="input input-select" value={profile.fitnessGoal || ''} onChange={e => setProfile({ ...profile, fitnessGoal: e.target.value })}>
                            <option value="lose_weight">Lose Weight</option>
                            <option value="gain_muscle">Gain Muscle</option>
                            <option value="maintain">Maintain</option>
                            <option value="endurance">Endurance</option>
                        </select>
                    </div>
                    <div className="setup-time-grid">
                        <div className="input-group">
                            <label className="input-label">Current Weight (kg)</label>
                            <input className="input" type="number" value={profile.currentWeight || ''} onChange={e => setProfile({ ...profile, currentWeight: e.target.value })} />
                        </div>
                        <div className="input-group">
                            <label className="input-label">Target Weight (kg)</label>
                            <input className="input" type="number" value={profile.targetWeight || ''} onChange={e => setProfile({ ...profile, targetWeight: e.target.value })} />
                        </div>
                    </div>
                    <div className="input-group">
                        <label className="input-label">Diet Type</label>
                        <select className="input input-select" value={profile.dietType || ''} onChange={e => setProfile({ ...profile, dietType: e.target.value })}>
                            <option value="veg">Vegetarian</option>
                            <option value="non_veg">Non-Vegetarian</option>
                            <option value="vegan">Vegan</option>
                            <option value="eggetarian">Eggetarian</option>
                        </select>
                    </div>
                    <div className="input-group">
                        <label className="input-label">Calorie Budget (kcal)</label>
                        <input className="input" type="number" value={profile.calorieBudget || ''} onChange={e => setProfile({ ...profile, calorieBudget: e.target.value })} />
                    </div>
                    <div className="input-group">
                        <label className="input-label">Allergies</label>
                        <input className="input" value={profile.allergies || ''} onChange={e => setProfile({ ...profile, allergies: e.target.value })} />
                    </div>
                </div>
            ),
        },
        {
            id: 'schedule',
            title: 'Schedule',
            icon: Clock,
            desc: 'Times and workout days',
            content: (
                <div className="settings-fields">
                    <div className="setup-time-grid">
                        <div className="input-group">
                            <label className="input-label">🌅 Wake up</label>
                            <input className="input" type="time" value={schedule.wakeTime || ''} onChange={e => setSchedule({ ...schedule, wakeTime: e.target.value })} />
                        </div>
                        <div className="input-group">
                            <label className="input-label">🌙 Sleep</label>
                            <input className="input" type="time" value={schedule.sleepTime || ''} onChange={e => setSchedule({ ...schedule, sleepTime: e.target.value })} />
                        </div>
                        <div className="input-group">
                            <label className="input-label">🥣 Breakfast</label>
                            <input className="input" type="time" value={schedule.breakfastTime || ''} onChange={e => setSchedule({ ...schedule, breakfastTime: e.target.value })} />
                        </div>
                        <div className="input-group">
                            <label className="input-label">🍽️ Lunch</label>
                            <input className="input" type="time" value={schedule.lunchTime || ''} onChange={e => setSchedule({ ...schedule, lunchTime: e.target.value })} />
                        </div>
                        <div className="input-group">
                            <label className="input-label">🍎 Snack</label>
                            <input className="input" type="time" value={schedule.snackTime || ''} onChange={e => setSchedule({ ...schedule, snackTime: e.target.value })} />
                        </div>
                        <div className="input-group">
                            <label className="input-label">🍲 Dinner</label>
                            <input className="input" type="time" value={schedule.dinnerTime || ''} onChange={e => setSchedule({ ...schedule, dinnerTime: e.target.value })} />
                        </div>
                        <div className="input-group">
                            <label className="input-label">💼 Work start</label>
                            <input className="input" type="time" value={schedule.workStartTime || ''} onChange={e => setSchedule({ ...schedule, workStartTime: e.target.value })} />
                        </div>
                        <div className="input-group">
                            <label className="input-label">🏠 Work end</label>
                            <input className="input" type="time" value={schedule.workEndTime || ''} onChange={e => setSchedule({ ...schedule, workEndTime: e.target.value })} />
                        </div>
                    </div>
                    <div className="input-group">
                        <label className="input-label">💪 Workout time</label>
                        <input className="input" type="time" value={schedule.workoutTime || ''} onChange={e => setSchedule({ ...schedule, workoutTime: e.target.value })} />
                    </div>
                    <div className="input-group">
                        <label className="input-label">Workout type</label>
                        <select className="input input-select" value={schedule.workoutType || ''} onChange={e => setSchedule({ ...schedule, workoutType: e.target.value })}>
                            <option value="gym">Gym</option>
                            <option value="home">Home Workout</option>
                            <option value="yoga">Yoga</option>
                            <option value="running">Running/Cardio</option>
                            <option value="mixed">Mixed</option>
                        </select>
                    </div>
                </div>
            ),
        },
        {
            id: 'api',
            title: 'AI Connection',
            icon: Key,
            desc: 'API key & provider',
            content: (
                <div className="settings-fields">
                    <div className="input-group">
                        <label className="input-label">Provider</label>
                        <select className="input input-select" value={apiConfig.provider} onChange={e => setApiConfig({ ...apiConfig, provider: e.target.value })}>
                            <option value="gemini">Google Gemini</option>
                            <option value="openai">OpenAI</option>
                        </select>
                    </div>
                    <div className="input-group">
                        <label className="input-label">API Key</label>
                        <input className="input" type="password" value={apiConfig.apiKey} onChange={e => setApiConfig({ ...apiConfig, apiKey: e.target.value })} />
                    </div>
                    <div className="setup-note">
                        <p>🔒 Stored locally on your device only.</p>
                    </div>
                </div>
            ),
        },
    ];

    return (
        <div className="settings-page page">
            <div className="bg-gradient-mesh" />
            <div className="container">
                <div className="page-header">
                    <h1 className="page-title">Settings</h1>
                    <button className="btn btn-primary btn-sm" onClick={handleSave} id="save-settings-btn">
                        <Save size={14} />
                        {saved ? 'Saved!' : 'Save'}
                    </button>
                </div>

                {/* Notification toggle */}
                <button className="settings-card glass-card" onClick={handleNotifications}>
                    <div className="settings-card-icon" style={{ background: 'linear-gradient(135deg, #fbbf24, #f97316)' }}>
                        <Bell size={18} />
                    </div>
                    <div className="settings-card-info">
                        <p className="font-semibold text-sm">Enable Notifications</p>
                        <p className="text-xs text-secondary">Get reminders for meals, workouts & more</p>
                    </div>
                    <ChevronRight size={16} className="text-secondary" />
                </button>

                {/* Sections */}
                {sections.map(section => (
                    <div key={section.id} className="settings-section animate-fade-in-up">
                        <button
                            className="settings-card glass-card"
                            onClick={() => setActiveSection(activeSection === section.id ? null : section.id)}
                        >
                            <div className="settings-card-icon" style={{ background: 'var(--accent-gradient)' }}>
                                <section.icon size={18} />
                            </div>
                            <div className="settings-card-info">
                                <p className="font-semibold text-sm">{section.title}</p>
                                <p className="text-xs text-secondary">{section.desc}</p>
                            </div>
                            <ChevronRight
                                size={16}
                                className="text-secondary"
                                style={{
                                    transform: activeSection === section.id ? 'rotate(90deg)' : 'none',
                                    transition: 'transform 0.2s'
                                }}
                            />
                        </button>

                        {activeSection === section.id && (
                            <div className="settings-section-content animate-fade-in-up">
                                {section.content}
                            </div>
                        )}
                    </div>
                ))}

                {/* Danger Zone */}
                <div className="settings-danger mt-xl">
                    <button
                        className="btn btn-danger w-full"
                        onClick={() => setShowResetConfirm(true)}
                    >
                        <Trash2 size={16} />
                        Reset All Data
                    </button>
                </div>

                {/* Reset Confirm Modal */}
                {showResetConfirm && (
                    <div className="modal-overlay" onClick={() => setShowResetConfirm(false)}>
                        <div className="modal-content" onClick={e => e.stopPropagation()}>
                            <div className="modal-handle" />
                            <div className="text-center">
                                <AlertTriangle size={40} style={{ color: 'var(--error)', margin: '0 auto 16px' }} />
                                <h3 className="font-semibold mb-sm">Reset All Data?</h3>
                                <p className="text-sm text-secondary mb-lg">
                                    This will delete your profile, schedule, meal plans, workout plans, and API key. This action cannot be undone.
                                </p>
                                <div className="flex flex-col gap-sm">
                                    <button className="btn btn-danger w-full" onClick={handleReset}>
                                        Yes, Reset Everything
                                    </button>
                                    <button className="btn btn-ghost w-full" onClick={() => setShowResetConfirm(false)}>
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
