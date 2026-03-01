# 🚀 LifePilot — AI-Powered Lifestyle Companion

<p align="center">
  <img src="public/favicon.svg" width="80" alt="LifePilot Logo" />
</p>

<p align="center">
  <strong>Your all-in-one lifestyle management app.</strong><br/>
  Smart reminders · Personalized meals · Adaptive workouts · GPS food search — all powered by AI.
</p>

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🧠 **AI-Powered Plans** | Connects to Google Gemini or OpenAI to generate personalized meal and workout plans |
| 🍽️ **Smart Meal Planning** | Daily meal plans based on your calorie budget, diet type, and allergies |
| 💪 **Adaptive Workouts** | AI-generated workouts that adjust when you skip or need alternatives |
| ⏰ **Timely Reminders** | Browser push notifications for meals, workouts, sleep, and more |
| 📍 **Find Food Nearby** | Uses your phone's GPS to suggest restaurants on Zomato/Swiggy near you |
| 📱 **Installable PWA** | Install on your phone like a native app — no app store needed |
| 🔒 **100% Private** | All data stays on your device. No accounts, no servers, no tracking |

---

## 📋 Prerequisites

- **Node.js** (v18 or higher recommended)
- **npm** (comes with Node.js)
- **API Key** — one of the following:
  - 🟢 **Google Gemini** (recommended, free tier) → [Get key at aistudio.google.com](https://aistudio.google.com/apikey)
  - 🔵 **OpenAI** → [Get key at platform.openai.com](https://platform.openai.com/api-keys)

---

## 🚀 Getting Started

### 1. Clone or Download the Project

```bash
git clone <your-repo-url>
cd all-in-one
```

Or simply open the `all-in-one` folder if you already have it.

### 2. Install Dependencies

```bash
npm install
```

### 3. Start the Development Server

```bash
npm run dev
```

The app will start at **http://localhost:5173/**

### 4. Open in Browser

Open [http://localhost:5173](http://localhost:5173) in your browser. For the best experience, use **Chrome** or **Edge** on your phone.

---

## 📱 Install on Your Phone (PWA)

LifePilot is a **Progressive Web App** — you can install it on your phone for a native app experience:

### Android (Chrome)
1. Open `http://<your-computer-ip>:5173` in Chrome on your phone
2. Tap the **⋮ menu** → **"Install app"** or **"Add to Home Screen"**
3. LifePilot will appear as an app on your home screen

### iPhone (Safari)
1. Open the URL in Safari
2. Tap the **Share** button → **"Add to Home Screen"**

> **Tip:** To access the app on your phone from your computer's dev server, start with:
> ```bash
> npm run dev -- --host
> ```
> Then open `http://<your-computer-ip>:5173` on your phone (both devices must be on the same Wi-Fi).

---

## 🛠️ How to Use

### Step 1: Complete the Setup Wizard

When you first open the app, you'll go through a **7-step setup wizard**:

| Step | What You Enter |
|------|---------------|
| 1. **About You** | Name, city, age |
| 2. **Daily Schedule** | Wake time, sleep time, work hours |
| 3. **Fitness Goals** | Goal (lose weight / gain muscle / maintain / endurance), current & target weight |
| 4. **Diet Preferences** | Diet type (veg / non-veg / vegan / eggetarian), calorie budget, allergies |
| 5. **Meal Times** | Breakfast, lunch, snack, dinner times |
| 6. **Workout Plan** | Workout time, days (Mon–Sun), type (gym / home / yoga / running / mixed) |
| 7. **AI Connection** | Choose Google Gemini or OpenAI, paste your API key |

### Step 2: Explore the Dashboard

After setup, you land on the **Dashboard** showing:
- 👋 Personalized greeting
- ⏰ **Next reminder** with countdown
- 🔥 **Calorie tracker** (consumed vs budget)
- 💧 **Water tracker** (tap +/− to log glasses)
- 🍽️ Quick links to **Meal Plan** and **Workout**
- 📅 **Today's Timeline** — your full daily schedule

### Step 3: Generate Your Meal Plan

1. Go to the **Meals** tab
2. Tap **"Generate"** — the AI creates a full-day meal plan
3. Each meal shows: name, calories, macros (protein/carbs/fat), recipe, and where to buy
4. Use the buttons:
   - ✅ **Done** — mark a meal as completed (adds calories to your daily total)
   - 📍 **Find Nearby** — uses GPS to suggest restaurants/stores near you
   - ⏭️ **Skip** — skips the meal and the AI redistributes remaining calories

### Step 4: Generate Your Workout

1. Go to the **Workout** tab
2. Tap **"Generate"** — the AI creates today's workout
3. Check off exercises as you complete them
4. If you need to skip:
   - Tap **"Skip Today"**
   - Select a reason (tired, sick, no time, injury)
   - The AI suggests an **alternative plan** and adjusts tomorrow's workout

### Step 5: Chat with LifePilot AI

On the Dashboard, tap the **💬 chat icon** (top right) to ask the AI anything:
- *"What should I eat after a workout?"*
- *"How many calories does a banana have?"*
- *"Suggest a 15-minute home workout"*
- *"I'm craving pizza, how can I fit it in my diet?"*

### Step 6: Customize in Settings

Go to **Settings** to:
- ✏️ Edit your profile, schedule, or diet preferences
- 🔑 Change your API key or switch providers
- 🔔 Enable push notifications
- 🗑️ Reset all data and start fresh

---

## 🔔 Notifications

LifePilot sends **browser push notifications** at your scheduled times:

| Time | Notification |
|------|-------------|
| Wake time | 🌅 Good Morning! |
| Breakfast | 🥣 Breakfast Time! |
| Work start | 💼 Work/Study Time |
| Lunch | 🍽️ Lunch Time! |
| Snack | 🍎 Snack Time! |
| Workout | 💪 Workout Time! |
| Dinner | 🍲 Dinner Time! |
| Sleep | 🌙 Bedtime! |

> **Note:** You must allow notifications when prompted. On mobile, the app must be open (or installed as PWA) to receive notifications.

---

## 🗂️ Project Structure

```
all-in-one/
├── public/
│   └── favicon.svg          # App icon
├── src/
│   ├── main.jsx             # React entry point
│   ├── App.jsx              # Routing & navigation
│   ├── index.css            # Design system & global styles
│   ├── pages/
│   │   ├── Welcome.jsx      # Landing page
│   │   ├── Setup.jsx        # 7-step onboarding wizard
│   │   ├── Dashboard.jsx    # Main dashboard
│   │   ├── Meals.jsx        # Meal planning & food search
│   │   ├── Workout.jsx      # Workout generation & tracking
│   │   └── Settings.jsx     # App settings
│   └── services/
│       ├── llm.js           # Gemini & OpenAI API client
│       ├── prompts.js       # AI prompt templates
│       ├── storage.js       # localStorage data layer
│       ├── location.js      # GPS & reverse geocoding
│       └── scheduler.js     # Reminder system
├── index.html               # HTML entry with PWA meta tags
├── vite.config.js           # Vite + PWA plugin config
└── package.json             # Dependencies & scripts
```

---

## 📦 Available Scripts

| Command | Description |
|---------|-------------|
| `npm install` | Install all dependencies |
| `npm run dev` | Start development server at `localhost:5173` |
| `npm run dev -- --host` | Start dev server accessible on your local network (for phone testing) |
| `npm run build` | Build for production (outputs to `dist/`) |
| `npm run preview` | Preview the production build locally |

---

## 🔑 API Key Guide

### Google Gemini (Recommended — Free)

1. Go to [aistudio.google.com/apikey](https://aistudio.google.com/apikey)
2. Sign in with your Google account
3. Click **"Create API Key"**
4. Copy the key and paste it in the app's setup wizard (Step 7) or Settings → AI Connection

### OpenAI

1. Go to [platform.openai.com/api-keys](https://platform.openai.com/api-keys)
2. Sign in or create an account
3. Click **"Create new secret key"**
4. Copy the key and paste it in the app
5. Note: OpenAI requires a paid account with credits

> 🔒 **Privacy:** Your API key is stored **only in your browser's localStorage**. It is never sent to any server except directly to Google/OpenAI when generating AI responses.

---

## 🛡️ Privacy & Data

- **No accounts** — no sign-up, no login
- **No backend** — everything runs in your browser
- **No tracking** — no analytics, no cookies
- **Local storage only** — all your data (profile, plans, logs) is stored in your browser's localStorage
- **Direct API calls** — your API key talks directly to Google/OpenAI, never through a middleman

To delete all your data: **Settings → Reset All Data**

---

## 🤝 Contributing

Feel free to fork, modify, and improve! Some ideas:

- [ ] Add weekly/monthly progress reports
- [ ] Integrate real Zomato/Swiggy APIs for restaurant data
- [ ] Add a habit tracker
- [ ] Support more LLM providers (Claude, Llama, etc.)
- [ ] Add data export/import (JSON backup)

---

## 📄 License

This project is open source. Use it however you like!

---

<p align="center">
  Built with ❤️ using React + Vite + AI
</p>
