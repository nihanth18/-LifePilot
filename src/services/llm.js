import { getProfile, getSchedule, getApiConfig } from './storage';

export async function callLLM(messages) {
    const config = getApiConfig();

    if (!config.apiKey) {
        throw new Error('No API key configured. Please add your API key in Settings.');
    }

    if (config.provider === 'gemini') {
        return callGemini(config.apiKey, messages);
    } else {
        return callOpenAI(config.apiKey, messages);
    }
}

async function callGemini(apiKey, messages) {
    const systemMessage = messages.find(m => m.role === 'system');
    const userMessages = messages.filter(m => m.role !== 'system');

    const contents = userMessages.map(m => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }]
    }));

    const body = {
        contents,
        systemInstruction: systemMessage ? {
            parts: [{ text: systemMessage.content }]
        } : undefined,
        generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 4096,
        }
    };

    const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
        {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        }
    );

    if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.error?.message || `Gemini API error: ${response.status}`);
    }

    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || 'No response generated.';
}

async function callOpenAI(apiKey, messages) {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages,
            temperature: 0.7,
            max_tokens: 4096,
        })
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.error?.message || `OpenAI API error: ${response.status}`);
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content || 'No response generated.';
}

export function getSystemContext() {
    const profile = getProfile();
    const schedule = getSchedule();
    if (!profile || !schedule) return '';

    return `You are LifePilot, an AI lifestyle assistant. Here is the user's profile:

Name: ${profile.name}
City: ${profile.city}
Age: ${profile.age || 'Not specified'}

Fitness Goals: ${profile.fitnessGoal} (Current: ${profile.currentWeight}kg, Target: ${profile.targetWeight}kg)
Diet Type: ${profile.dietType}
Allergies: ${profile.allergies || 'None'}
Daily Calorie Budget: ${profile.calorieBudget} kcal

Daily Schedule:
- Wake up: ${schedule.wakeTime}
- Breakfast: ${schedule.breakfastTime}
- Work/Study: ${schedule.workStartTime} - ${schedule.workEndTime}
- Lunch: ${schedule.lunchTime}
- Snack: ${schedule.snackTime}
- Workout: ${schedule.workoutTime} (${schedule.workoutDays?.join(', ') || 'Not set'})
- Dinner: ${schedule.dinnerTime}
- Sleep: ${schedule.sleepTime}

Workout Preferences: ${schedule.workoutType || 'General fitness'}

Always respond with practical, actionable advice. When suggesting foods, include calorie counts. When suggesting restaurants or food delivery, mention Zomato and Swiggy links/searches relevant to the user's city. Format responses in a clear, structured way. Use JSON format when specifically asked for structured data.`;
}
