import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    User, Clock, Target, Apple, Utensils, Dumbbell, Key,
    ChevronLeft, ChevronRight, Check, Sparkles
} from 'lucide-react';
import { saveProfile, saveSchedule, saveApiConfig, setSetupComplete } from '../services/storage';
import { requestNotificationPermission } from '../services/scheduler';
import './Setup.css';

const STEPS = [
    { id: 'basic', title: 'About You', icon: User, desc: 'Let\'s get to know you' },
    { id: 'schedule', title: 'Daily Schedule', icon: Clock, desc: 'When do you do things?' },
    { id: 'fitness', title: 'Fitness Goals', icon: Target, desc: 'What are you working towards?' },
    { id: 'diet', title: 'Diet Preferences', icon: Apple, desc: 'How do you like to eat?' },
    { id: 'meals', title: 'Meal Times', icon: Utensils, desc: 'When do you eat?' },
    { id: 'workout', title: 'Workout Plan', icon: Dumbbell, desc: 'When do you train?' },
    { id: 'apikey', title: 'AI Connection', icon: Key, desc: 'Connect your LLM' },
];

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function Setup() {
    const navigate = useNavigate();
    const [step, setStep] = useState(0);
    const [animDir, setAnimDir] = useState('right');

    const [profile, setProfile] = useState({
        name: '',
        city: '',
        age: '',
        fitnessGoal: 'lose_weight',
        currentWeight: '',
        targetWeight: '',
        dietType: 'non_veg',
        allergies: '',
        calorieBudget: '2000',
    });

    const [schedule, setSchedule] = useState({
        wakeTime: '06:30',
        sleepTime: '22:30',
        workStartTime: '09:00',
        workEndTime: '17:00',
        breakfastTime: '07:30',
        lunchTime: '12:30',
        snackTime: '16:00',
        dinnerTime: '20:00',
        workoutTime: '06:00',
        workoutDays: ['Mon', 'Wed', 'Fri'],
        workoutType: 'gym',
    });

    const [apiConfig, setApiConfig] = useState({
        provider: 'gemini',
        apiKey: '',
    });

    const updateProfile = (key, value) => setProfile(prev => ({ ...prev, [key]: value }));
    const updateSchedule = (key, value) => setSchedule(prev => ({ ...prev, [key]: value }));

    const toggleWorkoutDay = (day) => {
        setSchedule(prev => ({
            ...prev,
            workoutDays: prev.workoutDays.includes(day)
                ? prev.workoutDays.filter(d => d !== day)
                : [...prev.workoutDays, day]
        }));
    };

    const nextStep = () => {
        if (step < STEPS.length - 1) {
            setAnimDir('right');
            setStep(s => s + 1);
        }
    };

    const prevStep = () => {
        if (step > 0) {
            setAnimDir('left');
            setStep(s => s - 1);
        }
    };

    const handleFinish = async () => {
        saveProfile(profile);
        saveSchedule(schedule);
        saveApiConfig(apiConfig);
        setSetupComplete(true);
        await requestNotificationPermission();
        navigate('/dashboard');
    };

    const progress = ((step + 1) / STEPS.length) * 100;

    const renderStep = () => {
        switch (STEPS[step].id) {
            case 'basic':
                return (
                    <div className="setup-fields animate-fade-in-up">
                        <div className="input-group">
                            <label className="input-label">What's your name?</label>
                            <input
                                className="input"
                                type="text"
                                placeholder="Enter your name"
                                value={profile.name}
                                onChange={e => updateProfile('name', e.target.value)}
                                id="input-name"
                            />
                        </div>
                        <div className="input-group">
                            <label className="input-label">Which city are you in?</label>
                            <input
                                className="input"
                                type="text"
                                placeholder="e.g., Hyderabad, Mumbai, Delhi"
                                value={profile.city}
                                onChange={e => updateProfile('city', e.target.value)}
                                id="input-city"
                            />
                        </div>
                        <div className="input-group">
                            <label className="input-label">Your age</label>
                            <input
                                className="input"
                                type="number"
                                placeholder="e.g., 25"
                                value={profile.age}
                                onChange={e => updateProfile('age', e.target.value)}
                                id="input-age"
                            />
                        </div>
                    </div>
                );

            case 'schedule':
                return (
                    <div className="setup-fields animate-fade-in-up">
                        <div className="setup-time-grid">
                            <div className="input-group">
                                <label className="input-label">🌅 Wake up</label>
                                <input className="input" type="time" value={schedule.wakeTime} onChange={e => updateSchedule('wakeTime', e.target.value)} />
                            </div>
                            <div className="input-group">
                                <label className="input-label">🌙 Sleep</label>
                                <input className="input" type="time" value={schedule.sleepTime} onChange={e => updateSchedule('sleepTime', e.target.value)} />
                            </div>
                            <div className="input-group">
                                <label className="input-label">💼 Work starts</label>
                                <input className="input" type="time" value={schedule.workStartTime} onChange={e => updateSchedule('workStartTime', e.target.value)} />
                            </div>
                            <div className="input-group">
                                <label className="input-label">🏠 Work ends</label>
                                <input className="input" type="time" value={schedule.workEndTime} onChange={e => updateSchedule('workEndTime', e.target.value)} />
                            </div>
                        </div>
                    </div>
                );

            case 'fitness':
                return (
                    <div className="setup-fields animate-fade-in-up">
                        <div className="input-group">
                            <label className="input-label">What's your fitness goal?</label>
                            <div className="setup-options">
                                {[
                                    { value: 'lose_weight', label: '🔥 Lose Weight', desc: 'Burn fat, get lean' },
                                    { value: 'gain_muscle', label: '💪 Gain Muscle', desc: 'Build strength & size' },
                                    { value: 'maintain', label: '⚖️ Maintain', desc: 'Stay where I am' },
                                    { value: 'endurance', label: '🏃 Endurance', desc: 'Improve stamina' },
                                ].map(opt => (
                                    <button
                                        key={opt.value}
                                        className={`setup-option ${profile.fitnessGoal === opt.value ? 'active' : ''}`}
                                        onClick={() => updateProfile('fitnessGoal', opt.value)}
                                    >
                                        <span className="setup-option-label">{opt.label}</span>
                                        <span className="setup-option-desc">{opt.desc}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="setup-time-grid">
                            <div className="input-group">
                                <label className="input-label">Current Weight (kg)</label>
                                <input className="input" type="number" placeholder="e.g., 75" value={profile.currentWeight} onChange={e => updateProfile('currentWeight', e.target.value)} />
                            </div>
                            <div className="input-group">
                                <label className="input-label">Target Weight (kg)</label>
                                <input className="input" type="number" placeholder="e.g., 68" value={profile.targetWeight} onChange={e => updateProfile('targetWeight', e.target.value)} />
                            </div>
                        </div>
                    </div>
                );

            case 'diet':
                return (
                    <div className="setup-fields animate-fade-in-up">
                        <div className="input-group">
                            <label className="input-label">Diet type</label>
                            <div className="setup-options">
                                {[
                                    { value: 'veg', label: '🥬 Vegetarian' },
                                    { value: 'non_veg', label: '🍗 Non-Vegetarian' },
                                    { value: 'vegan', label: '🌱 Vegan' },
                                    { value: 'eggetarian', label: '🥚 Eggetarian' },
                                ].map(opt => (
                                    <button
                                        key={opt.value}
                                        className={`setup-option setup-option-sm ${profile.dietType === opt.value ? 'active' : ''}`}
                                        onClick={() => updateProfile('dietType', opt.value)}
                                    >
                                        <span className="setup-option-label">{opt.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="input-group">
                            <label className="input-label">Daily calorie budget (kcal)</label>
                            <input className="input" type="number" placeholder="e.g., 2000" value={profile.calorieBudget} onChange={e => updateProfile('calorieBudget', e.target.value)} />
                        </div>
                        <div className="input-group">
                            <label className="input-label">Any allergies?</label>
                            <input className="input" type="text" placeholder="e.g., peanuts, dairy (or leave empty)" value={profile.allergies} onChange={e => updateProfile('allergies', e.target.value)} />
                        </div>
                    </div>
                );

            case 'meals':
                return (
                    <div className="setup-fields animate-fade-in-up">
                        <div className="setup-time-grid">
                            <div className="input-group">
                                <label className="input-label">🥣 Breakfast</label>
                                <input className="input" type="time" value={schedule.breakfastTime} onChange={e => updateSchedule('breakfastTime', e.target.value)} />
                            </div>
                            <div className="input-group">
                                <label className="input-label">🍽️ Lunch</label>
                                <input className="input" type="time" value={schedule.lunchTime} onChange={e => updateSchedule('lunchTime', e.target.value)} />
                            </div>
                            <div className="input-group">
                                <label className="input-label">🍎 Snack</label>
                                <input className="input" type="time" value={schedule.snackTime} onChange={e => updateSchedule('snackTime', e.target.value)} />
                            </div>
                            <div className="input-group">
                                <label className="input-label">🍲 Dinner</label>
                                <input className="input" type="time" value={schedule.dinnerTime} onChange={e => updateSchedule('dinnerTime', e.target.value)} />
                            </div>
                        </div>
                    </div>
                );

            case 'workout':
                return (
                    <div className="setup-fields animate-fade-in-up">
                        <div className="input-group">
                            <label className="input-label">Workout time</label>
                            <input className="input" type="time" value={schedule.workoutTime} onChange={e => updateSchedule('workoutTime', e.target.value)} />
                        </div>
                        <div className="input-group">
                            <label className="input-label">Workout days</label>
                            <div className="setup-days">
                                {DAYS.map(day => (
                                    <button
                                        key={day}
                                        className={`setup-day ${schedule.workoutDays.includes(day) ? 'active' : ''}`}
                                        onClick={() => toggleWorkoutDay(day)}
                                    >
                                        {day}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="input-group">
                            <label className="input-label">Workout type</label>
                            <div className="setup-options">
                                {[
                                    { value: 'gym', label: '🏋️ Gym' },
                                    { value: 'home', label: '🏠 Home Workout' },
                                    { value: 'yoga', label: '🧘 Yoga' },
                                    { value: 'running', label: '🏃 Running/Cardio' },
                                    { value: 'mixed', label: '🔄 Mixed' },
                                ].map(opt => (
                                    <button
                                        key={opt.value}
                                        className={`setup-option setup-option-sm ${schedule.workoutType === opt.value ? 'active' : ''}`}
                                        onClick={() => updateSchedule('workoutType', opt.value)}
                                    >
                                        <span className="setup-option-label">{opt.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                );

            case 'apikey':
                return (
                    <div className="setup-fields animate-fade-in-up">
                        <div className="input-group">
                            <label className="input-label">Choose your AI provider</label>
                            <div className="setup-options">
                                {[
                                    { value: 'gemini', label: '✨ Google Gemini', desc: 'Free tier available' },
                                    { value: 'openai', label: '🤖 OpenAI', desc: 'GPT-4o-mini' },
                                ].map(opt => (
                                    <button
                                        key={opt.value}
                                        className={`setup-option ${apiConfig.provider === opt.value ? 'active' : ''}`}
                                        onClick={() => setApiConfig(prev => ({ ...prev, provider: opt.value }))}
                                    >
                                        <span className="setup-option-label">{opt.label}</span>
                                        <span className="setup-option-desc">{opt.desc}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="input-group">
                            <label className="input-label">API Key</label>
                            <input
                                className="input"
                                type="password"
                                placeholder={apiConfig.provider === 'gemini' ? 'Enter your Gemini API key' : 'Enter your OpenAI API key'}
                                value={apiConfig.apiKey}
                                onChange={e => setApiConfig(prev => ({ ...prev, apiKey: e.target.value }))}
                                id="input-apikey"
                            />
                            <p className="text-xs text-secondary" style={{ marginTop: 4 }}>
                                {apiConfig.provider === 'gemini'
                                    ? '→ Get a free key at aistudio.google.com'
                                    : '→ Get a key at platform.openai.com'}
                            </p>
                        </div>
                        <div className="setup-note">
                            <p>🔒 Your API key is stored only on your device and never sent anywhere except directly to {apiConfig.provider === 'gemini' ? 'Google' : 'OpenAI'}.</p>
                        </div>
                    </div>
                );

            default:
                return null;
        }
    };

    const isLastStep = step === STEPS.length - 1;
    const CurrentIcon = STEPS[step].icon;

    return (
        <div className="setup-page">
            <div className="bg-gradient-mesh" />
            <div className="container">
                {/* Progress */}
                <div className="setup-progress-section">
                    <div className="flex items-center justify-between mb-sm">
                        <span className="text-xs text-secondary">Step {step + 1} of {STEPS.length}</span>
                        <span className="text-xs text-secondary">{Math.round(progress)}%</span>
                    </div>
                    <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${progress}%` }} />
                    </div>
                </div>

                {/* Step Header */}
                <div className="setup-header animate-fade-in">
                    <div className="setup-header-icon">
                        <CurrentIcon size={24} />
                    </div>
                    <h2 className="setup-header-title">{STEPS[step].title}</h2>
                    <p className="setup-header-desc">{STEPS[step].desc}</p>
                </div>

                {/* Step Content */}
                <div className="setup-content" key={step}>
                    {renderStep()}
                </div>

                {/* Navigation */}
                <div className="setup-nav">
                    {step > 0 ? (
                        <button className="btn btn-ghost" onClick={prevStep}>
                            <ChevronLeft size={18} />
                            Back
                        </button>
                    ) : (
                        <div />
                    )}

                    {isLastStep ? (
                        <button className="btn btn-primary" onClick={handleFinish} id="finish-setup-btn">
                            <Check size={18} />
                            Finish Setup
                        </button>
                    ) : (
                        <button className="btn btn-primary" onClick={nextStep}>
                            Continue
                            <ChevronRight size={18} />
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
