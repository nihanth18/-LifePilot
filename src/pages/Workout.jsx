import React, { useState } from 'react';
import {
    Dumbbell, RefreshCw, SkipForward, Check, Flame, Timer,
    Loader2, AlertCircle, ChevronDown, ChevronUp
} from 'lucide-react';
import { callLLM } from '../services/llm';
import { getWorkoutPrompt, getAdaptiveWorkoutPrompt } from '../services/prompts';
import { getWorkoutPlan, saveWorkoutPlan, getDailyLog, saveDailyLog } from '../services/storage';
import './Workout.css';

function parseLLMJson(text) {
    try {
        return JSON.parse(text);
    } catch {
        const match = text.match(/```(?:json)?\s*([\s\S]*?)```/);
        if (match) {
            try { return JSON.parse(match[1].trim()); } catch { /* */ }
        }
        const objMatch = text.match(/\{[\s\S]*\}/);
        if (objMatch) {
            try { return JSON.parse(objMatch[0]); } catch { /* */ }
        }
        return null;
    }
}

export default function Workout() {
    const [workout, setWorkout] = useState(getWorkoutPlan());
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [dailyLog, setDailyLog] = useState(getDailyLog());
    const [completedExercises, setCompletedExercises] = useState(new Set());
    const [expandedExercise, setExpandedExercise] = useState(null);
    const [showSkipModal, setShowSkipModal] = useState(false);
    const [skipReason, setSkipReason] = useState('');
    const [alternativePlan, setAlternativePlan] = useState(null);

    const generateWorkout = async (additionalContext = '') => {
        setLoading(true);
        setError('');
        try {
            const response = await callLLM(getWorkoutPrompt(additionalContext));
            const parsed = parseLLMJson(response);
            if (parsed && parsed.exercises) {
                setWorkout(parsed);
                saveWorkoutPlan(parsed);
                setCompletedExercises(new Set());
            } else {
                setError('Failed to parse workout plan. Please try again.');
            }
        } catch (err) {
            setError(err.message);
        }
        setLoading(false);
    };

    const toggleExercise = (index) => {
        setCompletedExercises(prev => {
            const next = new Set(prev);
            if (next.has(index)) next.delete(index);
            else next.add(index);
            return next;
        });
    };

    const completeWorkout = () => {
        const newLog = { ...dailyLog, workoutCompleted: true };
        setDailyLog(newLog);
        saveDailyLog(newLog);
    };

    const handleSkip = async () => {
        setShowSkipModal(false);
        setLoading(true);
        try {
            const response = await callLLM(getAdaptiveWorkoutPrompt(skipReason || 'Not feeling it today'));
            const parsed = parseLLMJson(response);
            if (parsed) {
                setAlternativePlan(parsed);
            }
        } catch (err) {
            setError(err.message);
        }
        setLoading(false);
        const newLog = {
            ...dailyLog,
            skippedActivities: [...dailyLog.skippedActivities, 'workout'],
        };
        setDailyLog(newLog);
        saveDailyLog(newLog);
    };

    const progress = workout?.exercises?.length
        ? Math.round((completedExercises.size / workout.exercises.length) * 100)
        : 0;

    return (
        <div className="workout-page page">
            <div className="bg-gradient-mesh" />
            <div className="container">
                <div className="page-header">
                    <h1 className="page-title">Workout</h1>
                    <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => generateWorkout()}
                        disabled={loading}
                        id="generate-workout-btn"
                    >
                        {loading ? <Loader2 size={14} className="spin" /> : <RefreshCw size={14} />}
                        {loading ? 'Generating...' : 'Generate'}
                    </button>
                </div>

                {error && (
                    <div className="meals-error glass-card animate-scale-in">
                        <AlertCircle size={16} />
                        <p className="text-sm">{error}</p>
                    </div>
                )}

                {!workout && !loading && (
                    <div className="empty-state">
                        <div className="empty-state-icon">
                            <Dumbbell size={32} />
                        </div>
                        <h3>No workout plan yet</h3>
                        <p className="text-sm text-secondary">Tap "Generate" to create today's workout plan</p>
                        <button className="btn btn-primary" onClick={() => generateWorkout()}>
                            <Dumbbell size={16} />
                            Generate Workout
                        </button>
                    </div>
                )}

                {loading && !workout && (
                    <div>
                        {[1, 2, 3].map(i => (
                            <div key={i} className="skeleton" style={{ height: 80, marginBottom: 12 }} />
                        ))}
                    </div>
                )}

                {workout && (
                    <div className="workout-content animate-fade-in-up">
                        {/* Workout Header */}
                        <div className="workout-header-card glass-card card-accent">
                            <h2 className="workout-name">{workout.workoutName}</h2>
                            <div className="workout-meta">
                                <span className="badge badge-info"><Timer size={10} /> {workout.duration}</span>
                                <span className="badge badge-warning"><Flame size={10} /> ~{workout.caloriesBurn} kcal</span>
                            </div>

                            {/* Progress */}
                            <div className="workout-progress">
                                <div className="flex justify-between mb-sm">
                                    <span className="text-xs text-secondary">Progress</span>
                                    <span className="text-xs font-semibold">{progress}%</span>
                                </div>
                                <div className="progress-bar">
                                    <div className="progress-fill" style={{ width: `${progress}%` }} />
                                </div>
                            </div>
                        </div>

                        {/* Warmup */}
                        {workout.warmup && (
                            <div className="workout-section glass-card">
                                <h3 className="workout-section-title">🔥 Warm Up · {workout.warmup.duration}</h3>
                                <div className="workout-warmup-list">
                                    {workout.warmup.exercises?.map((ex, i) => (
                                        <span key={i} className="badge badge-primary">{ex}</span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Exercises */}
                        <div className="workout-exercises">
                            {workout.exercises?.map((exercise, i) => {
                                const isDone = completedExercises.has(i);
                                const isExpanded = expandedExercise === i;

                                return (
                                    <div
                                        key={i}
                                        className={`workout-exercise glass-card ${isDone ? 'completed' : ''}`}
                                    >
                                        <div
                                            className="workout-exercise-header"
                                            onClick={() => setExpandedExercise(isExpanded ? null : i)}
                                        >
                                            <button
                                                className={`workout-check ${isDone ? 'checked' : ''}`}
                                                onClick={(e) => { e.stopPropagation(); toggleExercise(i); }}
                                            >
                                                {isDone && <Check size={14} />}
                                            </button>
                                            <div className="workout-exercise-info">
                                                <p className={`font-medium text-sm ${isDone ? 'line-through' : ''}`}>
                                                    {exercise.name}
                                                </p>
                                                <p className="text-xs text-secondary">
                                                    {exercise.sets} sets × {exercise.reps} · Rest {exercise.rest}
                                                </p>
                                            </div>
                                            {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                        </div>

                                        {isExpanded && exercise.notes && (
                                            <div className="workout-exercise-notes animate-fade-in">
                                                <p className="text-xs text-secondary">💡 {exercise.notes}</p>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        {/* Cooldown */}
                        {workout.cooldown && (
                            <div className="workout-section glass-card">
                                <h3 className="workout-section-title">🧊 Cool Down · {workout.cooldown.duration}</h3>
                                <div className="workout-warmup-list">
                                    {workout.cooldown.exercises?.map((ex, i) => (
                                        <span key={i} className="badge badge-info">{ex}</span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Tip */}
                        {workout.tip && (
                            <div className="workout-tip glass-card">
                                <p className="text-xs">💪 {workout.tip}</p>
                            </div>
                        )}

                        {/* Actions */}
                        <div className="workout-actions">
                            {!dailyLog.workoutCompleted ? (
                                <>
                                    <button
                                        className="btn btn-primary w-full"
                                        onClick={completeWorkout}
                                        disabled={progress < 50}
                                    >
                                        <Check size={16} />
                                        Complete Workout
                                    </button>
                                    <button
                                        className="btn btn-ghost w-full"
                                        onClick={() => setShowSkipModal(true)}
                                    >
                                        <SkipForward size={16} />
                                        Skip Today
                                    </button>
                                </>
                            ) : (
                                <div className="workout-completed-banner">
                                    <Check size={20} />
                                    <span className="font-semibold">Workout Completed! 🎉</span>
                                </div>
                            )}
                        </div>

                        {/* Alternative Plan */}
                        {alternativePlan && (
                            <div className="workout-alternative glass-card animate-scale-in">
                                <h3 className="font-semibold">🔄 Alternative Plan</h3>
                                <p className="text-sm" style={{ color: 'var(--accent-secondary-light)' }}>
                                    {alternativePlan.alternativePlan?.name}
                                </p>
                                {alternativePlan.alternativePlan?.exercises?.map((ex, i) => (
                                    <div key={i} className="text-xs text-secondary" style={{ marginTop: 4 }}>
                                        • {ex.name} — {ex.sets} × {ex.reps}
                                    </div>
                                ))}
                                {alternativePlan.tomorrowAdjustment && (
                                    <p className="text-xs mt-md" style={{ color: 'var(--warning)' }}>
                                        📅 Tomorrow: {alternativePlan.tomorrowAdjustment}
                                    </p>
                                )}
                                {alternativePlan.message && (
                                    <p className="text-xs mt-sm text-secondary">
                                        {alternativePlan.message}
                                    </p>
                                )}
                            </div>
                        )}
                    </div>
                )}

                {/* Skip Modal */}
                {showSkipModal && (
                    <div className="modal-overlay" onClick={() => setShowSkipModal(false)}>
                        <div className="modal-content" onClick={e => e.stopPropagation()}>
                            <div className="modal-handle" />
                            <h3 className="font-semibold mb-md">Skip Workout</h3>
                            <p className="text-sm text-secondary mb-md">
                                No worries! Let me suggest an alternative. What's the reason?
                            </p>
                            <div className="setup-options mb-lg">
                                {['Too tired', 'Feeling sick', 'No time', 'Injury', 'Other'].map(reason => (
                                    <button
                                        key={reason}
                                        className={`setup-option setup-option-sm ${skipReason === reason ? 'active' : ''}`}
                                        onClick={() => setSkipReason(reason)}
                                    >
                                        <span className="setup-option-label">{reason}</span>
                                    </button>
                                ))}
                            </div>
                            <button className="btn btn-primary w-full" onClick={handleSkip}>
                                Get Alternative Plan
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
