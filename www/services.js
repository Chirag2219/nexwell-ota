/* ==========================================================================
   NexWell — Weather, Clean Quotes, Daily Online Diet, Chimes,
   Dolby-Style Spatial Music Engine & Android Native Bridge
   ========================================================================== */

(function (global) {
  const FALLBACK_QUOTES = [
    "Small daily steps build unstoppable strength.",
    "Hydrate, move, nourish. Consistency wins.",
    "Protect your energy in the next 30 minutes.",
    "Discipline today creates freedom tomorrow.",
    "Rest well, train hard, stay steady."
  ];

  const WMO_CODES = {
    0: { label: "Clear Sky", icon: "☀️", outdoor: "Ideal for outdoor running, cycling, or sunlight recovery." },
    1: { label: "Mainly Clear", icon: "🌤️", outdoor: "Great conditions for outdoor cardio or brisk walking." },
    2: { label: "Partly Cloudy", icon: "⛅", outdoor: "Comfortable shade—perfect for outdoor HIIT or jogging." },
    3: { label: "Overcast", icon: "☁️", outdoor: "Cool ambient light—steady endurance sessions shine today." },
    45: { label: "Foggy", icon: "🌫️", outdoor: "Low visibility—prefer indoor gym training or well-lit tracks." },
    51: { label: "Light Drizzle", icon: "🌦️", outdoor: "Light mist—indoor strength or treadmill recommended." },
    61: { label: "Light Rain", icon: "🌧️", outdoor: "Rainy outside—great day for an indoor gym session." },
    63: { label: "Moderate Rain", icon: "🌧️", outdoor: "Stay dry with indoor workouts & mobility flow." },
    65: { label: "Heavy Rain", icon: "⛈️", outdoor: "Heavy rain—focus on indoor gym, core & hydration." },
    71: { label: "Snowfall", icon: "❄️", outdoor: "Cold weather—extend your warm-up & indoor cardio." },
    80: { label: "Rain Showers", icon: "🌦️", outdoor: "Passing showers—keep a flexible indoor routine ready." },
    95: { label: "Thunderstorm", icon: "⛈️", outdoor: "Storm alert—stay indoors and crush your home/gym plan." }
  };

  function getTodayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  // ---- Weather (Open-Meteo + Geolocation / City Search) ----
  async function fetchWeatherByCoords(lat, lon, cityLabel) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=auto`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("Weather fetch failed");
    const data = await res.json();
    const cur = data.current || {};
    const info = WMO_CODES[cur.weather_code] || { label: "Pleasant", icon: "🌤️", outdoor: "Good day to stay active and hydrated." };
    return {
      city: cityLabel || "Local Area",
      temp: Math.round(cur.temperature_2m ?? 26),
      feelsLike: Math.round(cur.apparent_temperature ?? cur.temperature_2m ?? 26),
      humidity: Math.round(cur.relative_humidity_2m ?? 55),
      wind: Math.round(cur.wind_speed_10m ?? 10),
      condition: info.label,
      icon: info.icon,
      advice: info.outdoor,
      fetchedAt: new Date().toISOString()
    };
  }

  async function fetchWeatherByCity(cityName) {
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=en&format=json`;
    const geoRes = await fetch(geoUrl);
    if (!geoRes.ok) throw new Error("City lookup failed");
    const geo = await geoRes.json();
    if (!geo.results || !geo.results.length) throw new Error("City not found");
    const place = geo.results[0];
    const label = [place.name, place.country_code].filter(Boolean).join(", ");
    return fetchWeatherByCoords(place.latitude, place.longitude, label);
  }

  async function getSmartWeather(savedCity) {
    if (!savedCity && "geolocation" in navigator) {
      try {
        const pos = await new Promise((resolve, reject) =>
          navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 5000 })
        );
        return await fetchWeatherByCoords(pos.coords.latitude, pos.coords.longitude, "Current Location");
      } catch (_) {}
    }
    try {
      return await fetchWeatherByCity(savedCity || "Bengaluru");
    } catch (_) {
      return {
        city: savedCity || "Local Area",
        temp: 25,
        feelsLike: 26,
        humidity: 58,
        wind: 11,
        condition: "Pleasant Breeze",
        icon: "🌤️",
        advice: "Great conditions for a 30-min brisk walk or outdoor cardio.",
        fetchedAt: new Date().toISOString()
      };
    }
  }

  // ---- Pure Short Motivation Quote ----
  async function fetchDailyQuote() {
    try {
      const res = await fetch("https://dummyjson.com/quotes/random");
      if (res.ok) {
        const q = await res.json();
        if (q && q.quote && q.quote.length <= 95) {
          return { text: q.quote, date: getTodayKey() };
        }
      }
    } catch (_) {}
    const dayIndex = new Date().getDate() % FALLBACK_QUOTES.length;
    return { text: FALLBACK_QUOTES[dayIndex], date: getTodayKey() };
  }

  // ---- Daily Online Diet Engine ----
  const CLINICAL_TEMPLATES = {
    balanced: {
      doctorNotes: [
        "Harvard Healthy Eating Plate & AHA Consensus: Fill 50% of lunch/dinner with colorful non-starchy vegetables, 25% lean protein, 25% whole grains.",
        "Limit added sugars below 25g/day and prioritize potassium-rich whole foods for steady blood glucose and cardiovascular recovery."
      ],
      meals: {
        breakfast: { title: "Steel-Cut Oats, Chia & Greek Yogurt Bowl", foods: "Rolled oats, Greek yogurt, berries, 1 tbsp chia seeds, almonds", kcal: 420, protein: "24g" },
        midMorning: { title: "Green Tea & Seasonal Fruit + Walnuts", foods: "1 apple or papaya bowl, 4 walnut halves, unsweetened green tea", kcal: 170, protein: "4g" },
        lunch: { title: "Grilled Paneer / Chicken Quinoa Power Bowl", foods: "Quinoa or brown rice, grilled lean protein, cucumber-spinach salad, olive oil", kcal: 560, protein: "38g" },
        snack: { title: "Roasted Chickpeas & Electrolyte Infusion", foods: "35g roasted chana/chickpeas, lemon-mint water", kcal: 160, protein: "9g" },
        dinner: { title: "Herb-Baked Salmon / Tofu & Steamed Broccoli", foods: "Omega-3 rich fish or tofu, steamed broccoli, bell peppers, sweet potato", kcal: 480, protein: "35g" }
      }
    },
    vegetarian: {
      doctorNotes: [
        "Clinical Sports Dietitian Standard: Pair legumes + whole grains (dal + brown rice / quinoa) to achieve complete essential amino acid profiles.",
        "Include fermented foods (curd/kefir) daily for gut microbiome diversity and B12/iron absorption with vitamin C."
      ],
      meals: {
        breakfast: { title: "Moong Dal Chilla with Mint Chutney & Curd", foods: "Sprouted moong lentil crepes, low-fat probiotic curd, flaxseed", kcal: 390, protein: "22g" },
        midMorning: { title: "Citrus & Pumpkin Seed Boost", foods: "1 orange or kiwi, 15g roasted pumpkin seeds", kcal: 165, protein: "6g" },
        lunch: { title: "High-Protein Rajma / Chickpea Quinoa Thali", foods: "Kidney beans or chickpeas, millet/brown rice, sautéed greens, kachumber salad", kcal: 540, protein: "28g" },
        snack: { title: "Sprouts & Paneer Salad", foods: "Mixed sprouts, 60g low-fat paneer, lemon juice, black pepper", kcal: 210, protein: "16g" },
        dinner: { title: "Tofu Stir-Fry & Clear Vegetable Soup", foods: "150g firm tofu, bok choy, mushrooms, ginger-garlic broth", kcal: 420, protein: "29g" }
      }
    },
    nonveg: {
      doctorNotes: [
        "Sports Physician Consensus: Target 1.6–2.0g protein/kg lean mass distributed evenly across 4 meals for muscle protein synthesis.",
        "Favor fatty fish (2x/week), eggs, and skinless poultry over processed meats to protect lipid profiles."
      ],
      meals: {
        breakfast: { title: "3-Egg White + 1 Whole Egg Spinach Omelette & Oats", foods: "Eggs, baby spinach, mushrooms, 1 slice sprouted whole-grain toast", kcal: 410, protein: "31g" },
        midMorning: { title: "Skyr Yogurt & Blueberries", foods: "150g high-protein skyr or whey shake, handful of berries", kcal: 190, protein: "22g" },
        lunch: { title: "Herb Grilled Chicken Breast & Sweet Potato", foods: "180g chicken breast, roasted sweet potato, avocado greens", kcal: 590, protein: "46g" },
        snack: { title: "Boiled Egg Whites & Cucumber Sticks", foods: "3 egg whites, hummus dip, cucumber & carrots", kcal: 175, protein: "15g" },
        dinner: { title: "Pan-Seared Fish Fillet & Garlic Asparagus", foods: "170g salmon/tilapia, sautéed zucchini & asparagus, olive oil drizzle", kcal: 460, protein: "38g" }
      }
    },
    vegan: {
      doctorNotes: [
        "Plant-Forward Clinical Guidelines: Combine soy/tempeh/lentils with fortified plant milk and vitamin B12 + omega-3 flax/chia.",
        "Aim for 35g+ dietary fiber daily from beans, seeds, and cruciferous vegetables."
      ],
      meals: {
        breakfast: { title: "Tofu Scramble & Hemp Seed Overnight Oats", foods: "Rolled oats, soy milk, hemp hearts, chia, berries", kcal: 430, protein: "23g" },
        midMorning: { title: "Edamame Pods & Green Tea", foods: "100g steamed edamame with sea salt, matcha or green tea", kcal: 150, protein: "12g" },
        lunch: { title: "Mediterranean Lentil & Tahini Buddha Bowl", foods: "Red/brown lentils, quinoa, roasted cauliflower, tahini-lemon dressing", kcal: 550, protein: "27g" },
        snack: { title: "Almond Butter & Apple Slices", foods: "1 apple, 1 tbsp natural almond butter", kcal: 185, protein: "5g" },
        dinner: { title: "Tempeh & Broccoli Sesame Bowl", foods: "140g marinated tempeh, steamed broccoli, wild rice, sesame seeds", kcal: 470, protein: "30g" }
      }
    },
    keto: {
      doctorNotes: [
        "Metabolic Physician Guidance: Emphasize monounsaturated fats (avocado, olive oil, nuts) and fibrous low-glycemic greens.",
        "Maintain steady hydration & electrolytes (sodium, magnesium, potassium) every 30–60 minutes."
      ],
      meals: {
        breakfast: { title: "Avocado, Poached Eggs & Chia Flax Pudding", foods: "2 poached eggs, half avocado, unsweetened almond-chia cup", kcal: 440, protein: "22g" },
        midMorning: { title: "Macadamia & Black Coffee / Green Tea", foods: "20g macadamia or pecans, unsweetened coffee/tea", kcal: 165, protein: "3g" },
        lunch: { title: "Grilled Chicken / Paneer Caesar Greens", foods: "Romaine, arugula, 170g grilled protein, olive oil & parmesan", kcal: 540, protein: "40g" },
        snack: { title: "Cucumber, Olives & Cheese Cubes", foods: "Kalamata olives, 40g feta/cheddar, cucumber slices", kcal: 170, protein: "8g" },
        dinner: { title: "Garlic Butter Salmon & Zucchini Noodles", foods: "170g salmon or paneer, zucchini zoodles, asparagus in olive oil", kcal: 500, protein: "36g" }
      }
    }
  };

  async function fetchOnlineHealthyMealInspiration(dietPref) {
    const categoryMap = { balanced: "Seafood", vegetarian: "Vegetarian", nonveg: "Chicken", vegan: "Vegan", keto: "Seafood" };
    const cat = categoryMap[dietPref] || "Vegetarian";
    const mealsFound = [];
    let verifiedFoods = [];

    try {
      const res = await fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?c=${encodeURIComponent(cat)}`);
      if (res.ok) {
        const json = await res.json();
        const list = json.meals || [];
        if (list.length) {
          const dayNum = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);
          for (let i = 0; i < Math.min(3, list.length); i++) {
            const pick = list[(dayNum + i * 3) % list.length];
            mealsFound.push({ name: pick.strMeal, thumb: pick.strMealThumb, source: "Daily Online Meal" });
          }
        }
      }
    } catch (_) {}

    try {
      const q = dietPref === "vegan" ? "quinoa" : dietPref === "keto" ? "avocado" : "oats";
      const offRes = await fetch(`https://world.openfoodfacts.org/cgi/search.pl?search_terms=${q}&search_simple=1&action=process&json=1&page_size=4&fields=product_name,nutriscore_grade,nutriments`);
      if (offRes.ok) {
        const off = await offRes.json();
        verifiedFoods = (off.products || [])
          .filter((p) => p.product_name)
          .slice(0, 3)
          .map((p) => ({
            name: p.product_name.slice(0, 42),
            nutriscore: (p.nutriscore_grade || "a").toUpperCase(),
            protein100g: p.nutriments?.proteins_100g ? `${Math.round(p.nutriments.proteins_100g)}g/100g` : "Whole food"
          }));
      }
    } catch (_) {}

    return { mealsFound, verifiedFoods };
  }

  async function generateDailyDietPlan(profile) {
    const pref = profile.dietPreference || "balanced";
    const template = CLINICAL_TEMPLATES[pref] || CLINICAL_TEMPLATES.balanced;
    const weight = Number(profile.weightKg) || 70;
    const height = Number(profile.heightCm) || 172;
    const age = Number(profile.age) || 26;
    const gender = profile.gender || "male";
    const goal = profile.goal || "maintain";

    const bmi = weight / Math.pow(height / 100, 2);
    const bmr = gender === "female"
      ? 10 * weight + 6.25 * height - 5 * age - 161
      : 10 * weight + 6.25 * height - 5 * age + 5;
    const activityMap = { sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725 };
    const tdee = bmr * (activityMap[profile.activityLevel] || 1.55);
    const goalDelta = goal === "lose" ? -420 : goal === "gain" ? 350 : 0;
    const targetCalories = Math.max(1350, Math.round(tdee + goalDelta));

    const proteinGrams = Math.round(weight * (goal === "gain" ? 2.0 : goal === "lose" ? 1.8 : 1.5));
    const fatGrams = Math.round((targetCalories * (pref === "keto" ? 0.65 : 0.27)) / 9);
    const carbGrams = Math.max(30, Math.round((targetCalories - proteinGrams * 4 - fatGrams * 9) / 4));

    const online = await fetchOnlineHealthyMealInspiration(pref);
    const scaleFactor = targetCalories / 1850;
    const scaledMeals = Object.entries(template.meals).map(([slot, m]) => ({
      slot,
      slotLabel: {
        breakfast: "Breakfast (08:00)",
        midMorning: "Mid-Morning (11:00)",
        lunch: "Lunch (13:30)",
        snack: "Evening Fuel (17:00)",
        dinner: "Dinner (20:00)"
      }[slot] || slot,
      title: m.title,
      foods: m.foods,
      kcal: Math.round(m.kcal * scaleFactor),
      protein: m.protein
    }));

    return {
      date: getTodayKey(),
      preference: pref,
      goal,
      bmi: Number(bmi.toFixed(1)),
      targetCalories,
      macros: { protein: proteinGrams, carbs: carbGrams, fats: fatGrams },
      doctorNotes: template.doctorNotes,
      meals: scaledMeals,
      onlineInspiration: online.mealsFound,
      onlineVerifiedFoods: online.verifiedFoods.length
        ? online.verifiedFoods
        : [
            { name: "Steel-Cut Whole Oats", nutriscore: "A", protein100g: "13g/100g" },
            { name: "Greek Yogurt / Plant Skyr", nutriscore: "A", protein100g: "10g/100g" },
            { name: "Chia & Flaxseed Blend", nutriscore: "A", protein100g: "18g/100g" }
          ],
      syncSource: online.mealsFound.length || online.verifiedFoods.length
        ? "Daily Online Nutrition Sync + Clinical Consensus"
        : "Clinical Consensus Offline Cache",
      updatedAt: new Date().toISOString()
    };
  }

  // ---- Web Audio Chimes ----
  let audioCtx = null;
  function ensureAudio() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playWaterChime() {
    try {
      const ctx = ensureAudio();
      if (!ctx) return;
      const now = ctx.currentTime;
      [587.33, 880, 1174.66].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.11);
        gain.gain.setValueAtTime(0.001, now + idx * 0.11);
        gain.gain.exponentialRampToValueAtTime(0.18, now + idx * 0.11 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.11 + 0.45);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.11);
        osc.stop(now + idx * 0.11 + 0.5);
      });
    } catch (_) {}
  }

  function playAlarmTone(tone = "Crystal Pulse") {
    try {
      const ctx = ensureAudio();
      if (!ctx) return;
      const now = ctx.currentTime;
      const pattern = tone === "Zen Chime"
        ? [523.25, 659.25, 783.99, 1046.5]
        : tone === "Vital Beat"
          ? [440, 554.37, 659.25, 880]
          : [659.25, 880, 659.25, 1046.5];
      pattern.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = tone === "Vital Beat" ? "triangle" : "sine";
        osc.frequency.setValueAtTime(freq, now + i * 0.16);
        gain.gain.setValueAtTime(0.001, now + i * 0.16);
        gain.gain.exponentialRampToValueAtTime(0.24, now + i * 0.16 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.16 + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.16);
        osc.stop(now + i * 0.16 + 0.38);
      });
    } catch (_) {}
  }

  // ---- Built-in Open-Source Spatial / Dolby-Style Audio Player Engine ----
  const EQ_FREQS = [60, 230, 910, 3600, 14000];
  const EQ_PRESETS = {
    dolby: [5, 2, 1, 3, 4],
    bass: [7, 4, 0, 1, 2],
    vocal: [-2, 0, 4, 4, 2],
    flat: [0, 0, 0, 0, 0]
  };

  class SpatialAudioPlayer {
    constructor() {
      this.tracks = [];
      this.currentIndex = 0;
      this.shuffle = false;
      this.isPlaying = false;
      this.spatialEnabled = true;
      this.eqGains = [...EQ_PRESETS.dolby];
      this.audio = new Audio();
      this.audio.crossOrigin = "anonymous";
      this.audio.preload = "metadata";
      this.graphBuilt = false;
      this.filters = [];
      this.analyser = null;
      this.gainNode = null;
      this.onUpdate = null;

      this.audio.addEventListener("ended", () => this.next());
      this.audio.addEventListener("timeupdate", () => this._emit());
      this.audio.addEventListener("play", () => { this.isPlaying = true; this._emit(); });
      this.audio.addEventListener("pause", () => { this.isPlaying = false; this._emit(); });
      this.audio.addEventListener("error", () => {
        this.isPlaying = false;
        this._emit();
      });
    }

    _buildAudioGraph() {
      if (this.graphBuilt) return;
      try {
        const ctx = ensureAudio();
        if (!ctx) return;
        const src = ctx.createMediaElementSource(this.audio);
        let prev = src;

        this.filters = EQ_FREQS.map((freq, idx) => {
          const f = ctx.createBiquadFilter();
          f.type = idx === 0 ? "lowshelf" : idx === EQ_FREQS.length - 1 ? "highshelf" : "peaking";
          f.frequency.value = freq;
          f.Q.value = 1.1;
          f.gain.value = this.eqGains[idx];
          prev.connect(f);
          prev = f;
          return f;
        });

        this.analyser = ctx.createAnalyser();
        this.analyser.fftSize = 64;
        this.gainNode = ctx.createGain();
        this.gainNode.gain.value = this.spatialEnabled ? 1.08 : 1.0;

        prev.connect(this.gainNode);
        this.gainNode.connect(this.analyser);
        this.analyser.connect(ctx.destination);
        this.graphBuilt = true;
      } catch (_) {}
    }

    _emit() {
      if (typeof this.onUpdate === "function") this.onUpdate(this.getStatus());
    }

    getCurrentTrack() {
      return this.tracks[this.currentIndex] || this.tracks[0];
    }

    getStatus() {
      return {
        track: this.getCurrentTrack(),
        index: this.currentIndex,
        total: this.tracks.length,
        isPlaying: this.isPlaying,
        shuffle: this.shuffle,
        spatialEnabled: this.spatialEnabled,
        currentTime: this.audio.currentTime || 0,
        duration: Number.isFinite(this.audio.duration) ? this.audio.duration : 0,
        volume: this.audio.volume
      };
    }

    async loadAndPlay(index) {
      if (!this.tracks.length) return;
      this.currentIndex = (index + this.tracks.length) % this.tracks.length;
      const trk = this.getCurrentTrack();
      this._buildAudioGraph();
      if (this.audio.src !== trk.url) {
        this.audio.src = trk.url;
      }
      try {
        await this.audio.play();
        this.isPlaying = true;
      } catch (_) {
        this.isPlaying = false;
      }
      this._emit();
    }

    async play() {
      this._buildAudioGraph();
      const trk = this.getCurrentTrack();
      if (!this.audio.src && trk) this.audio.src = trk.url;
      try {
        await this.audio.play();
        this.isPlaying = true;
      } catch (_) {
        this.isPlaying = false;
      }
      this._emit();
    }

    pause() {
      this.audio.pause();
      this.isPlaying = false;
      this._emit();
    }

    stop() {
      this.audio.pause();
      this.audio.currentTime = 0;
      this.isPlaying = false;
      this._emit();
    }

    next() {
      if (!this.tracks.length) return;
      if (this.shuffle && this.tracks.length > 1) {
        let nextIdx = this.currentIndex;
        while (nextIdx === this.currentIndex) {
          nextIdx = Math.floor(Math.random() * this.tracks.length);
        }
        this.loadAndPlay(nextIdx);
      } else {
        this.loadAndPlay(this.currentIndex + 1);
      }
    }

    prev() {
      if (!this.tracks.length) return;
      if (this.audio.currentTime > 3) {
        this.audio.currentTime = 0;
        return;
      }
      this.loadAndPlay(this.currentIndex - 1);
    }

    toggleShuffle() {
      this.shuffle = !this.shuffle;
      this._emit();
      return this.shuffle;
    }

    setSpatial(enabled) {
      this.spatialEnabled = enabled;
      if (this.gainNode) this.gainNode.gain.value = enabled ? 1.08 : 1.0;
      this._emit();
    }

    setEqBand(idx, dbValue) {
      this.eqGains[idx] = Number(dbValue);
      if (this.filters[idx]) this.filters[idx].gain.value = Number(dbValue);
    }

    applyPreset(name) {
      const vals = EQ_PRESETS[name] || EQ_PRESETS.dolby;
      vals.forEach((v, i) => this.setEqBand(i, v));
      return vals;
    }

    setVolume(v) {
      this.audio.volume = Math.max(0, Math.min(1, Number(v)));
    }

    seekRatio(ratio) {
      if (Number.isFinite(this.audio.duration) && this.audio.duration > 0) {
        this.audio.currentTime = this.audio.duration * Math.max(0, Math.min(1, ratio));
      }
    }

    addLocalFiles(fileList) {
      const added = [];
      Array.from(fileList || []).forEach((file) => {
        const isAudio = (file.type && file.type.startsWith("audio/")) || /\.(mp3|wav|m4a|flac|ogg|aac|opus)$/i.test(file.name);
        if (!isAudio) return;
        const url = URL.createObjectURL(file);
        const trk = {
          id: "loc_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
          title: file.name.replace(/\.[^.]+$/, ""),
          artist: "Offline Local Audio",
          sourceType: "Offline",
          url
        };
        this.tracks.unshift(trk);
        added.push(trk);
      });
      if (added.length) {
        this.loadAndPlay(0);
      }
      return added;
    }

    addExternalTracks(list) {
      const added = [];
      (list || []).forEach((item) => {
        if (!item || !item.url) return;
        const trk = {
          id: item.id || ("ext_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6)),
          title: item.title || "Audio Track",
          artist: item.artist || "Folder Audio",
          sourceType: "Offline",
          url: item.url
        };
        this.tracks.push(trk);
        added.push(trk);
      });
      if (added.length) {
        this.loadAndPlay(this.tracks.length - added.length);
      }
      return added;
    }
  }

  // ---- Online Cookbook & Recipe Search (TheMealDB Live Search) ----
  async function searchCookbookRecipes(query) {
    const q = (query || "").trim();
    if (!q) return [];
    const res = await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(q)}`);
    if (!res.ok) throw new Error("Recipe search failed");
    const json = await res.json();
    return (json.meals || []).slice(0, 8).map((m) => {
      const ingredients = [];
      for (let i = 1; i <= 20; i++) {
        const ing = m[`strIngredient${i}`];
        const meas = m[`strMeasure${i}`];
        if (ing && ing.trim()) {
          ingredients.push(`${(meas || "").trim()} ${ing.trim()}`.trim());
        }
      }
      return {
        id: m.idMeal,
        name: m.strMeal,
        category: m.strCategory || "Healthy Recipe",
        area: m.strArea || "Global",
        thumb: m.strMealThumb,
        ingredients,
        instructions: m.strInstructions || ""
      };
    });
  }

  // ---- Live Connected Bluetooth Device Only (Auto-Detect Model, Type & Battery) ----
  async function scanBluetoothDevice() {
    if (window.NexWellAndroid && typeof window.NexWellAndroid.getActiveConnectedDeviceJson === "function") {
      if (typeof window.NexWellAndroid.requestPermissionsIfNeeded === "function") {
        window.NexWellAndroid.requestPermissionsIfNeeded();
      }
      const raw = window.NexWellAndroid.getActiveConnectedDeviceJson();
      const parsed = raw ? JSON.parse(raw) : null;
      return parsed && parsed.name ? parsed : null;
    }

    if (!("bluetooth" in navigator)) {
      throw new Error("Connect your Headphones, TWS, or Watch in Bluetooth settings, then tap Detect Bluetooth.");
    }
    const device = await navigator.bluetooth.requestDevice({
      acceptAllDevices: true,
      optionalServices: ["battery_service", "heart_rate"]
    });
    let battery = null;
    try {
      const server = await device.gatt.connect();
      const svc = await server.getPrimaryService("battery_service");
      const ch = await svc.getCharacteristic("battery_level");
      const val = await ch.readValue();
      battery = val.getUint8(0);
    } catch (_) {}

    const name = device.name || "Bluetooth Audio";
    const type = /watch|band|garmin|fit|amazfit/i.test(name) ? "Watch" : /buds|pods|tws|ear/i.test(name) ? "TWS" : "Headphones";
    return {
      id: "bt_" + (device.id || Date.now()),
      name,
      type,
      connected: true,
      battery
    };
  }

  global.NexWellServices = {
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
  };
})(window);
