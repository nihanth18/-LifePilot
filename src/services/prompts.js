import { getSystemContext } from './llm';
import { getProfile, getSchedule } from './storage';

export function getMealPlanPrompt(additionalContext = '') {
    const profile = getProfile();
    const schedule = getSchedule();
    const dayOfWeek = new Date().toLocaleDateString('en-US', { weekday: 'long' });

    return [
        {
            role: 'system',
            content: getSystemContext()
        },
        {
            role: 'user',
            content: `Generate a meal plan for today (${dayOfWeek}).

Requirements:
- Total calories should be close to ${profile.calorieBudget} kcal
- Diet type: ${profile.dietType}
- Allergies to avoid: ${profile.allergies || 'None'}
- City: ${profile.city}

${additionalContext}

Respond ONLY in this JSON format (no markdown, no code blocks):
{
  "meals": [
    {
      "type": "breakfast",
      "time": "${schedule.breakfastTime}",
      "name": "Meal name",
      "description": "Brief description",
      "calories": 350,
      "protein": 20,
      "carbs": 40,
      "fat": 12,
      "recipe": "Brief recipe or preparation steps",
      "buyFrom": "Where to get ingredients or order from (mention Zomato/Swiggy search terms for ${profile.city})"
    }
  ],
  "totalCalories": 2000,
  "tip": "A helpful nutrition tip for the day"
}`
        }
    ];
}

export function getWorkoutPrompt(additionalContext = '') {
    const profile = getProfile();
    const schedule = getSchedule();
    const dayOfWeek = new Date().toLocaleDateString('en-US', { weekday: 'long' });

    return [
        {
            role: 'system',
            content: getSystemContext()
        },
        {
            role: 'user',
            content: `Generate a workout plan for today (${dayOfWeek}).

User Profile:
- Fitness goal: ${profile.fitnessGoal}
- Current weight: ${profile.currentWeight}kg
- Target weight: ${profile.targetWeight}kg
- Workout type preference: ${schedule.workoutType}
- Available time: Starting at ${schedule.workoutTime}

${additionalContext}

Respond ONLY in this JSON format (no markdown, no code blocks):
{
  "workoutName": "Today's Workout Name",
  "duration": "45 mins",
  "caloriesBurn": 350,
  "warmup": {
    "duration": "5 mins",
    "exercises": ["Exercise 1", "Exercise 2"]
  },
  "exercises": [
    {
      "name": "Exercise name",
      "sets": 3,
      "reps": "12",
      "rest": "60s",
      "notes": "Form tips"
    }
  ],
  "cooldown": {
    "duration": "5 mins",
    "exercises": ["Stretch 1", "Stretch 2"]
  },
  "tip": "A motivational or fitness tip"
}`
        }
    ];
}

export function getAdaptiveMealPrompt(skippedMeal, remainingCalories) {
    const profile = getProfile();

    return [
        {
            role: 'system',
            content: getSystemContext()
        },
        {
            role: 'user',
            content: `I skipped my ${skippedMeal}. I have ${remainingCalories} calories remaining for today.

Please redistribute the remaining calories across my remaining meals for the day. Keep the diet type as ${profile.dietType}.

Respond ONLY in this JSON format (no markdown, no code blocks):
{
  "adjustedMeals": [
    {
      "type": "meal type",
      "name": "Meal name",
      "calories": 500,
      "protein": 25,
      "carbs": 50,
      "fat": 15,
      "description": "Brief description"
    }
  ],
  "message": "Encouraging message about the adjustment"
}`
        }
    ];
}

export function getAdaptiveWorkoutPrompt(reason) {
    const profile = getProfile();

    return [
        {
            role: 'system',
            content: getSystemContext()
        },
        {
            role: 'user',
            content: `I need to skip/modify my workout today. Reason: ${reason}

Fitness goal: ${profile.fitnessGoal}
Please suggest an alternative plan that I can do instead. It could be a lighter workout, home exercises, or adjustments for tomorrow.

Respond ONLY in this JSON format (no markdown, no code blocks):
{
  "alternativePlan": {
    "name": "Alternative workout name",
    "duration": "20 mins",
    "exercises": [
      {
        "name": "Exercise",
        "sets": 2,
        "reps": "10",
        "notes": "Tips"
      }
    ]
  },
  "tomorrowAdjustment": "How tomorrow's workout will be adjusted to compensate",
  "message": "Encouraging message"
}`
        }
    ];
}

export function getNearbyFoodPrompt(latitude, longitude, mealType, areaName) {
    const profile = getProfile();

    return [
        {
            role: 'system',
            content: getSystemContext()
        },
        {
            role: 'user',
            content: `I'm looking for ${mealType} options near my location.
      
My coordinates: ${latitude}, ${longitude}
Area: ${areaName || 'Unknown'}
City: ${profile.city}
Diet type: ${profile.dietType}
Calorie budget for this meal: around 500 kcal
Allergies: ${profile.allergies || 'None'}

Please suggest:
1. What to search for on Zomato/Swiggy in my area
2. Types of restaurants or cuisines that fit my diet
3. Specific dish recommendations to order
4. What to look for if buying from a local grocery/store

Format as a helpful, conversational response with clear sections. Include Zomato/Swiggy search suggestions.`
        }
    ];
}

export function getChatPrompt(userMessage) {
    return [
        {
            role: 'system',
            content: getSystemContext()
        },
        {
            role: 'user',
            content: userMessage
        }
    ];
}
