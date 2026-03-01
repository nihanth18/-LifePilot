import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Utensils, Dumbbell, Bell, MapPin, Brain } from 'lucide-react';
import './Welcome.css';

const features = [
    { icon: Brain, title: 'AI-Powered', desc: 'Personalized plans from your LLM', color: '#8b5cf6' },
    { icon: Utensils, title: 'Smart Meals', desc: 'Meals that fit your calorie budget', color: '#f472b6' },
    { icon: Dumbbell, title: 'Adaptive Workouts', desc: 'Adjusts when you skip or change', color: '#06b6d4' },
    { icon: Bell, title: 'Timely Reminders', desc: 'Never miss a meal or workout', color: '#fbbf24' },
    { icon: MapPin, title: 'Find Food Nearby', desc: 'GPS-powered food suggestions', color: '#34d399' },
];

export default function Welcome() {
    const navigate = useNavigate();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    return (
        <div className="welcome-page">
            <div className="bg-gradient-mesh" />

            <div className="welcome-content container">
                {/* Hero */}
                <div className={`welcome-hero ${mounted ? 'animate-fade-in-up' : ''}`}>
                    <div className="welcome-logo animate-float">
                        <div className="welcome-logo-inner">
                            <Sparkles size={40} />
                        </div>
                    </div>

                    <h1 className="welcome-title">
                        Life<span className="welcome-title-accent">Pilot</span>
                    </h1>

                    <p className="welcome-subtitle">
                        Your AI-powered lifestyle companion. Smart reminders, personalized meals, adaptive workouts — all in one place.
                    </p>
                </div>

                {/* Features */}
                <div className="welcome-features">
                    {features.map((feature, i) => (
                        <div
                            key={feature.title}
                            className={`welcome-feature animate-fade-in-up stagger-${i + 1}`}
                        >
                            <div className="welcome-feature-icon" style={{ '--feature-color': feature.color }}>
                                <feature.icon size={20} />
                            </div>
                            <div className="welcome-feature-text">
                                <h3>{feature.title}</h3>
                                <p>{feature.desc}</p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* CTA */}
                <div className={`welcome-cta ${mounted ? 'animate-fade-in-up' : ''}`} style={{ animationDelay: '0.6s' }}>
                    <button
                        className="btn btn-primary btn-lg w-full"
                        onClick={() => navigate('/setup')}
                        id="get-started-btn"
                    >
                        <Sparkles size={20} />
                        Get Started
                    </button>
                    <p className="welcome-privacy">
                        🔒 All data stays on your device. No account needed.
                    </p>
                </div>
            </div>
        </div>
    );
}
