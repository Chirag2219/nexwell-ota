/* ==========================================================================
   NexWell — Multi-Language Localization Dictionary
   Supports: English, Kannada, Tamil, Telugu, Hindi, Malayalam, Marathi, Bengali, Spanish, French
   ========================================================================== */

(function (global) {
  const LANGUAGES = [
    { code: "en", label: "English" },
    { code: "kn", label: "ಕನ್ನಡ (Kannada)" },
    { code: "ta", label: "தமிழ் (Tamil)" },
    { code: "te", label: "తెలుగు (Telugu)" },
    { code: "hi", label: "हिन्दी (Hindi)" },
    { code: "ml", label: "മലയാളം (Malayalam)" },
    { code: "mr", label: "मराठी (Marathi)" },
    { code: "bn", label: "বাংলা (Bengali)" },
    { code: "es", label: "Español (Spanish)" },
    { code: "fr", label: "Français (French)" }
  ];

  const T = {
    en: {
      tab_home: "Home", tab_workouts: "Workout Plan", tab_diet: "Diet Plan", tab_photos: "Photos", tab_settings: "Settings",
      donate: "Donate", light: "Light", dark: "Dark",
      music_title: "Spatial Dolby Music", devices_title: "Connected Devices", water_alarms_title: "Water & Alarms",
      reset_water: "Reset", test_alert: "Test", set_alarm: "+ Set Alarm",
      checkin_cal: "Workout Check-In Calendar", weekly_plan: "Weekly Workout Plan (Mon–Sun)", add_exercise: "+ Add Exercise",
      body_title: "Weight, Height & Goal", update_diet: "Update Metrics & Daily Diet", daily_diet_title: "Daily Auto-Updated Online Diet",
      cookbook_title: "Online Cookbook & Recipe Search", search_btn: "Search",
      upload_photos: "Upload Daily Photos", save_photo: "Save Daily Photo", timeline_title: "Daily-Wise Timeline",
      user_details: "User Details & Photo", save_profile: "Save User Details",
      google_sync_title: "Google Sign-In & Drive Sync", emergency_title: "Emergency Contact & SOS Bar",
      language_title: "App Language", dev_title: "Developer & Donation",
      greeting_morning: "Good morning", greeting_afternoon: "Good afternoon", greeting_evening: "Good evening",
      no_songs: "No songs loaded yet. Tap Folder or Songs to load offline music."
    },
    kn: {
      tab_home: "ಮುಖಪುಟ", tab_workouts: "ವ್ಯಾಯಾಮ", tab_diet: "ಆಹಾರ", tab_photos: "ಫೋಟೋಗಳು", tab_settings: "ಸೆಟ್ಟಿಂಗ್ಸ್",
      donate: "ದೇಣಿಗೆ", light: "ಲೈಟ್", dark: "ಡಾರ್ಕ್",
      music_title: "ಡಾಲ್ಬಿ ಮ್ಯೂಸಿಕ್ ಪ್ಲೇಯರ್", devices_title: "ಸಂಪರ್ಕಿತ ಸಾಧನಗಳು", water_alarms_title: "ನೀರು ಮತ್ತು ಅಲಾರಾಂ",
      reset_water: "ಮರುಹೊಂದಿಸಿ", test_alert: "ಪರೀಕ್ಷೆ", set_alarm: "+ ಅಲಾರಾಂ ಸೇರಿಸಿ",
      checkin_cal: "ವ್ಯಾಯಾಮ ಹಾಜರಾತಿ ಕ್ಯಾಲೆಂಡರ್", weekly_plan: "ವಾರದ ವ್ಯಾಯಾಮ ಯೋಜನೆ", add_exercise: "+ ವ್ಯಾಯಾಮ ಸೇರಿಸಿ",
      body_title: "ತೂಕ, ಎತ್ತರ ಮತ್ತು ಗುರಿ", update_diet: "ಆಹಾರ ಯೋಜನೆ ನವೀಕರಿಸಿ", daily_diet_title: "ದೈನಂದಿನ ಆನ್‌ಲೈನ್ ಆಹಾರ ಯೋಜನೆ",
      cookbook_title: "ಆನ್‌ಲೈನ್ ಅಡುಗೆ ಪುಸ್ತಕ ಹುಡುಕಾಟ", search_btn: "ಹುಡುಕಿ",
      upload_photos: "ದೈನಂದಿನ ಫೋಟೋ ಅಪ್‌ಲೋಡ್", save_photo: "ಫೋಟೋ ಉಳಿಸಿ", timeline_title: "ದಿನವಾರು ಫೋಟೋಗಳು",
      user_details: "ಬಳಕೆದಾರರ ವಿವರಗಳು", save_profile: "ವಿವರಗಳನ್ನು ಉಳಿಸಿ",
      google_sync_title: "ಗೂಗಲ್ ಲಾಗಿನ್ ಮತ್ತು ಡ್ರೈವ್ ಸಿಂಕ್", emergency_title: "ತುರ್ತು ಸಂಪರ್ಕ ಮತ್ತು SOS",
      language_title: "ಅಪ್ಲಿಕೇಶನ್ ಭಾಷೆ", dev_title: "ಡೆವಲಪರ್ ಮತ್ತು ದೇಣಿಗೆ",
      greeting_morning: "ಶುಭೋದಯ", greeting_afternoon: "ಶುಭ ಮಧ್ಯಾಹ್ನ", greeting_evening: "ಶುಭ ಸಂಜೆ",
      no_songs: "ಯಾವುದೇ ಹಾಡುಗಳಿಲ್ಲ. ಆಫ್‌ಲೈನ್ ಹಾಡುಗಳನ್ನು ಸೇರಿಸಲು ಫೋಲ್ಡರ್ ಅಥವಾ ಹಾಡುಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ."
    },
    ta: {
      tab_home: "முகப்பு", tab_workouts: "உடற்பயிற்சி", tab_diet: "உணவு திட்டம்", tab_photos: "புகைப்படங்கள்", tab_settings: "அமைப்புகள்",
      donate: "நன்கொடை", light: "லைட்", dark: "டார்க்",
      music_title: "டால்பி இசை இயக்கி", devices_title: "இணைக்கப்பட்ட சாதனங்கள்", water_alarms_title: "தண்ணீர் & அலாரம்",
      reset_water: "மீட்டமை", test_alert: "சோதனை", set_alarm: "+ அலாரம் சேர்",
      checkin_cal: "உடற்பயிற்சி நாட்காட்டி", weekly_plan: "வாராந்திர உடற்பயிற்சி திட்டம்", add_exercise: "+ பயிற்சி சேர்",
      body_title: "எடை, உயரம் & இலக்கு", update_diet: "உணவு திட்டத்தை புதுப்பி", daily_diet_title: "தினசரி ஆன்லைன் உணவு திட்டம்",
      cookbook_title: "ஆன்லைன் சமையல் குறிப்பு தேடல்", search_btn: "தேடு",
      upload_photos: "தினசரி புகைப்படம் பதிவேற்று", save_photo: "புகைப்படம் சேமி", timeline_title: "தினசரி புகைப்படங்கள்",
      user_details: "பயனர் விவரங்கள்", save_profile: "விவரங்களை சேமி",
      google_sync_title: "கூகுள் உள்நுழைவு & டிரைவ்", emergency_title: "அவசர தொடர்பு & SOS",
      language_title: "செயலி மொழி", dev_title: "உருவாக்குநர் & நன்கொடை",
      greeting_morning: "காலை வணக்கம்", greeting_afternoon: "மதிய வணக்கம்", greeting_evening: "மாலை வணக்கம்",
      no_songs: "பாடல்கள் இல்லை. ஆஃப்லைன் பாடல்களைச் சேர்க்க Folder அல்லது Songs தட்டவும்."
    },
    te: {
      tab_home: "హోమ్", tab_workouts: "వ్యాయామం", tab_diet: "డైట్ ప్లాన్", tab_photos: "ఫోటోలు", tab_settings: "సెట్టింగ్స్",
      donate: "విరాళం", light: "లైట్", dark: "డార్క్",
      music_title: "డాల్బీ మ్యూజిక్ ప్లేయర్", devices_title: "కనెక్ట్ చేసిన పరికరాలు", water_alarms_title: "నీరు & అలారాలు",
      reset_water: "రీసెట్", test_alert: "టెస్ట్", set_alarm: "+ అలారం సెట్",
      checkin_cal: "వర్కౌట్ చెక్-ఇన్ క్యాలెండర్", weekly_plan: "వారపు వర్కౌట్ ప్లాన్", add_exercise: "+ వ్యాయామం జోడించు",
      body_title: "బరువు, ఎత్తు & లక్ష్యం", update_diet: "డైట్ అప్‌డేట్ చేయండి", daily_diet_title: "రోజువారీ ఆన్‌లైన్ డైట్ ప్లాన్",
      cookbook_title: "ఆన్‌లైన్ వంటకాల శోధన", search_btn: "వెతకండి",
      upload_photos: "రోజువారీ ఫోటో అప్‌లోడ్", save_photo: "ఫోటో సేవ్ చేయండి", timeline_title: "రోజువారీ ఫోటోలు",
      user_details: "వినియోగదారు వివరాలు", save_profile: "వివరాలు సేవ్ చేయండి",
      google_sync_title: "గూగుల్ లాగిన్ & డ్రైవ్ సింక్", emergency_title: "అత్యవసర నంబర్ & SOS",
      language_title: "యాప్ భాష", dev_title: "డెవలపర్ & విరాళం",
      greeting_morning: "శుభోదయం", greeting_afternoon: "శుభ మధ్యాహ్నం", greeting_evening: "శుభ సాయంత్రం",
      no_songs: "పాటలు లేవు. ఆఫ్‌లైన్ పాటల కోసం Folder లేదా Songs ఎంచుకోండి."
    },
    hi: {
      tab_home: "होम", tab_workouts: "वर्कआउट", tab_diet: "डाइट प्लान", tab_photos: "फ़ोटो", tab_settings: "सेटिंग्स",
      donate: "सहयोग", light: "लाइट", dark: "डार्क",
      music_title: "डॉल्बी म्यूज़िक प्लेयर", devices_title: "कनेक्टेड डिवाइस", water_alarms_title: "पानी और अलार्म",
      reset_water: "रीसेट", test_alert: "टेस्ट", set_alarm: "+ अलार्म सेट करें",
      checkin_cal: "वर्कआउट चेक-इन कैलेंडर", weekly_plan: "साप्ताहिक वर्कआउट प्लान", add_exercise: "+ एक्सरसाइज जोड़ें",
      body_title: "वज़न, लंबाई और लक्ष्य", update_diet: "डाइट प्लान अपडेट करें", daily_diet_title: "दैनिक ऑनलाइन डाइट प्लान",
      cookbook_title: "ऑनलाइन रेसिपी सर्च", search_btn: "खोजें",
      upload_photos: "दैनिक फ़ोटो अपलोड", save_photo: "फ़ोटो सेव करें", timeline_title: "दैनिक फ़ोटो टाइमलाइन",
      user_details: "उपयोगकर्ता विवरण", save_profile: "विवरण सेव करें",
      google_sync_title: "गूगल साइन-इन और ड्राइव सिंक", emergency_title: "आपातकालीन संपर्क और SOS",
      language_title: "ऐप भाषा", dev_title: "डेवलपर और दान",
      greeting_morning: "सुप्रभात", greeting_afternoon: "नमस्कार", greeting_evening: "शुभ संध्या",
      no_songs: "कोई गाना लोड नहीं है। ऑफ़लाइन गाने जोड़ने के लिए Folder या Songs चुनें।"
    },
    ml: {
      tab_home: "ഹോം", tab_workouts: "വർക്ക്ഔട്ട്", tab_diet: "ഡയറ്റ് പ്ലാൻ", tab_photos: "ഫോട്ടോകൾ", tab_settings: "സെറ്റിംഗ്സ്",
      donate: "സംഭാവന", light: "ലൈറ്റ്", dark: "ഡാർക്ക്",
      music_title: "ഡോൾബി മ്യൂസിക് പ്ലെയർ", devices_title: "കണക്റ്റഡ് ഉപകരണങ്ങൾ", water_alarms_title: "വെള്ളവും അലാറവും",
      reset_water: "റീസെറ്റ്", test_alert: "ടെസ്റ്റ്", set_alarm: "+ അലാറം",
      checkin_cal: "വർക്ക്ഔട്ട് കലണ്ടർ", weekly_plan: "പ്രതിവാര വർക്ക്ഔട്ട് പ്ലാൻ", add_exercise: "+ വ്യായാമം",
      body_title: "ഭാരം, ഉയരം, ലക്ഷ്യം", update_diet: "ഡയറ്റ് പുതുക്കുക", daily_diet_title: "ദൈനംദിന ഓൺലൈൻ ഡയറ്റ്",
      cookbook_title: "ഓൺലൈൻ പാചകക്കുറിപ്പ് തിരയൽ", search_btn: "തിരയുക",
      upload_photos: "ഫോട്ടോ അപ്‌ലോഡ്", save_photo: "സേവ് ചെയ്യുക", timeline_title: "ദിവസേനയുള്ള ഫോട്ടോകൾ",
      user_details: "ഉപയോക്തൃ വിവരങ്ങൾ", save_profile: "സേവ് ചെയ്യുക",
      google_sync_title: "ഗൂഗിൾ സൈൻ-ഇൻ & ഡ്രൈവ്", emergency_title: "എമർജൻസി കോൺടാക്റ്റ് & SOS",
      language_title: "ആപ്പ് ഭാഷ", dev_title: "ഡെവലപ്പർ & സംഭാവന",
      greeting_morning: "സുപ്രഭാതം", greeting_afternoon: "ശുഭ മധ്യാഹ്നം", greeting_evening: "ശുഭ സന്ധ്യ",
      no_songs: "പാട്ടുകളൊന്നുമില്ല. Folder അല്ലെങ്കിൽ Songs തിരഞ്ഞെടുക്കുക."
    },
    mr: {
      tab_home: "होम", tab_workouts: "वर्कआउट", tab_diet: "आहार योजना", tab_photos: "फोटो", tab_settings: "सेटिंग्ज",
      donate: "मदत", light: "लाइट", dark: "डार्क",
      music_title: "डॉल्बी म्युझिक प्लेअर", devices_title: "कनेक्टेड डिव्हाइसेस", water_alarms_title: "पाणी आणि अलार्म",
      reset_water: "रीसेट", test_alert: "चाचणी", set_alarm: "+ अलार्म लावा",
      checkin_cal: "वर्कआउट चेक-इन कॅलेंडर", weekly_plan: "साप्ताहिक वर्कआउट प्लॅन", add_exercise: "+ व्यायाम जोडा",
      body_title: "वजन, उंची आणि ध्येय", update_diet: "आहार अपडेट करा", daily_diet_title: "दैनिक ऑनलाइन आहार योजना",
      cookbook_title: "ऑनलाइन रेसिपी शोध", search_btn: "शोधा",
      upload_photos: "दैनिक फोटो अपलोड", save_photo: "फोटो सेव्ह करा", timeline_title: "दैनिक फोटो टाइमलाइन",
      user_details: "वापरकर्ता माहिती", save_profile: "माहिती सेव्ह करा",
      google_sync_title: "गुगल साइन-इन आणि ड्राइव्ह", emergency_title: "आपत्कालीन संपर्क आणि SOS",
      language_title: "अॅप भाषा", dev_title: "डेव्हलपर आणि देणगी",
      greeting_morning: "सुप्रभात", greeting_afternoon: "शुभ दुपार", greeting_evening: "शुभ संध्याकाळ",
      no_songs: "गाणी लोड केलेली नाहीत. ऑफलाइन गाणी जोडण्यासाठी Folder किंवा Songs निवडा."
    },
    bn: {
      tab_home: "হোম", tab_workouts: "ওয়ার্কআউট", tab_diet: "ডায়েট প্ল্যান", tab_photos: "ফটো", tab_settings: "সেটিংস",
      donate: "ডোনেট", light: "লাইট", dark: "ডার্ক",
      music_title: "ডলবি মিউজিক প্লেয়ার", devices_title: "সংযুক্ত ডিভাইস", water_alarms_title: "জল এবং অ্যালার্ম",
      reset_water: "রিসেট", test_alert: "টেস্ট", set_alarm: "+ অ্যালার্ম",
      checkin_cal: "ওয়ার্কআউট ক্যালেন্ডার", weekly_plan: "সাপ্তাহিক ওয়ার্কআউট", add_exercise: "+ ব্যায়াম যোগ করুন",
      body_title: "ওজন, উচ্চতা ও লক্ষ্য", update_diet: "ডায়েট আপডেট করুন", daily_diet_title: "দৈনিক অনলাইন ডায়েট",
      cookbook_title: "অনলাইন রেসিপি অনুসন্ধান", search_btn: "খুঁজুন",
      upload_photos: "দৈনিক ফটো আপলোড", save_photo: "ফটো সেভ করুন", timeline_title: "দৈনিক ফটো টাইমলাইন",
      user_details: "ব্যবহারকারীর তথ্য", save_profile: "তথ্য সেভ করুন",
      google_sync_title: "গুগল সাইন-ইন ও ড্রাইভ", emergency_title: "জরুরি যোগাযোগ ও SOS",
      language_title: "অ্যাপের ভাষা", dev_title: "ডেভেলপার ও ডোনেশন",
      greeting_morning: "সুপ্রভাত", greeting_afternoon: "শুভ অপরাহ্ন", greeting_evening: "শুভ সন্ধ্যা",
      no_songs: "কোনো গান লোড করা হয়নি। অফলাইন গানের জন্য Folder বা Songs বেছে নিন।"
    },
    es: {
      tab_home: "Inicio", tab_workouts: "Rutina", tab_diet: "Dieta", tab_photos: "Fotos", tab_settings: "Ajustes",
      donate: "Donar", light: "Claro", dark: "Oscuro",
      music_title: "Música Dolby Espacial", devices_title: "Dispositivos", water_alarms_title: "Agua y Alarmas",
      reset_water: "Reiniciar", test_alert: "Probar", set_alarm: "+ Alarma",
      checkin_cal: "Calendario de Entreno", weekly_plan: "Plan Semanal (Lun–Dom)", add_exercise: "+ Añadir Ejercicio",
      body_title: "Peso, Altura y Meta", update_diet: "Actualizar Dieta", daily_diet_title: "Dieta Diaria Online",
      cookbook_title: "Buscador de Recetas", search_btn: "Buscar",
      upload_photos: "Subir Fotos Diarias", save_photo: "Guardar Foto", timeline_title: "Galería Diaria",
      user_details: "Datos de Usuario", save_profile: "Guardar Perfil",
      google_sync_title: "Google y Drive Sync", emergency_title: "Contacto SOS y Pantalla Bloqueo",
      language_title: "Idioma de la App", dev_title: "Desarrollador y Donación",
      greeting_morning: "Buenos días", greeting_afternoon: "Buenas tardes", greeting_evening: "Buenas noches",
      no_songs: "Sin canciones. Selecciona Carpeta o Canciones para reproducir música."
    },
    fr: {
      tab_home: "Accueil", tab_workouts: "Entraînement", tab_diet: "Régime", tab_photos: "Photos", tab_settings: "Paramètres",
      donate: "Soutenir", light: "Clair", dark: "Sombre",
      music_title: "Audio Spatial Dolby", devices_title: "Appareils Connectés", water_alarms_title: "Eau & Alarmes",
      reset_water: "Réinitialiser", test_alert: "Tester", set_alarm: "+ Alarme",
      checkin_cal: "Calendrier d'Entraînement", weekly_plan: "Programme (Lun–Dim)", add_exercise: "+ Ajouter Exercice",
      body_title: "Poids, Taille & Objectif", update_diet: "Mettre à jour", daily_diet_title: "Régime Quotidien en Ligne",
      cookbook_title: "Recherche de Recettes", search_btn: "Rechercher",
      upload_photos: "Ajouter Photos", save_photo: "Enregistrer", timeline_title: "Journal Photo",
      user_details: "Profil Utilisateur", save_profile: "Enregistrer",
      google_sync_title: "Connexion Google & Drive", emergency_title: "Contact d'Urgence SOS",
      language_title: "Langue de l'App", dev_title: "Développeur & Don",
      greeting_morning: "Bonjour", greeting_afternoon: "Bon après-midi", greeting_evening: "Bonsoir",
      no_songs: "Aucune chanson chargée. Choisissez un Dossier ou des Chansons."
    }
  };

  function getDict(lang) {
    return T[lang] || T.en;
  }

  function applyTranslations(lang) {
    const dict = getDict(lang);
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (dict[key]) el.textContent = dict[key];
    });
  }

  global.NexWellI18n = {
    LANGUAGES,
    getDict,
    applyTranslations
  };
})(window);
