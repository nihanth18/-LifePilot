import { getSchedule } from './storage';

let schedulerInterval = null;
let lastNotifiedKey = null;

const REMINDER_MESSAGES = {
    wakeTime: { title: '🌅 Good Morning!', body: 'Time to start your day! Rise and shine.' },
    breakfastTime: { title: '🥣 Breakfast Time!', body: 'Fuel your body with a healthy breakfast.' },
    workStartTime: { title: '💼 Work/Study Time', body: 'Time to focus! You got this.' },
    lunchTime: { title: '🍽️ Lunch Time!', body: 'Take a break and have a nutritious meal.' },
    snackTime: { title: '🍎 Snack Time!', body: 'Have a healthy snack to keep your energy up.' },
    workoutTime: { title: '💪 Workout Time!', body: 'Time to hit the gym! Let\'s crush it.' },
    dinnerTime: { title: '🍲 Dinner Time!', body: 'Enjoy a balanced dinner.' },
    sleepTime: { title: '🌙 Bedtime!', body: 'Time to wind down and get some rest.' },
};

function timeToMinutes(timeStr) {
    if (!timeStr) return -1;
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
}

function getCurrentMinutes() {
    const now = new Date();
    return now.getHours() * 60 + now.getMinutes();
}

function showBrowserNotification(title, body) {
    if (Notification.permission === 'granted') {
        try {
            new Notification(title, {
                body,
                icon: '/favicon.svg',
                badge: '/favicon.svg',
                vibrate: [200, 100, 200],
                tag: 'lifepilot-reminder',
                renotify: true,
            });
        } catch (e) {
            console.log('Notification failed:', e);
        }
    }
}

export async function requestNotificationPermission() {
    try {
        if (!('Notification' in window)) return false;

        if (Notification.permission === 'granted') return true;
        if (Notification.permission === 'denied') return false;

        const result = await Notification.requestPermission();
        return result === 'granted';
    } catch (error) {
        console.warn('Notification permission error:', error);
        return false;
    }
}

export function startScheduler(onReminder) {
    if (schedulerInterval) clearInterval(schedulerInterval);

    schedulerInterval = setInterval(() => {
        const schedule = getSchedule();
        if (!schedule) return;

        const currentMinutes = getCurrentMinutes();

        Object.entries(REMINDER_MESSAGES).forEach(([key, message]) => {
            const scheduleTime = timeToMinutes(schedule[key]);
            if (scheduleTime < 0) return;

            // Trigger if within 1 minute window and not already notified
            if (Math.abs(currentMinutes - scheduleTime) <= 0 && lastNotifiedKey !== `${key}-${currentMinutes}`) {
                lastNotifiedKey = `${key}-${currentMinutes}`;
                showBrowserNotification(message.title, message.body);
                if (onReminder) {
                    onReminder({ key, ...message, time: schedule[key] });
                }
            }
        });
    }, 30000); // Check every 30 seconds

    return () => clearInterval(schedulerInterval);
}

export function stopScheduler() {
    if (schedulerInterval) {
        clearInterval(schedulerInterval);
        schedulerInterval = null;
    }
}

export function getNextReminder() {
    const schedule = getSchedule();
    if (!schedule) return null;

    const currentMinutes = getCurrentMinutes();
    let nextKey = null;
    let nextTime = Infinity;

    Object.entries(REMINDER_MESSAGES).forEach(([key, message]) => {
        const scheduleTime = timeToMinutes(schedule[key]);
        if (scheduleTime < 0) return;

        const diff = scheduleTime - currentMinutes;
        if (diff > 0 && diff < nextTime) {
            nextTime = diff;
            nextKey = key;
        }
    });

    if (!nextKey) return null;

    return {
        key: nextKey,
        ...REMINDER_MESSAGES[nextKey],
        time: schedule[nextKey],
        minutesUntil: nextTime,
    };
}

export function getAllRemindersForToday() {
    const schedule = getSchedule();
    if (!schedule) return [];

    const currentMinutes = getCurrentMinutes();

    return Object.entries(REMINDER_MESSAGES)
        .map(([key, message]) => ({
            key,
            ...message,
            time: schedule[key],
            minutes: timeToMinutes(schedule[key]),
            isPast: timeToMinutes(schedule[key]) < currentMinutes,
            isCurrent: Math.abs(timeToMinutes(schedule[key]) - currentMinutes) <= 15,
        }))
        .filter(r => r.minutes >= 0)
        .sort((a, b) => a.minutes - b.minutes);
}
