import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Sun, Moon, Clock, Flame, Droplets, Dumbbell,
    ChevronRight, Bell, Plus, Minus, MessageCircle, Sparkles, Send
} from 'lucide-react';
import { getProfile, getSchedule, getDailyLog, saveDailyLog } from '../services/storage';
import { getNextReminder, getAllRemindersForToday } from '../services/scheduler';
import { callLLM } from '../services/llm';
import { getChatPrompt } from '../services/prompts';
import './Dashboard.css';

function formatTime(timeStr) {
    if (!timeStr) return '';
    const [h, m] = timeStr.split(':');
    const hour = parseInt(h);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const h12 = hour % 12 || 12;
    return `${h12}:${m} ${ampm}`;
}

function getGreeting() {
    const hour = new Date().getHours();
    if (hour < 12) return { text: 'Good Morning', icon: Sun, emoji: '🌅' };
    if (hour < 17) return { text: 'Good Afternoon', icon: Sun, emoji: '☀️' };
    if (hour < 21) return { text: 'Good Evening', icon: Moon, emoji: '🌆' };
    return { text: 'Good Night', icon: Moon, emoji: '🌙' };
}

export default function Dashboard() {
    const navigate = useNavigate();
    const profile = getProfile();
    const schedule = getSchedule();
    const [dailyLog, setDailyLog] = useState(getDailyLog());
    const [nextReminder, setNextReminder] = useState(getNextReminder());
    const [reminders, setReminders] = useState(getAllRemindersForToday());
    const [showChat, setShowChat] = useState(false);
    const [chatInput, setChatInput] = useState('');
    const [chatMessages, setChatMessages] = useState([]);
    const [chatLoading, setChatLoading] = useState(false);

    useEffect(() => {
        const interval = setInterval(() => {
            setNextReminder(getNextReminder());
            setReminders(getAllRemindersForToday());
        }, 30000);
        return () => clearInterval(interval);
    }, []);

    const greeting = getGreeting();
    const caloriePercent = Math.min(100, (dailyLog.caloriesConsumed / (profile?.calorieBudget || 2000)) * 100);

    const updateWater = (delta) => {
        const newLog = { ...dailyLog, waterGlasses: Math.max(0, dailyLog.waterGlasses + delta) };
        setDailyLog(newLog);
        saveDailyLog(newLog);
    };

    const sendChat = async () => {
        if (!chatInput.trim() || chatLoading) return;
        const userMsg = chatInput.trim();
        setChatInput('');
        setChatMessages(prev => [...prev, { role: 'user', content: userMsg }]);
        setChatLoading(true);
        try {
            const response = await callLLM(getChatPrompt(userMsg));
            setChatMessages(prev => [...prev, { role: 'assistant', content: response }]);
        } catch (err) {
            setChatMessages(prev => [...prev, { role: 'assistant', content: `Error: ${err.message}` }]);
        }
        setChatLoading(false);
    };

    return (
        <div className="dashboard-page page">
            <div className="bg-gradient-mesh" />
            <div className="container">
                {/* Header */}
                <div className="dash-header animate-fade-in-up">
                    <div>
                        <p className="dash-greeting">{greeting.emoji} {greeting.text}</p>
                        <h1 className="dash-name">{profile?.name || 'Friend'}</h1>
                    </div>
                    <button
                        className="btn btn-icon btn-secondary"
                        onClick={() => setShowChat(!showChat)}
                        id="chat-toggle-btn"
                    >
                        <MessageCircle size={20} />
                    </button>
                </div>

                {/* AI Chat Panel */}
                {showChat && (
                    <div className="dash-chat glass-card animate-scale-in">
                        <div className="dash-chat-header">
                            <Sparkles size={16} className="text-accent" />
                            <span className="font-semibold text-sm">Ask LifePilot AI</span>
                        </div>
                        <div className="dash-chat-messages">
                            {chatMessages.length === 0 && (
                                <p className="text-xs text-secondary text-center" style={{ padding: '16px' }}>
                                    Ask me anything about your diet, workouts, or schedule!
                                </p>
                            )}
                            {chatMessages.map((msg, i) => (
                                <div key={i} className={`dash-chat-msg ${msg.role}`}>
                                    <div className="dash-chat-bubble">
                                        {msg.content}
                                    </div>
                                </div>
                            ))}
                            {chatLoading && (
                                <div className="dash-chat-msg assistant">
                                    <div className="dash-chat-bubble animate-pulse">Thinking...</div>
                                </div>
                            )}
                        </div>
                        <div className="dash-chat-input-row">
                            <input
                                className="input"
                                placeholder="Ask anything..."
                                value={chatInput}
                                onChange={e => setChatInput(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && sendChat()}
                                id="chat-input"
                            />
                            <button className="btn btn-primary btn-icon" onClick={sendChat}>
                                <Send size={16} />
                            </button>
                        </div>
                    </div>
                )}

                {/* Next Reminder */}
                {nextReminder && (
                    <div className="dash-next-reminder glass-card animate-fade-in-up stagger-1">
                        <div className="dash-reminder-icon animate-glow">
                            <Bell size={20} />
                        </div>
                        <div className="dash-reminder-info">
                            <p className="text-xs text-secondary">Next Up</p>
                            <p className="font-semibold">{nextReminder.title}</p>
                            <p className="text-xs text-secondary">
                                {formatTime(nextReminder.time)} · in {nextReminder.minutesUntil} min
                            </p>
                        </div>
                    </div>
                )}

                {/* Quick Stats */}
                <div className="dash-stats animate-fade-in-up stagger-2">
                    <div className="dash-stat glass-card">
                        <div className="dash-stat-header">
                            <Flame size={16} style={{ color: '#f97316' }} />
                            <span className="text-xs text-secondary">Calories</span>
                        </div>
                        <div className="dash-stat-value">
                            <span className="dash-stat-number">{dailyLog.caloriesConsumed}</span>
                            <span className="text-xs text-secondary">/ {profile?.calorieBudget || 2000}</span>
                        </div>
                        <div className="progress-bar" style={{ marginTop: 8 }}>
                            <div
                                className="progress-fill"
                                style={{
                                    width: `${caloriePercent}%`,
                                    background: caloriePercent > 100
                                        ? 'linear-gradient(135deg, #ef4444, #dc2626)'
                                        : 'var(--accent-gradient)'
                                }}
                            />
                        </div>
                    </div>

                    <div className="dash-stat glass-card">
                        <div className="dash-stat-header">
                            <Droplets size={16} style={{ color: '#06b6d4' }} />
                            <span className="text-xs text-secondary">Water</span>
                        </div>
                        <div className="dash-stat-value">
                            <span className="dash-stat-number">{dailyLog.waterGlasses}</span>
                            <span className="text-xs text-secondary">glasses</span>
                        </div>
                        <div className="dash-water-controls">
                            <button className="btn btn-ghost btn-sm btn-icon" onClick={() => updateWater(-1)}>
                                <Minus size={14} />
                            </button>
                            <button className="btn btn-ghost btn-sm btn-icon" onClick={() => updateWater(1)} id="add-water-btn">
                                <Plus size={14} />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="dash-actions animate-fade-in-up stagger-3">
                    <button className="dash-action-card glass-card" onClick={() => navigate('/meals')}>
                        <div className="dash-action-icon" style={{ background: 'linear-gradient(135deg, #f472b6, #fb923c)' }}>
                            🍽️
                        </div>
                        <div>
                            <p className="font-semibold text-sm">Meal Plan</p>
                            <p className="text-xs text-secondary">View today's meals</p>
                        </div>
                        <ChevronRight size={16} className="text-secondary" />
                    </button>

                    <button className="dash-action-card glass-card" onClick={() => navigate('/workout')}>
                        <div className="dash-action-icon" style={{ background: 'linear-gradient(135deg, #06b6d4, #3b82f6)' }}>
                            💪
                        </div>
                        <div>
                            <p className="font-semibold text-sm">Workout</p>
                            <p className="text-xs text-secondary">Today's exercises</p>
                        </div>
                        <ChevronRight size={16} className="text-secondary" />
                    </button>
                </div>

                {/* Today's Timeline */}
                <div className="dash-timeline animate-fade-in-up stagger-4">
                    <h3 className="section-title">Today's Timeline</h3>
                    <div className="dash-timeline-list">
                        {reminders.map((item, i) => (
                            <div
                                key={item.key}
                                className={`dash-timeline-item ${item.isPast ? 'past' : ''} ${item.isCurrent ? 'current' : ''}`}
                            >
                                <div className="dash-timeline-time">
                                    {formatTime(item.time)}
                                </div>
                                <div className="dash-timeline-dot">
                                    <div className={`dash-timeline-dot-inner ${item.isCurrent ? 'animate-glow' : ''}`} />
                                    {i < reminders.length - 1 && <div className="dash-timeline-line" />}
                                </div>
                                <div className="dash-timeline-content">
                                    <p className="font-medium text-sm">{item.title}</p>
                                    <p className="text-xs text-secondary">{item.body}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
