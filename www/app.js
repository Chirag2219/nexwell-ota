/* ==========================================================================
   NexWell — Main Application Controller
   Developer: Chirago0o | https://lanceroms.patientpenguin1.chatgpt.site
   ========================================================================== */

(function () {
  const {
    openDB,
    savePhoto,
    getAllPhotos,
    deletePhoto,
    syncToCloud,
    loadState,
    saveState,
    compressImageFile
  } = window.NexWellDB;

  const {
    getTodayKey,
    getSmartWeather,
    fetchWeatherByCity,
    fetchDailyQuote,
    generateDailyDietPlan,
    searchCookbookRecipes,
    playWaterChime,
    playAlarmTone,
    scanBluetoothDevice,
    SpatialAudioPlayer
  } = window.NexWellServices;

  const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const WEEKDAY_NAMES = {
    Mon: "Monday", Tue: "Tuesday", Wed: "Wednesday", Thu: "Thursday",
    Fri: "Friday", Sat: "Saturday", Sun: "Sunday"
  };

  function getCurrentWeekdayShort() {
    return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][new Date().getDay()];
  }

  const TODAY = getTodayKey();

  const DEFAULT_STATE = {
    theme: "dark",
    activeTab: "home",
    profile: {
      username: "Alex Rivera",
      email: "alex@nexwell.app",
      age: 26,
      gender: "male",
      city: "",
      bio: "O+ · Focused on strength, hydration & consistency.",
      avatarDataUrl: "",
      weightKg: 70,
      targetWeightKg: 68,
      heightCm: 174,
      goal: "maintain",
      dietPreference: "balanced",
      activityLevel: "moderate",
      waterGoalMl: 2500
    },
    hydration: {
      enabled: true,
      intervalMinutes: 30,
      secondsRemaining: 30 * 60,
      todayMl: 750,
      date: TODAY
    },
    devices: [
      { id: "dev_watch", name: "NexWatch Ultra 2", type: "Watch", connected: true, battery: 86, metric: "72 bpm · 6,420 steps" },
      { id: "dev_hp", name: "Studio ANC Headphones", type: "Headphones", connected: true, battery: 91, metric: "Spatial Audio" },
      { id: "dev_tws", name: "PulsePods TWS Pro", type: "TWS", connected: true, battery: 78, metric: "L 78% · R 80%" }
    ],
    alarms: [
      { id: "al_1", time: "06:30", label: "Morning Workout & Hydration", tone: "Crystal Pulse", days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], enabled: true, lastTriggeredDate: "" },
      { id: "al_2", time: "22:30", label: "Sleep Recovery Wind-Down", tone: "Zen Chime", days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], enabled: true, lastTriggeredDate: "" }
    ],
    workoutCheckins: {}, // { "YYYY-MM-DD": true }
    weeklyPlan: {
      Mon: { isRest: false, focus: "Push Day (Chest, Shoulders, Triceps)", exercises: [
        { id: "e1", name: "Incline Dumbbell Press", target: "4 × 10", category: "Strength" },
        { id: "e2", name: "Overhead Shoulder Press", target: "3 × 12", category: "Strength" }
      ]},
      Tue: { isRest: false, focus: "Pull Day (Back & Biceps)", exercises: [
        { id: "e4", name: "Lat Pulldown / Pull-Ups", target: "4 × 10", category: "Strength" },
        { id: "e5", name: "Seated Cable Row", target: "4 × 12", category: "Strength" }
      ]},
      Wed: { isRest: false, focus: "Cardio, Core & Mobility", exercises: [
        { id: "e7", name: "Zone 2 Treadmill / Run", target: "30 min", category: "Cardio" },
        { id: "e8", name: "Hanging Leg Raises", target: "3 × 15", category: "Core" }
      ]},
      Thu: { isRest: false, focus: "Legs & Glutes Power", exercises: [
        { id: "e9", name: "Barbell Back Squat", target: "4 × 8", category: "Strength" },
        { id: "e10", name: "Romanian Deadlift", target: "3 × 10", category: "Strength" }
      ]},
      Fri: { isRest: false, focus: "Upper Body Hypertrophy", exercises: [
        { id: "e12", name: "Dumbbell Bench Press", target: "4 × 10", category: "Strength" },
        { id: "e14", name: "Lateral Raises", target: "4 × 15", category: "Strength" }
      ]},
      Sat: { isRest: false, focus: "HIIT Conditioning & Stretch", exercises: [
        { id: "e15", name: "Cycling Intervals", target: "20 min", category: "HIIT" },
        { id: "e16", name: "Full-Body Mobility", target: "15 min", category: "Mobility" }
      ]},
      Sun: { isRest: true, focus: "Active Rest & Recovery Day", exercises: [] }
    },
    completedTodayExercises: { date: TODAY, ids: [] },
    emergency: {
      contactName: "Emergency Contact",
      contactPhone: "",
      policeNumber: "112",
      ambulanceNumber: "108",
      lockBarEnabled: true
    },
    quote: null,
    weather: null,
    dietPlan: null,
    cloud: {
      autoSync: true,
      googleEmail: "",
      lastSyncedAt: ""
    },
    language: "en"
  };

  let state = loadState(DEFAULT_STATE);
  let photosCache = [];
  let calendarCursor = new Date(TODAY + "T00:00:00");
  let selectedBuilderDay = getCurrentWeekdayShort();
  let activeAlertContext = null;
  let activeEditContext = null;
  let lastRecipes = [];
  const player = new SpatialAudioPlayer();

  if (state.hydration.date !== TODAY) {
    state.hydration.date = TODAY;
    state.hydration.todayMl = 0;
    state.hydration.secondsRemaining = state.hydration.intervalMinutes * 60;
    saveState(state);
  }
  if (!state.completedTodayExercises || state.completedTodayExercises.date !== TODAY) {
    state.completedTodayExercises = { date: TODAY, ids: [] };
    saveState(state);
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showToast(title, message, tone = "cyan") {
    const stack = document.getElementById("toastStack");
    const item = document.createElement("div");
    item.className = "toast-item";
    item.style.borderColor = tone === "mint" ? "var(--accent-mint)" : tone === "rose" ? "var(--accent-rose)" : "var(--accent-cyan)";
    item.innerHTML = `
      <div>
        <div style="font-weight:700; font-size:0.9rem;">${escapeHtml(title)}</div>
        <div class="xs muted" style="margin-top:2px;">${escapeHtml(message)}</div>
      </div>
      <button type="button" class="btn btn-glass btn-sm" style="padding:2px 8px;">✕</button>
    `;
    item.querySelector("button").addEventListener("click", () => item.remove());
    stack.appendChild(item);
    setTimeout(() => item.remove(), 4200);
  }

  function sendDesktopNotification(title, body) {
    if (window.NexWellAndroid?.showNotification) {
      try { window.NexWellAndroid.showNotification(title, body); } catch (_) {}
    }
    if ("Notification" in window && Notification.permission === "granted") {
      try { new Notification(title, { body, icon: "assets/nexwell-icon.jpg" }); } catch (_) {}
    }
  }

  // ---- Theme ----
  function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute("data-theme", theme);
    document.getElementById("themeIcon").textContent = theme === "dark" ? "☀️" : "🌙";
    document.getElementById("themeLabel").textContent = theme === "dark" ? "Light" : "Dark";
    saveState(state);
  }

  // ---- 5 Bottom Tabs ----
  function switchTab(tabName) {
    const valid = ["home", "workouts", "diet", "photos", "settings"];
    const target = valid.includes(tabName) ? tabName : "home";
    state.activeTab = target;
    saveState(state);
    document.querySelectorAll(".nav-tab-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === target);
    });
    document.querySelectorAll(".tab-panel").forEach((panel) => {
      panel.classList.toggle("active", panel.id === "tab-" + target);
    });
  }

  // ---- Edit Modal ----
  function openEditModal(title, fieldsHtml, onSubmit) {
    activeEditContext = onSubmit;
    document.getElementById("editModalTitle").textContent = title;
    document.getElementById("editModalFields").innerHTML = fieldsHtml;
    document.getElementById("editModal").classList.add("open");
  }
  function closeEditModal() {
    document.getElementById("editModal").classList.remove("open");
    activeEditContext = null;
  }

  // ---- Google Sign-In & Drive Sync (No Client ID / Webhook) ----
  function buildBackupPayload() {
    return {
      app: "NexWell",
      exportedAt: new Date().toISOString(),
      googleAccount: state.cloud.googleEmail || state.profile.email || "",
      profile: state.profile,
      workoutCheckins: state.workoutCheckins,
      weeklyPlan: state.weeklyPlan,
      emergency: state.emergency,
      photos: photosCache
    };
  }

  async function syncBackupNow(reason = "Cloud backup") {
    const payload = buildBackupPayload();
    const res = await syncToCloud(payload, "");
    state.cloud.lastSyncedAt = res.syncedAt;
    saveState(state);
    renderSettingsSyncUI();
    return reason;
  }

  function renderSettingsSyncUI() {
    const badge = document.getElementById("googleSyncBadge");
    const acct = document.getElementById("googleAccountLabel");
    const last = document.getElementById("driveLastSyncLabel");
    document.getElementById("googleEmailInput").value = state.cloud.googleEmail || "";
    document.getElementById("autoCloudSyncToggle").checked = Boolean(state.cloud.autoSync);

    if (state.cloud.googleEmail) {
      badge.textContent = "Signed In";
      badge.className = "badge badge-mint";
      acct.textContent = `Google Account: ${state.cloud.googleEmail}`;
    } else {
      badge.textContent = "Not Signed In";
      badge.className = "badge";
      acct.textContent = "Sign in with your Google Account to sync backups to Google Drive";
    }
    last.textContent = state.cloud.lastSyncedAt
      ? `Last sync: ${new Date(state.cloud.lastSyncedAt).toLocaleString()}`
      : "Last sync: Ready";
  }

  window._onAndroidGooglePicked = async (email) => {
    state.cloud.googleEmail = email;
    if (!state.profile.email) state.profile.email = email;
    saveState(state);
    renderProfileUI();
    renderSettingsSyncUI();
    await syncBackupNow("Google sign-in");
    showToast("Google Signed In ✓", `Signed in as ${email}`, "mint");
  };

  window._onAndroidDriveSaved = async (ok) => {
    if (ok) {
      state.cloud.lastSyncedAt = new Date().toISOString();
      saveState(state);
      renderSettingsSyncUI();
      showToast("Saved to Google Drive ☁️", "Backup file saved cleanly.", "mint");
    }
  };

  // ---- Profile UI ----
  function renderProfileUI() {
    const p = state.profile;
    const hour = new Date().getHours();
    const greet = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
    document.getElementById("headerGreeting").textContent = `${greet}, ${p.username}`;
    document.getElementById("profileNameHeading").textContent = p.username;
    document.getElementById("profileBioSub").textContent = p.bio || "";

    const initials = (p.username || "N").trim().charAt(0).toUpperCase();
    const profWrap = document.getElementById("profileAvatarPreview");
    if (p.avatarDataUrl) {
      profWrap.innerHTML = `<img src="${p.avatarDataUrl}" alt="Profile" style="width:100%;height:100%;border-radius:20px;object-fit:cover;" />`;
    } else {
      profWrap.textContent = initials;
    }

    document.getElementById("profUsernameInput").value = p.username;
    document.getElementById("profEmailInput").value = p.email || "";
    document.getElementById("profAgeInput").value = p.age || 26;
    document.getElementById("profGenderSelect").value = p.gender || "male";
    document.getElementById("profCityInput").value = p.city || "";
    document.getElementById("profWaterGoalInput").value = p.waterGoalMl || 2500;
    document.getElementById("profBioInput").value = p.bio || "";

    document.getElementById("bodyWeightInput").value = p.weightKg;
    document.getElementById("bodyTargetWeightInput").value = p.targetWeightKg;
    document.getElementById("bodyHeightInput").value = p.heightCm;
    document.getElementById("bodyGoalSelect").value = p.goal;
    document.getElementById("dietPrefSelect").value = p.dietPreference;
    document.getElementById("activityLevelSelect").value = p.activityLevel;
  }

  // ---- Weather & Quote ----
  function renderWeatherUI() {
    const w = state.weather;
    if (!w) return;
    document.getElementById("hdrWeatherIcon").textContent = w.icon;
    document.getElementById("hdrWeatherTemp").textContent = `${w.temp}°C`;
    document.getElementById("headerWeatherBtn").title = `${w.city}: ${w.condition}, feels like ${w.feelsLike}°C`;
  }

  async function refreshWeather(cityOverride) {
    const w = cityOverride
      ? await fetchWeatherByCity(cityOverride).catch(() => getSmartWeather(cityOverride))
      : await getSmartWeather(state.profile.city);
    state.weather = w;
    saveState(state);
    renderWeatherUI();
  }

  async function ensureDailyQuote(force = false) {
    if (!force && state.quote && state.quote.date === TODAY && state.quote.text) {
      document.getElementById("dailyQuoteText").textContent = state.quote.text;
      return;
    }
    state.quote = await fetchDailyQuote();
    saveState(state);
    document.getElementById("dailyQuoteText").textContent = state.quote.text;
  }

  // ---- Hydration ----
  function formatMMSS(totalSec) {
    const s = Math.max(0, Math.floor(totalSec));
    return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  }

  function renderHydrationUI() {
    const goal = Number(state.profile.waterGoalMl) || 2500;
    const ml = state.hydration.todayMl || 0;
    const pct = Math.min(1, ml / goal);
    document.getElementById("waterRingProgress").style.strokeDashoffset = String(314.16 * (1 - pct));
    document.getElementById("waterMlText").textContent = `${ml} ml`;
    document.getElementById("waterGoalSub").textContent = `of ${goal} ml`;

    const cd = state.hydration.enabled ? formatMMSS(state.hydration.secondsRemaining) : "Paused";
    document.getElementById("hdrWaterCountdown").textContent = cd;
    document.getElementById("waterReminderToggle").checked = Boolean(state.hydration.enabled);
  }

  function logWater(amountMl) {
    state.hydration.todayMl = (state.hydration.todayMl || 0) + amountMl;
    state.hydration.secondsRemaining = (state.hydration.intervalMinutes || 30) * 60;
    saveState(state);
    renderHydrationUI();
    showToast("Hydration Logged 💧", `+${amountMl} ml added (${state.hydration.todayMl} ml today).`, "mint");
  }

  function triggerWaterPrompt() {
    playWaterChime();
    sendDesktopNotification("NexWell Water Reminder 💧", "Time to drink 250ml of water!");
    openAlertModal({
      type: "water",
      badge: "💧 30-Min Water Reminder",
      title: `Hey ${state.profile.username}, Drink Water!`,
      body: `Have a glass of water (250ml) to reach your ${state.profile.waterGoalMl}ml goal.`,
      primaryText: "💧 Log 250ml & Reset"
    });
  }

  function openAlertModal(ctx) {
    activeAlertContext = ctx;
    document.getElementById("alertModalBadge").textContent = ctx.badge;
    document.getElementById("alertModalTitle").textContent = ctx.title;
    document.getElementById("alertModalBody").textContent = ctx.body;
    document.getElementById("alertModalPrimaryBtn").textContent = ctx.primaryText;
    document.getElementById("alertModal").classList.add("open");
  }

  // ---- Devices ----
  function getDeviceEmoji(type) {
    return { Watch: "⌚", Headphones: "🎧", TWS: "🎵", "Smart Ring": "💍", "Smart Scale": "⚖️" }[type] || "📡";
  }

  function renderDevicesUI() {
    const mgList = document.getElementById("devicesManageList");
    if (!state.devices.length) {
      mgList.innerHTML = `<div class="muted small">No devices added yet.</div>`;
      return;
    }
    mgList.innerHTML = state.devices.map((d) => `
      <div class="list-row" data-id="${escapeHtml(d.id)}">
        <div class="flex-row">
          <span style="font-size:1.4rem;">${getDeviceEmoji(d.type)}</span>
          <div>
            <div style="font-weight:700;">${escapeHtml(d.name)} <span class="badge">${escapeHtml(d.type)}</span></div>
            <div class="xs muted">${escapeHtml(d.metric || "Ready")} · 🔋 ${d.battery}% · <strong>${d.connected ? "Connected" : "Offline"}</strong></div>
          </div>
        </div>
        <div class="flex-row">
          <button type="button" class="btn btn-glass btn-sm" data-action="toggle-dev">${d.connected ? "Disconnect" : "Connect"}</button>
          <button type="button" class="btn btn-glass btn-sm" data-action="edit-dev">✏️ Edit</button>
          <button type="button" class="btn btn-danger btn-sm" data-action="del-dev">✕</button>
        </div>
      </div>
    `).join("");
  }

  // ---- Alarms ----
  function renderAlarmsUI() {
    const list = document.getElementById("alarmsList");
    if (!state.alarms.length) {
      list.innerHTML = `<div class="muted small">No alarms set yet.</div>`;
      return;
    }
    list.innerHTML = state.alarms.map((a) => `
      <div class="list-row" data-id="${escapeHtml(a.id)}">
        <div>
          <div style="font-size:1.15rem; font-weight:800;">${escapeHtml(a.time)} <span class="badge badge-cyan">${escapeHtml(a.tone)}</span></div>
          <div class="small" style="font-weight:600;">${escapeHtml(a.label)}</div>
          <div class="xs muted">${(a.days || []).join(" · ") || "One-time"}</div>
        </div>
        <div class="flex-row">
          <button type="button" class="btn btn-glass btn-sm" data-action="preview-alarm">🔊</button>
          <button type="button" class="btn btn-glass btn-sm" data-action="edit-alarm">✏️</button>
          <label class="ios-switch"><input type="checkbox" data-action="toggle-alarm" ${a.enabled ? "checked" : ""} /><span class="ios-slider"></span></label>
          <button type="button" class="btn btn-danger btn-sm" data-action="del-alarm">✕</button>
        </div>
      </div>
    `).join("");
  }

  // ---- Workout Check-In Highlighter Calendar (No Past Log Form, No Gyms) ----
  function renderCheckinCalendar() {
    const year = calendarCursor.getFullYear();
    const month = calendarCursor.getMonth();
    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    document.getElementById("calMonthLabel").textContent = `${monthNames[month]} ${year}`;

    const totalChecked = Object.values(state.workoutCheckins || {}).filter(Boolean).length;
    document.getElementById("checkinCountBadge").textContent = `${totalChecked} Days Checked`;

    const firstDayIdx = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const grid = document.getElementById("calendarDaysGrid");

    let html = "";
    for (let i = 0; i < firstDayIdx; i++) html += `<div class="cal-day empty"></div>`;
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      const checkedIn = Boolean(state.workoutCheckins?.[dateStr]);
      html += `
        <button type="button" class="cal-day ${dateStr === TODAY ? "today" : ""} ${checkedIn ? "checked-in" : ""}" data-checkin-date="${dateStr}">
          <span>${d}</span>
          ${checkedIn ? `<span style="font-size:0.65rem;">✓</span>` : ""}
        </button>
      `;
    }
    grid.innerHTML = html;
  }

  // ---- Weekly Workout Plan ----
  function renderWeeklyBuilder() {
    const tabsWrap = document.getElementById("weekDayTabs");
    tabsWrap.innerHTML = WEEKDAYS.map((day) => {
      const plan = state.weeklyPlan[day];
      return `
        <button type="button" class="day-pill ${day === selectedBuilderDay ? "active" : ""} ${plan.isRest ? "rest-day" : ""}" data-day="${day}">
          ${day} ${plan.isRest ? "🛌 Rest" : `(${plan.exercises.length})`}
        </button>
      `;
    }).join("");

    const dayPlan = state.weeklyPlan[selectedBuilderDay];
    document.getElementById("builderDayTitle").textContent = WEEKDAY_NAMES[selectedBuilderDay];
    document.getElementById("dayRestToggle").checked = Boolean(dayPlan.isRest);
    document.getElementById("dayFocusInput").value = dayPlan.focus || "";

    const list = document.getElementById("dayWorkoutList");
    const doneIds = state.completedTodayExercises?.ids || [];

    if (dayPlan.isRest) {
      list.innerHTML = `<div class="glass-subcard" style="text-align:center; padding:24px;">🛌 <strong>${WEEKDAY_NAMES[selectedBuilderDay]}</strong> is marked as a Rest Day.</div>`;
      return;
    }
    if (!dayPlan.exercises.length) {
      list.innerHTML = `<div class="glass-subcard muted small">No exercises yet for ${WEEKDAY_NAMES[selectedBuilderDay]}.</div>`;
      return;
    }
    list.innerHTML = dayPlan.exercises.map((ex) => {
      const checked = doneIds.includes(ex.id);
      return `
        <div class="list-row" data-id="${escapeHtml(ex.id)}">
          <label class="flex-row" style="cursor:pointer;">
            <input type="checkbox" data-action="toggle-ex" ${checked ? "checked" : ""} />
            <div>
              <div style="font-weight:700; ${checked ? "text-decoration:line-through; opacity:0.6;" : ""}">${escapeHtml(ex.name)}</div>
              <div class="xs muted">${escapeHtml(ex.target)} · <span class="badge badge-cyan">${escapeHtml(ex.category)}</span></div>
            </div>
          </label>
          <div class="flex-row">
            <button type="button" class="btn btn-glass btn-sm" data-action="edit-ex">✏️ Edit</button>
            <button type="button" class="btn btn-danger btn-sm" data-action="del-ex">Remove</button>
          </div>
        </div>
      `;
    }).join("");
  }

  // ---- Diet Plan & Cookbook ----
  async function ensureDailyDiet(force = false) {
    if (!force && state.dietPlan && state.dietPlan.date === TODAY) {
      renderDietUI();
      return;
    }
    document.getElementById("dietSyncDateBadge").textContent = "Updating...";
    state.dietPlan = await generateDailyDietPlan(state.profile);
    saveState(state);
    renderDietUI();
  }

  function getBmiCategory(bmi) {
    if (bmi < 18.5) return { label: "Underweight", cls: "badge-cyan" };
    if (bmi < 25) return { label: "Healthy Range", cls: "badge-mint" };
    if (bmi < 30) return { label: "Overweight", cls: "badge-amber" };
    return { label: "Obese Range", cls: "badge-rose" };
  }

  function renderDietUI() {
    const plan = state.dietPlan;
    const p = state.profile;
    const bmi = Number((p.weightKg / Math.pow(p.heightCm / 100, 2)).toFixed(1));
    const cat = getBmiCategory(bmi);

    const bmiBadge = document.getElementById("bmiCategoryBadge");
    bmiBadge.textContent = `${cat.label} (${bmi})`;
    bmiBadge.className = `badge ${cat.cls}`;
    document.getElementById("dietBmiValue").textContent = String(bmi);

    if (!plan) return;
    document.getElementById("dietKcalValue").textContent = `${plan.targetCalories} kcal`;
    document.getElementById("dietMacroValue").textContent = `${plan.macros.protein}g / ${plan.macros.carbs}g / ${plan.macros.fats}g`;
    document.getElementById("dietSyncDateBadge").textContent = `Updated ${plan.date}`;
    document.getElementById("dietSourceSummary").textContent = `${plan.syncSource} · BMI ${bmi} (${p.goal})`;

    document.getElementById("doctorConsensusBox").innerHTML = `
      <div style="font-weight:700; margin-bottom:4px;">🩺 Doctor & Health App Consensus</div>
      ${plan.doctorNotes.map((n) => `<div class="xs muted" style="margin-top:3px;">• ${escapeHtml(n)}</div>`).join("")}
    `;

    document.getElementById("dietMealsGrid").innerHTML = plan.meals.map((m) => `
      <div class="meal-card">
        <div class="flex-between">
          <span class="badge badge-cyan">${escapeHtml(m.slotLabel)}</span>
          <span class="xs" style="font-weight:700;">${m.kcal} kcal · ${escapeHtml(m.protein)} P</span>
        </div>
        <div style="font-weight:700;">${escapeHtml(m.title)}</div>
        <div class="xs muted">${escapeHtml(m.foods)}</div>
      </div>
    `).join("");
  }

  function renderCookbookResults(recipes) {
    lastRecipes = recipes;
    const grid = document.getElementById("cookbookResultsGrid");
    if (!recipes.length) {
      grid.innerHTML = `<div class="glass-subcard muted small" style="grid-column:1/-1;">No matching recipes found. Try another keyword like chicken, oats, salad, or salmon.</div>`;
      return;
    }
    grid.innerHTML = recipes.map((r, idx) => `
      <div class="meal-card" data-recipe-idx="${idx}">
        <img src="${escapeHtml(r.thumb)}" alt="${escapeHtml(r.name)}" class="meal-thumb" loading="lazy" />
        <div class="flex-between">
          <span class="badge badge-mint">${escapeHtml(r.category)}</span>
          <span class="xs muted">${escapeHtml(r.area)}</span>
        </div>
        <div style="font-weight:700;">${escapeHtml(r.name)}</div>
        <button type="button" class="btn btn-primary btn-sm" data-action="open-recipe">📖 View Recipe & Cook</button>
      </div>
    `).join("");
  }

  // ---- Photos ----
  async function loadAndRenderPhotos() {
    try { photosCache = await getAllPhotos(); } catch (_) { photosCache = []; }
    renderPhotosUI();
  }

  function renderPhotosUI() {
    const filterDate = document.getElementById("photoFilterDate").value;
    const filtered = filterDate ? photosCache.filter((p) => p.date === filterDate) : photosCache;
    document.getElementById("photoCountBadge").textContent = String(photosCache.length);

    const grid = document.getElementById("photoVaultGrid");
    if (!filtered.length) {
      grid.innerHTML = `<div class="glass-subcard muted small" style="grid-column:1/-1;">No photos yet. Upload daily progress or meal photos on the left.</div>`;
      return;
    }
    grid.innerHTML = filtered.map((p) => `
      <div class="photo-tile" data-id="${escapeHtml(p.id)}">
        <img src="${p.dataUrl}" alt="${escapeHtml(p.category)}" />
        <div class="photo-tile-body">
          <div class="flex-between">
            <span class="badge badge-cyan">${escapeHtml(p.date)}</span>
            <span class="badge badge-mint">${escapeHtml(p.category)}</span>
          </div>
          <div class="xs muted">${escapeHtml(p.note || "Daily check-in")}</div>
          <button type="button" class="btn btn-danger btn-sm mt-1" data-action="del-photo">Delete</button>
        </div>
      </div>
    `).join("");
  }

  // ---- Music Player UI ----
  function renderMusicUI(status) {
    const st = status || player.getStatus();
    const trk = st.track;
    const dict = window.NexWellI18n?.getDict(state.language) || {};
    document.getElementById("trackCountBadge").textContent = String(player.tracks.length);
    if (trk) {
      document.getElementById("musicTrackTitle").textContent = trk.title;
      document.getElementById("musicTrackArtist").textContent = `${trk.artist} · ${trk.sourceType}`;
      document.getElementById("islandMusicLabel").textContent = st.isPlaying ? trk.title.slice(0, 12) : "Player";
    } else {
      document.getElementById("musicTrackTitle").textContent = "No Song Loaded";
      document.getElementById("musicTrackArtist").textContent = dict.no_songs || "Tap Folder or Songs to load offline music";
      document.getElementById("islandMusicLabel").textContent = "Player";
    }
    document.getElementById("musicDisc").classList.toggle("playing", st.isPlaying);
    document.getElementById("musicShuffleBtn").classList.toggle("active-toggle", st.shuffle);
    document.getElementById("musicTimeCur").textContent = formatMMSS(st.currentTime);
    document.getElementById("musicTimeDur").textContent = formatMMSS(st.duration);
    document.getElementById("musicSeekRange").value = st.duration > 0 ? String(Math.round((st.currentTime / st.duration) * 100)) : "0";

    const listEl = document.getElementById("musicPlaylist");
    if (!player.tracks.length) {
      listEl.innerHTML = `<div class="glass-subcard xs muted">${escapeHtml(dict.no_songs || "No songs loaded yet.")}</div>`;
      return;
    }
    listEl.innerHTML = player.tracks.map((t, idx) => `
      <div class="list-row" data-index="${idx}" style="padding:8px 10px; ${idx === st.index ? "border-color:var(--accent-cyan);" : ""}">
        <div style="min-width:0; flex:1;">
          <div style="font-weight:700; font-size:0.84rem; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
            ${idx === st.index && st.isPlaying ? "🔊 " : ""}${escapeHtml(t.title)}
          </div>
          <div class="xs muted">${escapeHtml(t.sourceType)}</div>
        </div>
        <button type="button" class="btn btn-glass btn-sm" data-action="play-track">${idx === st.index && st.isPlaying ? "Playing" : "▶"}</button>
      </div>
    `).join("");
  }

  function startMusicVisualizer() {
    const canvas = document.getElementById("musicVisualizer");
    const ctx = canvas.getContext("2d");
    const draw = () => {
      requestAnimationFrame(draw);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const bars = 28;
      const barW = canvas.width / bars;
      let data = null;
      if (player.analyser && player.isPlaying) {
        data = new Uint8Array(player.analyser.frequencyBinCount);
        player.analyser.getByteFrequencyData(data);
      }
      for (let i = 0; i < bars; i++) {
        const val = data ? (data[i % data.length] / 255) : (player.isPlaying ? (0.25 + 0.35 * Math.abs(Math.sin(Date.now() / 220 + i))) : 0.12);
        const h = Math.max(5, val * (canvas.height - 8));
        const grad = ctx.createLinearGradient(0, canvas.height, 0, 0);
        grad.addColorStop(0, "#06d6f2");
        grad.addColorStop(1, "#1ef2a3");
        ctx.fillStyle = grad;
        ctx.fillRect(i * barW + 2, canvas.height - h, barW - 4, h);
      }
    };
    draw();
  }

  // ---- Emergency SOS ----
  function renderEmergencySettingsUI() {
    const em = state.emergency;
    document.getElementById("sosContactNameInput").value = em.contactName || "";
    document.getElementById("sosContactPhoneInput").value = em.contactPhone || "";
    document.getElementById("sosPoliceInput").value = em.policeNumber || "112";
    document.getElementById("sosAmbulanceInput").value = em.ambulanceNumber || "108";
    document.getElementById("sosLockBarToggle").checked = Boolean(em.lockBarEnabled);

    if (window.NexWellAndroid?.updateLockScreenSosBar) {
      try {
        window.NexWellAndroid.updateLockScreenSosBar(
          Boolean(em.lockBarEnabled),
          em.contactName || "Emergency",
          em.contactPhone || "",
          em.policeNumber || "112",
          em.ambulanceNumber || "108"
        );
      } catch (_) {}
    }
  }

  function directDialSim1(phoneNumber) {
    const clean = (phoneNumber || "").trim();
    if (!clean) {
      showToast("No Number Set", "Add an emergency phone number in Settings.", "rose");
      return;
    }
    if (window.NexWellAndroid?.callSim1) {
      window.NexWellAndroid.callSim1(clean);
    } else {
      window.location.href = `tel:${clean}`;
    }
  }

  function launchSosLockMode() {
    const em = state.emergency;
    document.getElementById("sosPatientName").textContent = state.profile.username;
    document.getElementById("sosPatientBio").textContent = state.profile.bio || "Check medical details";
    document.getElementById("sosContactDisplay").textContent = em.contactPhone
      ? `${em.contactName} (${em.contactPhone})`
      : "No contact set (configure in Settings)";
    document.getElementById("sosLockOverlay").classList.add("open");

    const locEl = document.getElementById("sosLocationDisplay");
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude.toFixed(5);
          const lon = pos.coords.longitude.toFixed(5);
          locEl.textContent = `Live GPS: ${lat}, ${lon}`;
          state._lastSosMapLink = `https://maps.google.com/?q=${lat},${lon}`;
        },
        () => { locEl.textContent = "GPS unavailable—enable Location permission"; },
        { timeout: 6000 }
      );
    }
  }

  // ---- Background 1-Sec Ticker ----
  function startBackgroundTicker() {
    setInterval(() => {
      if (state.hydration.enabled) {
        state.hydration.secondsRemaining -= 1;
        if (state.hydration.secondsRemaining <= 0) {
          state.hydration.secondsRemaining = (state.hydration.intervalMinutes || 30) * 60;
          saveState(state);
          triggerWaterPrompt();
        }
        renderHydrationUI();
        if (state.hydration.secondsRemaining % 15 === 0) saveState(state);
      }

      const now = new Date();
      const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      const dayShort = getCurrentWeekdayShort();
      state.alarms.forEach((a) => {
        if (!a.enabled) return;
        const dayMatch = !a.days?.length || a.days.includes(dayShort);
        if (dayMatch && a.time === hhmm && a.lastTriggeredDate !== `${TODAY}_${hhmm}`) {
          a.lastTriggeredDate = `${TODAY}_${hhmm}`;
          saveState(state);
          playAlarmTone(a.tone);
          sendDesktopNotification(`NexWell Alarm · ${a.time}`, a.label);
          openAlertModal({
            type: "alarm",
            badge: `⏰ Alarm · ${a.time}`,
            title: a.label,
            body: `Scheduled routine (${a.tone}).`,
            primaryText: "✓ Acknowledge"
          });
        }
      });
    }, 1000);
  }

  // ---- Event Binding ----
  function bindEvents() {
    // Bottom Dock Tabs
    document.querySelectorAll(".nav-tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });
    document.querySelectorAll("[data-goto]").forEach((el) => {
      el.addEventListener("click", () => switchTab(el.dataset.goto));
    });

    // Dynamic Island
    document.getElementById("islandSosBtn").addEventListener("click", launchSosLockMode);
    document.getElementById("islandWaterBtn").addEventListener("click", () => logWater(250));
    document.getElementById("islandMusicBtn").addEventListener("click", () => {
      switchTab("home");
      document.getElementById("homeMusicSection").scrollIntoView({ behavior: "smooth" });
    });

    // Top-Right Corner Donate & Theme
    document.getElementById("themeToggleBtn").addEventListener("click", () => {
      applyTheme(state.theme === "dark" ? "light" : "dark");
    });
    document.getElementById("headerDonateBtn").addEventListener("click", () => {
      document.getElementById("donateModal").classList.add("open");
    });
    document.getElementById("donateModalClose").addEventListener("click", () => {
      document.getElementById("donateModal").classList.remove("open");
    });
    const copyUpi = async () => {
      try {
        await navigator.clipboard.writeText("chiragdev@ptyes");
        showToast("UPI Copied 📋", "chiragdev@ptyes copied!", "mint");
      } catch (_) {
        showToast("Donation UPI", "chiragdev@ptyes");
      }
    };
    document.getElementById("modalCopyUpiBtn").addEventListener("click", copyUpi);
    document.getElementById("copyDonationBtn").addEventListener("click", copyUpi);

    // Quote & Compact Header Weather City Modal
    document.getElementById("refreshQuoteBtn").addEventListener("click", () => ensureDailyQuote(true));
    document.getElementById("headerWeatherBtn").addEventListener("click", () => {
      const w = state.weather || {};
      openEditModal("Weather Location", `
        <div class="glass-subcard mb-2">
          <div style="font-weight:700;">${escapeHtml(w.icon || "🌤️")} ${w.temp ?? "--"}°C · ${escapeHtml(w.condition || "Loading")}</div>
          <div class="xs muted mt-1">${escapeHtml(w.city || "Auto")} · Humidity ${w.humidity ?? "--"}% · Wind ${w.wind ?? "--"} km/h</div>
        </div>
        <div class="field-group">
          <label class="field-label">City Name</label>
          <input id="edWeatherCity" type="text" class="glass-input" value="${escapeHtml(state.profile.city || "")}" placeholder="e.g. Mumbai, Bengaluru, London" />
        </div>
      `, async () => {
        const city = document.getElementById("edWeatherCity").value.trim();
        state.profile.city = city;
        saveState(state);
        await refreshWeather(city);
        showToast("Weather Updated", `${state.weather.city}: ${state.weather.temp}°C`);
      });
    });

    // Music Player + Collapsible Drawers + Folder Picker
    player.onUpdate = (st) => renderMusicUI(st);
    document.getElementById("musicPlayBtn").addEventListener("click", () => player.play());
    document.getElementById("musicPauseBtn").addEventListener("click", () => player.pause());
    document.getElementById("musicStopBtn").addEventListener("click", () => player.stop());
    document.getElementById("musicNextBtn").addEventListener("click", () => player.next());
    document.getElementById("musicPrevBtn").addEventListener("click", () => player.prev());
    document.getElementById("musicShuffleBtn").addEventListener("click", () => player.toggleShuffle());
    document.getElementById("musicVolumeRange").addEventListener("input", (e) => player.setVolume(e.target.value));
    document.getElementById("musicSeekRange").addEventListener("input", (e) => player.seekRatio(Number(e.target.value) / 100));

    document.getElementById("toggleEqDrawerBtn").addEventListener("click", () => {
      const el = document.getElementById("eqDrawer");
      el.style.display = el.style.display === "none" ? "block" : "none";
    });
    document.getElementById("toggleQueueDrawerBtn").addEventListener("click", () => {
      const el = document.getElementById("queueDrawer");
      el.style.display = el.style.display === "none" ? "block" : "none";
    });

    const handleAudioInput = (e) => {
      const added = player.addLocalFiles(e.target.files);
      if (added.length) {
        renderMusicUI();
        document.getElementById("queueDrawer").style.display = "block";
        showToast("Songs Added 🎵", `Loaded ${added.length} audio file(s).`, "mint");
      } else if (e.target.files?.length) {
        showToast("No Audio Found", "Selected folder had no supported audio files.", "rose");
      }
    };
    document.getElementById("offlineMusicInput").addEventListener("change", handleAudioInput);
    document.getElementById("offlineFolderInput").addEventListener("change", handleAudioInput);
    document.getElementById("pickFolderBtn").addEventListener("click", () => {
      if (window.NexWellAndroid?.pickMusicFolder) {
        window.NexWellAndroid.pickMusicFolder();
      } else {
        document.getElementById("offlineFolderInput").click();
      }
    });

    window._onAndroidMusicFolderPicked = (jsonStr) => {
      try {
        const list = JSON.parse(jsonStr || "[]");
        const added = player.addExternalTracks(list);
        renderMusicUI();
        if (added.length) {
          document.getElementById("queueDrawer").style.display = "block";
          showToast("Folder Loaded 🎵", `Added ${added.length} song(s) from folder.`, "mint");
        } else {
          showToast("Empty Folder", "No supported audio files found in that folder.", "amber");
        }
      } catch (_) {}
    };

    document.getElementById("eqPresetSelect").addEventListener("change", (e) => {
      const vals = player.applyPreset(e.target.value);
      document.querySelectorAll(".eq-slider").forEach((sl, idx) => { sl.value = String(vals[idx]); });
    });
    document.querySelectorAll(".eq-slider").forEach((sl) => {
      sl.addEventListener("input", (e) => player.setEqBand(Number(e.target.dataset.band), e.target.value));
    });
    document.getElementById("musicPlaylist").addEventListener("click", (e) => {
      const row = e.target.closest("[data-index]");
      if (row) player.loadAndPlay(Number(row.dataset.index));
    });

    // Devices
    document.getElementById("scanBtBtn").addEventListener("click", async () => {
      try {
        const res = await scanBluetoothDevice();
        if (res?.multiple && Array.isArray(res.devices)) {
          let added = 0;
          res.devices.forEach((dev) => {
            if (!state.devices.some((d) => d.name === dev.name)) {
              state.devices.unshift(dev);
              added++;
            }
          });
          saveState(state);
          renderDevicesUI();
          showToast("Bluetooth Synced 📡", `Synced ${added} new device(s).`, "mint");
          return;
        }
        state.devices.unshift(res);
        saveState(state);
        renderDevicesUI();
        showToast("Connected", res.name, "mint");
      } catch (err) {
        showToast("Bluetooth", err.message, "rose");
      }
    });
    document.getElementById("addDeviceForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("devNameInput").value.trim();
      const type = document.getElementById("devTypeInput").value;
      state.devices.unshift({ id: "dev_" + Date.now(), name, type, connected: true, battery: 95, metric: "Active" });
      saveState(state);
      renderDevicesUI();
      e.target.reset();
      showToast("Device Added", name, "mint");
    });
    document.getElementById("devicesManageList").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action]");
      if (!btn) return;
      const dev = state.devices.find((d) => d.id === e.target.closest("[data-id]")?.dataset.id);
      if (!dev) return;
      const act = btn.dataset.action;
      if (act === "toggle-dev") {
        dev.connected = !dev.connected;
        saveState(state);
        renderDevicesUI();
      } else if (act === "del-dev") {
        state.devices = state.devices.filter((d) => d.id !== dev.id);
        saveState(state);
        renderDevicesUI();
      } else if (act === "edit-dev") {
        openEditModal("Edit Device", `
          <div class="field-group"><label class="field-label">Name</label><input id="edDevName" type="text" class="glass-input" value="${escapeHtml(dev.name)}" required /></div>
          <div class="field-group"><label class="field-label">Type</label>
            <select id="edDevType" class="glass-select">
              <option ${dev.type === "Watch" ? "selected" : ""}>Watch</option>
              <option ${dev.type === "Headphones" ? "selected" : ""}>Headphones</option>
              <option ${dev.type === "TWS" ? "selected" : ""}>TWS</option>
              <option ${dev.type === "Smart Ring" ? "selected" : ""}>Smart Ring</option>
              <option ${dev.type === "Smart Scale" ? "selected" : ""}>Smart Scale</option>
            </select>
          </div>
          <div class="field-group"><label class="field-label">Battery (%)</label><input id="edDevBat" type="number" min="0" max="100" class="glass-input" value="${dev.battery}" /></div>
        `, () => {
          dev.name = document.getElementById("edDevName").value.trim();
          dev.type = document.getElementById("edDevType").value;
          dev.battery = Math.min(100, Math.max(0, Number(document.getElementById("edDevBat").value) || 80));
          saveState(state);
          renderDevicesUI();
          showToast("Device Updated", dev.name, "mint");
        });
      }
    });

    // Water & Alarms
    document.getElementById("addWater250Btn").addEventListener("click", () => logWater(250));
    document.getElementById("addWater500Btn").addEventListener("click", () => logWater(500));
    document.getElementById("resetWaterLevelBtn").addEventListener("click", () => {
      state.hydration.todayMl = 0;
      state.hydration.secondsRemaining = (state.hydration.intervalMinutes || 30) * 60;
      saveState(state);
      renderHydrationUI();
      showToast("Water Reset 🔄", "Today's water intake reset to 0 ml.", "cyan");
    });
    document.getElementById("testWaterAlertBtn").addEventListener("click", triggerWaterPrompt);
    document.getElementById("waterReminderToggle").addEventListener("change", (e) => {
      state.hydration.enabled = e.target.checked;
      saveState(state);
      renderHydrationUI();
    });
    document.getElementById("alarmForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const days = Array.from(document.querySelectorAll(".alarm-day-cb:checked")).map((cb) => cb.value);
      state.alarms.push({
        id: "al_" + Date.now(),
        time: document.getElementById("alarmTimeInput").value,
        label: document.getElementById("alarmLabelInput").value.trim(),
        tone: document.getElementById("alarmToneInput").value,
        days,
        enabled: true,
        lastTriggeredDate: ""
      });
      saveState(state);
      renderAlarmsUI();
      e.target.reset();
      showToast("Alarm Set ⏰", "Alarm activated.", "mint");
    });
    document.getElementById("alarmsList").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action]");
      if (!btn) return;
      const alarm = state.alarms.find((a) => a.id === e.target.closest("[data-id]")?.dataset.id);
      if (!alarm) return;
      const act = btn.dataset.action;
      if (act === "preview-alarm") {
        playAlarmTone(alarm.tone);
        openAlertModal({ type: "alarm", badge: `⏰ ${alarm.time}`, title: alarm.label, body: `Tone: ${alarm.tone}`, primaryText: "✓ Acknowledge" });
      } else if (act === "del-alarm") {
        state.alarms = state.alarms.filter((a) => a.id !== alarm.id);
        saveState(state);
        renderAlarmsUI();
      } else if (act === "edit-alarm") {
        openEditModal("Edit Alarm", `
          <div class="field-group"><label class="field-label">Time</label><input id="edAlTime" type="time" class="glass-input" value="${escapeHtml(alarm.time)}" required /></div>
          <div class="field-group"><label class="field-label">Label</label><input id="edAlLabel" type="text" class="glass-input" value="${escapeHtml(alarm.label)}" required /></div>
          <div class="field-group"><label class="field-label">Tone</label>
            <select id="edAlTone" class="glass-select">
              <option ${alarm.tone === "Crystal Pulse" ? "selected" : ""}>Crystal Pulse</option>
              <option ${alarm.tone === "Zen Chime" ? "selected" : ""}>Zen Chime</option>
              <option ${alarm.tone === "Vital Beat" ? "selected" : ""}>Vital Beat</option>
            </select>
          </div>
        `, () => {
          alarm.time = document.getElementById("edAlTime").value;
          alarm.label = document.getElementById("edAlLabel").value.trim();
          alarm.tone = document.getElementById("edAlTone").value;
          saveState(state);
          renderAlarmsUI();
          showToast("Alarm Updated", "Saved.", "mint");
        });
      }
    });
    document.getElementById("alarmsList").addEventListener("change", (e) => {
      if (e.target.dataset.action === "toggle-alarm") {
        const alarm = state.alarms.find((a) => a.id === e.target.closest("[data-id]")?.dataset.id);
        if (alarm) { alarm.enabled = e.target.checked; saveState(state); }
      }
    });

    // Modals
    document.getElementById("alertModalClose").addEventListener("click", () => document.getElementById("alertModal").classList.remove("open"));
    document.getElementById("alertModalPrimaryBtn").addEventListener("click", () => {
      if (activeAlertContext?.type === "water") logWater(250);
      document.getElementById("alertModal").classList.remove("open");
    });
    document.getElementById("alertModalSnoozeBtn").addEventListener("click", () => {
      if (activeAlertContext?.type === "water") {
        state.hydration.secondsRemaining = 300;
        saveState(state);
        renderHydrationUI();
      }
      document.getElementById("alertModal").classList.remove("open");
    });
    document.getElementById("editModalClose").addEventListener("click", closeEditModal);
    document.getElementById("editModalCancel").addEventListener("click", closeEditModal);
    document.getElementById("editModalForm").addEventListener("submit", (e) => {
      e.preventDefault();
      if (typeof activeEditContext === "function") activeEditContext();
      closeEditModal();
    });
    document.getElementById("recipeModalClose").addEventListener("click", () => document.getElementById("recipeModal").classList.remove("open"));

    // Workout Check-In Highlighter Calendar
    document.getElementById("calPrevMonth").addEventListener("click", () => { calendarCursor.setMonth(calendarCursor.getMonth() - 1); renderCheckinCalendar(); });
    document.getElementById("calNextMonth").addEventListener("click", () => { calendarCursor.setMonth(calendarCursor.getMonth() + 1); renderCheckinCalendar(); });
    document.getElementById("calendarDaysGrid").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-checkin-date]");
      if (!btn) return;
      const d = btn.dataset.checkinDate;
      state.workoutCheckins[d] = !state.workoutCheckins[d];
      saveState(state);
      renderCheckinCalendar();
    });

    // Weekly Workout Plan
    document.getElementById("weekDayTabs").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-day]");
      if (btn) { selectedBuilderDay = btn.dataset.day; renderWeeklyBuilder(); }
    });
    document.getElementById("dayRestToggle").addEventListener("change", (e) => {
      state.weeklyPlan[selectedBuilderDay].isRest = e.target.checked;
      saveState(state);
      renderWeeklyBuilder();
    });
    document.getElementById("saveDayFocusBtn").addEventListener("click", () => {
      state.weeklyPlan[selectedBuilderDay].focus = document.getElementById("dayFocusInput").value.trim();
      saveState(state);
      showToast("Focus Updated", WEEKDAY_NAMES[selectedBuilderDay]);
    });
    document.getElementById("addExerciseForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const dayPlan = state.weeklyPlan[selectedBuilderDay];
      dayPlan.isRest = false;
      dayPlan.exercises.push({
        id: "ex_" + Date.now(),
        name: document.getElementById("exNameInput").value.trim(),
        target: document.getElementById("exTargetInput").value.trim(),
        category: document.getElementById("exCatInput").value
      });
      saveState(state);
      renderWeeklyBuilder();
      document.getElementById("exNameInput").value = "";
      document.getElementById("exTargetInput").value = "";
      showToast("Exercise Added", `Added to ${WEEKDAY_NAMES[selectedBuilderDay]}.`, "mint");
    });
    document.getElementById("dayWorkoutList").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action]");
      if (!btn) return;
      const exId = e.target.closest("[data-id]")?.dataset.id;
      const dayPlan = state.weeklyPlan[selectedBuilderDay];
      const ex = dayPlan.exercises.find((x) => x.id === exId);
      if (!ex) return;
      if (btn.dataset.action === "del-ex") {
        dayPlan.exercises = dayPlan.exercises.filter((x) => x.id !== exId);
        saveState(state);
        renderWeeklyBuilder();
      } else if (btn.dataset.action === "edit-ex") {
        openEditModal("Edit Exercise", `
          <div class="field-group"><label class="field-label">Exercise</label><input id="edExName" type="text" class="glass-input" value="${escapeHtml(ex.name)}" required /></div>
          <div class="field-group"><label class="field-label">Sets × Reps</label><input id="edExTarget" type="text" class="glass-input" value="${escapeHtml(ex.target)}" required /></div>
          <div class="field-group"><label class="field-label">Category</label>
            <select id="edExCat" class="glass-select">
              <option ${ex.category === "Strength" ? "selected" : ""}>Strength</option>
              <option ${ex.category === "Cardio" ? "selected" : ""}>Cardio</option>
              <option ${ex.category === "HIIT" ? "selected" : ""}>HIIT</option>
              <option ${ex.category === "Core" ? "selected" : ""}>Core</option>
              <option ${ex.category === "Mobility" ? "selected" : ""}>Mobility</option>
            </select>
          </div>
        `, () => {
          ex.name = document.getElementById("edExName").value.trim();
          ex.target = document.getElementById("edExTarget").value.trim();
          ex.category = document.getElementById("edExCat").value;
          saveState(state);
          renderWeeklyBuilder();
          showToast("Exercise Updated", ex.name, "mint");
        });
      }
    });
    document.getElementById("dayWorkoutList").addEventListener("change", (e) => {
      if (e.target.dataset.action === "toggle-ex") {
        const exId = e.target.closest("[data-id]")?.dataset.id;
        if (!exId) return;
        const ids = state.completedTodayExercises.ids;
        if (e.target.checked && !ids.includes(exId)) ids.push(exId);
        if (!e.target.checked) state.completedTodayExercises.ids = ids.filter((x) => x !== exId);
        state.workoutCheckins[TODAY] = true;
        saveState(state);
        renderWeeklyBuilder();
        renderCheckinCalendar();
      }
    });

    // Diet Plan & Online Cookbook Search
    document.getElementById("bodyMetricsForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      state.profile.weightKg = Number(document.getElementById("bodyWeightInput").value) || 70;
      state.profile.targetWeightKg = Number(document.getElementById("bodyTargetWeightInput").value) || 68;
      state.profile.heightCm = Number(document.getElementById("bodyHeightInput").value) || 172;
      state.profile.goal = document.getElementById("bodyGoalSelect").value;
      state.profile.dietPreference = document.getElementById("dietPrefSelect").value;
      state.profile.activityLevel = document.getElementById("activityLevelSelect").value;
      saveState(state);
      await ensureDailyDiet(true);
      showToast("Diet Updated 🥗", "Recalculated to match your weight & goal.", "mint");
    });
    document.getElementById("refreshDietOnlineBtn").addEventListener("click", () => ensureDailyDiet(true));

    document.getElementById("cookbookSearchForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const q = document.getElementById("cookbookQueryInput").value.trim();
      if (!q) return;
      document.getElementById("cookbookResultsGrid").innerHTML = `<div class="glass-subcard small muted" style="grid-column:1/-1;">Searching cookbook online for "${escapeHtml(q)}"...</div>`;
      try {
        const recipes = await searchCookbookRecipes(q);
        renderCookbookResults(recipes);
      } catch (_) {
        document.getElementById("cookbookResultsGrid").innerHTML = `<div class="glass-subcard small muted" style="grid-column:1/-1;">Could not reach online cookbook. Check internet connection.</div>`;
      }
    });
    document.getElementById("cookbookResultsGrid").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action='open-recipe']");
      if (!btn) return;
      const idx = Number(e.target.closest("[data-recipe-idx]")?.dataset.recipeIdx);
      const r = lastRecipes[idx];
      if (!r) return;
      document.getElementById("recipeModalTitle").textContent = r.name;
      document.getElementById("recipeModalImg").src = r.thumb;
      document.getElementById("recipeModalMeta").innerHTML = `<span class="badge badge-mint">${escapeHtml(r.category)}</span> <span class="badge badge-cyan">${escapeHtml(r.area)}</span>`;
      document.getElementById("recipeModalIngredients").innerHTML = r.ingredients.map((i) => `<li>${escapeHtml(i)}</li>`).join("");
      document.getElementById("recipeModalSteps").textContent = r.instructions;
      document.getElementById("recipeModal").classList.add("open");
    });

    // Photos
    document.getElementById("photoDateInput").value = TODAY;
    document.getElementById("photoUploadForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const files = Array.from(document.getElementById("photoFileInput").files || []);
      if (!files.length) return;
      const date = document.getElementById("photoDateInput").value || TODAY;
      const category = document.getElementById("photoCategoryInput").value;
      const note = document.getElementById("photoNoteInput").value.trim();
      for (const file of files) {
        const dataUrl = await compressImageFile(file);
        await savePhoto({ id: "ph_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7), date, category, note, dataUrl, createdAt: Date.now() });
      }
      e.target.reset();
      document.getElementById("photoDateInput").value = TODAY;
      await loadAndRenderPhotos();
      if (state.cloud.autoSync) await syncBackupNow("Photo upload");
      showToast("Photo(s) Saved 📸", `${files.length} photo(s) added.`, "mint");
    });
    document.getElementById("photoFilterDate").addEventListener("change", renderPhotosUI);
    document.getElementById("clearPhotoFilterBtn").addEventListener("click", () => { document.getElementById("photoFilterDate").value = ""; renderPhotosUI(); });
    document.getElementById("photoVaultGrid").addEventListener("click", async (e) => {
      if (e.target.closest("[data-action='del-photo']")) {
        const id = e.target.closest("[data-id]")?.dataset.id;
        if (id) { await deletePhoto(id); await loadAndRenderPhotos(); }
      }
    });

    // Settings: Profile, Google Sign-In & Drive, Emergency
    document.getElementById("profilePhotoInput").addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      state.profile.avatarDataUrl = await compressImageFile(file, 480, 0.85);
      saveState(state);
      renderProfileUI();
      showToast("Profile Photo Updated", "Saved!", "mint");
    });
    document.getElementById("removeProfilePhotoBtn").addEventListener("click", () => { state.profile.avatarDataUrl = ""; saveState(state); renderProfileUI(); });
    document.getElementById("profileForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      state.profile.username = document.getElementById("profUsernameInput").value.trim() || "Athlete";
      state.profile.email = document.getElementById("profEmailInput").value.trim();
      state.profile.age = Number(document.getElementById("profAgeInput").value) || 26;
      state.profile.gender = document.getElementById("profGenderSelect").value;
      state.profile.city = document.getElementById("profCityInput").value.trim();
      state.profile.waterGoalMl = Number(document.getElementById("profWaterGoalInput").value) || 2500;
      state.profile.bio = document.getElementById("profBioInput").value.trim();
      saveState(state);
      renderProfileUI();
      renderHydrationUI();
      await refreshWeather();
      showToast("Profile Saved 💾", `Updated ${state.profile.username}.`, "mint");
    });

    document.getElementById("autoCloudSyncToggle").addEventListener("change", (e) => { state.cloud.autoSync = e.target.checked; saveState(state); });
    document.getElementById("googleSignInBtn").addEventListener("click", async () => {
      if (window.NexWellAndroid?.pickGoogleAccount) {
        window.NexWellAndroid.pickGoogleAccount();
        return;
      }
      const typed = document.getElementById("googleEmailInput").value.trim();
      if (!typed || !typed.includes("@")) {
        showToast("Enter Gmail", "Type your Google email ID above to sign in.", "amber");
        return;
      }
      state.cloud.googleEmail = typed;
      saveState(state);
      renderSettingsSyncUI();
      await syncBackupNow("Google account linked");
      showToast("Google Account Linked ✓", `Signed in as ${typed}`, "mint");
    });

    document.getElementById("driveSyncNowBtn").addEventListener("click", async () => {
      const typed = document.getElementById("googleEmailInput").value.trim();
      if (typed && typed.includes("@")) state.cloud.googleEmail = typed;
      const payload = buildBackupPayload();
      if (window.NexWellAndroid?.saveBackupToDrive) {
        window.NexWellAndroid.saveBackupToDrive(JSON.stringify(payload, null, 2), `nexwell-drive-backup-${TODAY}.json`);
        return;
      }
      await syncBackupNow("Cloud Vault sync");
      showToast("Synced ☁️", "Backup updated in Cloud Vault. Use Export JSON to upload manually on web.", "mint");
    });

    document.getElementById("exportBackupBtn").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(buildBackupPayload(), null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `nexwell-backup-${TODAY}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast("Backup Exported", "Saved JSON backup.");
    });

    document.getElementById("emergencyForm").addEventListener("submit", (e) => {
      e.preventDefault();
      state.emergency = {
        contactName: document.getElementById("sosContactNameInput").value.trim(),
        contactPhone: document.getElementById("sosContactPhoneInput").value.trim(),
        policeNumber: document.getElementById("sosPoliceInput").value.trim() || "112",
        ambulanceNumber: document.getElementById("sosAmbulanceInput").value.trim() || "108",
        lockBarEnabled: document.getElementById("sosLockBarToggle").checked
      };
      saveState(state);
      renderEmergencySettingsUI();
      showToast("SOS Saved 🚨", "Lock-screen SOS Dynamic Bar updated.", "mint");
    });
    document.getElementById("testSosModeBtn").addEventListener("click", launchSosLockMode);
    document.getElementById("sosExitLockBtn").addEventListener("click", () => document.getElementById("sosLockOverlay").classList.remove("open"));
    document.getElementById("sosCallPrimaryBtn").addEventListener("click", () => directDialSim1(state.emergency.contactPhone));
    document.getElementById("sosCallPoliceBtn").addEventListener("click", () => directDialSim1(state.emergency.policeNumber || "112"));
    document.getElementById("sosCallAmbulanceBtn").addEventListener("click", () => directDialSim1(state.emergency.ambulanceNumber || "108"));
    document.getElementById("sosSendLocBtn").addEventListener("click", () => {
      const phone = state.emergency.contactPhone;
      const msg = `EMERGENCY SOS from ${state.profile.username}! Need help. Live GPS: ${state._lastSosMapLink || "Location pending"}`;
      if (window.NexWellAndroid?.sendEmergencySms) {
        window.NexWellAndroid.sendEmergencySms(phone, msg);
      } else if (phone) {
        window.location.href = `sms:${phone}?body=${encodeURIComponent(msg)}`;
      }
    });
    // Language Selector
    const langSelect = document.getElementById("appLanguageSelect");
    if (window.NexWellI18n) {
      langSelect.innerHTML = window.NexWellI18n.LANGUAGES.map((l) =>
        `<option value="${l.code}" ${l.code === state.language ? "selected" : ""}>${escapeHtml(l.label)}</option>`
      ).join("");
      langSelect.addEventListener("change", (e) => {
        state.language = e.target.value;
        saveState(state);
        window.NexWellI18n.applyTranslations(state.language);
        renderMusicUI();
        showToast("Language Updated 🌐", "App language applied.", "mint");
      });
    }

    // OTA Update Checker (Chirag2219/nexwell-ota)
    let pendingApkDownloadUrl = "";
    window._onOtaCheckResult = (jsonStr) => {
      try {
        const res = JSON.parse(jsonStr || "{}");
        const badge = document.getElementById("otaVersionBadge");
        const statusEl = document.getElementById("otaStatusText");
        const logEl = document.getElementById("otaChangelogText");
        const apkBtn = document.getElementById("installApkUpdateBtn");

        badge.textContent = `v${res.currentApkName || "2.9.0"} · Bundle ${res.currentBundleVersion || 1}`;
        if (res.bundleUpdated) {
          statusEl.textContent = `Updated UI to Bundle v${res.latestBundleVersion}! Reloading...`;
          logEl.textContent = res.changelog || "Applied latest OTA web update.";
          showToast("OTA Update Installed 🚀", `Updated to Bundle v${res.latestBundleVersion}.`, "mint");
          setTimeout(() => location.reload(), 1400);
          return;
        }
        if (res.apkUpdateAvailable && res.apkUrl) {
          pendingApkDownloadUrl = res.apkUrl;
          statusEl.textContent = `New APK Available: v${res.latestApkName} (Build ${res.latestApkCode})`;
          logEl.textContent = res.changelog || "Tap Download New APK to install the latest release.";
          apkBtn.style.display = "inline-flex";
          showToast("New APK Available 🚀", `NexWell v${res.latestApkName} is ready!`, "cyan");
          return;
        }
        apkBtn.style.display = "none";
        statusEl.textContent = res.message || "You are on the latest version.";
        if (res.changelog) logEl.textContent = res.changelog;
      } catch (_) {}
    };

    const runOtaCheck = async (manual = false) => {
      const statusEl = document.getElementById("otaStatusText");
      if (manual) statusEl.textContent = "Checking Chirag2219/nexwell-ota...";
      if (window.NexWellAndroid?.checkOtaUpdate) {
        window.NexWellAndroid.checkOtaUpdate(manual);
        return;
      }
      // Web fallback check
      try {
        const r = await fetch("https://raw.githubusercontent.com/Chirag2219/nexwell-ota/main/ota-manifest.json?t=" + Date.now());
        if (!r.ok) throw new Error("Not published yet");
        const m = await r.json();
        window._onOtaCheckResult(JSON.stringify({
          currentApkName: "2.9.0",
          currentBundleVersion: 1,
          latestApkCode: m.apkVersionCode || 7,
          latestApkName: m.apkVersionName || "2.9.0",
          apkUpdateAvailable: (m.apkVersionCode || 0) > 7,
          apkUrl: m.apkUrl || "",
          changelog: m.changelog || "Latest release checked.",
          message: "Connected to Chirag2219/nexwell-ota."
        }));
      } catch (_) {
        if (manual) statusEl.textContent = "No ota-manifest.json found yet in Chirag2219/nexwell-ota.";
      }
    };

    document.getElementById("checkOtaBtn").addEventListener("click", () => runOtaCheck(true));
    document.getElementById("installApkUpdateBtn").addEventListener("click", () => {
      if (!pendingApkDownloadUrl) return;
      if (window.NexWellAndroid?.openExternalUrl) {
        window.NexWellAndroid.openExternalUrl(pendingApkDownloadUrl);
      } else {
        window.open(pendingApkDownloadUrl, "_blank");
      }
    });
    setTimeout(() => runOtaCheck(false), 1800);
  }

  // ---- Boot ----
  async function init() {
    applyTheme(state.theme || "dark");
    switchTab(state.activeTab || "home");
    await openDB().catch(() => {});
    bindEvents();
    if (window.NexWellI18n) window.NexWellI18n.applyTranslations(state.language || "en");
    renderProfileUI();
    renderHydrationUI();
    renderDevicesUI();
    renderAlarmsUI();
    renderCheckinCalendar();
    renderWeeklyBuilder();
    renderEmergencySettingsUI();
    renderSettingsSyncUI();
    renderMusicUI();
    startMusicVisualizer();
    await loadAndRenderPhotos();
    await Promise.all([refreshWeather(), ensureDailyQuote(), ensureDailyDiet()]);
    startBackgroundTicker();

    if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
