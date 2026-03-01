import React, { useState, useEffect } from 'react';
import {
    ChefHat, RefreshCw, MapPin, SkipForward, Check,
    Flame, Loader2, AlertCircle, ExternalLink
} from 'lucide-react';
import { callLLM } from '../services/llm';
import { getMealPlanPrompt, getAdaptiveMealPrompt, getNearbyFoodPrompt } from '../services/prompts';
import { getMealPlan, saveMealPlan, getDailyLog, saveDailyLog, getProfile } from '../services/storage';
import { getLocationWithArea } from '../services/location';
import './Meals.css';

function parseLLMJson(text) {
    try {
        // Try direct parse first
        return JSON.parse(text);
    } catch {
        // Try extracting JSON from markdown code blocks
        const match = text.match(/```(?:json)?\s*([\s\S]*?)```/);
        if (match) {
            try { return JSON.parse(match[1].trim()); } catch { /* fall through */ }
        }
        // Try finding JSON object
        const objMatch = text.match(/\{[\s\S]*\}/);
        if (objMatch) {
            try { return JSON.parse(objMatch[0]); } catch { /* fall through */ }
        }
        return null;
    }
}

export default function Meals() {
    const profile = getProfile();
    const [mealPlan, setMealPlan] = useState(getMealPlan());
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [findingFood, setFindingFood] = useState(null);
    const [nearbyResults, setNearbyResults] = useState({});
    const [dailyLog, setDailyLog] = useState(getDailyLog());

    const generateMealPlan = async (additionalContext = '') => {
        setLoading(true);
        setError('');
        try {
            const response = await callLLM(getMealPlanPrompt(additionalContext));
            const parsed = parseLLMJson(response);
            if (parsed && parsed.meals) {
                setMealPlan(parsed);
                saveMealPlan(parsed);
            } else {
                setError('Failed to parse meal plan. Please try again.');
            }
        } catch (err) {
            setError(err.message);
        }
        setLoading(false);
    };

    const completeMeal = (mealType) => {
        const meal = mealPlan?.meals?.find(m => m.type === mealType);
        if (!meal) return;
        const newLog = {
            ...dailyLog,
            mealsCompleted: [...dailyLog.mealsCompleted, mealType],
            caloriesConsumed: dailyLog.caloriesConsumed + (meal.calories || 0),
        };
        setDailyLog(newLog);
        saveDailyLog(newLog);
    };

    const skipMeal = async (mealType) => {
        const meal = mealPlan?.meals?.find(m => m.type === mealType);
        if (!meal) return;
        const remaining = (profile?.calorieBudget || 2000) - dailyLog.caloriesConsumed;
        setLoading(true);
        try {
            const response = await callLLM(getAdaptiveMealPrompt(mealType, remaining));
            const parsed = parseLLMJson(response);
            if (parsed) {
                setNearbyResults(prev => ({ ...prev, [`skip-${mealType}`]: parsed }));
            }
        } catch (err) {
            setError(err.message);
        }
        setLoading(false);
        const newLog = {
            ...dailyLog,
            skippedActivities: [...dailyLog.skippedActivities, `meal-${mealType}`],
        };
        setDailyLog(newLog);
        saveDailyLog(newLog);
    };

    const findNearbyFood = async (mealType) => {
        setFindingFood(mealType);
        try {
            const location = await getLocationWithArea();
            const response = await callLLM(
                getNearbyFoodPrompt(location.latitude, location.longitude, mealType, location.areaName)
            );
            setNearbyResults(prev => ({ ...prev, [mealType]: response }));
        } catch (err) {
            setNearbyResults(prev => ({ ...prev, [mealType]: `Error: ${err.message}` }));
        }
        setFindingFood(null);
    };

    return (
        <div className="meals-page page">
            <div className="bg-gradient-mesh" />
            <div className="container">
                <div className="page-header">
                    <h1 className="page-title">Meal Plan</h1>
                    <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => generateMealPlan()}
                        disabled={loading}
                        id="generate-meals-btn"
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

                {!mealPlan && !loading && (
                    <div className="empty-state">
                        <div className="empty-state-icon">
                            <ChefHat size={32} />
                        </div>
                        <h3>No meal plan yet</h3>
                        <p className="text-sm text-secondary">Tap "Generate" to create your personalized meal plan for today</p>
                        <button className="btn btn-primary" onClick={() => generateMealPlan()}>
                            <ChefHat size={16} />
                            Generate Meal Plan
                        </button>
                    </div>
                )}

                {loading && !mealPlan && (
                    <div className="meals-loading">
                        {[1, 2, 3, 4].map(i => (
                            <div key={i} className="skeleton" style={{ height: 120, marginBottom: 12 }} />
                        ))}
                    </div>
                )}

                {mealPlan && (
                    <div className="meals-list animate-fade-in-up">
                        {/* Summary */}
                        <div className="meals-summary glass-card">
                            <div className="meals-summary-row">
                                <Flame size={16} style={{ color: '#f97316' }} />
                                <span className="font-semibold">Total: {mealPlan.totalCalories} kcal</span>
                                <span className="text-xs text-secondary">Budget: {profile?.calorieBudget} kcal</span>
                            </div>
                            {mealPlan.tip && (
                                <p className="text-xs text-secondary mt-sm">💡 {mealPlan.tip}</p>
                            )}
                        </div>

                        {/* Meal Cards */}
                        {mealPlan.meals?.map((meal, i) => {
                            const isCompleted = dailyLog.mealsCompleted.includes(meal.type);
                            const isSkipped = dailyLog.skippedActivities.includes(`meal-${meal.type}`);

                            return (
                                <div key={i} className={`meal-card glass-card ${isCompleted ? 'completed' : ''} ${isSkipped ? 'skipped' : ''}`}>
                                    <div className="meal-card-header">
                                        <div>
                                            <span className="meal-type badge badge-primary">{meal.type}</span>
                                            <span className="text-xs text-secondary ml-sm">{meal.time || ''}</span>
                                        </div>
                                        <span className="meal-calories badge badge-warning">
                                            <Flame size={10} /> {meal.calories} kcal
                                        </span>
                                    </div>

                                    <h3 className="meal-name">{meal.name}</h3>
                                    <p className="meal-desc text-sm text-secondary">{meal.description}</p>

                                    {/* Macros */}
                                    <div className="meal-macros">
                                        <div className="meal-macro">
                                            <span className="meal-macro-value">{meal.protein}g</span>
                                            <span className="meal-macro-label">Protein</span>
                                        </div>
                                        <div className="meal-macro">
                                            <span className="meal-macro-value">{meal.carbs}g</span>
                                            <span className="meal-macro-label">Carbs</span>
                                        </div>
                                        <div className="meal-macro">
                                            <span className="meal-macro-value">{meal.fat}g</span>
                                            <span className="meal-macro-label">Fat</span>
                                        </div>
                                    </div>

                                    {/* Recipe */}
                                    {meal.recipe && (
                                        <div className="meal-recipe">
                                            <p className="text-xs font-medium" style={{ color: 'var(--accent-primary-light)' }}>📝 Recipe</p>
                                            <p className="text-xs text-secondary">{meal.recipe}</p>
                                        </div>
                                    )}

                                    {/* Buy From */}
                                    {meal.buyFrom && (
                                        <div className="meal-buy">
                                            <p className="text-xs text-secondary">🛒 {meal.buyFrom}</p>
                                        </div>
                                    )}

                                    {/* Actions */}
                                    {!isCompleted && !isSkipped && (
                                        <div className="meal-actions">
                                            <button
                                                className="btn btn-sm btn-primary"
                                                onClick={() => completeMeal(meal.type)}
                                            >
                                                <Check size={14} /> Done
                                            </button>
                                            <button
                                                className="btn btn-sm btn-secondary"
                                                onClick={() => findNearbyFood(meal.type)}
                                                disabled={findingFood === meal.type}
                                            >
                                                {findingFood === meal.type ? <Loader2 size={14} className="spin" /> : <MapPin size={14} />}
                                                Find Nearby
                                            </button>
                                            <button
                                                className="btn btn-sm btn-ghost"
                                                onClick={() => skipMeal(meal.type)}
                                            >
                                                <SkipForward size={14} /> Skip
                                            </button>
                                        </div>
                                    )}

                                    {isCompleted && (
                                        <div className="meal-status-done">
                                            <Check size={14} /> Completed
                                        </div>
                                    )}

                                    {/* Nearby food results */}
                                    {nearbyResults[meal.type] && (
                                        <div className="meal-nearby animate-fade-in-up">
                                            <p className="text-xs font-medium" style={{ color: 'var(--success)' }}>📍 Nearby Options</p>
                                            <div className="meal-nearby-content text-xs text-secondary">
                                                {nearbyResults[meal.type]}
                                            </div>
                                        </div>
                                    )}

                                    {nearbyResults[`skip-${meal.type}`] && (
                                        <div className="meal-nearby animate-fade-in-up">
                                            <p className="text-xs font-medium" style={{ color: 'var(--warning)' }}>🔄 Adjusted Plan</p>
                                            <p className="text-xs text-secondary">{nearbyResults[`skip-${meal.type}`]?.message}</p>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
