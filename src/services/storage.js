const STORAGE_KEYS = {
    PROFILE: 'lifepilot_profile',
    SCHEDULE: 'lifepilot_schedule',
    DAILY_LOG: 'lifepilot_daily_log',
    MEAL_PLAN: 'lifepilot_meal_plan',
    WORKOUT_PLAN: 'lifepilot_workout_plan',
    API_CONFIG: 'lifepilot_api_config',
    SETUP_COMPLETE: 'lifepilot_setup_complete',
};

function getToday() {
    return new Date().toISOString().split('T')[0];
}

export function saveProfile(profile) {
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
}

export function getProfile() {
    const data = localStorage.getItem(STORAGE_KEYS.PROFILE);
    return data ? JSON.parse(data) : null;
}

export function saveSchedule(schedule) {
    localStorage.setItem(STORAGE_KEYS.SCHEDULE, JSON.stringify(schedule));
}

export function getSchedule() {
    const data = localStorage.getItem(STORAGE_KEYS.SCHEDULE);
    return data ? JSON.parse(data) : null;
}

export function saveDailyLog(log) {
    const today = getToday();
    const allLogs = JSON.parse(localStorage.getItem(STORAGE_KEYS.DAILY_LOG) || '{}');
    allLogs[today] = log;
    localStorage.setItem(STORAGE_KEYS.DAILY_LOG, JSON.stringify(allLogs));
}

export function getDailyLog() {
    const today = getToday();
    const allLogs = JSON.parse(localStorage.getItem(STORAGE_KEYS.DAILY_LOG) || '{}');
    return allLogs[today] || {
        mealsCompleted: [],
        workoutCompleted: false,
        caloriesConsumed: 0,
        waterGlasses: 0,
        skippedActivities: [],
        notes: '',
    };
}

export function saveMealPlan(plan) {
    const today = getToday();
    const all = JSON.parse(localStorage.getItem(STORAGE_KEYS.MEAL_PLAN) || '{}');
    all[today] = plan;
    localStorage.setItem(STORAGE_KEYS.MEAL_PLAN, JSON.stringify(all));
}

export function getMealPlan() {
    const today = getToday();
    const all = JSON.parse(localStorage.getItem(STORAGE_KEYS.MEAL_PLAN) || '{}');
    return all[today] || null;
}

export function saveWorkoutPlan(plan) {
    const today = getToday();
    const all = JSON.parse(localStorage.getItem(STORAGE_KEYS.WORKOUT_PLAN) || '{}');
    all[today] = plan;
    localStorage.setItem(STORAGE_KEYS.WORKOUT_PLAN, JSON.stringify(all));
}

export function getWorkoutPlan() {
    const today = getToday();
    const all = JSON.parse(localStorage.getItem(STORAGE_KEYS.WORKOUT_PLAN) || '{}');
    return all[today] || null;
}

export function saveApiConfig(config) {
    localStorage.setItem(STORAGE_KEYS.API_CONFIG, JSON.stringify(config));
}

export function getApiConfig() {
    const data = localStorage.getItem(STORAGE_KEYS.API_CONFIG);
    return data ? JSON.parse(data) : { provider: 'gemini', apiKey: '' };
}

export function setSetupComplete(value) {
    localStorage.setItem(STORAGE_KEYS.SETUP_COMPLETE, JSON.stringify(value));
}

export function isSetupComplete() {
    const data = localStorage.getItem(STORAGE_KEYS.SETUP_COMPLETE);
    return data ? JSON.parse(data) : false;
}

export function clearAllData() {
    Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key));
}
