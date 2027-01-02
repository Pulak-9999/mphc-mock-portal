/* MPHC District Court AG-3 / Stenographer Prelims CBT — Candidate Portal
 * Zero-dependency vanilla JS CBT portal.
 */
(function () {
  "use strict";

  // ─── Constants & Defaults ───
  const DEFAULT_WEBHOOK = "";
  const LEGACY_WEBHOOK_TOKEN = "AKfycybxF6yQFOgJU7DvsIHasWoGJ37F6lNI7SojCpXWlHhZnarFNN-k8upSjsSZcjvOawTf6g";

  const DEFAULT_SB_URL = "https://wchzxlrhqjbwydfeneia.supabase.co";
  const DEFAULT_SB_KEY = "sb_publishable_3cfIb9-9mCQGazQZXZRGnA_mYftCj0w";

  const STORE = {
    settings: "mphc_portal_settings_v1",
    sessions: "mphc_portal_sessions_v1",
    history: "mphc_portal_history_v1",
    mistakes: "mphc_portal_mistakes_v1",
    bookmarks: "mphc_portal_bookmarks_v1",
    targets: "mphc_portal_targets_v1",
    qNotes: "mphc_portal_qnotes_v1",
    fcSr: "mphc_portal_fc_sr_v1",
    fcKnown: "mphc_portal_fc_known_v1",
    typingBest: "mphc_portal_typing_best_v1",
    dailyGoals: "mphc_portal_daily_goals_v1",
    reminders: "mphc_portal_reminders_v1",
    accounts: "mphc_portal_accounts_v2",
    activeUserId: "mphc_portal_active_user_v2",
    sbSession: "mphc_portal_sb_session_v1",
  };

  const DEFAULT_SETTINGS = {
    candidateName: "Candidate",
    candidateId: "MPHC-2027-0001",
    candidateUsername: "",
    theme: "sage",
    lang: "en",
    marking: "mphc", // "mphc" (+1/0) | "ssc" (+1/-0.25)
    traps: true,
    motion: true,
    sound: true,
    fontScale: "md", // "sm" | "md" | "lg"
    avatar: "male", // "male" (Gojo) | "female" (Mikasa)
    buddyVoice: true,
    buddyVoiceName: "", // "" = auto neural gender-matched voice | or explicit voiceURI/name
    buddyLang: "auto", // "auto" | "hi" | "en"
    buddyCoach: true,
    buddyStyle: "kdrama", // "kdrama" (Six Eyes Blue) | "light" (Reversal Red) | "cyber" (Hollow Purple)
    targetExamId: "mphc-ag3-steno",
    examDate: "2027-01-15",
    antiCopy: true,
    sbUrl: "",
    sbKey: "",
    webhookEnabled: false,
    webhookUrl: DEFAULT_WEBHOOK,
  };

  const DEFAULT_SECTIONS = [
    { id: 0, en: "G.K. & G.S. (inc. M.P. G.K.)", hi: "सामान्य ज्ञान एवं म.प्र. जीके", shortEn: "GK / MP GK", shortHi: "जीके / म.प्र." },
    { id: 1, en: "Maths & Logical Reasoning", hi: "गणित एवं तार्किक तर्कशक्ति", shortEn: "Maths / Reas", shortHi: "गणित / तर्क" },
    { id: 2, en: "General Hindi", hi: "सामान्य हिंदी", shortEn: "Hindi", shortHi: "हिंदी" },
    { id: 3, en: "General English", hi: "सामान्य अंग्रेजी", shortEn: "English", shortHi: "अंग्रेजी" },
    { id: 4, en: "Computer Knowledge", hi: "कंप्यूटर ज्ञान", shortEn: "Computer", shortHi: "कंप्यूटर" },
  ];

  const THEMES = [
    { id: "sage", icon: "⚖", en: "Broadsheet", hi: "ब्रॉडशीट", dots: ["#f8f9fb", "#111827", "#b91c1c"] },
    { id: "royal", icon: "🏛️", en: "High Court Royal", hi: "हाई कोर्ट रॉयल", dots: ["#f3f5f9", "#183153", "#b8860b"] },
    { id: "ocean", icon: "🌊", en: "Ocean Blue", hi: "ओशन ब्लू", dots: ["#eff6fc", "#0b5ed7", "#0891b2"] },
    { id: "warm", icon: "☕", en: "Warm Paper", hi: "वॉर्म पेपर", dots: ["#f6f0e4", "#9a4e1c", "#b47c24"] },
    { id: "lavender", icon: "💜", en: "Lavender Mist", hi: "लैवेंडर मिस्ट", dots: ["#f4f2fa", "#5e43a8", "#7456c4"] },
    { id: "slate", icon: "🌙", en: "Deep Slate", hi: "डीप स्लेट", dots: ["#0f1722", "#3b82f6", "#38bdf8"] },
    { id: "obsidian", icon: "⬛", en: "Obsidian OLED", hi: "ऑब्सीडियन OLED", dots: ["#07090b", "#10b981", "#2dd4bf"] },
    { id: "midnight", icon: "🖤", en: "Midnight Crimson", hi: "मिडनाइट क्रिमसन", dots: ["#0b090e", "#f43f5e", "#fb7185"] },
    { id: "cyber", icon: "🌌", en: "Carbon Indigo", hi: "कार्बन इंडिगो", dots: ["#090b14", "#818cf8", "#38bdf8"] },
    { id: "espresso", icon: "☕", en: "Noir Amber", hi: "नोयर अंबर", dots: ["#0f0d0a", "#f59e0b", "#fbbf24"] },
  ];

  const LEVEL_META = {
    "1": { en: "Level 1", hi: "लेवल 1", descEn: "Foundation", descHi: "फाउंडेशन", cls: "badge-lvl-1" },
    "2": { en: "Level 2", hi: "लेवल 2", descEn: "Exam Standard", descHi: "परीक्षा मानक", cls: "badge-lvl-2" },
    "3": { en: "Level 3", hi: "लेवल 3", descEn: "Challenger", descHi: "चैलेंजर", cls: "badge-lvl-3" },
  };

  const TRAP_REGEX =
    /\b(NOT|EXCEPT|INCORRECT|INCORRECTLY|FALSE|WRONG|LEAST|NEVER|EXCLUDING|WITHOUT|UNTRUE|MISMATCHED|ODD ONE OUT|LOWEST|HIGHEST|FIRST|ONLY)\b|(नहीं|असत्य|गलत|छोड़कर|सिवाय|असंगत|निम्नतम|उच्चतम|न्यूनतम|सर्वाधिक|केवल)/gi;

  const I18N = {
    en: {
      brandName: "MockPulse",
      navMocks: "Mocks",
      navMistakes: "Mistakes",
      navReminders: "Reminders",
      navAnalytics: "Analytics",
      navTools: "Lab",
      navBlueprint: "Blueprint",
      hub: "Hub",
      back: "Back",
      pause: "Pause",
      paletteTitle: "Question Palette",
      legAnswered: "Answered",
      legNotAnswered: "Not Ans",
      legMarked: "Marked",
      legAnsMark: "Ans & Marked",
      legUnvisited: "Not Visited",
      prev: "Prev",
      clear: "Clear",
      markNext: "Mark & Next",
      saveNext: "Save & Next",
      submitTest: "Submit Test",
      pausedTitle: "⏸ Test Paused",
      pausedDesc: "Your timer and answers are safely saved. Click Resume whenever you're ready.",
      resumeBtn: "▶ Resume Exam",
      settingsTitle: "Settings & Profile",
      candidateName: "Candidate Name",
      candidateId: "Candidate / Roll ID",
      theme: "Theme",
      defaultLang: "Default Language",
      defaultMarking: "Default Marking",
      targetExamDate: "Target Exam Date",
      trapDefault: "Highlight Exam Trap Words",
      trapDefaultSub: "Auto-highlights NOT, EXCEPT, INCORRECT, नहीं, असत्य, etc.",
      motionToggle: "Live Animations & Study Buddy",
      motionSub: "Gentle petals, hero motion, and tips on the front page (always off during exams).",
      soundToggle: "Gentle Sound Effects",
      soundSub: "Soft tactile clicks, bookmark chimes, and completion chord (silent option anytime).",
      scratchTitle: "Rough Work Scratchpad",
      antiCopyToggle: "Exam Anti-Copy Deterrent",
      antiCopySub: "Blocks casual text selection, copy, and right-click on active exam questions.",
      secs: "SEC",
      webhookToggle: "Sync Results to Google Sheets",
      webhookSub: "Sends summary scorecard on submit (optional webhook).",
      webhookUrl: "Google Sheets Webhook URL",
      exportBackup: "Export Backup JSON",
      importBackup: "Import Backup JSON",
      cancel: "Cancel",
      save: "Save Settings",
      heroEyebrow: "MPHC District Court • Prelims CBT",
      heroTitle: "Ready for your exam?",
      heroDesc: "Focused bilingual practice, diagnostics, and revision.",
      startNewBtn: "Start Practice →",
      countdownLabel: "Exam Countdown",
      days: "DAYS",
      hours: "HRS",
      mins: "MIN",
      examToday: "Exam Day!",
      kpiMocks: "Total Mocks",
      kpiQuestions: "Total Questions",
      kpiCompleted: "Completed",
      kpiAvg: "Avg Score",
      kpiBest: "Best Score",
      kpiAcc: "Overall Accuracy",
      tabAll: "All Mocks",
      tabNewPyq: "★ New & PYQ 2027",
      searchPlaceholder: "Search by set #, topic, edition, title…",
      statusAll: "All Status",
      statusTodo: "Not Started",
      statusProg: "In Progress",
      statusDone: "Completed",
      sortSmart: "Sort: New & PYQ First",
      sortLevel: "Sort: Level ↑",
      sortSetDesc: "Sort: Set # ↓",
      sortScore: "Sort: Best Score ↓",
      startMock: "Start Mock",
      resumeMock: "Resume",
      reattempt: "Reattempt",
      reviewLast: "Review",
      noMocksFound: "No mocks match your filters",
      noMocksSub: "Try clearing the search query or switching to All Mocks.",
      clearFilters: "Clear Filters",
      footerLeft: "MockPulse CBT • All-Exam Mock Series & Study Hub",
      footerRight: "MockPulse by Pulak • Bilingual Candidate Portal",
    },
    hi: {
      brandName: "MockPulse",
      navMocks: "मॉक टेस्ट",
      navMistakes: "गलतियाँ",
      navReminders: "रिमाइंडर",
      navAnalytics: "विश्लेषण",
      navTools: "लैब",
      navBlueprint: "ब्लूप्रिंट",
      hub: "होम",
      back: "वापस",
      pause: "रोकें",
      paletteTitle: "प्रश्न पैलेट",
      legAnswered: "उत्तर दिया",
      legNotAnswered: "अनुत्तरित",
      legMarked: "चिह्नित",
      legAnsMark: "उत्तर + चिह्नित",
      legUnvisited: "अदेखा",
      prev: "पिछला",
      clear: "मिटाएँ",
      markNext: "चिह्नित करें",
      saveNext: "सेव व अगला",
      submitTest: "सबमिट करें",
      pausedTitle: "⏸ परीक्षा रुकी हुई है",
      pausedDesc: "आपका समय और सभी उत्तर सुरक्षित हैं। तैयार होने पर फिर से शुरू करें।",
      resumeBtn: "▶ परीक्षा जारी रखें",
      settingsTitle: "सेटिंग्स एवं प्रोफ़ाइल",
      candidateName: "अभ्यर्थी का नाम",
      candidateId: "रोल / अभ्यर्थी आईडी",
      theme: "थीम",
      defaultLang: "डिफ़ॉल्ट भाषा",
      defaultMarking: "अंक योजना",
      targetExamDate: "परीक्षा तिथि",
      trapDefault: "ट्रैप शब्द हाइलाइट करें",
      trapDefaultSub: "NOT, EXCEPT, नहीं, असत्य जैसे शब्दों को स्वतः हाइलाइट करता है।",
      motionToggle: "लाइव एनीमेशन व स्टडी बडी",
      motionSub: "होम पेज पर कोमल पंखुड़ियाँ व टिप्स (परीक्षा के दौरान स्वतः बंद)।",
      soundToggle: "कोमल साउंड इफ़ेक्ट्स",
      soundSub: "क्लिक, बुकमार्क चाइम और पूर्ण होने पर हल्की धुन (कभी भी म्यूट करें)।",
      scratchTitle: "रफ़ वर्क स्क्रैचपैड",
      antiCopyToggle: "परीक्षा कॉपी-सुरक्षा (Deterrent)",
      antiCopySub: "सक्रिय परीक्षा के दौरान प्रश्नों को कॉपी करने व राइट-क्लिक को रोकता है।",
      secs: "सेकंड",
      webhookToggle: "Google Sheets सिंक",
      webhookSub: "सबमिट करने पर स्कोरकार्ड भेजता है (वैकल्पिक)।",
      webhookUrl: "Google Sheets Webhook URL",
      exportBackup: "बैकअप JSON डाउनलोड करें",
      importBackup: "बैकअप JSON अपलोड करें",
      cancel: "रद्द करें",
      save: "सेटिंग्स सेव करें",
      heroEyebrow: "म.प्र. उच्च न्यायालय • प्रारंभिक CBT",
      heroTitle: "परीक्षा के लिए तैयार हैं?",
      heroDesc: "सटीक द्विभाषी अभ्यास, विश्लेषण और रिवीज़न।",
      startNewBtn: "अभ्यास शुरू करें →",
      countdownLabel: "परीक्षा उलटी गिनती",
      days: "दिन",
      hours: "घंटे",
      mins: "मिनट",
      examToday: "आज परीक्षा है!",
      kpiMocks: "कुल मॉक",
      kpiQuestions: "कुल प्रश्न",
      kpiCompleted: "पूर्ण किए",
      kpiAvg: "औसत अंक",
      kpiBest: "सर्वश्रेष्ठ अंक",
      kpiAcc: "कुल सटीकता",
      tabAll: "सभी मॉक",
      tabNewPyq: "★ नए एवं PYQ 2027",
      searchPlaceholder: "सेट #, विषय, संस्करण खोजें…",
      statusAll: "सभी स्थिति",
      statusTodo: "शुरू नहीं",
      statusProg: "जारी है",
      statusDone: "पूर्ण",
      sortSmart: "क्रम: नए और PYQ पहले",
      sortLevel: "क्रम: लेवल ↑",
      sortSetDesc: "क्रम: सेट # ↓",
      sortScore: "क्रम: सर्वश्रेष्ठ अंक ↓",
      startMock: "शुरू करें",
      resumeMock: "जारी रखें",
      reattempt: "पुनः प्रयास",
      reviewLast: "समीक्षा",
      noMocksFound: "इस फ़िल्टर में कोई मॉक नहीं मिला",
      noMocksSub: "खोज शब्द हटाएँ या 'सभी मॉक' टैब चुनें।",
      clearFilters: "फ़िल्टर साफ़ करें",
      footerLeft: "MockPulse CBT • सभी परीक्षाएँ व द्विभाषी अभ्यास पोर्टल",
      footerRight: "MockPulse by Pulak • द्विभाषी अभ्यर्थी पोर्टल",
    },
  };

  // ─── State ───
  const manifest = window.__MPHC_MANIFEST__ || { sections: DEFAULT_SECTIONS, mocks: [] };
  const SECTIONS = (manifest.sections && manifest.sections.length === 5) ? manifest.sections : DEFAULT_SECTIONS;

  let settings = loadJson(STORE.settings, {});
  settings = Object.assign({}, DEFAULT_SETTINGS, settings);
  if (settings.webhookUrl && settings.webhookUrl.includes(LEGACY_WEBHOOK_TOKEN)) {
    settings.webhookUrl = "";
    settings.webhookEnabled = false;
  }

  let sessions = loadJson(STORE.sessions, {});
  let history = loadJson(STORE.history, []);
  let mistakes = loadJson(STORE.mistakes, []);
  let bookmarks = loadJson(STORE.bookmarks, {});
  let targetScores = loadJson(STORE.targets, [16, 16, 17, 15, 16]);
  if (!Array.isArray(targetScores) || targetScores.length !== 5) targetScores = [16, 16, 17, 15, 16];

  // In-memory cache of loaded mock payloads: id -> { meta, questions }
  const loadedMocks = Object.create(null);
  let pendingRegisterPayload = null;

  // Global hook used by lazy-loaded mocks/sets/<id>.js
  window.__MPHC_REGISTER_MOCK__ = function (payload) {
    pendingRegisterPayload = payload;
    if (payload && payload.meta && payload.meta.id) {
      loadedMocks[payload.meta.id] = payload;
    }
  };

  // UI view state
  let currentView = "home";
  let homeTab = "all"; // all | new | lvl-1 | lvl-2 | lvl-3
  let homeSearch = "";
  let homeStatus = "all";
  let homeSort = "smart";
  let reviewFilter = "all";
  let reviewSecFilter = "all";
  let mistakeSecFilter = "all";
  let mistakeStatusFilter = "open"; // open | mastered | all
  let mistakeVaultTab = "mistakes"; // mistakes | bookmarks
  let historySearch = "";
  let lastResult = null;
  let navStack = []; // tracks view & feature history so Back steps cleanly everywhere
  const OPEN_MODAL_ORDER = [
    "confirm-modal",
    "cmdk-modal",
    "exam-gate-modal",
    "custom-test-modal",
    "exams-modal",
    "terms-modal",
    "shortcuts-modal",
    "id-card-modal",
    "settings-modal",
  ];

  // Exam engine state
  let activeExam = null;
  let examTickHandle = null;
  let lastAutosaveTs = 0;
  let countdownHandle = null;
  let confirmCallback = null;
  let buddyTipIdx = 0;
  let ambientBuilt = false;
  let audioCtx = null;
  let pomoMode = "focus"; // "focus" (25m) | "break" (5m)
  let pomoSecs = 25 * 60;
  let pomoHandle = null;
  let didCountUpOnce = false;
  // Max edition live FX, ambient soundscape, QotD & Exam Gate state
  let fxRaf = null;
  let fxParticles = [];
  let burstParticles = [];
  let fxPointer = { x: -999, y: -999 };
  let ambMode = "off"; // off | rain | brown | pad | forest | ocean | fireplace | lofi | library | alpha
  let ambVol = 0.5;
  let ambNodes = null;
  let ambMasterComp = null;
  let audioUnlocked = false;
  let qotdOffset = 0;
  let qotdCurrent = null; // { q, mockTitle, answeredSlot }
  let qotdLoading = false;
  let qotdError = false;
  let pendingGateMockId = null;
  let buddyMood = "idle"; // idle | speaking | happy | scolding | warning | thinking
  let buddyMoodUntil = 0;
  let buddyIsSpeaking = false;
  let buddyLastSpeech = { bubble: "", tts: "", lang: "en", mood: "idle" };
  let buddyWarnedQ = Object.create(null);
  let buddyWarnedClock = Object.create(null);
  let buddyRightStreak = 0;
  let buddyWrongStreak = 0;
  let buddyLastSpokenAt = 0;
  let buddyMin = (() => { try { return localStorage.getItem("mphc_buddy_min") === "1"; } catch (_) { return false; } })();
  let buddyPanelOpen = false;
  const buddyChatLog = [];
  let reminders = loadJson(STORE.reminders, []);
  if (!Array.isArray(reminders)) reminders = [];
  let remViewFilter = "today"; // "today" | "scheduled" | "all" | "flagged" | "completed" | "list:<id>"
  let remSearch = "";
  let remLastTickCheck = 0;

  // ─── Storage Helpers ───
  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }
  const USER_SCOPED_KEYS = [
    STORE.sessions,
    STORE.history,
    STORE.mistakes,
    STORE.bookmarks,
    STORE.targets,
    STORE.qNotes,
    STORE.fcSr,
    STORE.fcKnown,
    STORE.typingBest,
    STORE.dailyGoals,
    STORE.reminders,
  ];
  function saveJson(key, val) {
    try {
      const targetKey = (activeUser && USER_SCOPED_KEYS.includes(key))
        ? userStoreKey(activeUser.id, key)
        : key;
      localStorage.setItem(targetKey, JSON.stringify(val));
      if (activeUser && activeUser.isCloud && [STORE.sessions, STORE.mistakes, STORE.bookmarks, STORE.targets, STORE.qNotes, STORE.fcSr, STORE.fcKnown, STORE.typingBest].includes(key)) {
        if (typeof sbScheduleStateSync === "function") sbScheduleStateSync();
      }
      return true;
    } catch (e) {
      toast("Storage limit reached — export a backup JSON!", 4000);
      return false;
    }
  }

  // ─── Utilities ───
  function t(key) {
    const dict = I18N[settings.lang] || I18N.en;
    const raw = dict[key] !== undefined ? dict[key] : (I18N.en[key] || key);
    return raw.replace("{name}", settings.candidateName || "Candidate");
  }
  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
  function highlightTraps(text, enabled) {
    const safe = escapeHtml(text);
    if (!enabled) return safe;
    return safe.replace(TRAP_REGEX, '<mark class="trap-word">$&</mark>');
  }
  function formatClock(sec) {
    const s = Math.max(0, Math.floor(sec));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s % 60;
    const pad = (n) => String(n).padStart(2, "0");
    return h > 0 ? `${pad(h)}:${pad(m)}:${pad(r)}` : `${pad(m)}:${pad(r)}`;
  }
  function formatShortTime(sec) {
    const s = Math.max(0, Math.round(sec));
    if (s < 60) return `${s}s`;
    const m = Math.floor(s / 60);
    const r = s % 60;
    return r ? `${m}m ${r}s` : `${m}m`;
  }
  function levelKey(lvl) {
    const n = Number(lvl);
    if (!Number.isFinite(n) || n < 1.5) return "1";
    if (n < 2.5) return "2";
    return "3";
  }
  function levelInfo(lvl) {
    return LEVEL_META[levelKey(lvl)] || LEVEL_META["2"];
  }
  function bookmarkKey(q) {
    return (q.en_q || q.hi_q || "").trim().toLowerCase().slice(0, 120) + "::" + (q.topic || "");
  }
  function isBookmarked(q) {
    return !!bookmarks[bookmarkKey(q)];
  }
  function toggleBookmark(q) {
    const k = bookmarkKey(q);
    if (bookmarks[k]) delete bookmarks[k];
    else {
      bookmarks[k] = {
        savedAt: Date.now(),
        sec: q.sec,
        topic: q.topic || "",
        en_q: q.en_q || "",
        hi_q: q.hi_q || "",
        q: q,
      };
    }
    saveJson(STORE.bookmarks, bookmarks);
    return !!bookmarks[k];
  }
  function applyFontScale(scale) {
    const valid = ["sm", "md", "lg"].includes(scale) ? scale : "md";
    const shell = document.getElementById("exam-shell");
    if (shell) shell.setAttribute("data-font", valid);
    const fb = document.getElementById("exam-font-btn");
    if (fb) fb.textContent = valid === "sm" ? "A−" : valid === "lg" ? "A+" : "A";
  }
  function secName(secId, short) {
    const s = SECTIONS[secId] || SECTIONS[0];
    if (settings.lang === "hi") return short ? s.shortHi : s.hi;
    return short ? s.shortEn : s.en;
  }
  function qText(q, enKey, hiKey) {
    const primary = settings.lang === "hi" ? q[hiKey] : q[enKey];
    const fallback = settings.lang === "hi" ? q[enKey] : q[hiKey];
    return (primary && String(primary).trim()) ? primary : (fallback || "");
  }
  function toast(msg, ms) {
    const wrap = document.getElementById("toast-wrap");
    if (!wrap) return;
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transition = "opacity 0.25s ease";
      setTimeout(() => el.remove(), 260);
    }, ms || 2800);
  }
  function closeBuddyPanel() {
    const bp = document.getElementById("buddy-agent-panel");
    if (bp) bp.classList.add("hidden");
    buddyPanelOpen = false;
    if (typeof document !== "undefined" && document.body) {
      document.body.classList.remove("buddy-panel-open");
    }
  }
  function openConfirm(title, htmlBody, okLabel, onOk) {
    closeBuddyPanel();
    document.getElementById("confirm-title").textContent = title;
    document.getElementById("confirm-body").innerHTML = htmlBody;
    document.getElementById("confirm-ok-btn").textContent = okLabel || "Confirm";
    confirmCallback = onOk;
    const cm = document.getElementById("confirm-modal");
    cm.classList.remove("hidden");
    const box = cm.querySelector(".modal-box");
    if (box) box.scrollTop = 0;
    const okBtn = document.getElementById("confirm-ok-btn");
    if (okBtn && typeof okBtn.focus === "function") {
      setTimeout(() => { try { okBtn.focus(); } catch (_) {} }, 15);
    }
  }
  function setLoading(show, label) {
    const ov = document.getElementById("loading-overlay");
    document.getElementById("loading-text").textContent = label || (settings.lang === "hi" ? "मॉक लोड हो रहा है…" : "Loading mock…");
    ov.classList.toggle("hidden", !show);
  }
  function slugify(str) {
    return String(str || "mock")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 64) || "mock-set";
  }

  // Deterministic PRNG (mulberry32) for balanced reproducible option shuffling
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let z = Math.imul(a ^ (a >>> 15), 1 | a);
      z = (z + Math.imul(z ^ (z >>> 7), 61 | z)) ^ z;
      return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffleInPlace(arr, rng) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  // Builds exact balanced option permutations (25/25/25/25 for 100 Qs)
  function buildBalancedShuffles(questions, seed) {
    const rng = mulberry32(seed);
    const n = questions.length;
    const targets = [];
    for (let i = 0; i < n; i++) targets.push(i % 4);
    shuffleInPlace(targets, rng);

    return questions.map((q, i) => {
      const origAns = Number.isInteger(q.ans) ? q.ans : 0;
      const optCount = (q.en_opts || []).length || 4;
      if (optCount !== 4 || origAns < 0 || origAns > 3) {
        return { order: [0, 1, 2, 3].slice(0, optCount), ans: origAns };
      }
      const targetSlot = targets[i];
      const wrongs = [0, 1, 2, 3].filter((k) => k !== origAns);
      shuffleInPlace(wrongs, rng);
      const order = new Array(4);
      order[targetSlot] = origAns;
      let wi = 0;
      for (let s = 0; s < 4; s++) {
        if (s !== targetSlot) order[s] = wrongs[wi++];
      }
      return { order, ans: targetSlot };
    });
  }

  // Simple SHA-like stable fingerprint (matches normalized lowercase EN prompts)
  function computeFingerprint(questions) {
    const s = questions.map((q) => String(q.en_q || "").trim().toLowerCase().replace(/\s+/g, " ")).join("\n");
    let h1 = 0xdeadbeef ^ s.length;
    let h2 = 0x41c6ce57 ^ s.length;
    for (let i = 0; i < s.length; i++) {
      const ch = s.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (h2 >>> 0).toString(16).padStart(8, "0") + (h1 >>> 0).toString(16).padStart(8, "0").slice(0, 4);
  }

  // ─── All Mocks Index ───
  function getAllMocks() {
    return (manifest.mocks || []).slice();
  }
  function getMockEntry(id) {
    return getAllMocks().find((m) => m.id === id) || null;
  }

  // ─── Supabase Cloud Backend (gloomytech-exams, publishable key + strict RLS) ───
  let sbSession = (() => {
    try { const r = sessionStorage.getItem(STORE.sbSession); return r ? JSON.parse(r) : null; } catch (_) { return null; }
  })();
  let sbSyncTimer = null;
  function sbConfig() {
    const url = (settings.sbUrl || DEFAULT_SB_URL || "").trim().replace(/\/+$/, "");
    const key = (settings.sbKey || DEFAULT_SB_KEY || "").trim();
    return (url && key) ? { url, key } : null;
  }
  function saveSbSession(sess) {
    sbSession = sess || null;
    try {
      if (sbSession) sessionStorage.setItem(STORE.sbSession, JSON.stringify(sbSession));
      else sessionStorage.removeItem(STORE.sbSession);
    } catch (_) {}
  }
  function sbHeaders(token) {
    const cfg = sbConfig();
    const h = { apikey: cfg.key, "Content-Type": "application/json" };
    if (token) h.Authorization = "Bearer " + token;
    return h;
  }
  async function sbFetch(path, opts, useUserToken) {
    const cfg = sbConfig();
    if (!cfg) throw new Error("Supabase not configured");
    const token = useUserToken && sbSession ? sbSession.access_token : null;
    const headers = Object.assign({}, sbHeaders(token), (opts && opts.headers) || {});
    const ms = (opts && opts.timeoutMs) || 8500;
    let ctrl = null;
    let timer = null;
    const fetchOpts = Object.assign({}, opts || {}, { headers });
    delete fetchOpts.timeoutMs;
    if (!fetchOpts.signal && typeof AbortController === "function" && ms > 0) {
      ctrl = new AbortController();
      fetchOpts.signal = ctrl.signal;
      timer = setTimeout(() => { try { ctrl.abort(); } catch (_) {} }, ms);
    }
    try {
      return await fetch(cfg.url + path, fetchOpts);
    } finally {
      if (timer) clearTimeout(timer);
    }
  }
  async function sbAuthSignUp(email, password, fullName, username) {
    const res = await sbFetch("/auth/v1/signup", {
      method: "POST",
      body: JSON.stringify({ email, password, data: { full_name: fullName, username } }),
    }, false);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.msg || data.error_description || data.error || ("Sign-up failed (" + res.status + ")"));
      err.status = res.status;
      err.code = data.error_code || data.code || "";
      throw err;
    }
    return data;
  }
  async function sbAuthSignIn(email, password) {
    const res = await sbFetch("/auth/v1/token?grant_type=password", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }, false);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.error_description || data.msg || data.error || "Invalid email or password");
      err.status = res.status;
      err.code = data.error_code || data.code || "";
      throw err;
    }
    return data;
  }
  async function sbAuthSignOut() {
    if (!sbSession || !sbSession.access_token) { saveSbSession(null); return; }
    try { await sbFetch("/auth/v1/logout", { method: "POST" }, true); } catch (_) {}
    saveSbSession(null);
  }
  async function sbUpsertProfile(uid, name, username, email, rollId) {
    if (!sbSession) return;
    const row = { id: uid, full_name: name, username, email, roll_id: rollId, last_login_at: new Date().toISOString() };
    await sbFetch("/rest/v1/profiles?on_conflict=id", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=representation" },
      body: JSON.stringify(row),
    }, true);
  }
  async function sbFetchProfile(uid) {
    const res = await sbFetch(`/rest/v1/profiles?id=eq.${encodeURIComponent(uid)}&select=*`, { method: "GET" }, true);
    if (!res.ok) return null;
    const rows = await res.json().catch(() => []);
    return Array.isArray(rows) && rows.length ? rows[0] : null;
  }
  async function sbFetchPlan(uid) {
    try {
      const res = await sbFetch(`/rest/v1/entitlements?user_id=eq.${encodeURIComponent(uid)}&select=plan,valid_until`, { method: "GET" }, true);
      if (!res.ok) return "free";
      const rows = await res.json().catch(() => []);
      if (Array.isArray(rows) && rows[0]) {
        const vu = rows[0].valid_until ? new Date(rows[0].valid_until).getTime() : null;
        if (!vu || vu > Date.now()) return rows[0].plan || "free";
      }
    } catch (_) {}
    return "free";
  }
  async function sbPullCloudUser(uid) {
    if (!sbSession) return;
    try {
      const [attRes, stRes] = await Promise.all([
        sbFetch(`/rest/v1/attempts?user_id=eq.${encodeURIComponent(uid)}&order=submitted_at.desc&limit=250`, { method: "GET" }, true),
        sbFetch(`/rest/v1/user_state?user_id=eq.${encodeURIComponent(uid)}&select=*`, { method: "GET" }, true),
      ]);
      if (attRes.ok) {
        const rows = await attRes.json().catch(() => []);
        if (Array.isArray(rows) && rows.length) {
          history = rows.map((r) => {
            const aud = (r.audit_stats && typeof r.audit_stats === "object") ? r.audit_stats : {};
            return {
              attemptId: r.id,
              mockId: r.mock_id,
              title: r.title,
              titleHi: r.title_hi || r.title,
              level: r.level || 2,
              setNumber: r.set_number,
              submittedAt: r.submitted_at,
              marking: r.marking || "mphc",
              score: Number(r.score),
              total: Number(r.total),
              pct: Number(r.pct),
              accuracy: Number(r.accuracy),
              correct: Number(r.correct || 0),
              wrong: Number(r.wrong || 0),
              skipped: Number(r.skipped || 0),
              slowCount: Number(aud.slowCount || 0),
              flipRightToWrong: Number(aud.flipRightToWrong || 0),
              flipWrongToRight: Number(aud.flipWrongToRight || 0),
              guessRight: Number(aud.guessRight || 0),
              guessTotal: Number(aud.guessTotal || 0),
              sureWrong: Number(aud.sureWrong || 0),
              tabSwitches: Number(aud.tabSwitches || 0),
              timeSpent: Number(r.time_spent || 0),
              secSummary: Array.isArray(r.sec_stats) ? r.sec_stats : [],
            };
          });
          try { localStorage.setItem(userStoreKey(uid, STORE.history), JSON.stringify(history)); } catch (_) {}
        }
      }
      if (stRes.ok) {
        const rows = await stRes.json().catch(() => []);
        if (Array.isArray(rows) && rows[0]) {
          const st = rows[0];
          if (Array.isArray(st.mistakes)) { mistakes = st.mistakes; try { localStorage.setItem(userStoreKey(uid, STORE.mistakes), JSON.stringify(mistakes)); } catch (_) {} }
          if (st.bookmarks && typeof st.bookmarks === "object") { bookmarks = st.bookmarks; try { localStorage.setItem(userStoreKey(uid, STORE.bookmarks), JSON.stringify(bookmarks)); } catch (_) {} }
          if (Array.isArray(st.target_scores) && st.target_scores.length === 5) { targetScores = st.target_scores; try { localStorage.setItem(userStoreKey(uid, STORE.targets), JSON.stringify(targetScores)); } catch (_) {} }
          if (st.fc_known && typeof st.fc_known === "object") { fcKnown = st.fc_known; try { localStorage.setItem(userStoreKey(uid, STORE.fcKnown), JSON.stringify(fcKnown)); } catch (_) {} }
          if (st.fc_sr && typeof st.fc_sr === "object") { srData = st.fc_sr; try { localStorage.setItem(userStoreKey(uid, STORE.fcSr), JSON.stringify(srData)); } catch (_) {} }
          if (st.q_notes && typeof st.q_notes === "object") { qNotes = st.q_notes; try { localStorage.setItem(userStoreKey(uid, STORE.qNotes), JSON.stringify(qNotes)); } catch (_) {} }
          if (st.typing_best && typeof st.typing_best === "object") { typingBestWpm = st.typing_best; try { localStorage.setItem(userStoreKey(uid, STORE.typingBest), JSON.stringify(typingBestWpm)); } catch (_) {} }
          if (st.sessions && typeof st.sessions === "object") { sessions = st.sessions; try { localStorage.setItem(userStoreKey(uid, STORE.sessions), JSON.stringify(sessions)); } catch (_) {} }
        }
      }
      setSyncStatus("synced", "Synced");
      if (currentView === "home") renderHome();
    } catch (_) {
      setSyncStatus(navigator.onLine ? "error" : "offline");
    }
  }
  function setSyncStatus(state, label) {
    const pill = document.getElementById("sync-status-pill");
    if (!pill) return;
    pill.classList.remove("synced", "syncing", "error", "offline");
    pill.classList.add(state);
    const lbl = pill.querySelector(".sync-lbl");
    if (lbl) lbl.textContent = label || (state === "synced" ? "Synced" : state === "syncing" ? "Syncing" : state === "error" ? "Sync err" : state === "offline" ? "Offline" : "Local");
    pill.title = state === "synced" ? "Cloud synced" : state === "syncing" ? "Syncing changes to cloud…" : state === "error" ? "Cloud sync failed — saved locally" : state === "offline" ? "Offline mode — saved locally" : "Stored locally on this device";
  }

  // Personal question notes store (keyed by bookmarkKey(q))
  let qNotes = loadJson("mphc_portal_qnotes_v1", {});
  let srData = loadJson("mphc_portal_fc_sr_v1", {}); // cardId -> { interval, ease, reps, due }
  let customTestSrc = "all";
  let peekOtherLang = false;
  let strictModeFlag = false;
  let tabSwitchCount = 0;

  async function sbPushAttempt(rec) {
    if (!sbSession || !activeUser || !activeUser.isCloud) return;
    setSyncStatus("syncing", "Syncing");
    try {
      const res = await sbFetch("/rest/v1/attempts", {
        method: "POST",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify({
          user_id: activeUser.id,
          mock_id: rec.mockId || null,
          title: rec.title,
          title_hi: rec.titleHi || rec.title,
          level: rec.level || 2,
          set_number: rec.setNumber || null,
          score: rec.score,
          total: rec.total,
          pct: rec.pct,
          accuracy: rec.accuracy,
          correct: rec.correct,
          wrong: rec.wrong,
          skipped: rec.skipped,
          time_spent: rec.timeSpent || 0,
          marking: rec.marking || "mphc",
          sec_stats: rec.secSummary || [],
          audit_stats: {
            slowCount: rec.slowCount || 0,
            flipRightToWrong: rec.flipRightToWrong || 0,
            flipWrongToRight: rec.flipWrongToRight || 0,
            guessRight: rec.guessRight || 0,
            guessTotal: rec.guessTotal || 0,
            sureWrong: rec.sureWrong || 0,
            tabSwitches: rec.tabSwitches || 0,
          },
          submitted_at: rec.submittedAt || new Date().toISOString(),
        }),
      }, true);
      setSyncStatus(res.ok ? "synced" : "error");
    } catch (_) {
      setSyncStatus(navigator.onLine ? "error" : "offline");
    }
  }
  function sbScheduleStateSync() {
    if (!sbSession || !activeUser || !activeUser.isCloud) {
      setSyncStatus(navigator.onLine ? "local" : "offline", navigator.onLine ? "Local" : "Offline");
      return;
    }
    setSyncStatus("syncing", "Syncing");
    if (sbSyncTimer) clearTimeout(sbSyncTimer);
    sbSyncTimer = setTimeout(async () => {
      try {
        const res = await sbFetch("/rest/v1/user_state?on_conflict=user_id", {
          method: "POST",
          headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
          body: JSON.stringify({
            user_id: activeUser.id,
            mistakes: mistakes.slice(0, 400),
            bookmarks,
            target_scores: targetScores,
            fc_known: fcKnown,
            fc_sr: srData,
            q_notes: qNotes,
            typing_best: typingBestWpm,
            sessions,
            updated_at: new Date().toISOString(),
          }),
        }, true);
        setSyncStatus(res.ok ? "synced" : "error");
      } catch (_) {
        setSyncStatus(navigator.onLine ? "error" : "offline");
      }
    }, 900);
  }
  async function sbFetchMockQuestions(mockId) {
    const res = await sbFetch(`/rest/v1/mock_questions?mock_id=eq.${encodeURIComponent(mockId)}&order=q_id.asc&select=q_id,sec,topic,en_q,hi_q,en_opts,hi_opts,ans,en_exp,hi_exp,en_trick,hi_trick,en_trap,hi_trap`, { method: "GET" }, true);
    if (!res.ok) throw new Error("Cloud question fetch HTTP " + res.status);
    const rows = await res.json();
    if (!Array.isArray(rows) || !rows.length) return { locked: true, questions: [] };
    return {
      locked: false,
      questions: rows.map((r) => ({
        id: r.q_id, sec: r.sec, topic: r.topic,
        en_q: r.en_q, hi_q: r.hi_q,
        en_opts: r.en_opts, hi_opts: r.hi_opts,
        ans: r.ans,
        en_exp: r.en_exp, hi_exp: r.hi_exp,
        en_trick: r.en_trick, hi_trick: r.hi_trick,
        en_trap: r.en_trap, hi_trap: r.hi_trap,
      })),
    };
  }

  // Lazy-loads a mock payload by ID (Supabase RLS protected when signed into cloud, offline local fallback)
  async function loadMockPayload(entry) {
    if (!entry) throw new Error("Mock not found");
    if (loadedMocks[entry.id]) return loadedMocks[entry.id];
    if (sbSession && sbSession.access_token && navigator.onLine !== false) {
      try {
        const res = await sbFetchMockQuestions(entry.id);
        if (res.locked) {
          throw new Error(settings.lang === "hi" ? "🔒 यह मॉक पेड प्लान में लॉक है — अनलॉक करने हेतु प्रशिक्षक से संपर्क करें।" : "🔒 Paid access required to unlock this mock set.");
        }
        const payload = { meta: entry, questions: res.questions };
        loadedMocks[entry.id] = payload;
        return payload;
      } catch (err) {
        if (String(err.message || "").includes("Paid access") || String(err.message || "").includes("पेड प्लान")) throw err;
        // Network issue -> gracefully fall back to offline cached script below
      }
    }
    return new Promise((resolve, reject) => {
      pendingRegisterPayload = null;
      const script = document.createElement("script");
      script.src = entry.path;
      script.async = true;
      const timer = setTimeout(() => {
        script.remove();
        reject(new Error("Timed out loading " + entry.path));
      }, 15000);
      script.onload = () => {
        clearTimeout(timer);
        script.remove();
        if (loadedMocks[entry.id]) return resolve(loadedMocks[entry.id]);
        if (pendingRegisterPayload) {
          loadedMocks[entry.id] = pendingRegisterPayload;
          return resolve(pendingRegisterPayload);
        }
        reject(new Error("Mock script did not register payload: " + entry.path));
      };
      script.onerror = () => {
        clearTimeout(timer);
        script.remove();
        reject(new Error("Failed to load " + entry.path));
      };
      document.head.appendChild(script);
    });
  }

  // ─── Theme & Language Sync ───
  // ─── Synthesized Web Audio SFX + Reliable Mobile/Desktop Unlock ───
  function ensureAudioCtx() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!audioCtx || audioCtx.state === "closed") {
        audioCtx = new AC();
        ambMasterComp = null;
        audioUnlocked = false;
      }
      if (audioCtx.state === "suspended" && typeof audioCtx.resume === "function") {
        audioCtx.resume().catch(() => {});
      }
      if (!audioUnlocked && audioCtx.state !== "closed") {
        audioUnlocked = true;
        try {
          const b = audioCtx.createBuffer(1, 1, audioCtx.sampleRate || 22050);
          const s = audioCtx.createBufferSource();
          s.buffer = b;
          s.connect(audioCtx.destination);
          s.start(0);
        } catch (_) {}
      }
      return audioCtx;
    } catch (_) {
      return null;
    }
  }
  function getAudioOutNode(ctx) {
    if (ambMasterComp && ambMasterComp.context === ctx) return ambMasterComp;
    ambMasterComp = null;
    try {
      if (typeof ctx.createDynamicsCompressor === "function") {
        const comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -12;
        comp.knee.value = 14;
        comp.ratio.value = 2.5;
        comp.attack.value = 0.008;
        comp.release.value = 0.14;
        comp.connect(ctx.destination);
        ambMasterComp = comp;
        return comp;
      }
    } catch (_) {}
    return ctx.destination;
  }
  function playSfx(kind) {
    if (settings.sound === false) return;
    try {
      const ctx = ensureAudioCtx();
      if (!ctx) return;
      if (ctx.state === "suspended" && typeof ctx.resume === "function") {
        ctx.resume().catch(() => {});
      }
      const out = getAudioOutNode(ctx);
      const now = (ctx.currentTime || 0) + 0.005;
      const tone = (freq, start, dur, vol, type, endFreq) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type || "sine";
        osc.frequency.setValueAtTime(freq, now + start);
        if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, now + start + dur);
        gain.gain.setValueAtTime(0.0001, now + start);
        gain.gain.linearRampToValueAtTime(vol, now + start + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + start + dur);
        osc.connect(gain);
        gain.connect(out);
        osc.start(now + start);
        osc.stop(now + start + dur + 0.03);
      };
      if (kind === "tap") {
        tone(620, 0, 0.048, 0.12, "triangle", 410);
        tone(1240, 0, 0.022, 0.045, "sine", 860);
      } else if (kind === "chime") {
        tone(880, 0, 0.16, 0.13, "triangle");
        tone(1318.5, 0.07, 0.24, 0.11, "sine");
      } else if (kind === "success") {
        [523.25, 659.25, 783.99, 987.77, 1174.66].forEach((f, idx) => tone(f, idx * 0.075, 0.36, 0.12, "triangle"));
      }
    } catch (_) {}
  }
  function updateSoundBtn() {
    const b = document.getElementById("sound-toggle-btn");
    if (!b) return;
    const on = settings.sound !== false;
    b.textContent = on ? "🔊" : "🔇";
    b.title = on ? "Sound ON (click to mute)" : "Sound muted (click to enable)";
  }
  function computeDailyStreak() {
    const days = new Set(
      history.filter((h) => h && h.submittedAt).map((h) => String(h.submittedAt).slice(0, 10))
    );
    if (!days.size) return 0;
    let streak = 0;
    const d = new Date();
    const fmt = (dt) => dt.toISOString().slice(0, 10);
    if (!days.has(fmt(d))) d.setDate(d.getDate() - 1);
    while (days.has(fmt(d))) {
      streak++;
      d.setDate(d.getDate() - 1);
    }
    return streak;
  }
  function formatPomo(sec) {
    const m = Math.floor(Math.max(0, sec) / 60);
    const s = Math.max(0, sec) % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }
  function syncPomoDom() {
    const tEl = document.getElementById("pomo-time-display");
    const sEl = document.getElementById("pomo-sub-display");
    const bEl = document.getElementById("pomo-toggle-btn");
    if (tEl) tEl.textContent = formatPomo(pomoSecs);
    if (sEl) {
      sEl.textContent = pomoMode === "focus"
        ? (settings.lang === "hi" ? "25 मिनट गहन अध्ययन सत्र" : "25-min deep focus session")
        : (settings.lang === "hi" ? "5 मिनट आँखों व पानी का ब्रेक" : "5-min water & eye break");
    }
    if (bEl) bEl.textContent = pomoHandle ? (settings.lang === "hi" ? "⏸ रोकें" : "⏸ Pause") : (settings.lang === "hi" ? "▶ शुरू" : "▶ Start");
  }
  function togglePomoTimer() {
    if (pomoHandle) {
      clearInterval(pomoHandle);
      pomoHandle = null;
      playSfx("tap");
      syncPomoDom();
      return;
    }
    playSfx("tap");
    pomoHandle = setInterval(() => {
      pomoSecs--;
      if (pomoSecs <= 0) {
        clearInterval(pomoHandle);
        pomoHandle = null;
        playSfx("success");
        launchConfetti();
        toast(pomoMode === "focus"
          ? (settings.lang === "hi" ? "शाबाश! 25 मिनट का फ़ोकस पूरा — 5 मिनट ब्रेक लो 💧" : "Nice work! 25m focus complete — take a 5m break 💧")
          : (settings.lang === "hi" ? "ब्रेक पूरा — फिर से शुरू करने को तैयार! ✨" : "Break over — ready for the next round! ✨"), 4500);
        pomoMode = pomoMode === "focus" ? "break" : "focus";
        pomoSecs = pomoMode === "focus" ? 25 * 60 : 5 * 60;
      }
      syncPomoDom();
    }, 1000);
    syncPomoDom();
  }
  function resetPomoTimer(mode) {
    if (pomoHandle) { clearInterval(pomoHandle); pomoHandle = null; }
    if (mode) pomoMode = mode;
    pomoSecs = pomoMode === "focus" ? 25 * 60 : 5 * 60;
    playSfx("tap");
    syncPomoDom();
  }
  function renderCmdkList(query) {
    const list = document.getElementById("cmdk-list");
    if (!list) return;
    const q = (query || "").trim().toLowerCase();
    const hi = settings.lang === "hi";
    const activeMeta = getActiveExamMeta();
    const examMocks = getFilteredExamMocks();
    const items = [];
    examMocks.forEach((m) => {
      items.push({
        group: hi ? "मॉक टेस्ट" : "Mock Tests",
        label: hi ? (m.titleHi || m.title) : m.title,
        hint: `Level ${m.level} • ${m.questionCount} Qs`,
        run: () => launchMock(m.id, !!sessions[m.id]),
      });
    });
    if (examMocks.length) {
      SECTIONS.forEach((s) => {
        items.push({
          group: hi ? "त्वरित अनुभाग ड्रिल" : "Sectional Drills",
          label: `${hi ? s.shortHi : s.shortEn} — 20 Qs`,
          hint: "24 min",
          run: () => launchSectionalDrill(s.id),
        });
      });
    }
    THEMES.forEach((th) => {
      items.push({
        group: hi ? "थीम बदलें" : "Switch Theme",
        label: `${th.icon} ${hi ? th.hi : th.en}`,
        hint: settings.theme === th.id ? "Active" : "Apply",
        run: () => {
          settings.theme = th.id;
          saveJson(STORE.settings, settings);
          applyTheme(th.id);
          playSfx("chime");
        },
      });
    });
    [
      { label: hi ? "🌐 भाषा बदलें (EN ↔ हिंदी)" : "🌐 Toggle Language (EN ↔ हिंदी)", hint: "L", run: () => applyLanguage(hi ? "en" : "hi") },
      { label: hi ? "⏰ अध्ययन रिमाइंडर (Apple-Style)" : "⏰ Study Reminders (Apple-Style)", hint: "View", run: () => showView("reminders") },
      { label: hi ? "📓 मिस्टेक नोटबुक" : "📓 Mistake Notebook", hint: "View", run: () => showView("mistakes") },
      { label: hi ? "📊 प्रदर्शन विश्लेषण" : "📊 Analytics & Ledger", hint: "View", run: () => showView("analytics") },
      { label: hi ? "🎯 लक्ष्य परीक्षा बदलें (सभी भारतीय परीक्षाएँ)" : `🎯 Change Target Exam (${EXAM_CATALOG.length} Indian Exams)`, hint: "Menu", run: () => openExamsModal() },
      { label: hi ? "⚖️ परीक्षा ब्लूप्रिंट" : "⚖️ Exam Blueprint", hint: "View", run: () => showView("blueprint") },
      { label: hi ? "🃏 फ़्लैशकार्ड रिवीज़न" : "🃏 Flashcards Deck", hint: "Lab", run: () => { labTab = "flashcards"; showView("tools"); } },
      { label: hi ? "⌨ टाइपिंग WPM लैब" : "⌨ Typing WPM Lab", hint: "Lab", run: () => { labTab = "typing"; showView("tools"); } },
      ...(examMocks.length ? [{ label: hi ? "🎯 कमज़ोर विषय ऑटो-क्विज़" : "🎯 Weak-Topic Auto-Quiz", hint: "Drill", run: () => launchWeakTopicQuiz() }] : [{ label: `${hi ? activeMeta.hi : activeMeta.name}: ${hi ? "अभी 0 मॉक उपलब्ध" : "0 mocks uploaded yet"}`, hint: "Switch Exam", run: () => openExamsModal() }]),
      { label: hi ? "📜 नियम, गोपनीयता व अस्वीकरण" : "📜 Terms & Legal Notice", hint: "Modal", run: () => { const m = document.getElementById("terms-modal"); if (m) m.classList.remove("hidden"); } },
      { label: hi ? "⚙ सेटिंग्स" : "⚙ Settings & Profile", hint: "Modal", run: () => openSettingsModal() },
    ].forEach((x) => items.push({ group: hi ? "त्वरित क्रियाएँ" : "Quick Actions", label: x.label, hint: x.hint, run: x.run }));

    const matched = q ? items.filter((it) => (it.label + " " + it.group + " " + it.hint).toLowerCase().includes(q)) : items;
    if (!matched.length) {
      list.innerHTML = `<div style="padding:18px;text-align:center;color:var(--text-soft);font-size:0.86rem;">${hi ? "कुछ नहीं मिला" : "No matching command"}</div>`;
      return;
    }
    let lastGroup = "";
    list.innerHTML = matched.slice(0, 22).map((it, idx) => {
      const gh = it.group !== lastGroup ? `<div class="cmdk-group">${escapeHtml(it.group)}</div>` : "";
      lastGroup = it.group;
      return `${gh}<button type="button" class="cmdk-item" data-cmdk-idx="${idx}"><span>${escapeHtml(it.label)}</span><span class="cmdk-hint">${escapeHtml(it.hint)}</span></button>`;
    }).join("");
    list.querySelectorAll("[data-cmdk-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.getElementById("cmdk-modal").classList.add("hidden");
        const picked = matched[Number(btn.dataset.cmdkIdx)];
        if (picked) { playSfx("tap"); picked.run(); }
      });
    });
  }
  function openCmdk() {
    closeBuddyPanel();
    const modal = document.getElementById("cmdk-modal");
    const inp = document.getElementById("cmdk-input");
    if (!modal || !inp) return;
    playSfx("tap");
    inp.value = "";
    renderCmdkList("");
    modal.classList.remove("hidden");
    setTimeout(() => { try { inp.focus(); } catch (_) {} }, 30);
  }
  // Daily 3-dot micro-goal tracker (local date keyed)
  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }
  function getDailyGoals() {
    const raw = activeUser
      ? loadJson(userStoreKey(activeUser.id, STORE.dailyGoals), {})
      : loadJson(STORE.dailyGoals, {});
    const k = todayKey();
    if (!raw || raw.date !== k) return { date: k, qotd: false, fc: false, session: false };
    return raw;
  }
  function markDailyGoal(field) {
    const g = getDailyGoals();
    if (!g[field]) {
      g[field] = true;
      saveJson(STORE.dailyGoals, g);
      // Light up inline goal pill immediately if present on home
      const el = document.querySelector(`[data-goal-id="${field}"]`);
      if (el) el.classList.add("done");
    }
  }
  function getWeakestSectionFromHistory() {
    const secTot = [0, 0, 0, 0, 0];
    const secOk = [0, 0, 0, 0, 0];
    for (const h of history) {
      const arr = Array.isArray(h.secSummary) ? h.secSummary : (Array.isArray(h.secStats) ? h.secStats : null);
      if (arr) {
        arr.forEach((st, idx) => {
          const sid = st && typeof st.id === "number" ? st.id : idx;
          if (sid >= 0 && sid < 5 && st) {
            secTot[sid] += (st.correct || 0) + (st.wrong || 0);
            secOk[sid] += st.correct || 0;
          }
        });
      }
    }
    const ranked = [0, 1, 2, 3, 4]
      .filter((id) => secTot[id] >= 5)
      .map((id) => ({ id, acc: Math.round((secOk[id] / secTot[id]) * 100) }))
      .sort((a, b) => a.acc - b.acc);
    return ranked.length ? ranked[0] : null;
  }

  function getTimeGreetingHtml() {
    const h = new Date().getHours();
    const display = (activeUser && activeUser.username) || settings.candidateUsername || settings.candidateName || "Candidate";
    const nameHtml = `<span class="name-glow">${escapeHtml(display)}</span>`;
    if (settings.lang === "hi") {
      const sal = h < 12 ? "शुभ प्रभात" : h < 17 ? "शुभ दोपहर" : "शुभ संध्या";
      return `<span class="hero-greet-eyebrow">${sal}, ${nameHtml}</span><span class="hero-greet-main">${escapeHtml(t("heroTitle"))}</span>`;
    }
    const sal = h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
    return `<span class="hero-greet-eyebrow">${sal}, ${nameHtml}</span><span class="hero-greet-main">${escapeHtml(t("heroTitle"))}</span>`;
  }
  function animateCountUps() {
    if (didCountUpOnce || settings.motion === false || typeof window.requestAnimationFrame !== "function") return;
    didCountUpOnce = true;
    document.querySelectorAll("[data-count-to]").forEach((el) => {
      const target = Number(el.dataset.countTo);
      if (!Number.isFinite(target) || target <= 0) return;
      const startTs = Date.now();
      const dur = 680;
      const step = () => {
        const t = Math.min(1, (Date.now() - startTs) / dur);
        const eased = 1 - Math.pow(1 - t, 3);
        const val = Math.round(target * eased);
        el.textContent = target >= 100 ? val.toLocaleString() : String(val);
        if (t < 1) window.requestAnimationFrame(step);
      };
      el.textContent = "0";
      window.requestAnimationFrame(step);
    });
  }

  // ─── Interactive HiDPI Canvas Particle & Firefly Engine (Front Page Only) ───
  function getFxPalette(theme) {
    if (theme === "royal") return { main: "rgba(218, 175, 55, 0.55)", glow: "rgba(250, 224, 130, 0.45)", accent: "#eab308", meshA: "#1e3a8a", meshB: "#eab308", isDark: false };
    if (theme === "ocean") return { main: "rgba(56, 189, 248, 0.48)", glow: "rgba(186, 230, 253, 0.45)", accent: "#0284c7", meshA: "#0284c7", meshB: "#06b6d4", isDark: false };
    if (theme === "warm") return { main: "rgba(180, 124, 36, 0.44)", glow: "rgba(251, 211, 141, 0.38)", accent: "#b45309", meshA: "#9a4e1c", meshB: "#d97706", isDark: false };
    if (theme === "lavender") return { main: "rgba(147, 112, 219, 0.48)", glow: "rgba(233, 213, 255, 0.44)", accent: "#7c3aed", meshA: "#6d28d9", meshB: "#a855f7", isDark: false };
    if (theme === "slate") return { main: "rgba(147, 197, 253, 0.65)", glow: "rgba(253, 230, 138, 0.5)", accent: "#38bdf8", meshA: "#3b82f6", meshB: "#38bdf8", isDark: true };
    if (theme === "obsidian") return { main: "rgba(16, 185, 129, 0.55)", glow: "rgba(45, 212, 191, 0.46)", accent: "#10b981", meshA: "#10b981", meshB: "#2dd4bf", isDark: true };
    if (theme === "midnight") return { main: "rgba(244, 63, 94, 0.52)", glow: "rgba(251, 113, 133, 0.44)", accent: "#f43f5e", meshA: "#e11d48", meshB: "#fb7185", isDark: true };
    if (theme === "cyber") return { main: "rgba(129, 140, 248, 0.58)", glow: "rgba(56, 189, 248, 0.48)", accent: "#818cf8", meshA: "#6366f1", meshB: "#38bdf8", isDark: true };
    if (theme === "espresso") return { main: "rgba(245, 158, 11, 0.52)", glow: "rgba(251, 191, 36, 0.44)", accent: "#f59e0b", meshA: "#d97706", meshB: "#fbbf24", isDark: true };
    return { main: "rgba(185, 28, 28, 0.34)", glow: "rgba(56, 189, 248, 0.38)", accent: "#b91c1c", meshA: "#0f172a", meshB: "#b91c1c", isDark: false };
  }
  function stopFxCanvas() {
    if (fxRaf && typeof window.cancelAnimationFrame === "function") {
      window.cancelAnimationFrame(fxRaf);
    }
    fxRaf = null;
  }
  function startFxCanvas() {
    stopFxCanvas();
    if (settings.motion === false || activeExam) return;
    const canvas = document.getElementById("portal-fx-canvas");
    if (!canvas || typeof canvas.getContext !== "function") return;
    if (typeof window.requestAnimationFrame !== "function") return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = window.innerWidth || 1200;
      const h = window.innerHeight || 800;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { w, h };
    };
    let dims = resize();
    window.__MPHC_FX_RESIZE__ = resize;

    // 3D Geometry: faceted crystal octahedron + gem prism vertices & faces
    const OCTA_V = [
      [0, -1, 0], [1, 0, 0], [0, 0, 1], [-1, 0, 0], [0, 0, -1], [0, 1, 0],
    ];
    const OCTA_F = [
      [0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 1],
      [5, 2, 1], [5, 3, 2], [5, 4, 3], [5, 1, 4],
    ];
    const GEM_V = [
      [0, -1.25, 0],
      [0.85, -0.3, 0.45], [-0.45, -0.3, 0.85], [-0.85, -0.3, -0.45], [0.45, -0.3, -0.85],
      [0.85, 0.3, -0.45], [0.45, 0.3, 0.85], [-0.85, 0.3, 0.45], [-0.45, 0.3, -0.85],
      [0, 1.25, 0],
    ];
    const GEM_F = [
      [0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 1],
      [1, 6, 2], [2, 7, 3], [3, 8, 4], [4, 5, 1],
      [1, 5, 6], [2, 6, 7], [3, 7, 8], [4, 8, 5],
      [9, 6, 5], [9, 7, 6], [9, 8, 7], [9, 5, 8],
    ];

    const rotVec3 = (v, rx, ry, rz) => {
      const cx = Math.cos(rx), sx = Math.sin(rx);
      const cy = Math.cos(ry), sy = Math.sin(ry);
      const cz = Math.cos(rz), sz = Math.sin(rz);
      const y1 = v[1] * cx - v[2] * sx;
      const z1 = v[1] * sx + v[2] * cx;
      const x2 = v[0] * cy + z1 * sy;
      const z2 = -v[0] * sy + z1 * cy;
      return [x2 * cz - y1 * sz, x2 * sz + y1 * cz, z2];
    };
    const hexRgb = (hex) => {
      const h = String(hex || "#38bdf8").replace("#", "");
      if (h.length !== 6) return [56, 189, 248];
      return [parseInt(h.slice(0, 2), 16) || 0, parseInt(h.slice(2, 4), 16) || 0, parseInt(h.slice(4, 6), 16) || 0];
    };

    // Scroll-scrubbed 3D objects arranged across depth Z corridor
    const meshes3D = [
      { bx: -0.40, by: -0.22, bz: 360, size: 78, rx: 0.4, ry: 0.2, vr: 0.0042, kind: "gem", tone: "A" },
      { bx: 0.42,  by: -0.18, bz: 490, size: 88, rx: 0.8, ry: 1.1, vr: -0.0036, kind: "octa", tone: "B" },
      { bx: -0.38, by: 0.24,  bz: 640, size: 96, rx: 0.2, ry: 2.0, vr: 0.0032, kind: "octa", tone: "B" },
      { bx: 0.36,  by: 0.26,  bz: 790, size: 86, rx: 1.2, ry: 0.5, vr: -0.0045, kind: "gem", tone: "A" },
      { bx: 0.02,  by: -0.34, bz: 920, size: 112, rx: 0.6, ry: 1.7, vr: 0.0028, kind: "gem", tone: "B" },
    ];
    const rings3D = [
      { bx: 0, by: -0.02, bz: 430, r: 290, tiltX: 1.18, tiltY: 0.24, spd: 0.0024, dash: [14, 10], tone: "A" },
      { bx: 0, by: 0.06,  bz: 580, r: 370, tiltX: 1.32, tiltY: -0.28, spd: -0.0019, dash: [28, 12], tone: "B" },
      { bx: 0, by: -0.08, bz: 760, r: 440, tiltX: 1.08, tiltY: 0.16, spd: 0.0014, dash: [], tone: "A" },
    ];
    if (!fxParticles.length) {
      for (let i = 0; i < 40; i++) {
        fxParticles.push({
          x: (Math.random() - 0.5) * 2.2,
          y: (Math.random() - 0.5) * 1.8,
          z: 180 + Math.random() * 760,
          vz: 0.38 + Math.random() * 0.65,
          r: 1.6 + Math.random() * 2.8,
          phase: Math.random() * Math.PI * 2,
        });
      }
    }

    const skyColors = ["#f59e0b", "#38bdf8", "#a855f7", "#ec4899", "#eab308"];
    if (!window.__MPHC_SKY_STARS__) {
      const arr = [];
      for (let i = 0; i < 12; i++) {
        arr.push({
          x: Math.random() * dims.w,
          y: Math.random() * dims.h * 0.85,
          vy: 0.45 + Math.random() * 0.55,
          vx: (Math.random() - 0.5) * 0.28,
          r: 4.5 + Math.random() * 3.0,
          color: skyColors[i % skyColors.length],
          tw: Math.random() * Math.PI * 2,
          caught: false,
        });
      }
      window.__MPHC_SKY_STARS__ = arr;
    }

    const drawSkyStar = (x, y, r, color, rot) => {
      ctx.save();
      ctx.translate(x, y);
      const tail = ctx.createLinearGradient(0, -r * 4.2, 0, 0);
      tail.addColorStop(0, "rgba(255,255,255,0)");
      tail.addColorStop(1, color);
      ctx.globalAlpha = 0.28;
      ctx.strokeStyle = tail;
      ctx.lineWidth = Math.max(1.2, r * 0.34);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(0, -r * 4.2);
      ctx.lineTo(0, 0);
      ctx.stroke();
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.65, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.92;
      ctx.rotate(rot);
      ctx.fillStyle = color;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const rad = i % 2 === 0 ? r : r * 0.38;
        if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    let smoothScrollP = 0;
    let smoothCamX = 0;
    let smoothCamY = 0;
    let phase = 0;
    let lastFxTickTs = 0;
    let lastThemeCache = "";
    let cachedPal = null;
    let cachedRgbA = [56, 189, 248];
    let cachedRgbB = [244, 63, 94];

    const frame = (ts) => {
      if (settings.motion === false || activeExam) { stopFxCanvas(); return; }
      const nowTs = ts || Date.now();
      const targetMs = burstParticles.length ? 16 : 30;
      if (nowTs - lastFxTickTs < targetMs) {
        fxRaf = window.requestAnimationFrame(frame);
        return;
      }
      lastFxTickTs = nowTs;
      const w = window.innerWidth || 1200;
      const h = window.innerHeight || 800;
      ctx.clearRect(0, 0, w, h);

      if (settings.theme !== lastThemeCache || !cachedPal) {
        lastThemeCache = settings.theme;
        cachedPal = getFxPalette(settings.theme);
        cachedRgbA = hexRgb(cachedPal.meshA);
        cachedRgbB = hexRgb(cachedPal.meshB);
      }
      const pal = cachedPal;
      const rgbA = cachedRgbA;
      const rgbB = cachedRgbB;
      const docMax = Math.max(1, (document.documentElement.scrollHeight || h * 2) - h);
      const rawScrollP = Math.max(0, Math.min(1, (window.scrollY || 0) / docMax));
      smoothScrollP += (rawScrollP - smoothScrollP) * 0.085;

      const ptrX = fxPointer.x > -100 ? (fxPointer.x / Math.max(1, w) - 0.5) * 2 : 0;
      const ptrY = fxPointer.y > -100 ? (fxPointer.y / Math.max(1, h) - 0.5) * 2 : 0;
      smoothCamX += (ptrX * 68 - smoothCamX) * 0.06;
      smoothCamY += (ptrY * 44 - smoothCamY) * 0.06;

      phase += 0.014;
      const cx0 = w * 0.5;
      const cy0 = h * 0.5;
      const fov = 560 + smoothScrollP * 90;
      const travelZ = smoothScrollP * 640;
      const swirlA = smoothScrollP * Math.PI * 1.45;
      const lightDir = [0.42, -0.58, 0.70];
      const darkBoost = pal.isDark ? 1.38 : 0.86;

      // 1. Perspective 3D Architectural Horizon / Spatial Wave Ribbon
      const cols = w < 640 ? 18 : 26;
      const rows = 5;
      for (let rz = 0; rz < rows; rz++) {
        const zBase = 240 + ((rz * 155 - travelZ * 0.65) % 775 + 775) % 775;
        const fog = Math.max(0, Math.min(1, 1 - zBase / 960)) * 0.24 * darkBoost;
        if (fog < 0.015) continue;
        ctx.save();
        ctx.beginPath();
        ctx.strokeStyle = `rgba(${rz % 2 ? rgbB[0] : rgbA[0]},${rz % 2 ? rgbB[1] : rgbA[1]},${rz % 2 ? rgbB[2] : rgbA[2]},${fog.toFixed(3)})`;
        ctx.lineWidth = Math.max(0.8, (fov / (fov + zBase)) * 1.9);
        for (let ci = 0; ci <= cols; ci++) {
          const nx = (ci / cols - 0.5) * 2.4;
          const wx = nx * w * 0.72 - smoothCamX * 0.65;
          const waveY = h * 0.34 + Math.sin(nx * 2.6 + phase * 1.35 + rz * 0.85 + smoothScrollP * 5.2) * 58
            + Math.cos(nx * 1.4 - phase * 0.8 + rz) * 26 - smoothCamY * 0.45;
          const s = fov / (fov + zBase);
          const sx = cx0 + wx * s;
          const sy = cy0 + waveY * s;
          if (ci === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
        ctx.restore();
      }

      // 2. Depth-projected 3D Orbital Infinity / Gyroscope Rings reacting to scroll
      for (let ri = 0; ri < rings3D.length; ri++) {
        const ring = rings3D[ri];
        const zShift = ((ring.bz - travelZ) % 820 + 820) % 820 + 180;
        const s = fov / (fov + zShift);
        const fog = Math.max(0, Math.min(1, 1 - zShift / 980)) * (pal.isDark ? 0.42 : 0.24);
        if (fog < 0.02) continue;
        const col = ring.tone === "A" ? rgbA : rgbB;
        const rxA = ring.tiltX + smoothScrollP * 0.85 + Math.sin(phase * 0.55 + ri) * 0.14;
        const ryA = ring.tiltY + phase * ring.spd * 22 + smoothCamX * 0.0025;
        const segs = 44;
        ctx.save();
        ctx.strokeStyle = `rgba(${col[0]},${col[1]},${col[2]},${fog.toFixed(3)})`;
        ctx.lineWidth = Math.max(1.0, s * 2.1);
        if (ring.dash.length && ctx.setLineDash) ctx.setLineDash(ring.dash);
        ctx.beginPath();
        for (let si = 0; si <= segs; si++) {
          const ang = (si / segs) * Math.PI * 2;
          const p3 = rotVec3([Math.cos(ang) * ring.r, Math.sin(ang) * ring.r, 0], rxA, ryA, swirlA * 0.25);
          const pz = Math.max(40, zShift + p3[2]);
          const ps = fov / (fov + pz);
          const sx = cx0 + (p3[0] + ring.bx * w - smoothCamX) * ps;
          const sy = cy0 + (p3[1] + ring.by * h - smoothCamY) * ps;
          if (si === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
        ctx.restore();
      }

      // 3. Faceted 3D Polyhedra (Shaded Glass Crystals gliding past camera on scroll)
      const projectedPolys = [];
      for (let mi = 0; mi < meshes3D.length; mi++) {
        const m = meshes3D[mi];
        const zCur = ((m.bz - travelZ) % 860 + 860) % 860 + 160;
        const rx = m.rx + phase * m.vr * 45 + smoothScrollP * 2.6 + smoothCamY * 0.003;
        const ry = m.ry + phase * m.vr * 60 + swirlA + smoothCamX * 0.004;
        const verts = m.kind === "gem" ? GEM_V : OCTA_V;
        const faces = m.kind === "gem" ? GEM_F : OCTA_F;
        const worldX = m.bx * w - smoothCamX * 1.15;
        const worldY = (m.by + Math.sin(phase * 0.65 + mi) * 0.04) * h - smoothCamY * 0.9;
        const projV = verts.map((v) => {
          const rv = rotVec3(v, rx, ry, m.vr * 80 * smoothScrollP);
          const vz = Math.max(40, zCur + rv[2] * m.size);
          const s = fov / (fov + vz);
          return [
            cx0 + (worldX + rv[0] * m.size) * s,
            cy0 + (worldY + rv[1] * m.size) * s,
            rv[0] * m.size, rv[1] * m.size, rv[2] * m.size, vz,
          ];
        });
        const col = m.tone === "A" ? rgbA : rgbB;
        const fog = Math.max(0, Math.min(1, 1 - zCur / 980));
        faces.forEach((f) => {
          const a = projV[f[0]], b = projV[f[1]], c = projV[f[2]];
          const ux = b[2] - a[2], uy = b[3] - a[3], uz = b[4] - a[4];
          const vx = c[2] - a[2], vy = c[3] - a[3], vz = c[4] - a[4];
          let nx = uy * vz - uz * vy;
          let ny = uz * vx - ux * vz;
          let nz = ux * vy - uy * vx;
          const nLen = Math.hypot(nx, ny, nz) || 1;
          nx /= nLen; ny /= nLen; nz /= nLen;
          if (nz >= 0.05) return; // back-face cull away from viewer
          const avgZ = (a[5] + b[5] + c[5]) / 3;
          const lit = Math.max(0.18, Math.abs(nx * lightDir[0] + ny * lightDir[1] + nz * lightDir[2]));
          projectedPolys.push({ a, b, c, avgZ, lit, col, fog });
        });
      }
      projectedPolys.sort((p1, p2) => p2.avgZ - p1.avgZ);
      for (let pi = 0; pi < projectedPolys.length; pi++) {
        const pf = projectedPolys[pi];
        const fillA = pf.fog * (0.08 + pf.lit * 0.20) * darkBoost;
        const edgeA = pf.fog * (0.20 + pf.lit * 0.34) * darkBoost;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(pf.a[0], pf.a[1]);
        ctx.lineTo(pf.b[0], pf.b[1]);
        ctx.lineTo(pf.c[0], pf.c[1]);
        ctx.closePath();
        ctx.fillStyle = `rgba(${pf.col[0]},${pf.col[1]},${pf.col[2]},${Math.min(0.45, fillA).toFixed(3)})`;
        ctx.strokeStyle = `rgba(255,255,255,${Math.min(0.45, edgeA * 0.85).toFixed(3)})`;
        ctx.lineWidth = 0.85;
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // 4. Forward-Flying 3D Depth Dust & Pointer Bursts
      for (let i = 0; i < fxParticles.length; i++) {
        const p = fxParticles[i];
        p.z -= p.vz * 1.15;
        if (p.z < 60) {
          p.z = 920;
          p.x = (Math.random() - 0.5) * 2.2;
          p.y = (Math.random() - 0.5) * 1.8;
        }
        const zWarp = ((p.z - travelZ * 0.7) % 860 + 860) % 860 + 60;
        const s = fov / (fov + zWarp);
        const sx = cx0 + (p.x * w * 0.58 - smoothCamX * 1.2) * s;
        const sy = cy0 + (p.y * h * 0.58 - smoothCamY * 1.2) * s;
        const alpha = Math.max(0, Math.min(0.7, (1 - zWarp / 940) * (0.45 + 0.35 * Math.sin(phase * 2 + p.phase))));
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = i % 2 ? pal.glow : pal.main;
        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(0.8, p.r * s * 1.1), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 5. Shared Falling Galaxy Stars feeding bottom Puppy Lane
      const skyStars = window.__MPHC_SKY_STARS__ || [];
      const laneBottom = h + 18;
      for (let i = 0; i < skyStars.length; i++) {
        const s = skyStars[i];
        s.tw += 0.06;
        s.y += s.vy;
        s.x += s.vx + Math.sin(s.tw * 0.45) * 0.16;
        if (s.x < 24) s.x = 24;
        if (s.x > w - 24) s.x = w - 24;
        if (s.y > laneBottom || s.caught) {
          s.y = -18 - Math.random() * 90;
          s.x = 40 + Math.random() * Math.max(120, w - 80);
          s.vy = 0.45 + Math.random() * 0.55;
          s.color = skyColors[Math.floor(Math.random() * skyColors.length)];
          s.caught = false;
        }
        const sr = s.r * (0.88 + 0.16 * Math.sin(s.tw));
        drawSkyStar(s.x, s.y, sr, s.color, s.tw * 0.18);
      }
      for (let i = burstParticles.length - 1; i >= 0; i--) {
        const b = burstParticles[i];
        b.x += b.vx; b.y += b.vy;
        b.vx *= 0.96; b.vy *= 0.96;
        b.life -= 0.032;
        if (b.life <= 0) { burstParticles.splice(i, 1); continue; }
        ctx.save();
        ctx.globalAlpha = b.life * 0.85;
        ctx.fillStyle = pal.glow;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r * b.life, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      fxRaf = window.requestAnimationFrame(frame);
    };
    fxRaf = window.requestAnimationFrame(frame);
  }

  // ─── Procedural Ambient Focus Soundscape (100% Web Audio API, audible & offline) ───
  function stopAmbientSound() {
    if (ambNodes) {
      try { ambNodes.stop(); } catch (_) {}
      ambNodes = null;
    }
    ambMode = "off";
    syncAmbientUi();
  }
  function ambGainMult(mode) {
    if (mode === "rain") return 0.92;
    if (mode === "ocean" || mode === "fireplace") return 0.88;
    if (mode === "library" || mode === "forest" || mode === "brown") return 0.84;
    if (mode === "lofi" || mode === "pad" || mode === "alpha") return 0.78;
    return 0.82;
  }
  function setAmbientVolume(v) {
    ambVol = Math.max(0.05, Math.min(0.95, Number(v) || 0.5));
    if (ambNodes && ambNodes.gain && audioCtx) {
      const target = Math.max(0.08, ambVol * ambGainMult(ambMode));
      try {
        if (typeof ambNodes.gain.gain.setTargetAtTime === "function") {
          ambNodes.gain.gain.setTargetAtTime(target, audioCtx.currentTime || 0, 0.06);
        } else {
          ambNodes.gain.gain.value = target;
        }
      } catch (_) {
        try { ambNodes.gain.gain.value = target; } catch (_) {}
      }
    }
  }
  function makeNoiseBuf(mode) {
    const sr = audioCtx.sampleRate || 44100;
    const len = sr * 3;
    const buf = audioCtx.createBuffer(1, len, sr);
    const data = buf.getChannelData(0);
    // Pink noise (Paul Kellet 3-pole filter) gives crisp full rain/library frequencies,
    // while Brown noise gives deep fireplace/ocean warmth. Normalize cleanly near full scale.
    let b0 = 0, b1 = 0, b2 = 0, last = 0, peak = 0.001;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      let sample = 0;
      if (mode === "brown" || mode === "ocean" || mode === "fireplace") {
        last = (last + 0.025 * white) / 1.025;
        sample = last * 3.8 + white * 0.06;
      } else if (mode === "library") {
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        sample = b0 * 0.7 + b1 * 0.5 + white * 0.08;
      } else {
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        sample = (b0 + b1 + b2 + white * 0.35) * 0.24;
      }
      data[i] = sample;
      const absS = sample < 0 ? -sample : sample;
      if (absS > peak) peak = absS;
    }
    const norm = 0.88 / peak;
    for (let i = 0; i < len; i++) {
      data[i] = Math.max(-0.98, Math.min(0.98, data[i] * norm));
    }
    return buf;
  }
  function toggleAmbientSound(mode) {
    if (mode === ambMode) { stopAmbientSound(); playSfx("tap"); return; }
    stopAmbientSound();
    try {
      const ctx = ensureAudioCtx();
      if (!ctx) return toast("Ambient audio is not supported in this browser.");
      // Start graph synchronously within the user-click stack so Safari/iPadOS/Android WebView
      // never drop the gesture authorization before oscillators/BufferSources start.
      if (ctx.state === "suspended" && typeof ctx.resume === "function") {
        ctx.resume().catch(() => {});
      }
      try {
        if (ambNodes) { try { ambNodes.stop(); } catch (_) {} ambNodes = null; }
        ambMode = mode;
        const mult = ambGainMult(mode);
        const out = getAudioOutNode(ctx);
        const master = ctx.createGain();
        const now0 = ctx.currentTime || 0;
        const targetGain = Math.max(0.14, ambVol * mult);
        master.gain.setValueAtTime(0.001, now0);
        master.gain.linearRampToValueAtTime(targetGain, now0 + 0.18);
        master.connect(out);
        const cleanups = [];
        const safeStop = (fn) => cleanups.push(() => { try { fn(); } catch (_) {} });

        if (mode === "rain") {
          // Layered realistic rain: crisp patter bandpass + soft low shower bed + subtle droplets
          const src = ctx.createBufferSource();
          src.buffer = makeNoiseBuf("rain");
          src.loop = true;
          const midFilt = ctx.createBiquadFilter();
          midFilt.type = "bandpass";
          midFilt.frequency.value = 1450;
          midFilt.Q.value = 0.35;
          const midGain = ctx.createGain();
          midGain.gain.value = 0.95;

          const lowFilt = ctx.createBiquadFilter();
          lowFilt.type = "lowpass";
          lowFilt.frequency.value = 420;
          const lowGain = ctx.createGain();
          lowGain.gain.value = 0.58;

          src.connect(midFilt); midFilt.connect(midGain); midGain.connect(master);
          src.connect(lowFilt); lowFilt.connect(lowGain); lowGain.connect(master);
          src.start(0);

          const rainDrop = () => {
            if (ambMode !== "rain" || !audioCtx || audioCtx.state === "closed") return;
            const now = ctx.currentTime || 0;
            const o = ctx.createOscillator();
            const g = ctx.createGain();
            const base = 620 + Math.random() * 880;
            o.type = "sine";
            o.frequency.setValueAtTime(base, now);
            o.frequency.exponentialRampToValueAtTime(base * 1.38, now + 0.045);
            g.gain.setValueAtTime(0.0001, now);
            g.gain.linearRampToValueAtTime(0.055, now + 0.008);
            g.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
            o.connect(g); g.connect(master);
            o.start(now); o.stop(now + 0.09);
          };
          const dropIv = setInterval(rainDrop, 380);
          safeStop(() => { clearInterval(dropIv); src.stop(); src.disconnect(); midFilt.disconnect(); midGain.disconnect(); lowFilt.disconnect(); lowGain.disconnect(); master.disconnect(); });
        } else if (mode === "brown" || mode === "library") {
          const src = ctx.createBufferSource();
          src.buffer = makeNoiseBuf(mode);
          src.loop = true;
          const filt = ctx.createBiquadFilter();
          filt.type = "lowpass";
          filt.frequency.value = mode === "library" ? 1150 : 780;
          const bedGain = ctx.createGain();
          bedGain.gain.value = 1.0;
          src.connect(filt);
          filt.connect(bedGain);
          bedGain.connect(master);
          src.start(0);
          safeStop(() => { src.stop(); src.disconnect(); filt.disconnect(); bedGain.disconnect(); master.disconnect(); });
        } else if (mode === "ocean") {
          const src = ctx.createBufferSource();
          src.buffer = makeNoiseBuf("ocean");
          src.loop = true;
          const filt = ctx.createBiquadFilter();
          filt.type = "lowpass";
          filt.frequency.value = 720;
          const waveGain = ctx.createGain();
          waveGain.gain.value = 0.78;
          const lfo = ctx.createOscillator();
          const lfoAmt = ctx.createGain();
          lfo.frequency.value = 0.14;
          lfoAmt.gain.value = 0.34;
          lfo.connect(lfoAmt);
          lfoAmt.connect(waveGain.gain);
          src.connect(filt);
          filt.connect(waveGain);
          waveGain.connect(master);
          src.start(0); lfo.start(0);
          safeStop(() => { src.stop(); lfo.stop(); src.disconnect(); lfo.disconnect(); lfoAmt.disconnect(); filt.disconnect(); waveGain.disconnect(); master.disconnect(); });
        } else if (mode === "forest") {
          const src = ctx.createBufferSource();
          src.buffer = makeNoiseBuf("rain");
          src.loop = true;
          const filt = ctx.createBiquadFilter();
          filt.type = "bandpass";
          filt.frequency.value = 920;
          filt.Q.value = 0.48;
          src.connect(filt);
          filt.connect(master);
          src.start(0);
          const chirp = () => {
            if (ambMode !== "forest" || !audioCtx) return;
            const now = ctx.currentTime || 0;
            const o = ctx.createOscillator();
            const g = ctx.createGain();
            o.type = "sine";
            const base = 1750 + Math.random() * 680;
            o.frequency.setValueAtTime(base, now);
            o.frequency.exponentialRampToValueAtTime(base * 1.24, now + 0.08);
            o.frequency.exponentialRampToValueAtTime(base * 0.92, now + 0.16);
            g.gain.setValueAtTime(0.0001, now);
            g.gain.linearRampToValueAtTime(0.22, now + 0.03);
            g.gain.exponentialRampToValueAtTime(0.0001, now + 0.19);
            o.connect(g); g.connect(master);
            o.start(now); o.stop(now + 0.22);
          };
          chirp();
          const chirpIv = setInterval(chirp, 3800);
          safeStop(() => { clearInterval(chirpIv); src.stop(); src.disconnect(); filt.disconnect(); master.disconnect(); });
        } else if (mode === "fireplace") {
          const src = ctx.createBufferSource();
          src.buffer = makeNoiseBuf("fireplace");
          src.loop = true;
          const filt = ctx.createBiquadFilter();
          filt.type = "lowpass";
          filt.frequency.value = 460;
          src.connect(filt);
          filt.connect(master);
          src.start(0);
          const pop = () => {
            if (ambMode !== "fireplace" || !audioCtx) return;
            const now = ctx.currentTime || 0;
            const len = Math.floor((ctx.sampleRate || 44100) * 0.03);
            const pb = ctx.createBuffer(1, len, ctx.sampleRate || 44100);
            const pd = pb.getChannelData(0);
            for (let i = 0; i < len; i++) pd[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.24));
            const ps = ctx.createBufferSource();
            ps.buffer = pb;
            const pg = ctx.createGain();
            pg.gain.value = 0.55;
            const pf = ctx.createBiquadFilter();
            pf.type = "highpass"; pf.frequency.value = 1000;
            ps.connect(pf); pf.connect(pg); pg.connect(master);
            ps.start(now);
          };
          pop();
          const popIv = setInterval(pop, 580);
          safeStop(() => { clearInterval(popIv); src.stop(); src.disconnect(); filt.disconnect(); master.disconnect(); });
        } else if (mode === "lofi") {
          const chords = [
            [174.61, 220.0, 261.63, 329.63],
            [164.81, 196.0, 246.94, 293.66],
            [146.83, 174.61, 220.0, 261.63],
            [130.81, 164.81, 196.0, 246.94],
          ];
          let step = 0;
          const lpf = ctx.createBiquadFilter();
          lpf.type = "lowpass"; lpf.frequency.value = 1150;
          lpf.connect(master);
          const playChord = () => {
            if (ambMode !== "lofi" || !audioCtx) return;
            const now = ctx.currentTime || 0;
            const notes = chords[step % chords.length];
            step++;
            notes.forEach((f, idx) => {
              const o = ctx.createOscillator();
              const g = ctx.createGain();
              o.type = idx % 2 === 0 ? "triangle" : "sine";
              o.frequency.value = f;
              if (o.detune) o.detune.value = (idx - 1.5) * 3;
              g.gain.setValueAtTime(0.0001, now);
              g.gain.linearRampToValueAtTime(0.28, now + 0.35);
              g.gain.exponentialRampToValueAtTime(0.0001, now + 3.7);
              o.connect(g); g.connect(lpf);
              o.start(now); o.stop(now + 3.9);
            });
          };
          playChord();
          const chIv = setInterval(playChord, 3700);
          safeStop(() => { clearInterval(chIv); lpf.disconnect(); master.disconnect(); });
        } else if (mode === "alpha") {
          const oL = ctx.createOscillator();
          const oR = ctx.createOscillator();
          oL.type = "sine"; oR.type = "sine";
          oL.frequency.value = 210; oR.frequency.value = 220;
          const gL = ctx.createGain(); gL.gain.value = 0.42;
          const gR = ctx.createGain(); gR.gain.value = 0.42;
          if (typeof ctx.createChannelMerger === "function") {
            const merger = ctx.createChannelMerger(2);
            oL.connect(gL); gL.connect(merger, 0, 0);
            oR.connect(gR); gR.connect(merger, 0, 1);
            merger.connect(master);
            oL.start(0); oR.start(0);
            safeStop(() => { oL.stop(); oR.stop(); oL.disconnect(); oR.disconnect(); gL.disconnect(); gR.disconnect(); merger.disconnect(); master.disconnect(); });
          } else {
            oL.connect(gL); gL.connect(master);
            oR.connect(gR); gR.connect(master);
            oL.start(0); oR.start(0);
            safeStop(() => { oL.stop(); oR.stop(); master.disconnect(); });
          }
        } else if (mode === "pad") {
          const freqs = [174.61, 220.0, 261.63, 329.63];
          const lpf = ctx.createBiquadFilter();
          lpf.type = "lowpass";
          lpf.frequency.value = 920;
          lpf.connect(master);
          const oscs = freqs.map((f, idx) => {
            const o = ctx.createOscillator();
            o.type = idx % 2 === 0 ? "sine" : "triangle";
            o.frequency.value = f;
            if (o.detune) o.detune.value = (idx - 1.5) * 4;
            const og = ctx.createGain();
            og.gain.value = 0.26;
            o.connect(og); og.connect(lpf);
            o.start(0);
            return o;
          });
          safeStop(() => { oscs.forEach((o) => { o.stop(); o.disconnect(); }); lpf.disconnect(); master.disconnect(); });
        }
        ambNodes = { gain: master, stop: () => cleanups.forEach((fn) => fn()) };
        syncAmbientUi();
        if (ctx.state === "suspended" && typeof ctx.resume === "function") {
          ctx.resume().catch(() => {});
        }
      } catch (err) {
        ambMode = "off";
        syncAmbientUi();
        toast("Audio unavailable: " + err.message);
      }
    } catch (err) {
      toast("Audio unavailable: " + err.message);
    }
  }
  function syncAmbientUi() {
    document.querySelectorAll("[data-amb-mode]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.ambMode === ambMode);
    });
    const st = document.getElementById("amb-status-el");
    if (!st) return;
    const hi = settings.lang === "hi";
    if (ambMode === "off") {
      st.className = "amb-status";
      st.innerHTML = hi ? "शांत" : "Off";
    } else {
      const names = {
        rain: hi ? "हल्की बारिश" : "Soft Rain",
        brown: hi ? "कैफ़े" : "Warm Cafe",
        pad: hi ? "शांत पैड" : "Calm Pad",
        forest: hi ? "जंगल हवा" : "Forest Breeze",
        ocean: hi ? "समुद्री लहरें" : "Ocean Waves",
        fireplace: hi ? "अंगीठी" : "Fireplace",
        lofi: hi ? "लो-फ़ाई कॉर्ड्स" : "Lo-Fi Chords",
        library: hi ? "लाइब्रेरी" : "Library",
        alpha: hi ? "अल्फ़ा फ़ोकस" : "Alpha 10Hz",
      };
      st.className = "amb-status playing";
      st.innerHTML = `<span class="amb-bars"><i></i><i></i><i></i></span> ${escapeHtml(names[ambMode] || ambMode)}`;
    }
  }

  // ─── Question of the Day (Strict to active target exam mocks) ───
  async function loadQotdQuestion(offset) {
    const mocks = getFilteredExamMocks();
    if (!mocks.length) {
      qotdCurrent = null;
      qotdError = false;
      return;
    }
    if (qotdLoading) return;
    qotdLoading = true;
    qotdError = false;
    try {
      const d = new Date();
      const daySeed = d.getFullYear() * 372 + (d.getMonth() + 1) * 31 + d.getDate() + (offset || 0);
      const m = mocks[((daySeed % mocks.length) + mocks.length) % mocks.length];
      const payload = await loadMockPayload(m);
      const qs = payload.questions || [];
      if (!qs.length) return;
      const qIdx = (((daySeed * 17) % qs.length) + qs.length) % qs.length;
      qotdCurrent = { q: qs[qIdx], mockTitle: settings.lang === "hi" ? (m.titleHi || m.title) : m.title, answeredSlot: null };
      renderQotdBody();
    } catch (_) {
      qotdError = true;
      renderQotdBody();
    } finally {
      qotdLoading = false;
    }
  }
  function renderQotdBody() {
    const box = document.getElementById("qotd-body");
    if (!box) return;
    const hi = settings.lang === "hi";
    if (!qotdCurrent) {
      box.innerHTML = qotdError
        ? `<p style="font-size:0.84rem;color:var(--text-soft);margin:6px 0;">${hi ? "आज का प्रश्न लोड नहीं हो सका — पुनः प्रयास करें।" : "Could not load today's question — tap Next Q to retry."}</p>`
        : `<p style="font-size:0.84rem;color:var(--text-soft);margin:6px 0;">${hi ? "आज का प्रश्न लोड हो रहा है…" : "Loading today's warm-up question…"}</p>`;
      return;
    }
    const { q, mockTitle, answeredSlot } = qotdCurrent;
    const opts = hi ? (q.hi_opts || q.en_opts) : (q.en_opts || q.hi_opts);
    const letters = ["A", "B", "C", "D"];
    const starred = isBookmarked(q);
    const exp = qText(q, "en_exp", "hi_exp");
    const trick = qText(q, "en_trick", "hi_trick");
    const trap = qText(q, "en_trap", "hi_trap");
    box.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;margin-bottom:4px;">
        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
          <span class="q-topic-pill">${escapeHtml(secName(q.sec, true))}</span>
          <span class="chip">${escapeHtml(mockTitle || "")}</span>
        </div>
        <button type="button" class="q-star-btn ${starred ? "active" : ""}" id="qotd-star-btn">${starred ? "★" : "☆"} ${hi ? "सेव" : "Star"}</button>
      </div>
      <div class="qotd-stem">${highlightTraps(qText(q, "en_q", "hi_q"), settings.traps)}</div>
      <div class="qotd-opts">
        ${opts.map((opt, idx) => {
          let cls = "qotd-opt";
          if (answeredSlot !== null) {
            if (idx === q.ans) cls += " is-correct";
            else if (idx === answeredSlot) cls += " is-wrong";
          }
          return `<button type="button" class="${cls}" data-qotd-opt="${idx}" ${answeredSlot !== null ? "disabled" : ""}>
            <span class="qotd-opt-k">${letters[idx]}</span><span>${escapeHtml(opt)}</span>
          </button>`;
        }).join("")}
      </div>
      ${answeredSlot !== null ? `
        <div class="qotd-feedback">
          <strong>${answeredSlot === q.ans ? (hi ? "✅ बिल्कुल सही!" : "✅ Spot on!") : (hi ? "💡 सीखने लायक:" : "💡 Good try — learn this:")}</strong> ${escapeHtml(exp)}
          ${trick ? `<div style="margin-top:4px;">⚡ <strong>${hi ? "ट्रिक:" : "Trick:"}</strong> ${escapeHtml(trick)}</div>` : ""}
        </div>
        ${trap ? `<div class="qotd-trap">🛡️ <strong>${hi ? "ट्रैप अलर्ट:" : "Trap Alert:"}</strong> ${escapeHtml(trap)}</div>` : ""}
      ` : ""}
    `;
    box.querySelectorAll("[data-qotd-opt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const slot = Number(btn.dataset.qotdOpt);
        qotdCurrent.answeredSlot = slot;
        const ok = slot === q.ans;
        if (ok) { buddyRightStreak++; buddyWrongStreak = 0; }
        else { buddyWrongStreak++; buddyRightStreak = 0; }
        markDailyGoal("qotd");
        playSfx(ok ? "chime" : "tap");
        renderQotdBody();
        if (typeof buddyReact === "function") {
          buddyReact(ok ? "correct_answer" : "wrong_answer", {
            q,
            source: "qotd",
            streak: buddyRightStreak,
            wrongStreak: buddyWrongStreak,
            force: true,
            manual: true,
          });
        }
      });
    });
    const sb = document.getElementById("qotd-star-btn");
    if (sb) {
      sb.addEventListener("click", () => {
        const now = toggleBookmark(q);
        playSfx(now ? "chime" : "tap");
        renderQotdBody();
        toast(now ? (hi ? "बुकमार्क में जोड़ा गया ⭐" : "Saved to Bookmark Vault ⭐") : (hi ? "बुकमार्क हटाया गया" : "Bookmark removed"));
      });
    }
  }

  // ─── Self-Target Score Planner SVG Helper ───
  function getPlannerBand(sum, hi) {
    if (sum >= 85) return { txt: hi ? "🏆 शानदार लक्ष्य" : "🏆 Top Target Zone", cls: "badge-done" };
    if (sum >= 75) return { txt: hi ? "💪 मज़बूत तैयारी" : "💪 Strong Zone", cls: "badge-lvl-2" };
    if (sum >= 60) return { txt: hi ? "📈 अच्छा आधार" : "📈 Building Momentum", cls: "badge-lvl-1" };
    return { txt: hi ? "🎯 अभ्यास बढ़ाएँ" : "🎯 Keep Building", cls: "badge-lvl-3" };
  }
  function renderPlannerSvg(scores) {
    const colors = ["var(--lvl-1)", "var(--lvl-2)", "var(--review)", "var(--accent)", "var(--primary)"];
    return `<svg class="planner-bar-svg" viewBox="0 0 250 48" preserveAspectRatio="none">
      ${scores.map((v, i) => {
        const h = Math.max(4, Math.round((v / 20) * 34));
        const x = i * 50 + 8;
        return `<rect x="${x}" y="${36 - h}" width="34" height="${h}" rx="5" fill="${colors[i]}" opacity="0.88"/>
          <text x="${x + 17}" y="46" text-anchor="middle" font-size="8.5" font-weight="700" fill="var(--text-soft)">${["GK", "M+R", "HI", "EN", "CS"][i]}</text>`;
      }).join("")}
    </svg>`;
  }

  // ─── Pre-Mock Exam Hall Gate Modal ───
  function openExamGate(mockId) {
    closeBuddyPanel();
    const entry = getMockEntry(mockId);
    if (!entry) return toast("Mock not found");
    pendingGateMockId = mockId;
    const hi = settings.lang === "hi";
    const lv = levelInfo(entry.level);
    const lb = document.getElementById("gate-level-badge");
    if (lb) { lb.className = "badge " + lv.cls; lb.textContent = hi ? lv.hi : lv.en; }
    document.getElementById("gate-title").textContent = hi ? (entry.titleHi || entry.title) : entry.title;
    document.getElementById("gate-sub").textContent = hi
      ? "शांत व एकाग्र परीक्षा हॉल में प्रवेश करने से पहले अपनी सेटिंग्स जाँच लें।"
      : "Review your preferences before entering the calm, distraction-free CBT exam hall.";
    document.getElementById("gate-qs").textContent = String(entry.questionCount || 100);
    document.getElementById("gate-dur").textContent = (entry.durationMin || 120) + "m";
    const sscEl = document.getElementById("gate-ssc");
    const trEl = document.getElementById("gate-traps");
    const fsEl = document.getElementById("gate-fs");
    const gcEl = document.getElementById("gate-coach");
    trEl.checked = !!settings.traps;
    sscEl.checked = settings.marking === "ssc";
    if (gcEl) gcEl.checked = settings.buddyCoach !== false;
    fsEl.checked = false;
    document.getElementById("gate-mark").textContent = sscEl.checked ? "+1 / −0.25" : "+1 / 0";
    document.getElementById("gate-qs-lbl").textContent = hi ? "प्रश्न" : "Questions";
    document.getElementById("gate-dur-lbl").textContent = hi ? "समय" : "Duration";
    document.getElementById("gate-mark-lbl").textContent = hi ? "अंक योजना" : "Marking";
    document.getElementById("gate-lang-lbl").textContent = hi ? "द्विभाषी" : "Bilingual";
    document.getElementById("gate-traps-lbl").textContent = hi ? "🛡️ ट्रैप शब्द हाइलाइट करें" : "🛡️ Highlight Trap Words";
    document.getElementById("gate-ssc-lbl").textContent = hi ? "−0.25 नेगेटिव अभ्यास" : "−0.25 Negative Practice";
    const gcLbl = document.getElementById("gate-coach-lbl");
    if (gcLbl) gcLbl.textContent = hi ? "⏱ स्टडी कोच समय अलर्ट" : "⏱ Study Coach Pacing Alerts";
    document.getElementById("gate-fs-lbl").textContent = hi ? "⛶ फ़ुलस्क्रीन मोड" : "⛶ Enter Fullscreen";
    document.getElementById("gate-cancel-btn").textContent = "← " + t("back");
    document.getElementById("gate-enter-btn").textContent = hi ? "परीक्षा हॉल में प्रवेश करें →" : "Enter Exam Hall →";
    document.getElementById("gate-rules").innerHTML = hi
      ? `<li>एकाग्र परीक्षा हॉल: मॉक के दौरान सही/गलत उत्तर कभी नहीं बताए जाते (लाइव उत्तर कोचिंग केवल Question of the Day में चलती है); स्टडी कोच केवल समय-प्रबंधन अलर्ट देता है।</li>
         <li>विकल्प संतुलित रूप से शफ़ल होते हैं (25 A / 25 B / 25 C / 25 D) और हर क्लिक पर स्वतः सेव होते हैं।</li>
         <li>शॉर्टकट: 1–4 / A–D उत्तर, ← / → आगे-पीछे, M चिह्नित करें, P रोकें, L भाषा बदलें।</li>`
      : `<li>Focused hall mode: live mock selections stay 100% spoiler-free (right/wrong voice hints run in Question of the Day only); Study Coach only tracks exam pacing &amp; timers.</li>
         <li>Options are balanced-shuffled (25 A / 25 B / 25 C / 25 D) and auto-saved after every action.</li>
         <li>Keyboard shortcuts: 1–4 / A–D select, ← / → navigate, M mark, P pause, L switch language.</li>`;
    playSfx("tap");
    document.getElementById("exam-gate-modal").classList.remove("hidden");
  }

  function applyMotion(enabled) {
    const on = enabled !== false;
    document.documentElement.setAttribute("data-motion", on ? "on" : "off");
    if (on && !ambientBuilt) initAmbientPetals();
    if (on) startFxCanvas();
    else stopFxCanvas();
  }
  function initAmbientPetals() {
    const layer = document.getElementById("portal-ambient");
    if (!layer || ambientBuilt) return;
    ambientBuilt = true;
    const o1 = document.createElement("div");
    o1.className = "aurora-orb orb-1";
    const o2 = document.createElement("div");
    o2.className = "aurora-orb orb-2";
    layer.appendChild(o1);
    layer.appendChild(o2);
    // 14 delicate drifting petals & golden sparkles across front page
    for (let i = 0; i < 14; i++) {
      const p = document.createElement("span");
      const isSparkle = i % 3 === 0;
      p.className = "ambient-petal" + (isSparkle ? " sparkle" : "");
      const leftPct = (i * 7.3 + 3) % 97;
      const dur = 12 + (i % 5) * 3.5;
      const delay = -(i * 1.9);
      const drift = (i % 2 === 0 ? 1 : -1) * (45 + (i % 4) * 24);
      const spin = (i % 2 === 0 ? 1 : -1) * (240 + (i % 3) * 110);
      p.style.left = leftPct + "%";
      p.style.animationDuration = dur + "s";
      p.style.animationDelay = delay + "s";
      p.style.setProperty("--drift-x", drift + "px");
      p.style.setProperty("--spin", spin + "deg");
      if (!isSparkle) {
        const sc = 0.72 + (i % 3) * 0.22;
        p.style.width = Math.round(11 * sc) + "px";
        p.style.height = Math.round(15 * sc) + "px";
      }
      layer.appendChild(p);
    }
  }
  function getTimeGreeting() {
    const h = new Date().getHours();
    const name = settings.candidateName || "Candidate";
    if (settings.lang === "hi") {
      if (h < 12) return `शुभ प्रभात, ${name}!`;
      if (h < 17) return `शुभ दोपहर, ${name}!`;
      return `शुभ संध्या, ${name}!`;
    }
    if (h < 12) return `Good morning, ${name}!`;
    if (h < 17) return `Good afternoon, ${name}!`;
    return `Good evening, ${name}!`;
  }
  function getBuddyTips() {
    const name = settings.candidateName || "Candidate";
    const total = getAllMocks().length;
    if (settings.lang === "hi") {
      return [
        `शुभकामनाएँ, ${name}! लेवल 1 से शुरुआत करें और अपनी गति बनाएँ।`,
        `इस सीरीज़ में कुल ${total} पूर्ण द्विभाषी मॉक टेस्ट उपलब्ध हैं।`,
        `'नहीं', 'असत्य' और 'छोड़कर' वाले शब्द ध्यान से पढ़ें — सटीकता बढ़ेगी!`,
        `दो मॉक टेस्ट के बीच आँखों को 5 मिनट का आराम दें।`,
        `निरंतर दैनिक अभ्यास से परीक्षा हॉल में आत्मविश्वास बढ़ता है।`,
      ];
    }
    return [
      `Stay focused, ${name}. Start with Level 1 to build speed and accuracy.`,
      `${total} full bilingual mock tests are currently live in this series.`,
      `Read negative cues like NOT, EXCEPT, and INCORRECT twice before selecting.`,
      `Take a short water and eye break between full-length sessions.`,
      `Consistent practice and mistake review drive steady score gains.`,
    ];
  }
  function updateBuddyMessage(advance) {
    const textEl = document.getElementById("portal-buddy-text");
    const bubble = document.getElementById("portal-buddy-bubble");
    if (!textEl || !bubble) return;
    const tips = getBuddyTips();
    if (advance) {
      buddyTipIdx = (buddyTipIdx + 1) % tips.length;
      bubble.classList.remove("hidden");
    }
    textEl.textContent = tips[buddyTipIdx % tips.length];
  }
  function launchConfetti() {
    if (settings.motion === false || typeof document.body === "undefined") return;
    const wrap = document.createElement("div");
    wrap.className = "confetti-layer";
    const colors = ["#256b4d", "#f59e0b", "#3b82f6", "#ec4899", "#8b5cf6", "#10b981"];
    for (let i = 0; i < 42; i++) {
      const el = document.createElement("span");
      el.className = "confetti-piece";
      el.style.left = (Math.random() * 100) + "%";
      el.style.background = colors[i % colors.length];
      el.style.animationDelay = (Math.random() * 0.5) + "s";
      el.style.animationDuration = (1.8 + Math.random() * 1.1) + "s";
      el.style.setProperty("--cx", ((Math.random() - 0.5) * 200).toFixed(0) + "px");
      el.style.setProperty("--cr", (320 + Math.random() * 440).toFixed(0) + "deg");
      wrap.appendChild(el);
    }
    document.body.appendChild(wrap);
    setTimeout(() => { try { wrap.remove(); } catch (_) {} }, 3400);
  }
  let activeUser = null;
  let accounts = loadJson(STORE.accounts, []);
  if (!Array.isArray(accounts)) accounts = [];

  // ─── Credential Hashing (Salted SHA-256, never stores plaintext) ───
  function fallbackHash(str) {
    let h1 = 0xdeadbeef ^ str.length, h2 = 0x41c6ce57 ^ str.length;
    for (let i = 0; i < str.length; i++) {
      const ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (h2 >>> 0).toString(16).padStart(8, "0") + (h1 >>> 0).toString(16).padStart(8, "0");
  }
  async function hashPassword(password, salt) {
    const input = salt + "::" + password;
    try {
      if (window.crypto && window.crypto.subtle && typeof TextEncoder !== "undefined") {
        const buf = await window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
        return "sha256:" + Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
      }
    } catch (_) { /* fall through on insecure file:// contexts */ }
    return "fb:" + fallbackHash(input) + fallbackHash(input + ":2");
  }
  function userStoreKey(uid, base) {
    return uid ? `${base}_u_${uid}` : base;
  }
  function loadUserOrLegacy(uid, key, fallback) {
    const scoped = loadJson(userStoreKey(uid, key), null);
    if (scoped !== null) return scoped;
    return loadJson(key, fallback);
  }
  function loadActiveUserData(uid) {
    sessions = loadJson(userStoreKey(uid, STORE.sessions), {});
    history = loadJson(userStoreKey(uid, STORE.history), []);
    mistakes = loadJson(userStoreKey(uid, STORE.mistakes), []);
    bookmarks = loadJson(userStoreKey(uid, STORE.bookmarks), {});
    const t = loadJson(userStoreKey(uid, STORE.targets), [16, 16, 17, 15, 16]);
    targetScores = (Array.isArray(t) && t.length === 5) ? t : [16, 16, 17, 15, 16];
    qNotes = loadUserOrLegacy(uid, STORE.qNotes, {});
    srData = loadUserOrLegacy(uid, STORE.fcSr, {});
    fcKnown = loadUserOrLegacy(uid, STORE.fcKnown, {});
    const tb = loadUserOrLegacy(uid, STORE.typingBest, { en: 0, hi: 0 });
    typingBestWpm = (tb && typeof tb === "object") ? tb : { en: 0, hi: 0 };
    const scopedRems = loadJson(userStoreKey(uid, STORE.reminders), null);
    if (Array.isArray(scopedRems)) {
      reminders = scopedRems;
    } else {
      const legacyRems = loadJson(STORE.reminders, null);
      reminders = Array.isArray(legacyRems) ? legacyRems : createDefaultReminders();
      try { localStorage.setItem(userStoreKey(uid, STORE.reminders), JSON.stringify(reminders)); } catch (_) {}
    }
  }
  function saveCurrentUserAllData() {
    if (!activeUser) return;
    const uid = activeUser.id;
    try {
      localStorage.setItem(userStoreKey(uid, STORE.sessions), JSON.stringify(sessions));
      localStorage.setItem(userStoreKey(uid, STORE.history), JSON.stringify(history));
      localStorage.setItem(userStoreKey(uid, STORE.mistakes), JSON.stringify(mistakes));
      localStorage.setItem(userStoreKey(uid, STORE.bookmarks), JSON.stringify(bookmarks));
      localStorage.setItem(userStoreKey(uid, STORE.targets), JSON.stringify(targetScores));
      localStorage.setItem(userStoreKey(uid, STORE.qNotes), JSON.stringify(qNotes));
      localStorage.setItem(userStoreKey(uid, STORE.fcSr), JSON.stringify(srData));
      localStorage.setItem(userStoreKey(uid, STORE.fcKnown), JSON.stringify(fcKnown));
      localStorage.setItem(userStoreKey(uid, STORE.typingBest), JSON.stringify(typingBestWpm));
      localStorage.setItem(userStoreKey(uid, STORE.reminders), JSON.stringify(reminders));
    } catch (_) {}
  }
  function syncProfileHeader() {
    const name = (activeUser && activeUser.name) || settings.candidateName || "Candidate";
    const uname = (activeUser && activeUser.username) || settings.candidateUsername || "";
    const roll = (activeUser && activeUser.rollId) || settings.candidateId || "MPHC-2027-0001";
    const sub = document.getElementById("ui-brand-sub");
    if (sub) {
      sub.textContent = settings.lang === "hi"
        ? `अभ्यर्थी: ${name}${uname ? ` (@${uname})` : ""} • ${roll}`
        : `Candidate: ${name}${uname ? ` (@${uname})` : ""} • ${roll}`;
    }
    const av = document.getElementById("cc-avatar");
    const cn = document.getElementById("cc-name");
    const cu = document.getElementById("cc-username");
    if (av) av.textContent = (name.trim().charAt(0) || "C").toUpperCase();
    if (cn) cn.textContent = name;
    if (cu) cu.textContent = uname ? `@${uname}` : roll;
  }
  function syncAuthLanguage() {
    const hi = settings.lang === "hi";
    const setTxt = (id, en, hiTxt) => { const e = document.getElementById(id); if (e) e.textContent = hi ? hiTxt : en; };
    setTxt("login-heading", "Candidate Sign In", "अभ्यर्थी लॉगिन");
    setTxt("login-sub", "Sign in softly with your email & password to unlock mocks, sync progress, and keep your ID pass ready.", "अपने ईमेल और पासवर्ड से लॉगिन करें और सभी मॉक, प्रगति और आईडी पास अनलॉक करें।");
    setTxt("auth-tab-signin", "Sign In", "लॉगिन");
    setTxt("auth-tab-register", "Create Account", "नया खाता");
    setTxt("lbl-auth-email", "Email ID", "ईमेल आईडी");
    setTxt("lbl-auth-username", "Username (optional — auto-loaded)", "यूज़रनेम (वैकल्पिक — स्वतः लोड होगा)");
    setTxt("lbl-auth-pass", "Password", "पासवर्ड");
    setTxt("auth-signin-submit", "Sign In & Unlock Portal →", "लॉगिन करें व पोर्टल खोलें →");
    setTxt("lbl-reg-name", "Full Name", "पूरा नाम");
    setTxt("lbl-reg-username", "Username", "यूज़रनेम");
    setTxt("lbl-reg-email", "Email ID", "ईमेल आईडी");
    setTxt("lbl-reg-pass", "Password", "पासवर्ड");
    setTxt("lbl-reg-pass2", "Confirm Password", "पासवर्ड की पुष्टि");
    setTxt("auth-reg-submit", "Create Account & Sign In →", "खाता बनाएँ व लॉगिन करें →");
    setTxt("login-art-title", "Calm Focus. Smart Practice.", "शांत एकाग्रता। स्मार्ट अभ्यास।");
    setTxt("login-art-sub", "Bilingual District Court Prelims CBT • Levels 1–3", "द्विभाषी जिला न्यायालय प्रारंभिक CBT • लेवल 1–3");
    setTxt("login-note",
      "Protected by MockPulse Cloud Auth. Every new tab verifies your session; your progress syncs across phone, tablet & laptop.",
      "MockPulse क्लाउड लॉगिन द्वारा सुरक्षित। हर नए टैब पर लॉगिन सत्यापित होता है; आपकी प्रगति फ़ोन, टैबलेट और लैपटॉप पर सिंक रहती है।");
  }
  function renderSavedAccountChips() {
    const wrap = document.getElementById("saved-accounts-wrap");
    if (!wrap) return;
    if (!accounts.length) { wrap.innerHTML = ""; return; }
    const hi = settings.lang === "hi";
    wrap.innerHTML = `
      <div class="saved-acc-label">${hi ? "इस ब्राउज़र में सहेजे गए खाते (पासवर्ड आवश्यक)" : "Saved on this browser (password required)"}</div>
      <div class="saved-acc-row">
        ${accounts.slice(0, 5).map((acc) => `
          <button type="button" class="saved-acc-chip" data-prefill-acc="${escapeHtml(acc.email)}" data-prefill-user="${escapeHtml(acc.username || "")}">
            <span class="cc-avatar" style="width:20px;height:20px;font-size:0.65rem;">${escapeHtml((acc.username || acc.name || "C").charAt(0).toUpperCase())}</span>
            <span>${escapeHtml(acc.username || acc.name)} <small style="color:var(--text-soft);">${escapeHtml(acc.email)}</small></span>
          </button>
        `).join("")}
      </div>`;
    wrap.querySelectorAll("[data-prefill-acc]").forEach((btn) => {
      btn.addEventListener("click", () => {
        switchAuthTab("signin");
        const inp = document.getElementById("auth-email");
        const un = document.getElementById("auth-username");
        const pw = document.getElementById("auth-pass");
        if (inp) inp.value = btn.dataset.prefillAcc;
        if (un) un.value = btn.dataset.prefillUser || "";
        if (pw) { pw.value = ""; pw.focus(); }
      });
    });
  }
  function setAuthBanner(boxId, actionsId, tone, msg, actionCfg) {
    const el = document.getElementById(boxId);
    const act = document.getElementById(actionsId);
    if (el) {
      el.classList.remove("hidden", "is-info", "is-ok");
      el.style.color = "";
      el.style.background = "";
      if (tone === "info") el.classList.add("is-info");
      else if (tone === "ok") el.classList.add("is-ok");
      el.textContent = msg;
    }
    if (act) {
      act.innerHTML = "";
      if (actionCfg && actionCfg.label && typeof actionCfg.onClick === "function") {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn btn-sm auth-action-btn";
        btn.textContent = actionCfg.label;
        btn.addEventListener("click", actionCfg.onClick);
        act.appendChild(btn);
        act.classList.remove("hidden");
      } else {
        act.classList.add("hidden");
      }
    }
  }
  function clearAuthBanners() {
    ["auth-error", "reg-error"].forEach((id) => {
      const e = document.getElementById(id);
      if (e) { e.classList.add("hidden"); e.classList.remove("is-info", "is-ok"); e.style.color = ""; e.style.background = ""; }
    });
    ["auth-error-actions", "reg-error-actions"].forEach((id) => {
      const a = document.getElementById(id);
      if (a) { a.innerHTML = ""; a.classList.add("hidden"); }
    });
  }
  function deriveUsernameFromEmail(email) {
    const local = String(email || "").split("@")[0] || "candidate";
    const clean = local.toLowerCase().replace(/[^a-z0-9_.-]/g, "").slice(0, 24);
    return clean.length >= 2 ? clean : "candidate";
  }
  async function enterLocalAccess({ name, username, email, pass, notice }) {
    const normEmail = String(email || "").trim().toLowerCase();
    const safeUser = (username && /^[a-z0-9_.-]{2,24}$/.test(username)) ? username : deriveUsernameFromEmail(normEmail);
    const safeName = (name && name.trim().length >= 2) ? name.trim() : safeUser;
    let existing = accounts.find((a) => (a.email || "").toLowerCase() === normEmail);
    if (existing) {
      if (!existing.username) existing.username = safeUser;
      finishSignIn(existing, false);
      if (notice) toast(notice, 5000);
      return existing;
    }
    const salt = Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
    const passHash = await hashPassword(pass || "local_access", salt);
    const rollNum = String(1000 + Math.floor(Math.random() * 8999));
    const acc = {
      id: "usr_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      name: safeName,
      username: safeUser,
      email: normEmail,
      rollId: `MPHC-2027-${rollNum}`,
      plan: "free",
      isCloud: false,
      salt,
      passHash,
      createdAt: new Date().toISOString(),
    };
    accounts.push(acc);
    saveJson(STORE.accounts, accounts);
    finishSignIn(acc, true);
    if (notice) toast(notice, 5200);
    return acc;
  }
  function switchAuthTab(tab) {
    const isReg = tab === "register";
    const tabsWrap = document.querySelector(".login-tabs");
    if (tabsWrap) tabsWrap.dataset.activeTab = isReg ? "register" : "signin";
    document.getElementById("auth-tab-signin").classList.toggle("active", !isReg);
    document.getElementById("auth-tab-register").classList.toggle("active", isReg);
    const siForm = document.getElementById("auth-signin-form");
    const rgForm = document.getElementById("auth-register-form");
    siForm.classList.toggle("hidden", isReg);
    rgForm.classList.toggle("hidden", !isReg);
    clearAuthBanners();
    const targetForm = isReg ? rgForm : siForm;
    if (targetForm && targetForm.classList) {
      targetForm.classList.remove("form-glide-in");
      void targetForm.offsetWidth;
      targetForm.classList.add("form-glide-in");
    }
  }
  function showLoginGate() {
    applyAvatarArt(settings.avatar === "female" ? "female" : "male");
    syncAuthLanguage();
    renderSavedAccountChips();
    document.body.classList.remove("in-exam");
    const sb = document.getElementById("study-buddy");
    if (sb) sb.classList.add("hidden");
    const ps = document.getElementById("portal-shell");
    if (ps) ps.classList.add("hidden");
    const es = document.getElementById("exam-shell");
    if (es) es.classList.add("hidden");
    stopFxCanvas();
    const gate = document.getElementById("login-gate");
    if (gate) gate.classList.remove("hidden");
  }
  function finishSignIn(acc, isNew) {
    // Lock the Study Buddy gender chosen during this login/signup session (never changeable inside the portal)
    const regVis = document.getElementById("auth-register-form") && !document.getElementById("auth-register-form").classList.contains("hidden");
    const activePickEl = document.querySelector(regVis ? "#auth-register-form .avatar-pick-btn.active" : "#auth-signin-form .avatar-pick-btn.active");
    const pickedAvatar = (activePickEl && activePickEl.dataset && activePickEl.dataset.avatarPick === "female")
      ? "female"
      : (activePickEl && activePickEl.dataset && activePickEl.dataset.avatarPick === "male")
        ? "male"
        : (settings.avatar === "female" ? "female" : "male");
    activeUser = acc;
    activeUser.avatar = pickedAvatar;
    activeUser.lastLoginAt = new Date().toISOString();
    const aIdx = accounts.findIndex((a) => a.id === acc.id);
    if (aIdx >= 0) { accounts[aIdx] = activeUser; saveJson(STORE.accounts, accounts); }
    // sessionStorage keeps the user signed in on tab refresh (F5),
    // while ANY new browser tab or reopened window requires login again!
    try { sessionStorage.setItem(STORE.activeUserId, acc.id); } catch (_) {}
    settings.avatar = pickedAvatar;
    settings.candidateName = acc.name;
    settings.candidateId = acc.rollId;
    settings.candidateUsername = acc.username;
    saveJson(STORE.settings, settings);
    applyAvatarArt(pickedAvatar);
    loadActiveUserData(acc.id);
    const gate = document.getElementById("login-gate");
    if (gate) gate.classList.add("hidden");
    const ps = document.getElementById("portal-shell");
    if (ps) ps.classList.remove("hidden");
    const sb = document.getElementById("study-buddy");
    if (sb) sb.classList.remove("hidden");
    if (typeof syncBuddyUi === "function") syncBuddyUi();
    syncProfileHeader();
    applyLanguage(settings.lang);
    showView("home", true);
    if (settings.motion !== false) startFxCanvas();
    playSfx(isNew ? "success" : "chime");
    if (isNew) {
      launchConfetti();
      openIdCardModal();
      toast(settings.lang === "hi"
        ? `स्वागत है, ${acc.username}! आपका रोल आईडी पास तैयार है।`
        : `Welcome, ${acc.username}! Your Roll ID pass is ready.`, 4500);
    } else {
      toast(settings.lang === "hi"
        ? `पुनः स्वागत है, ${acc.username}! आपका इतिहास लोड हो गया।`
        : `Welcome back, ${acc.username}! Your history is safely loaded.`);
    }
  }
  function signOutUser() {
    stopAmbientSound();
    if (pomoHandle) { clearInterval(pomoHandle); pomoHandle = null; }
    if (typingTimerHandle) { clearInterval(typingTimerHandle); typingTimerHandle = null; }
    stopDictation();
    if (typeof stopBuddySpeech === "function") stopBuddySpeech();
    closeBuddyPanel();
    const bb = document.getElementById("buddy-bubble");
    if (bb) bb.classList.add("hidden");
    const bLog = document.getElementById("buddy-chat-log");
    if (bLog) bLog.innerHTML = "";
    buddyChatLog.length = 0;
    buddyLastSpeech = { bubble: "", tts: "", lang: "en", mood: "idle" };
    buddyIsSpeaking = false;
    activeUser = null;
    lastResult = null;
    navStack = [];
    qNotes = {};
    srData = {};
    fcKnown = {};
    typingBestWpm = { en: 0, hi: 0 };
    reminders = [];
    sbAuthSignOut();
    try {
      sessionStorage.removeItem(STORE.activeUserId);
      localStorage.removeItem(STORE.activeUserId);
      Object.keys(sessionStorage).forEach((k) => {
        if (k.startsWith("mphc_last_review_")) sessionStorage.removeItem(k);
      });
    } catch (_) {}
    document.getElementById("id-card-modal").classList.add("hidden");
    const pw = document.getElementById("auth-pass");
    if (pw) pw.value = "";
    switchAuthTab("signin");
    showLoginGate();
  }
  function openIdCardModal() {
    closeBuddyPanel();
    const body = document.getElementById("id-pass-body");
    if (!body) return;
    const hi = settings.lang === "hi";
    const name = (activeUser && activeUser.name) || settings.candidateName || "Candidate";
    const uname = (activeUser && activeUser.username) || settings.candidateUsername || "portal";
    const email = (activeUser && activeUser.email) || "—";
    const roll = (activeUser && activeUser.rollId) || settings.candidateId || "MPHC-2027-0001";
    const stats = getOverallStats();
    body.innerHTML = `
      <div class="id-pass-top">
        <div>
          <strong>MockPulse • ${escapeHtml(getActiveExamMeta().name)}</strong>
          <span>${hi ? "आधिकारिक अभ्यर्थी पहचान पत्र" : "Institute Candidate Pass"}</span>
        </div>
        <div class="brand-emblem brand-emblem-svg" style="box-shadow:none;" aria-hidden="true">
          <svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="1" y="1" width="34" height="34" rx="10" fill="#0f766e" stroke="rgba(255,255,255,0.55)" stroke-width="1.5"/><polyline points="6.5,19.5 11.5,19.5 14.5,10 18.5,26.5 22.2,15.5 24.8,19.5 29.5,19.5" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="27.5" cy="9.5" r="2.4" fill="#fbbf24"/></svg>
        </div>
      </div>
      <div class="id-pass-body">
        <div class="id-pass-avatar">${escapeHtml((name.charAt(0) || "C").toUpperCase())}</div>
        <div>
          <div class="id-pass-name">${escapeHtml(name)}</div>
          <div class="id-pass-roll">@${escapeHtml(uname)} • ${escapeHtml(roll)}</div>
          <div style="font-size:0.76rem;color:var(--text-muted);margin-top:2px;">${escapeHtml(email)}</div>
        </div>
      </div>
      <div class="id-pass-meta">
        <div class="id-meta-cell"><span>${hi ? "लक्ष्य परीक्षा" : "Target Exam"}</span><strong>${escapeHtml(settings.examDate)}</strong></div>
        <div class="id-meta-cell"><span>${hi ? "सक्रिय सीरीज़" : "Active Series"}</span><strong>MPHC Prelims (L1–L3)</strong></div>
        <div class="id-meta-cell"><span>${hi ? "पूर्ण मॉक" : "Completed"}</span><strong>${stats.completedCount} / ${stats.totalMocks}</strong></div>
        <div class="id-meta-cell"><span>${hi ? "सर्वश्रेष्ठ स्कोर" : "Best Score"}</span><strong>${stats.bestPct !== null ? stats.bestPct.toFixed(1) + "%" : "—"}</strong></div>
      </div>
      <div class="id-pass-foot">
        <span>${sbSession ? (hi ? `☁ क्लाउड सिंक • प्लान: ${(activeUser && activeUser.plan ? activeUser.plan : "free").toUpperCase()}` : `☁ Cloud Synced • Plan: ${(activeUser && activeUser.plan ? activeUser.plan : "free").toUpperCase()}`) : (hi ? "लोकल ऑफ़लाइन मोड" : "Local Offline Mode")}</span>
        <span>${stats.attemptCount} ${hi ? "सहेजे प्रयास" : "saved attempts"}</span>
      </div>`;
    playSfx("tap");
    document.getElementById("id-card-modal").classList.remove("hidden");
  }

  const THEME_META_COLOR = {
    sage: "#111827", royal: "#183153", ocean: "#0b5ed7",
    warm: "#9a4e1c", lavender: "#5e43a8", slate: "#0b111a",
    obsidian: "#07090b", midnight: "#0b090e", cyber: "#090b14", espresso: "#0f0d0a",
  };
  let lastQSlideDir = ""; // "" | "next" | "prev"
  let revealObserver = null;
  function syncNavGlideBar() {
    const nav = document.querySelector(".portal-nav");
    if (!nav) return;
    let bar = nav.querySelector(".nav-glide-bar");
    if (!bar) {
      bar = document.createElement("span");
      bar.className = "nav-glide-bar";
      nav.appendChild(bar);
    }
    const active = nav.querySelector(".nav-pill.active");
    if (!active) { bar.style.width = "0"; return; }
    nav.classList.add("has-glide");
    const nr = nav.getBoundingClientRect();
    const ar = active.getBoundingClientRect();
    if (!ar.width) return;
    bar.style.width = Math.round(ar.width) + "px";
    bar.style.height = Math.round(ar.height) + "px";
    bar.style.top = Math.round(ar.top - nr.top) + "px";
    bar.style.transform = `translate3d(${Math.round(ar.left - nr.left + nav.scrollLeft)}px, 0, 0)`;
  }
  function spawnRipple(target, clientX, clientY) {
    if (settings.motion === false || !target || !target.getBoundingClientRect) return;
    const rect = target.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const size = Math.max(rect.width, rect.height) * 0.55;
    const r = document.createElement("span");
    r.className = "tap-ripple";
    r.style.width = size + "px";
    r.style.height = size + "px";
    r.style.left = (clientX - rect.left - size / 2) + "px";
    r.style.top = (clientY - rect.top - size / 2) + "px";
    target.appendChild(r);
    setTimeout(() => { try { r.remove(); } catch (_) {} }, 580);
  }
  function burstFxAt(x, y) {
    if (settings.motion === false || activeExam || !fxParticles.length) return;
    for (let i = 0; i < 6; i++) {
      const ang = (Math.PI * 2 * i) / 6 + Math.random() * 0.5;
      const spd = 1.1 + Math.random() * 1.9;
      burstParticles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 1,
        r: 2.5 + Math.random() * 2.5,
      });
    }
    if (burstParticles.length > 48) burstParticles = burstParticles.slice(-48);
  }
  function observeReveals(root) {
    const scope = root || document;
    const targets = scope.querySelectorAll(".hero-card, .section-heading-row, .kpi-strip, .studio-grid-3, .interactive-deck, .live-theme-strip, .level-track-grid, .sectional-strip, .mock-row, .bp-card, .deck-card, .studio-card, .review-card, .panel");
    if (!targets.length) return;
    if (settings.motion === false || typeof IntersectionObserver !== "function") {
      targets.forEach((el) => { el.classList.remove("reveal-on-scroll"); el.classList.add("is-visible"); });
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("is-visible");
            if (en.target.classList.contains("section-heading-row")) {
              en.target.classList.add("heading-swept");
            }
          }
        });
      }, { threshold: 0.05, rootMargin: "0px 0px -18px 0px" });
    }
    targets.forEach((el, i) => {
      el.classList.add("reveal-on-scroll");
      el.style.setProperty("--rev-delay", Math.min((i % 6) * 55, 260) + "ms");
      revealObserver.observe(el);
    });
    setTimeout(() => {
      targets.forEach((el) => {
        const r = el.getBoundingClientRect ? el.getBoundingClientRect() : { top: 0 };
        if (r.top < (window.innerHeight || 900) + 90) {
          el.classList.add("is-visible");
          if (el.classList.contains("section-heading-row")) el.classList.add("heading-swept");
        }
      });
    }, 90);
  }

  // ─── All-India Target Exam Catalog (Mocks live for MPHC; others ready for upcoming uploads) ───
  const EXAM_CATEGORIES = [
    { id: "all", en: "All Exams", hi: "सभी परीक्षाएँ" },
    { id: "court", en: "High Court", hi: "उच्च न्यायालय" },
    { id: "ssc", en: "SSC", hi: "SSC" },
    { id: "banking", en: "Banking & Insurance", hi: "बैंकिंग व बीमा" },
    { id: "railways", en: "Railways (RRB)", hi: "रेलवे (RRB)" },
    { id: "upsc_def", en: "UPSC & Defence", hi: "UPSC व रक्षा" },
    { id: "state", en: "State PSC & State", hi: "राज्य परीक्षाएँ" },
    { id: "teaching", en: "Teaching", hi: "शिक्षक भर्ती" },
    { id: "entrance", en: "Entrance", hi: "प्रवेश परीक्षाएँ" },
    { id: "other", en: "Other Govt", hi: "अन्य सरकारी" },
  ];
  const EXAM_CATALOG = [
    // High Court & Judiciary
    { id: "mphc-ag3-steno", cat: "court", name: "MPHC AG-3 / Steno", hi: "म.प्र. हाई कोर्ट AG-3 / स्टेनो", sub: "District Court Prelims CBT", live: true },
    { id: "mp-civil-judge", cat: "court", name: "MP Civil Judge", hi: "म.प्र. सिविल जज", sub: "Judicial Services Prelims", live: false },
    { id: "allahabad-hc", cat: "court", name: "Allahabad HC RO / ARO", hi: "इलाहाबाद हाई कोर्ट RO/ARO", sub: "Review Officer & Clerk", live: false },
    { id: "delhi-hc-jja", cat: "court", name: "Delhi HC JJA / Clerk", hi: "दिल्ली हाई कोर्ट JJA", sub: "Junior Judicial Assistant", live: false },
    { id: "rajasthan-hc-ldc", cat: "court", name: "Rajasthan HC LDC", hi: "राजस्थान हाई कोर्ट LDC", sub: "Clerk Grade-II & JJA", live: false },
    { id: "patna-hc-asst", cat: "court", name: "Patna HC Assistant", hi: "पटना हाई कोर्ट सहायक", sub: "Assistant & Steno CBT", live: false },
    // SSC
    { id: "ssc-cgl", cat: "ssc", name: "SSC CGL", hi: "SSC CGL", sub: "Combined Graduate Level", live: false },
    { id: "ssc-chsl", cat: "ssc", name: "SSC CHSL", hi: "SSC CHSL", sub: "10+2 LDC / DEO / JSA", live: false },
    { id: "ssc-steno", cat: "ssc", name: "SSC Stenographer", hi: "SSC स्टेनोग्राफर", sub: "Grade C & Grade D", live: false },
    { id: "ssc-mts", cat: "ssc", name: "SSC MTS / Havaldar", hi: "SSC MTS / हवलदार", sub: "Multi-Tasking Staff", live: false },
    { id: "ssc-cpo", cat: "ssc", name: "SSC CPO (SI)", hi: "SSC CPO (SI)", sub: "Delhi Police & CAPF SI", live: false },
    { id: "ssc-gd", cat: "ssc", name: "SSC GD Constable", hi: "SSC GD कांस्टेबल", sub: "CAPF, SSF & Rifleman", live: false },
    { id: "ssc-sel", cat: "ssc", name: "SSC Selection Post", hi: "SSC सेलेक्शन पोस्ट", sub: "Phase Recruitment CBT", live: false },
    { id: "ssc-je", cat: "ssc", name: "SSC JE", hi: "SSC JE", sub: "Junior Engineer (Civil/EE/ME)", live: false },
    // Banking & Insurance
    { id: "ibps-po", cat: "banking", name: "IBPS PO", hi: "IBPS PO", sub: "Probationary Officer", live: false },
    { id: "ibps-clerk", cat: "banking", name: "IBPS Clerk", hi: "IBPS क्लर्क", sub: "CSA Prelims & Mains", live: false },
    { id: "ibps-rrb-po", cat: "banking", name: "IBPS RRB PO", hi: "IBPS RRB PO", sub: "Regional Rural Bank Officer", live: false },
    { id: "ibps-rrb-clerk", cat: "banking", name: "IBPS RRB Clerk", hi: "IBPS RRB क्लर्क", sub: "Office Assistant", live: false },
    { id: "sbi-po", cat: "banking", name: "SBI PO", hi: "SBI PO", sub: "State Bank Probationary Officer", live: false },
    { id: "sbi-clerk", cat: "banking", name: "SBI Clerk", hi: "SBI क्लर्क", sub: "Junior Associate", live: false },
    { id: "rbi-grade-b", cat: "banking", name: "RBI Grade B", hi: "RBI ग्रेड B", sub: "Reserve Bank Officer", live: false },
    { id: "rbi-asst", cat: "banking", name: "RBI Assistant", hi: "RBI असिस्टेंट", sub: "Prelims & Mains CBT", live: false },
    { id: "nabard-a", cat: "banking", name: "NABARD Grade A", hi: "NABARD ग्रेड A", sub: "Assistant Manager", live: false },
    { id: "lic-aao", cat: "banking", name: "LIC AAO / ADO", hi: "LIC AAO / ADO", sub: "Insurance Officer Exams", live: false },
    { id: "niacl-ao", cat: "banking", name: "NIACL AO", hi: "NIACL AO", sub: "Administrative Officer", live: false },
    // Railways
    { id: "rrb-ntpc", cat: "railways", name: "RRB NTPC", hi: "RRB NTPC", sub: "Non-Technical Popular", live: false },
    { id: "rrb-group-d", cat: "railways", name: "RRB Group D", hi: "RRB ग्रुप D", sub: "Level-1 Posts CBT", live: false },
    { id: "rrb-alp", cat: "railways", name: "RRB ALP", hi: "RRB ALP", sub: "Assistant Loco Pilot", live: false },
    { id: "rrb-tech", cat: "railways", name: "RRB Technician", hi: "RRB टेक्नीशियन", sub: "Grade 1 & Grade 3", live: false },
    { id: "rrb-je", cat: "railways", name: "RRB JE", hi: "RRB JE", sub: "Railway Junior Engineer", live: false },
    { id: "rpf-si-const", cat: "railways", name: "RPF SI / Constable", hi: "RPF SI / कांस्टेबल", sub: "Railway Protection Force", live: false },
    // UPSC & Defence
    { id: "upsc-cse", cat: "upsc_def", name: "UPSC CSE (IAS / IPS)", hi: "UPSC सिविल सेवा", sub: "Prelims GS & CSAT", live: false },
    { id: "upsc-cds", cat: "upsc_def", name: "UPSC CDS", hi: "UPSC CDS", sub: "Combined Defence Services", live: false },
    { id: "upsc-nda", cat: "upsc_def", name: "UPSC NDA", hi: "UPSC NDA", sub: "National Defence Academy", live: false },
    { id: "upsc-capf", cat: "upsc_def", name: "UPSC CAPF (AC)", hi: "UPSC CAPF (AC)", sub: "Assistant Commandant", live: false },
    { id: "upsc-epfo", cat: "upsc_def", name: "UPSC EPFO EO / AO", hi: "UPSC EPFO", sub: "Enforcement & Accounts Officer", live: false },
    { id: "afcat", cat: "upsc_def", name: "AFCAT", hi: "AFCAT", sub: "Air Force Common Admission", live: false },
    { id: "agniveer", cat: "upsc_def", name: "Agniveer (Army/Navy/Air)", hi: "अग्निवीर भर्ती", sub: "GD, Clerk, Vayu & SSR", live: false },
    // State PSC & State Exams
    { id: "mppsc", cat: "state", name: "MPPSC PCS", hi: "MPPSC प्रारंभिक", sub: "Madhya Pradesh State Service", live: false },
    { id: "mp-patwari", cat: "state", name: "MPESB Patwari / Group 2", hi: "म.प्र. पटवारी / ग्रुप 2", sub: "Vyapam / ESB Recruitment", live: false },
    { id: "mp-police", cat: "state", name: "MP Police SI / Constable", hi: "म.प्र. पुलिस SI / आरक्षक", sub: "MPESB Police Exam", live: false },
    { id: "mp-forest", cat: "state", name: "MP Forest Guard", hi: "म.प्र. वनरक्षक / जेल प्रहरी", sub: "MPESB Vanrakshak", live: false },
    { id: "uppsc", cat: "state", name: "UPPSC PCS / RO-ARO", hi: "UPPSC PCS / RO-ARO", sub: "Uttar Pradesh State Exam", live: false },
    { id: "upsssc-pet", cat: "state", name: "UPSSSC PET / Lekhpal", hi: "UPSSSC PET / लेखपाल", sub: "UP Subordinate Selection", live: false },
    { id: "up-police", cat: "state", name: "UP Police SI / Constable", hi: "UP पुलिस SI / कांस्टेबल", sub: "UPPBPB Written CBT", live: false },
    { id: "bpsc", cat: "state", name: "BPSC PCS", hi: "BPSC संयुक्त प्रारंभिक", sub: "Bihar Public Service", live: false },
    { id: "rpsc-ras", cat: "state", name: "RPSC RAS / CET", hi: "RPSC RAS / CET", sub: "Rajasthan State Exams", live: false },
    { id: "hssc-cet", cat: "state", name: "HSSC CET", hi: "HSSC CET", sub: "Haryana Group C & D", live: false },
    { id: "mpsc", cat: "state", name: "MPSC Rajyaseva", hi: "MPSC राज्यसेवा", sub: "Maharashtra PSC", live: false },
    { id: "cgpsc", cat: "state", name: "CGPSC / Vyapam", hi: "CGPSC / व्यापम", sub: "Chhattisgarh State Exams", live: false },
    { id: "ukpsc", cat: "state", name: "UKPSC / UKSSSC", hi: "UKPSC / UKSSSC", sub: "Uttarakhand State Exams", live: false },
    // Teaching
    { id: "ctet", cat: "teaching", name: "CTET", hi: "CTET", sub: "Paper I & Paper II", live: false },
    { id: "mptet", cat: "teaching", name: "MPTET (Varg 1/2/3)", hi: "MPTET वर्ग 1/2/3", sub: "MP Teacher Eligibility", live: false },
    { id: "uptet", cat: "teaching", name: "UPTET / Super TET", hi: "UPTET / सुपर TET", sub: "UP Teacher Eligibility", live: false },
    { id: "ugc-net", cat: "teaching", name: "UGC NET / JRF", hi: "UGC NET / JRF", sub: "Paper 1 & Subject Paper", live: false },
    { id: "kvs-nvs", cat: "teaching", name: "KVS / NVS / DSSSB", hi: "KVS / NVS / DSSSB", sub: "PRT, TGT, PGT & Clerk", live: false },
    // Entrance
    { id: "cuet", cat: "entrance", name: "CUET (UG / PG)", hi: "CUET (UG / PG)", sub: "Central University Entrance", live: false },
    { id: "clat", cat: "entrance", name: "CLAT", hi: "CLAT", sub: "National Law Entrance", live: false },
    { id: "cat", cat: "entrance", name: "CAT / XAT", hi: "CAT / XAT", sub: "MBA Aptitude Test", live: false },
    { id: "gate", cat: "entrance", name: "GATE", hi: "GATE", sub: "Engineering Graduate Test", live: false },
    { id: "neet", cat: "entrance", name: "NEET UG", hi: "NEET UG", sub: "Medical Entrance", live: false },
    { id: "jee-main", cat: "entrance", name: "JEE Main", hi: "JEE Main", sub: "Engineering Entrance", live: false },
    // Other Govt
    { id: "delhi-police", cat: "other", name: "Delhi Police Constable", hi: "दिल्ली पुलिस कांस्टेबल", sub: "Executive & HCM", live: false },
    { id: "fci-ag3", cat: "other", name: "FCI AG-3 / Manager", hi: "FCI AG-3 / मैनेजर", sub: "Food Corporation of India", live: false },
    { id: "epfo-ssa", cat: "other", name: "EPFO SSA / Steno", hi: "EPFO SSA / स्टेनो", sub: "Social Security Assistant", live: false },
    { id: "esic-udc", cat: "other", name: "ESIC UDC / Steno", hi: "ESIC UDC / स्टेनो", sub: "Insurance Corp Clerical", live: false },
    { id: "isro-drdo", cat: "other", name: "ISRO / DRDO Tech & Admin", hi: "ISRO / DRDO भर्ती", sub: "Scientist, Asst & Admin", live: false },
  ];
  let examModalCat = "all";
  let examModalSearch = "";
  function getActiveExamMeta() {
    return EXAM_CATALOG.find((x) => x.id === settings.targetExamId) || EXAM_CATALOG[0];
  }
  function getExamMockCount(examId) {
    const meta = EXAM_CATALOG.find((x) => x.id === examId);
    if (!meta || !meta.live) return 0;
    return getAllMocks().filter((m) => (m.examId || "mphc-ag3-steno") === examId).length;
  }
  function syncActiveExamButton() {
    const meta = getActiveExamMeta();
    const hi = settings.lang === "hi";
    const lbl = document.getElementById("active-exam-label");
    if (lbl) lbl.textContent = hi ? (meta.hi || meta.name) : meta.name;
    const dot = document.querySelector("#open-exams-btn .ep-dot");
    if (dot) dot.classList.toggle("soon", !meta.live);
    const bName = document.getElementById("ui-brand-name");
    if (bName) {
      bName.textContent = meta.id === "mphc-ag3-steno"
        ? t("brandName")
        : (hi ? `MockPulse • ${meta.hi || meta.name}` : `MockPulse • ${meta.name}`);
    }
    const fLeft = document.getElementById("ui-footer-left");
    if (fLeft) {
      fLeft.textContent = meta.id === "mphc-ag3-steno"
        ? (hi ? "MockPulse • म.प्र. जिला न्यायालय AG-3 / स्टेनोग्राफर CBT पोर्टल" : "MockPulse • MPHC District Court AG-3 / Stenographer Prelims CBT")
        : (hi ? `MockPulse • ${meta.hi || meta.name} CBT तैयारी पोर्टल` : `MockPulse • ${meta.name} CBT Portal • All-India Exam Hub`);
    }
  }
  function getFilteredExamMocks() {
    const meta = getActiveExamMeta();
    if (!meta.live) return [];
    return getAllMocks().filter((m) => (m.examId || "mphc-ag3-steno") === meta.id);
  }
  function renderExamsModal() {
    const catRow = document.getElementById("exams-cat-row");
    const grid = document.getElementById("exams-grid");
    const cnt = document.getElementById("exams-count-label");
    if (!catRow || !grid) return;
    const hi = settings.lang === "hi";
    catRow.innerHTML = EXAM_CATEGORIES.map((c) => {
      const n = c.id === "all" ? EXAM_CATALOG.length : EXAM_CATALOG.filter((ex) => ex.cat === c.id).length;
      return `<button type="button" class="exams-cat-pill ${examModalCat === c.id ? "active" : ""}" data-exam-cat="${c.id}">${escapeHtml(hi ? c.hi : c.en)} <span style="opacity:0.7;">(${n})</span></button>`;
    }).join("");
    const q = examModalSearch.trim().toLowerCase();
    const list = EXAM_CATALOG.filter((ex) => {
      if (examModalCat !== "all" && ex.cat !== examModalCat) return false;
      if (!q) return true;
      return (ex.name + " " + ex.hi + " " + ex.sub + " " + ex.cat).toLowerCase().includes(q);
    });
    const catMap = Object.fromEntries(EXAM_CATEGORIES.map((c) => [c.id, hi ? c.hi : c.en]));
    grid.innerHTML = list.length ? list.map((ex) => {
      const sel = ex.id === (settings.targetExamId || "mphc-ag3-steno");
      const mCount = getExamMockCount(ex.id);
      return `
        <button type="button" class="exam-cat-card ${sel ? "selected" : ""}" data-pick-exam="${ex.id}">
          <div class="ec-top">
            <span class="ec-cat">${escapeHtml(catMap[ex.cat] || ex.cat)}</span>
            <span class="ec-status ${mCount > 0 ? "live" : "soon"}">${mCount > 0 ? (hi ? `LIVE • ${mCount} मॉक` : `LIVE • ${mCount} Mocks`) : (hi ? "0 मॉक • जल्द" : "0 Mocks • Soon")}</span>
          </div>
          <div class="ec-name" style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
            <span>${escapeHtml(hi ? ex.hi : ex.name)}</span>
            ${sel ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" style="color:var(--primary);flex-shrink:0;" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>` : ""}
          </div>
          <div class="ec-sub">${escapeHtml(ex.sub)}</div>
        </button>`;
    }).join("") : `<div style="grid-column:1/-1;padding:24px;text-align:center;color:var(--text-soft);">${hi ? "कोई परीक्षा नहीं मिली" : "No matching exam found"}</div>`;
    if (cnt) cnt.textContent = hi ? `${list.length} / ${EXAM_CATALOG.length} परीक्षाएँ` : `Showing ${list.length} of ${EXAM_CATALOG.length} Indian exams`;
    catRow.querySelectorAll("[data-exam-cat]").forEach((b) => b.addEventListener("click", () => {
      examModalCat = b.dataset.examCat;
      renderExamsModal();
    }));
    grid.querySelectorAll("[data-pick-exam]").forEach((b) => b.addEventListener("click", () => {
      const picked = EXAM_CATALOG.find((x) => x.id === b.dataset.pickExam);
      if (!picked) return;
      settings.targetExamId = picked.id;
      qotdCurrent = null;
      homeTab = "all";
      homeSearch = "";
      saveJson(STORE.settings, settings);
      syncActiveExamButton();
      updateNavCounts();
      playSfx("chime");
      document.getElementById("exams-modal").classList.add("hidden");
      const availCount = getFilteredExamMocks().length;
      if (availCount > 0) {
        toast(hi ? `${picked.hi} सक्रिय — ${availCount} मॉक उपलब्ध` : `${picked.name} active — ${availCount} mocks available`);
      } else {
        toast(hi
          ? `${picked.hi}: अभी कोई मॉक उपलब्ध नहीं है (अन्य परीक्षा के मॉक छिपाए गए)।`
          : `${picked.name}: 0 mocks available yet (other exams' mocks are hidden).`, 3800);
      }
      showView("home", true);
    }));
  }
  function openExamsModal() {
    closeBuddyPanel();
    playSfx("tap");
    renderExamsModal();
    document.getElementById("exams-modal").classList.remove("hidden");
    setTimeout(() => { const inp = document.getElementById("exams-search-input"); if (inp) inp.focus(); }, 60);
  }

  function avatarHeroSrc(av) {
    return (av || settings.avatar) === "male"
      ? "assets/study-hero-male.jpg?v=20270102t"
      : "assets/study-hero-female.jpg?v=20270102t";
  }
  function avatarBuddySrc(av) {
    return (av || settings.avatar) === "male"
      ? "assets/study-buddy-male.jpg?v=20270102t"
      : "assets/study-buddy-female.jpg?v=20270102t";
  }
  function getCoachPersona() {
    return settings.avatar === "female" ? "mikasa" : "gojo";
  }
  function avatarCoachOrbSrc(av) {
    return (av || settings.avatar) === "female"
      ? "assets/study-buddy-female.jpg?v=20270102v"
      : "assets/gloomytech-mark.jpg?v=20270102v";
  }
  function applyAvatarArt(av) {
    const pick = av === "female" ? "female" : "male";
    const persona = pick === "female" ? "mikasa" : "gojo";
    settings.avatar = pick;
    try { document.documentElement.setAttribute("data-coach-persona", persona); } catch (_) {}
    const bImg = document.getElementById("buddy-avatar-img");
    if (bImg) bImg.src = avatarBuddySrc(pick);
    const gImg = document.getElementById("gojo-portrait-img");
    if (gImg) {
      gImg.src = avatarCoachOrbSrc(pick);
      gImg.alt = persona === "mikasa" ? "Mikasa Study Coach" : "Gojo Study Coach";
    }
    const gWrap = document.getElementById("gojo-orb-wrap");
    if (gWrap) {
      gWrap.title = persona === "mikasa" ? "Mikasa Coach — tap to open console" : "Gojo Coach — tap to open console";
    }
    const lImg = document.getElementById("login-art-img");
    if (lImg) {
      lImg.src = avatarHeroSrc(pick);
      lImg.alt = pick === "male"
        ? "Male candidate focused at study desk"
        : "Female candidate focused at night study desk";
    }
    const hImg = document.getElementById("hero-study-buddy-img");
    if (hImg) {
      hImg.src = avatarHeroSrc(pick);
      hImg.alt = pick === "male"
        ? "Gojo Scholar companion at study desk"
        : "Mikasa Vanguard companion at study desk";
    }
    const hTag = document.getElementById("hero-buddy-tag");
    if (hTag) {
      hTag.textContent = pick === "male"
        ? (settings.lang === "hi" ? "अध्ययन साथी • गोजो / स्कॉलर" : "Study Companion • Gojo")
        : (settings.lang === "hi" ? "अध्ययन साथी • मिकासा / फ़ोकस" : "Study Companion • Mikasa");
    }
    document.querySelectorAll("[data-avatar-pick]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.avatarPick === pick);
    });
    if (typeof syncBuddyUi === "function") syncBuddyUi();
  }

  function applyTheme(theme) {
    const valid = THEMES.some((th) => th.id === theme) ? theme : "sage";
    document.documentElement.setAttribute("data-theme", valid);
    const metaTc = document.querySelector && document.querySelector('meta[name="theme-color"]');
    if (metaTc) metaTc.setAttribute("content", THEME_META_COLOR[valid] || "#14533c");
    ["theme-select", "exam-theme-select", "set-theme"].forEach((id) => {
      const sel = document.getElementById(id);
      if (sel) sel.value = valid;
    });
    document.querySelectorAll(".theme-swatch").forEach((sw) => {
      sw.classList.toggle("active", sw.dataset.themePick === valid);
    });
    document.querySelectorAll(".lts-pill").forEach((p) => {
      p.classList.toggle("active", p.dataset.liveTheme === valid);
    });
  }
  function applyLanguage(lang) {
    settings.lang = lang === "hi" ? "hi" : "en";
    saveJson(STORE.settings, settings);
    document.documentElement.lang = settings.lang;
    document.querySelectorAll(".segmented button[data-lang]").forEach((b) => {
      b.classList.toggle("active", b.dataset.lang === settings.lang);
    });
    document.getElementById("ui-brand-name").textContent = t("brandName");
    syncProfileHeader();
    syncActiveExamButton();
    syncAuthLanguage();
    document.getElementById("ui-footer-left").textContent = t("footerLeft");
    document.getElementById("ui-footer-right").textContent = t("footerRight");
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    updateNavCounts();
    updateBuddyMessage(false);
    setTimeout(syncNavGlideBar, 20);
    if (activeExam) {
      renderExamHeader();
      renderExamSections();
      renderExamQuestion();
      renderExamPalette();
    } else {
      renderActiveView();
    }
  }
  function updateNavCounts() {
    const mc = document.getElementById("nav-mock-count");
    if (mc) mc.textContent = String(getFilteredExamMocks().length);
    const openMistakes = mistakes.filter((m) => !m.mastered).length;
    const msc = document.getElementById("nav-mistake-count");
    if (msc) msc.textContent = String(openMistakes);
    const rc = document.getElementById("nav-reminder-count");
    if (rc) {
      const openRems = Array.isArray(reminders) ? reminders.filter((r) => r && !r.completed).length : 0;
      rc.textContent = String(openRems);
      rc.setAttribute("data-zero", openRems === 0 ? "1" : "0");
    }
  }

  function syncDeviceLayout() {
    try {
      const root = document.documentElement;
      const ua = navigator.userAgent || "";
      const uadMobile = Boolean(navigator.userAgentData && navigator.userAgentData.mobile === true);
      const touch = (navigator.maxTouchPoints || 0) > 0 || (window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
      const sw = (window.screen && window.screen.width) || 0;
      const sh = (window.screen && window.screen.height) || 0;
      const minSide = sw && sh ? Math.min(sw, sh) : 0;
      const maxSide = sw && sh ? Math.max(sw, sh) : 0;
      const iw = window.innerWidth || 1024;
      const ih = window.innerHeight || 768;
      // Phones stay phones even in landscape; tablets (iPadOS + Android Tabs + DPR-scaled tabs) always get Desktop layout!
      const isPhoneUA = /iPhone|iPod/i.test(ua) || (/Android/i.test(ua) && /Mobile/i.test(ua) && minSide > 0 && minSide < 470);
      const isIPad = /iPad/i.test(ua) || (/Macintosh/i.test(ua) && (navigator.maxTouchPoints || 0) > 1);
      const isAndroid = /Android/i.test(ua);
      const isAndroidTab = (isAndroid && !/Mobile/i.test(ua)) || (/Linux/i.test(ua) && !isAndroid && touch && (navigator.maxTouchPoints || 0) > 1);
      const isTabletSize = !isPhoneUA && touch && ((minSide >= 470 && maxSide >= 780) || Math.max(iw, ih) >= 820) && (iw >= 500 || isAndroidTab || isIPad);
      const isTablet = !isPhoneUA && (isIPad || isAndroidTab || isTabletSize || (touch && iw >= 540 && !uadMobile)) && iw <= 1440;
      const isPhone = !isTablet && (isPhoneUA || iw < 600 || uadMobile);
      root.classList.toggle("is-tablet-desktop", Boolean(isTablet));
      root.classList.toggle("is-phone-mobile", Boolean(isPhone));
      root.setAttribute("data-device", isTablet ? "tablet" : isPhone ? "mobile" : "desktop");
    } catch (_) {}
  }

  function syncStickyOffsets() {
    syncDeviceLayout();
    try {
      const root = document.documentElement;
      const inExam = document.body.classList.contains("in-exam");
      if (!inExam) {
        const ph = document.querySelector(".portal-header");
        if (ph && ph.getBoundingClientRect) {
          const r = ph.getBoundingClientRect();
          if (r && r.height > 20) root.style.setProperty("--coach-top", Math.round(r.bottom + 8) + "px");
        }
      } else {
        const eb = document.querySelector(".exam-topbar");
        if (eb && eb.getBoundingClientRect) {
          const r = eb.getBoundingClientRect();
          if (r && r.height > 20) {
            root.style.setProperty("--exam-bar-h", Math.round(r.height) + "px");
            root.style.setProperty("--exam-coach-top", Math.round(r.bottom + 6) + "px");
          }
        }
      }
    } catch (_) {}
  }

  function captureNavSnapshot() {
    return {
      view: currentView,
      labTab,
      mistakeVaultTab,
      homeTab,
    };
  }
  function pushNavSnapshot() {
    const snap = captureNavSnapshot();
    const top = navStack[navStack.length - 1];
    if (
      top &&
      top.view === snap.view &&
      top.labTab === snap.labTab &&
      top.mistakeVaultTab === snap.mistakeVaultTab &&
      top.homeTab === snap.homeTab
    ) {
      return;
    }
    navStack.push(snap);
    if (navStack.length > 30) navStack.shift();
    try {
      if (window.history && typeof window.history.pushState === "function") {
        window.history.pushState({ mphcBack: navStack.length }, "");
      }
    } catch (_) {}
  }
  function canGoBack() {
    return Boolean(activeExam) || navStack.length > 0 || currentView !== "home" || homeTab !== "all";
  }
  function syncBackButtons() {
    const gb = document.getElementById("global-back-btn");
    if (gb) gb.classList.toggle("hidden", !canGoBack());
    const eb = document.getElementById("exam-exit-btn");
    if (eb) {
      const hi = settings.lang === "hi";
      eb.setAttribute("title", hi ? "सेव करें और पिछले पेज पर वापस जाएँ" : "Save & go back to previous screen");
    }
  }
  function closeTopOpenModal() {
    for (let i = 0; i < OPEN_MODAL_ORDER.length; i++) {
      const id = OPEN_MODAL_ORDER[i];
      const m = document.getElementById(id);
      if (m && !m.classList.contains("hidden")) {
        if (id === "confirm-modal") confirmCallback = null;
        m.classList.add("hidden");
        return true;
      }
    }
    return false;
  }
  function navigateBack() {
    playSfx("tap");
    if (closeTopOpenModal()) return true;
    const sd = document.getElementById("scratchpad-drawer");
    if (activeExam && sd && !sd.classList.contains("hidden")) {
      sd.classList.add("hidden");
      return true;
    }
    const pal = document.getElementById("exam-palette-card");
    if (activeExam && pal && pal.classList.contains("open")) {
      closeMobilePalette();
      return true;
    }
    if (activeExam) {
      exitExamToHub();
      return true;
    }
    if (navStack.length > 0) {
      const prev = navStack.pop();
      if (prev.labTab) labTab = prev.labTab;
      if (prev.mistakeVaultTab) mistakeVaultTab = prev.mistakeVaultTab;
      if (prev.homeTab) homeTab = prev.homeTab;
      showView(prev.view || "home", true, { fromBack: true });
      return true;
    }
    if (currentView !== "home") {
      showView("home", true, { fromBack: true });
      return true;
    }
    if (homeTab !== "all") {
      homeTab = "all";
      renderHome();
      syncBackButtons();
      return true;
    }
    return false;
  }
  function renderBackBarHtml(crumbText) {
    const hi = settings.lang === "hi";
    return `
      <div class="view-back-bar">
        <button type="button" class="btn btn-sm view-back-btn" data-go-back="1">← ${hi ? "वापस" : "Back"}</button>
        <span class="vbb-crumb">${escapeHtml(crumbText || "")}</span>
        <button type="button" class="btn btn-sm btn-ghost vbb-home-btn" data-go-home="1">⌂ ${escapeHtml(t("hub"))}</button>
      </div>
    `;
  }
  function bindBackBarEvents(rootEl) {
    if (!rootEl || typeof rootEl.querySelectorAll !== "function") return;
    rootEl.querySelectorAll("[data-go-back]").forEach((btn) => {
      btn.addEventListener("click", () => navigateBack());
    });
    rootEl.querySelectorAll("[data-go-home]").forEach((btn) => {
      btn.addEventListener("click", () => showView("home", true));
    });
  }

  // ─── View Router ───
  function showView(name, immediate, opts) {
    const o = opts || {};
    if (!o.fromBack && currentView && currentView !== name && !activeExam) {
      pushNavSnapshot();
    }
    if (name !== "tools") {
      if (typingTimerHandle) { clearInterval(typingTimerHandle); typingTimerHandle = null; }
      stopDictation();
    }
    currentView = name;
    document.getElementById("exam-shell").classList.add("hidden");
    document.getElementById("portal-shell").classList.remove("hidden");
    closeBuddyPanel();
    ["home", "results", "mistakes", "reminders", "analytics", "tools", "blueprint"].forEach((v) => {
      const sec = document.getElementById("view-" + v);
      if (sec) sec.classList.toggle("hidden", v !== name);
    });
    document.querySelectorAll(".nav-pill[data-view]").forEach((b) => {
      b.classList.toggle("active", b.dataset.view === name || (name === "results" && b.dataset.view === "home"));
    });
    document.querySelectorAll(".mbn-btn[data-view]").forEach((b) => {
      b.classList.toggle("active", b.dataset.view === name || (name === "results" && b.dataset.view === "home"));
    });
    updateNavCounts();
    syncBackButtons();
    renderActiveView();
    bindBackBarEvents(document.getElementById("view-" + name));
    const spBar = document.getElementById("scroll-progress");
    if (spBar) spBar.style.width = "0%";
    setTimeout(syncNavGlideBar, 20);
    setTimeout(syncStickyOffsets, 25);
    setTimeout(() => observeReveals(document.getElementById("view-" + name)), 30);
    if (immediate) {
      try {
        window.scrollTo({ top: 0, left: 0, behavior: "auto" });
        document.documentElement.scrollTop = 0;
        document.body.scrollTop = 0;
      } catch (_) {}
      if (typeof window.requestAnimationFrame === "function") {
        window.requestAnimationFrame(() => {
          try {
            window.scrollTo(0, 0);
            document.documentElement.scrollTop = 0;
            document.body.scrollTop = 0;
          } catch (_) {}
        });
      }
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }
  function renderActiveView() {
    if (currentView === "home") renderHome();
    else if (currentView === "results") renderResults();
    else if (currentView === "mistakes") renderMistakes();
    else if (currentView === "reminders") renderReminders();
    else if (currentView === "analytics") renderAnalytics();
    else if (currentView === "tools") renderToolsLab();
    else if (currentView === "blueprint") renderBlueprint();
  }

  // ─── Countdown (Live 1-second tick) ───
  function computeCountdown() {
    const target = new Date((settings.examDate || "2027-01-15") + "T09:00:00+05:30").getTime();
    const diff = target - Date.now();
    if (diff <= 0) return { past: true, days: 0, hours: 0, mins: 0, secs: 0 };
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    const secs = Math.floor((diff % 60000) / 1000);
    return { past: false, days, hours, mins, secs };
  }
  function renderCountdownHtml(cd) {
    if (cd.past) {
      return `<div style="grid-column:1/-1;font-weight:800;color:var(--primary);padding:10px 0;">${escapeHtml(t("examToday"))}</div>`;
    }
    return `<div class="cd-box"><div class="cd-num">${cd.days}</div><div class="cd-unit">${t("days")}</div></div>
       <div class="cd-box"><div class="cd-num">${String(cd.hours).padStart(2, "0")}</div><div class="cd-unit">${t("hours")}</div></div>
       <div class="cd-box"><div class="cd-num">${String(cd.mins).padStart(2, "0")}</div><div class="cd-unit">${t("mins")}</div></div>
       <div class="cd-box"><div class="cd-num cd-sec-live">${String(cd.secs).padStart(2, "0")}</div><div class="cd-unit">${t("secs")}</div></div>`;
  }
  function startCountdownTick() {
    if (countdownHandle) clearInterval(countdownHandle);
    countdownHandle = setInterval(() => {
      if (activeExam) return;
      const nowMs = Date.now();
      if (nowMs - remLastTickCheck >= 15000) {
        remLastTickCheck = nowMs;
        if (typeof checkDueReminderNotifications === "function") checkDueReminderNotifications();
      }
      const cdEl = document.getElementById("hero-cd-grid");
      if (!cdEl) return;
      cdEl.innerHTML = renderCountdownHtml(computeCountdown());
    }, 1000);
  }

  // ─── History Helpers ───
  function getMockHistory(mockId) {
    return history.filter((h) => h.mockId === mockId && !h.isDrill);
  }
  function getBestScore(mockId) {
    const rows = getMockHistory(mockId);
    if (!rows.length) return null;
    return rows.reduce((best, r) => (r.pct > best.pct ? r : best), rows[0]);
  }
  function getOverallStats() {
    const mocks = getFilteredExamMocks();
    const validIds = new Set(mocks.map((m) => m.id));
    const totalQs = mocks.reduce((s, m) => s + (m.questionCount || 0), 0);
    const fullAttempts = history.filter((h) => !h.isDrill && validIds.has(h.mockId));
    const completedIds = new Set(fullAttempts.map((h) => h.mockId));
    const avgPct = fullAttempts.length
      ? fullAttempts.reduce((s, h) => s + h.pct, 0) / fullAttempts.length
      : null;
    const bestPct = fullAttempts.length ? Math.max(...fullAttempts.map((h) => h.pct)) : null;
    const totCorrect = fullAttempts.reduce((s, h) => s + (h.correct || 0), 0);
    const totAttempted = fullAttempts.reduce((s, h) => s + (h.correct || 0) + (h.wrong || 0), 0);
    const acc = totAttempted ? (totCorrect / totAttempted) * 100 : null;
    return {
      totalMocks: mocks.length,
      totalQs,
      completedCount: completedIds.size,
      attemptCount: fullAttempts.length,
      avgPct,
      bestPct,
      acc,
    };
  }

  // ─── HOME VIEW ───
  function renderHome() {
    const container = document.getElementById("view-home");
    const activeMeta = getActiveExamMeta();
    const hi = settings.lang === "hi";
    const mocks = getFilteredExamMocks();
    const stats = getOverallStats();
    const cd = computeCountdown();
    const cdHtml = renderCountdownHtml(cd);
    const gridIconSvg = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.2"/><rect x="14" y="3" width="7" height="7" rx="1.2"/><rect x="3" y="14" width="7" height="7" rx="1.2"/><rect x="14" y="14" width="7" height="7" rx="1.2"/></svg>`;
    const examSwitchStrip = `
      <div class="exam-switch-strip ${activeMeta.live ? "" : "is-upcoming"}">
        <div class="ess-left">
          <div class="ess-icon">${gridIconSvg}</div>
          <div class="ess-meta">
            <span class="ess-eyebrow">${hi ? "चयनित लक्ष्य परीक्षा" : "PREPARING FOR"}</span>
            <div class="ess-title-row">
              <strong class="ess-title">${escapeHtml(hi ? activeMeta.hi : activeMeta.name)}</strong>
              <span class="ess-badge ${activeMeta.live ? "live" : "soon"}">${activeMeta.live ? (hi ? `LIVE • ${mocks.length} मॉक` : `LIVE • ${mocks.length} Mocks`) : (hi ? "UPCOMING" : "UPCOMING")}</span>
            </div>
          </div>
        </div>
        <div class="ess-right">
          <button type="button" class="btn btn-sm btn-primary" id="top-change-exam-btn">
            ${gridIconSvg}
            <span>${hi ? "परीक्षा बदलें" : "Change Exam"}</span>
          </button>
        </div>
      </div>`;

    const isMale = settings.avatar === "male";
    const buddyTag = isMale
      ? (hi ? "अध्ययन साथी • स्कॉलर" : "Study Companion • Scholar")
      : (hi ? "अध्ययन साथी • फ़ोकस" : "Study Companion • Focus");
    const buildStudyBuddyHeroHtml = (chipsHtml) => `
      <div class="hero-art-frame" id="hero-art-tilt" data-tilt3d="1">
        <img id="hero-study-buddy-img" src="${avatarHeroSrc(settings.avatar)}" alt="${isMale ? "Male study companion at study desk" : "Female study companion at night study desk"}" />
        <div class="hero-art-glow"></div>
        <div class="hero-art-sheen"></div>
        <span class="hero-art-badge"><span class="live-dot"></span> <span id="hero-buddy-tag">${escapeHtml(buddyTag)}</span></span>
        <div class="hero-float-chips">${chipsHtml}</div>
      </div>`;

    const bindHeroTilt = () => {
      const tiltCard = document.getElementById("hero-art-tilt");
      if (!tiltCard || settings.motion === false) return;
      tiltCard.addEventListener("pointermove", (e) => {
        const r = tiltCard.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        const rx = (0.5 - py) * 7;
        const ry = (px - 0.5) * 9;
        tiltCard.classList.add("is-tilting");
        tiltCard.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
        tiltCard.style.setProperty("--hx", (px * 100).toFixed(0) + "%");
        tiltCard.style.setProperty("--hy", (py * 100).toFixed(0) + "%");
      });
      tiltCard.addEventListener("pointerleave", () => {
        tiltCard.classList.remove("is-tilting");
        tiltCard.style.transform = "";
      });
    };

    // Strictly isolate mocks to the selected exam (never display MPHC mocks when another exam has 0 mocks)
    if (!mocks.length) {
      const catLabel = (EXAM_CATEGORIES.find((c) => c.id === activeMeta.cat) || { en: activeMeta.cat, hi: activeMeta.cat });
      container.innerHTML = `
        ${examSwitchStrip}
        <div class="hero-card hero-card-minimal">
          <div class="hero-left">
            <div class="hero-top-row">
              <div class="hero-meta-pills">
                <span class="hero-pill">${escapeHtml(hi ? catLabel.hi : catLabel.en)}</span>
                <span class="hero-pill">${hi ? "0 मॉक उपलब्ध" : "0 Mocks Yet"}</span>
                <span class="hero-pill">EN / हिंदी</span>
              </div>
            </div>
            <h1 class="hero-title">${getTimeGreetingHtml()}</h1>
            <p class="hero-desc">${hi
              ? `${activeMeta.hi} के लिए अभी कोई मॉक टेस्ट अपलोड नहीं किया गया है। जब ${activeMeta.hi} के मॉक जुड़ेंगे, तब वे केवल यहीं दिखेंगे (अन्य परीक्षाओं के मॉक यहाँ नहीं दिखाए जाते)।`
              : `No mocks are uploaded for ${activeMeta.name} (${activeMeta.sub}) yet. Only mocks belonging to ${activeMeta.name} appear here—choose another exam or build typing/flashcard skills meanwhile.`}</p>
            <div class="hero-actions">
              <button type="button" class="btn btn-primary btn-lg hero-cta-btn" id="ue-browse-btn">${gridIconSvg} ${hi ? `परीक्षा बदलें (${EXAM_CATALOG.length} परीक्षाएँ)` : `Switch Exam (All ${EXAM_CATALOG.length} Exams)`}</button>
              <button type="button" class="btn btn-lg" id="ue-open-lab">🧪 ${hi ? "सामान्य स्किल्स लैब" : "General Skills Lab"}</button>
            </div>
          </div>
          <div class="hero-visual">
            ${buildStudyBuddyHeroHtml(`<span class="hero-float-chip">${escapeHtml(activeMeta.name)}</span><span class="hero-float-chip">${hi ? "0 मॉक" : "0 Mocks"}</span>`)}
            <div class="countdown-panel">
              <div class="cd-label"><span class="live-dot"></span> ${escapeHtml(t("countdownLabel"))}</div>
              <div class="cd-grid-4" id="hero-cd-grid">${cdHtml}</div>
              <div class="cd-date">📅 ${escapeHtml(settings.examDate)}</div>
            </div>
          </div>
        </div>
        <div class="empty-state" style="margin-top:16px;">
          <h3>${hi ? `${activeMeta.hi} के लिए कोई मॉक उपलब्ध नहीं` : `No Mocks Available for ${activeMeta.name}`}</h3>
          <p>${hi ? "अन्य परीक्षाओं (जैसे MPHC) के मॉक आपकी चयनित परीक्षा में शामिल नहीं किए जाते। उपलब्ध परीक्षा देखने के लिए 'परीक्षा बदलें' दबाएँ।" : "Mocks from other exams are strictly excluded so you never get mixed questions. Tap Switch Exam above to select an exam with available mocks."}</p>
          <button type="button" class="btn btn-primary btn-sm" id="ue-empty-switch">${gridIconSvg} ${hi ? "उपलब्ध परीक्षा चुनें" : "Choose Available Exam"}</button>
        </div>
        <div class="live-theme-strip">
          <span class="lts-label">${hi ? "थीम प्रीव्यू:" : "Theme:"}</span>
          <div class="lts-pills">
            ${THEMES.map((th) => `<button type="button" class="lts-pill ${settings.theme === th.id ? "active" : ""}" data-live-theme="${th.id}"><span class="lts-dot" style="background:${th.dots[1]}"></span>${escapeHtml(hi ? th.hi : th.en)}</button>`).join("")}
          </div>
        </div>
        <div class="gt-watermark-banner" aria-label="MockPulse by Pulak">
          <img class="gt-wm-ghost" src="assets/gloomytech-mark.jpg?v=20270102w" alt="" aria-hidden="true" />
          <div class="gt-wm-left">
            <img class="gt-wm-avatar" src="assets/gloomytech-mark.jpg?v=20270102w" alt="MockPulse emblem" />
            <div class="gt-wm-copy">
              <strong class="gt-wm-brand">MockPulse <em>by Pulak</em></strong>
              <span class="gt-wm-sub">${hi ? "ऑल-इंडिया CBT व मॉक हब" : "All-Exam CBT & Mock Hub • Crafted Edition"}</span>
            </div>
          </div>
          <span class="gt-wm-tag">CANDIDATE PORTAL</span>
        </div>
      `;
      const tc = document.getElementById("top-change-exam-btn");
      if (tc) tc.addEventListener("click", openExamsModal);
      const ub = document.getElementById("ue-browse-btn");
      if (ub) ub.addEventListener("click", openExamsModal);
      const ues = document.getElementById("ue-empty-switch");
      if (ues) ues.addEventListener("click", openExamsModal);
      const ul = document.getElementById("ue-open-lab");
      if (ul) ul.addEventListener("click", () => showView("tools"));
      container.querySelectorAll("[data-live-theme]").forEach((btn) => {
        btn.addEventListener("click", () => {
          settings.theme = btn.dataset.liveTheme;
          saveJson(STORE.settings, settings);
          applyTheme(settings.theme);
          playSfx("chime");
        });
      });
      bindHeroTilt();
      return;
    }

    // Find latest in-progress session
    const activeSessions = Object.values(sessions)
      .filter((s) => s && !s.isDrill && getMockEntry(s.mockId))
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    const latestSess = activeSessions[0] || null;
    const latestMock = latestSess ? getMockEntry(latestSess.mockId) : null;

    // Pick a flagship new mock for hero CTA
    const flagship =
      mocks.find((m) => m.id === "l2-set47-pyq-district") ||
      mocks.find((m) => m.isNew) ||
      mocks[0];

    // Dynamic tab counts
    const countFn = (key) => {
      if (key === "all") return mocks.length;
      if (key === "new") return mocks.filter((m) => m.isNew || (m.series && /2027|pyq/i.test(m.series))).length;
      const lvl = key.replace("lvl-", "");
      return mocks.filter((m) => levelKey(m.level) === lvl).length;
    };

    const tabs = [
      { key: "all", label: t("tabAll") },
      { key: "new", label: t("tabNewPyq") },
      { key: "lvl-1", label: settings.lang === "hi" ? "लेवल 1 (फाउंडेशन)" : "Level 1 (Foundation)" },
      { key: "lvl-2", label: settings.lang === "hi" ? "लेवल 2 (मानक)" : "Level 2 (Standard)" },
      { key: "lvl-3", label: settings.lang === "hi" ? "लेवल 3 (चैलेंजर)" : "Level 3 (Challenger)" },
    ];

    // Filter mocks
    const q = homeSearch.trim().toLowerCase();
    let filtered = mocks.filter((m) => {
      if (homeTab === "new" && !(m.isNew || (m.series && /2027|pyq/i.test(m.series)))) return false;
      if (homeTab.startsWith("lvl-") && levelKey(m.level) !== homeTab.replace("lvl-", "")) return false;

      const hasSess = !!sessions[m.id];
      const hasHist = getMockHistory(m.id).length > 0;
      if (homeStatus === "todo" && (hasSess || hasHist)) return false;
      if (homeStatus === "prog" && !hasSess) return false;
      if (homeStatus === "done" && !hasHist) return false;

      if (q) {
        const blob = [
          m.title,
          m.titleHi,
          m.subtitle,
          m.edition,
          m.series,
          "set " + (m.setNumber || ""),
          "level " + m.level,
          (m.topics || []).join(" "),
          (m.tags || []).join(" "),
        ].join(" ").toLowerCase();
        if (!blob.includes(q)) return false;
      }
      return true;
    });

    // Sort
    filtered.sort((a, b) => {
      if (homeSort === "level") {
        return Number(a.level) - Number(b.level) || (b.setNumber || 0) - (a.setNumber || 0);
      }
      if (homeSort === "set-desc") {
        return (b.setNumber || 0) - (a.setNumber || 0) || Number(a.level) - Number(b.level);
      }
      if (homeSort === "score") {
        const sa = getBestScore(a.id);
        const sb = getBestScore(b.id);
        return (sb ? sb.pct : -1) - (sa ? sa.pct : -1);
      }
      // smart: in-progress first, then isNew, then setNumber ascending (47→48→49→50), then level
      const pa = sessions[a.id] ? 1 : 0;
      const pb = sessions[b.id] ? 1 : 0;
      if (pa !== pb) return pb - pa;
      if (!!a.isNew !== !!b.isNew) return a.isNew ? -1 : 1;
      if ((a.setNumber || 0) !== (b.setNumber || 0)) return (a.setNumber || 0) - (b.setNumber || 0);
      return Number(a.level) - Number(b.level) || a.id.localeCompare(b.id);
    });

    const resumeHtml = latestSess && latestMock
      ? `<div class="resume-banner">
           <div class="resume-info">
             <strong>${settings.lang === "hi" ? "⏳ जारी मॉक टेस्ट" : "⏳ In-Progress Mock"} — ${escapeHtml(settings.lang === "hi" ? (latestMock.titleHi || latestMock.title) : latestMock.title)}</strong>
             <span>${Object.keys(latestSess.answers || {}).length}/${latestMock.questionCount} ${settings.lang === "hi" ? "उत्तर दिए" : "answered"} • ${formatClock(latestSess.timeLeft)} ${settings.lang === "hi" ? "शेष" : "left"}</span>
           </div>
           <div style="display:flex;gap:8px;">
             <button class="btn btn-sm btn-ghost" data-discard-sess="${escapeHtml(latestMock.id)}">${settings.lang === "hi" ? "हटाएँ" : "Discard"}</button>
             <button class="btn btn-sm btn-primary" data-resume-mock="${escapeHtml(latestMock.id)}">${t("resumeMock")} →</button>
           </div>
         </div>`
      : "";

    const cardsHtml = filtered.length
      ? filtered.map(renderMockCard).join("")
      : `<div class="empty-state" style="grid-column:1/-1;">
           <h3>${escapeHtml(t("noMocksFound"))}</h3>
           <p>${escapeHtml(t("noMocksSub"))}</p>
           <button class="btn btn-soft" id="clear-home-filters">${escapeHtml(t("clearFilters"))}</button>
         </div>`;

    const levelTrackHtml = ["1", "2", "3"].map((lv) => {
      const info = LEVEL_META[lv];
      const lm = mocks.filter((m) => levelKey(m.level) === lv);
      const done = lm.filter((m) => getMockHistory(m.id).length > 0).length;
      const pct = lm.length ? Math.round((done / lm.length) * 100) : 0;
      const setsText = lm.length
        ? (settings.lang === "hi" ? info.descHi : info.descEn)
        : (settings.lang === "hi" ? "शीघ्र उपलब्ध" : "Coming soon");
      return `
      <button class="level-track-card spotlight-card lvl-${lv}" data-tilt3d="1" data-home-tab="lvl-${lv}">
          <div class="lt-top">
            <span class="lt-title">${escapeHtml(settings.lang === "hi" ? info.hi : info.en)}</span>
            <span class="badge ${info.cls}">${lm.length} ${settings.lang === "hi" ? "मॉक" : (lm.length === 1 ? "Mock" : "Mocks")}</span>
          </div>
          <div class="lt-sub">${escapeHtml(setsText)}</div>
          <div class="lt-bar"><div class="lt-fill" style="width:${pct}%"></div></div>
          <div class="lt-foot"><span>${done}/${lm.length} ${settings.lang === "hi" ? "पूर्ण" : "completed"}</span><span>${pct}%</span></div>
        </button>`;
    }).join("");

    const secIcons = ["🏛️", "🧮", "अ", "Aa", "💻"];
    const secDrillsHtml = SECTIONS.map((s) => `
      <button class="sec-drill-card sec-accent-${s.id} spotlight-card" data-sec-drill="${s.id}">
        <span class="sd-ic">${secIcons[s.id] || "📘"}</span>
        <span class="sd-name">${escapeHtml(settings.lang === "hi" ? s.shortHi : s.shortEn)}</span>
        <span class="sd-meta">20 Qs • 24 min</span>
      </button>
    `).join("");

    const savedBookmarkCount = Object.keys(bookmarks || {}).length;
    const tipText = getBuddyTips()[buddyTipIdx % getBuddyTips().length];
    const heroStreak = computeDailyStreak();
    const dailyGoals = getDailyGoals();
    const weakestSec = getWeakestSectionFromHistory();

    // Smart Primary CTA: Resume unfinished mock -> Drill weakest section (<70%) -> Start Practice
    let smartCtaHtml = "";
    if (latestSess && latestMock) {
      const doneCnt = Object.keys(latestSess.answers || {}).length;
      smartCtaHtml = `<button class="btn btn-primary btn-lg hero-cta-btn" data-resume-mock="${escapeHtml(latestMock.id)}">${hi ? `जारी रखें (${doneCnt}/${latestMock.questionCount})` : `Resume Mock (${doneCnt}/${latestMock.questionCount})`} →</button>`;
    } else if (weakestSec && weakestSec.acc < 70) {
      smartCtaHtml = `<button class="btn btn-primary btn-lg hero-cta-btn" data-sec-drill="${weakestSec.id}">${hi ? `कमज़ोर सुधारें: ${escapeHtml(secName(weakestSec.id, true))} (${weakestSec.acc}%)` : `Fix ${escapeHtml(secName(weakestSec.id, true))} (${weakestSec.acc}%)`} →</button>`;
    } else if (flagship) {
      smartCtaHtml = `<button class="btn btn-primary btn-lg hero-cta-btn" data-start-mock="${escapeHtml(flagship.id)}">${escapeHtml(t("startNewBtn"))}</button>`;
    }

    container.innerHTML = `
      ${examSwitchStrip}
      <div class="hero-card hero-card-minimal">
        <div class="hero-left">
          <div class="hero-top-row">
            <div class="hero-meta-pills">
              <span class="hero-pill">${stats.totalMocks} ${hi ? "मॉक" : "Mocks"}</span>
              <span class="hero-pill">${hi ? "लेवल 1–3" : "L1–L3"}</span>
              <span class="hero-pill">EN / हिंदी</span>
            </div>
            ${(heroStreak > 0 || stats.avgPct !== null) ? `
              <div class="hero-live-stats">
                ${heroStreak > 0 ? `<span class="hero-stat-tag">🔥 ${heroStreak}d</span>` : ""}
                ${stats.avgPct !== null ? `<span class="hero-stat-tag">AVG ${stats.avgPct.toFixed(0)}%</span>` : ""}
              </div>` : ""}
          </div>
          <h1 class="hero-title">${getTimeGreetingHtml()}</h1>
          <p class="hero-desc">${escapeHtml(t("heroDesc"))}</p>

          <div class="hero-actions">
            ${smartCtaHtml}
            <button class="btn btn-lg" id="hero-quick10-btn">⚡ ${hi ? "क्विक 10" : "Quick 10"}</button>
            <button class="btn btn-lg" data-goto-view="blueprint">${settings.lang === "hi" ? "परीक्षा पैटर्न" : "Blueprint"}</button>
          </div>

          <div class="hero-daily-goals" aria-label="Today's micro goals">
            <span class="hdg-label">${hi ? "आज का लक्ष्य" : "Today"}</span>
            <button type="button" class="hdg-item ${dailyGoals.qotd ? "done" : ""}" data-goal-id="qotd" data-goal-jump="qotd"><i class="hdg-dot"></i><span>${hi ? "1 प्रश्न" : "Daily Q"}</span></button>
            <button type="button" class="hdg-item ${dailyGoals.fc ? "done" : ""}" data-goal-id="fc" data-goal-jump="fc"><i class="hdg-dot"></i><span>${hi ? "फ़्लैशकार्ड" : "Flashcards"}</span></button>
            <button type="button" class="hdg-item ${dailyGoals.session ? "done" : ""}" data-goal-id="session" data-goal-jump="session"><i class="hdg-dot"></i><span>${hi ? "1 अभ्यास" : "1 Session"}</span></button>
            ${(() => {
              const todayStr = typeof todayYmd === "function" ? todayYmd() : new Date().toISOString().slice(0, 10);
              const dueCount = Array.isArray(reminders) ? reminders.filter((r) => r && !r.completed && r.dueDate && r.dueDate <= todayStr).length : 0;
              const openAll = Array.isArray(reminders) ? reminders.filter((r) => r && !r.completed).length : 0;
              const label = dueCount > 0
                ? (hi ? `🔔 ${dueCount} आज देय` : `🔔 ${dueCount} Due Today`)
                : (hi ? `🔔 रिमाइंडर (${openAll})` : `🔔 Reminders (${openAll})`);
              return `<button type="button" class="hero-rem-pill ${dueCount > 0 ? "is-due" : ""}" data-goto-view="reminders">${label}</button>`;
            })()}
          </div>

          <button type="button" class="greeting-tip greeting-tip-btn" id="hero-tip-cycle" title="Tap for next tip">${escapeHtml(tipText)}</button>
        </div>

        <div class="hero-visual">
          ${buildStudyBuddyHeroHtml(`<span class="hero-float-chip">100 MCQs</span><span class="hero-float-chip">${hi ? "शून्य नेगेटिव" : "0 Negative"}</span><span class="hero-float-chip">EN | हिं</span>`)}
          <div class="countdown-panel">
            <div class="cd-label"><span class="live-dot"></span> ${escapeHtml(t("countdownLabel"))}</div>
            <div class="cd-grid-4" id="hero-cd-grid">${cdHtml}</div>
            <div class="cd-date">📅 ${escapeHtml(settings.examDate)}</div>
          </div>
        </div>
      </div>

      ${resumeHtml}

      <div class="kpi-strip">
        <div class="kpi-card"><div class="kpi-label">${t("kpiMocks")}</div><div class="kpi-val primary" data-count-to="${stats.totalMocks}">${stats.totalMocks}</div><div class="kpi-sub">${settings.lang === "hi" ? "लेवल 1 से 3" : "Levels 1 to 3"}</div></div>
        <div class="kpi-card"><div class="kpi-label">${t("kpiQuestions")}</div><div class="kpi-val" data-count-to="${stats.totalQs}">${stats.totalQs.toLocaleString()}</div><div class="kpi-sub">${settings.lang === "hi" ? "द्विभाषी EN+HI" : "Bilingual EN+HI"}</div></div>
        <div class="kpi-card"><div class="kpi-label">${t("kpiCompleted")}</div><div class="kpi-val success" data-count-to="${stats.completedCount}">${stats.completedCount}</div><div class="kpi-sub">${stats.attemptCount} ${settings.lang === "hi" ? "प्रयास" : "attempts"}</div></div>
        <div class="kpi-card"><div class="kpi-label">${t("kpiAvg")}</div><div class="kpi-val">${stats.avgPct !== null ? stats.avgPct.toFixed(1) + "%" : "—"}</div><div class="kpi-sub">${settings.lang === "hi" ? "पूर्ण मॉक" : "full mocks"}</div></div>
        <div class="kpi-card"><div class="kpi-label">${t("kpiBest")}</div><div class="kpi-val review">${stats.bestPct !== null ? stats.bestPct.toFixed(1) + "%" : "—"}</div><div class="kpi-sub">${savedBookmarkCount} ${settings.lang === "hi" ? "बुकमार्क ⭐" : "starred ⭐"}</div></div>
        <div class="kpi-card"><div class="kpi-label">${t("kpiAcc")}</div><div class="kpi-val">${stats.acc !== null ? stats.acc.toFixed(1) + "%" : "—"}</div><div class="kpi-sub">${settings.lang === "hi" ? "सही / प्रयासित" : "correct / attempted"}</div></div>
      </div>

      ${(() => {
        const readyPct = stats.totalMocks ? Math.round((stats.completedCount / stats.totalMocks) * 100) : 0;
        const rCirc = 2 * Math.PI * 36;
        const rOff = rCirc * (1 - readyPct / 100);
        const streak = computeDailyStreak();
        const hi = settings.lang === "hi";
        const planSum = targetScores.reduce((s, n) => s + Number(n || 0), 0);
        const planBand = getPlannerBand(planSum, hi);
        return `
          <div class="studio-grid-3">
            <div class="studio-card spotlight-card">
              <div class="ready-ring-wrap">
                <svg width="86" height="86" viewBox="0 0 86 86">
                  <circle cx="43" cy="43" r="36" fill="none" stroke="var(--surface-alt)" stroke-width="7"/>
                  <circle cx="43" cy="43" r="36" fill="none" stroke="var(--primary)" stroke-width="7"
                    stroke-linecap="round" stroke-dasharray="${rCirc.toFixed(1)}" stroke-dashoffset="${rOff.toFixed(1)}"
                    transform="rotate(-90 43 43)"/>
                </svg>
                <div class="ready-ring-text"><strong>${readyPct}%</strong><span>${hi ? "पूर्ण" : "Done"}</span></div>
              </div>
              <div class="studio-info">
                <h3>${hi ? "तैयारी एवं स्ट्रीक" : "Readiness & Streak"}</h3>
                <p>${readyPct === 0
                  ? (hi ? "अपना पहला मॉक शुरू कर प्रगति ट्रैक करें।" : "Start your first mock to begin tracking.")
                  : readyPct >= 100
                    ? (hi ? "सभी उपलब्ध मॉक पूरे हो चुके हैं!" : "All available mocks completed!")
                    : (hi ? `${stats.completedCount}/${stats.totalMocks} मॉक पूर्ण — शानदार गति!` : `${stats.completedCount}/${stats.totalMocks} mocks done — keep going!`)}</p>
                <div class="streak-pills">
                  <span class="chip">🔥 ${streak} ${hi ? "दिन" : "d streak"}</span>
                  <span class="chip">⭐ ${savedBookmarkCount}</span>
                </div>
                ${(() => {
                  const left = Math.max(0, stats.totalMocks - stats.completedCount);
                  const dLeft = Math.max(0, cd.days || 0);
                  if (!left || !dLeft) return "";
                  const pace = dLeft >= left ? (hi ? `हर ${Math.max(1, Math.round(dLeft / left))} दिन में 1 मॉक` : `1 mock every ${Math.max(1, Math.round(dLeft / left))}d`) : (hi ? `रोज़ ${Math.ceil(left / dLeft)} मॉक` : `${Math.ceil(left / dLeft)} mocks / day`);
                  return `<div class="pace-planner-pill"><span>${hi ? "सुझावित गति:" : "Suggested pace:"}</span><strong>${pace}</strong></div>`;
                })()}
              </div>
            </div>

            <div class="studio-card pomo-card spotlight-card">
              <div class="pomo-clock-wrap">
                <div>
                  <div class="pomo-time" id="pomo-time-display">${formatPomo(pomoSecs)}</div>
                  <div class="pomo-sub" id="pomo-sub-display">${pomoMode === "focus" ? (hi ? "25 मिनट गहन अध्ययन" : "25-min deep focus") : (hi ? "5 मिनट ब्रेक" : "5-min water break")}</div>
                </div>
              </div>
              <div class="pomo-controls">
                <div class="pomo-modes">
                  <button type="button" class="btn btn-sm ${pomoMode === "focus" ? "btn-soft" : ""}" data-pomo-mode="focus">${hi ? "फ़ोकस" : "Focus"}</button>
                  <button type="button" class="btn btn-sm ${pomoMode === "break" ? "btn-soft" : ""}" data-pomo-mode="break">${hi ? "ब्रेक" : "Break"}</button>
                </div>
                <div class="pomo-btns">
                  <button type="button" class="btn btn-primary btn-sm" id="pomo-toggle-btn">${pomoHandle ? (hi ? "⏸ रोकें" : "⏸ Pause") : (hi ? "▶ शुरू" : "▶ Start")}</button>
                  <button type="button" class="btn btn-sm" id="pomo-reset-btn" title="Reset timer">↻</button>
                </div>
              </div>
            </div>

            <div class="studio-card ambient-card spotlight-card">
              <div class="amb-head">
                <strong>🎧 ${hi ? "फ़ोकस साउंडस्केप" : "Focus Soundscape"}</strong>
                <span class="amb-status ${ambMode !== "off" ? "playing" : ""}" id="amb-status-el">${ambMode === "off" ? (hi ? "शांत" : "Off") : `<span class="amb-bars"><i></i><i></i><i></i></span>`}</span>
              </div>
              <div class="amb-track-row">
                <button type="button" class="amb-btn ${ambMode === "rain" ? "active" : ""}" data-amb-mode="rain">${hi ? "बारिश" : "Rain"}</button>
                <button type="button" class="amb-btn ${ambMode === "brown" ? "active" : ""}" data-amb-mode="brown">${hi ? "कैफ़े" : "Cafe"}</button>
                <button type="button" class="amb-btn ${ambMode === "pad" ? "active" : ""}" data-amb-mode="pad">${hi ? "पैड" : "Pad"}</button>
                <button type="button" class="amb-btn ${ambMode === "forest" ? "active" : ""}" data-amb-mode="forest">${hi ? "जंगल" : "Forest"}</button>
                <button type="button" class="amb-btn ${ambMode === "ocean" ? "active" : ""}" data-amb-mode="ocean">${hi ? "लहरें" : "Ocean"}</button>
                <button type="button" class="amb-btn ${ambMode === "fireplace" ? "active" : ""}" data-amb-mode="fireplace">${hi ? "अंगीठी" : "Fireplace"}</button>
                <button type="button" class="amb-btn ${ambMode === "lofi" ? "active" : ""}" data-amb-mode="lofi">${hi ? "लो-फ़ाई" : "Lo-Fi"}</button>
                <button type="button" class="amb-btn ${ambMode === "library" ? "active" : ""}" data-amb-mode="library">${hi ? "लाइब्रेरी" : "Library"}</button>
                <button type="button" class="amb-btn ${ambMode === "alpha" ? "active" : ""}" data-amb-mode="alpha">${hi ? "अल्फ़ा" : "Alpha 10Hz"}</button>
              </div>
              <div class="amb-vol-row">
                <span>🔈</span>
                <input type="range" id="amb-vol-slider" min="0.05" max="0.8" step="0.05" value="${ambVol}" aria-label="Ambient volume" />
                <span>🔊</span>
              </div>
            </div>
          </div>

          <div class="interactive-deck">
            <div class="deck-card spotlight-card">
              <div class="deck-head">
                <div class="deck-title">🔥 ${hi ? "आज का अभ्यास प्रश्न (QotD)" : "Question of the Day"}</div>
                <button type="button" class="btn btn-sm" id="qotd-next-btn">↻ ${hi ? "दूसरा प्रश्न" : "Next Q"}</button>
              </div>
              <div id="qotd-body"></div>
            </div>

            <div class="deck-card spotlight-card">
              <div class="deck-head">
                <div class="deck-title">🎯 ${hi ? "स्व-लक्ष्य स्कोर प्लानर" : "Target Score Planner"}</div>
                <span class="badge ${planBand.cls}" id="planner-band-el">${escapeHtml(planBand.txt)}</span>
              </div>
              <div class="planner-score-row">
                <div class="planner-big" id="planner-total-el">${planSum}<small> / 100</small></div>
                <span style="font-size:0.74rem;color:var(--text-soft);font-weight:600;">${hi ? "स्लाइडर खिसकाकर योजना बनाएँ" : "Drag sliders to plan each section"}</span>
              </div>
              <div class="planner-rows">
                ${SECTIONS.map((s, i) => `
                  <label class="planner-row">
                    <span>${escapeHtml(hi ? s.shortHi : s.shortEn)}</span>
                    <input type="range" min="0" max="20" value="${targetScores[i]}" data-plan-idx="${i}" />
                    <strong id="planner-val-${i}">${targetScores[i]}/20</strong>
                  </label>
                `).join("")}
              </div>
              <div id="planner-svg-wrap">${renderPlannerSvg(targetScores)}</div>
              <div class="planner-disclaimer">${hi ? "यह आपका निजी अध्ययन लक्ष्य है (आधिकारिक कटऑफ़ नहीं)।" : "Personal self-target planner only (not an official cutoff)."}</div>
            </div>
          </div>

          <div class="live-theme-strip">
            <span class="lts-label">🎨 ${hi ? "तुरंत थीम बदलें:" : "Instant Theme Preview:"}</span>
            <div class="lts-pills">
              ${THEMES.map((th) => `<button type="button" class="lts-pill ${settings.theme === th.id ? "active" : ""}" data-live-theme="${th.id}"><span class="lts-dot" style="background:${th.dots[1]}"></span>${th.icon} ${escapeHtml(hi ? th.hi : th.en)}</button>`).join("")}
            </div>
          </div>`;
      })()}

      <div class="section-heading-row editorial-heading">
        <h2><span class="sec-idx">01</span>${settings.lang === "hi" ? "लेवल-वार प्रगति पथ" : "Level Mastery Track"}</h2>
        <span>${settings.lang === "hi" ? "फ़िल्टर करने के लिए क्लिक करें" : "Click a level to filter"}</span>
      </div>
      <div class="level-track-grid">${levelTrackHtml}</div>

      <div class="section-heading-row editorial-heading">
        <h2><span class="sec-idx">02</span>${settings.lang === "hi" ? "त्वरित अनुभाग अभ्यास" : "Section Practice"}</h2>
        <span>${settings.lang === "hi" ? "20 मिश्रित द्विभाषी प्रश्न" : "20 bilingual questions per subject"}</span>
      </div>
      <div class="weak-quiz-bar">
        <div>
          <strong>🎯 ${settings.lang === "hi" ? "कमज़ोर विषय ऑटो-क्विज़ एवं प्रैक्टिस लैब" : "Weak-Topic Auto-Quiz & Practice Lab"}</strong>
          <span>${settings.lang === "hi" ? "आपके पिछले स्कोर से सबसे कमज़ोर विषयों के 20 प्रश्न, या 2-मिनट फ़्लैशकार्ड व टाइपिंग WPM अभ्यास।" : "Auto-targets your lowest-accuracy sections (20 Qs), or hop into Flashcards & Typing WPM Lab."}</span>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn btn-sm btn-primary" id="home-weak-quiz-btn">🎯 ${settings.lang === "hi" ? "ऑटो-क्विज़ (20 प्रश्न)" : "Weak-Topic Quiz"}</button>
          <button type="button" class="btn btn-sm btn-soft" id="home-custom-test-btn">🛠 ${settings.lang === "hi" ? "कस्टम टेस्ट" : "Custom Builder"}</button>
          <button type="button" class="btn btn-sm" id="home-fc-btn">🃏 ${settings.lang === "hi" ? "फ़्लैशकार्ड" : "Flashcards"}</button>
          <button type="button" class="btn btn-sm" id="home-type-btn">⌨ ${settings.lang === "hi" ? "टाइपिंग WPM" : "Typing Lab"}</button>
        </div>
      </div>
      <div class="sectional-strip">${secDrillsHtml}</div>

      <div class="section-tabs" role="tablist">
        ${tabs.map((tb) => `
          <button class="sec-filter-tab ${homeTab === tb.key ? "active" : ""}" data-home-tab="${tb.key}" role="tab">
            ${escapeHtml(tb.label)} <span class="cnt">${countFn(tb.key)}</span>
          </button>
        `).join("")}
      </div>

      <div class="toolbar-row">
        <div class="search-box">
          <span class="search-ic">🔍</span>
          <input id="home-search-input" type="search" value="${escapeHtml(homeSearch)}" placeholder="${escapeHtml(t("searchPlaceholder"))}" />
        </div>
        <div class="toolbar-selects">
          <select id="home-status-select" aria-label="Filter by status">
            <option value="all" ${homeStatus === "all" ? "selected" : ""}>${t("statusAll")}</option>
            <option value="todo" ${homeStatus === "todo" ? "selected" : ""}>${t("statusTodo")}</option>
            <option value="prog" ${homeStatus === "prog" ? "selected" : ""}>${t("statusProg")}</option>
            <option value="done" ${homeStatus === "done" ? "selected" : ""}>${t("statusDone")}</option>
          </select>
          <select id="home-sort-select" aria-label="Sort mocks">
            <option value="smart" ${homeSort === "smart" ? "selected" : ""}>${t("sortSmart")}</option>
            <option value="level" ${homeSort === "level" ? "selected" : ""}>${t("sortLevel")}</option>
            <option value="set-desc" ${homeSort === "set-desc" ? "selected" : ""}>${t("sortSetDesc")}</option>
            <option value="score" ${homeSort === "score" ? "selected" : ""}>${t("sortScore")}</option>
          </select>
        </div>
      </div>

      <div class="mock-grid ${filtered.length === 4 || filtered.length === 2 ? "cols-2" : ""}">${cardsHtml}</div>

      <div class="gt-watermark-banner" aria-label="MockPulse by Pulak">
        <img class="gt-wm-ghost" src="assets/gloomytech-mark.jpg?v=20270102w" alt="" aria-hidden="true" />
        <div class="gt-wm-left">
          <img class="gt-wm-avatar" src="assets/gloomytech-mark.jpg?v=20270102w" alt="MockPulse emblem" />
          <div class="gt-wm-copy">
            <strong class="gt-wm-brand">MockPulse <em>by Pulak</em></strong>
            <span class="gt-wm-sub">${settings.lang === "hi" ? "MPHC व सभी परीक्षा CBT सीरीज़" : `${escapeHtml(activeMeta.name)} CBT Series • MockPulse`}</span>
          </div>
        </div>
        <span class="gt-wm-tag">✦ CANDIDATE PORTAL</span>
      </div>
    `;

    // Bind home events
    animateCountUps();
    syncAmbientUi();
    if (!qotdCurrent) loadQotdQuestion(qotdOffset);
    else renderQotdBody();

    const wqBtn = document.getElementById("home-weak-quiz-btn");
    if (wqBtn) wqBtn.addEventListener("click", () => launchWeakTopicQuiz());
    const ctBtn = document.getElementById("home-custom-test-btn");
    if (ctBtn) ctBtn.addEventListener("click", () => openCustomTestModal());
    const topExBtn = document.getElementById("top-change-exam-btn");
    if (topExBtn) topExBtn.addEventListener("click", openExamsModal);
    const hFcBtn = document.getElementById("home-fc-btn");
    if (hFcBtn) hFcBtn.addEventListener("click", () => { labTab = "flashcards"; showView("tools"); });
    const hTpBtn = document.getElementById("home-type-btn");
    if (hTpBtn) hTpBtn.addEventListener("click", () => { labTab = "typing"; showView("tools"); });
    const q10Btn = document.getElementById("hero-quick10-btn");
    if (q10Btn) q10Btn.addEventListener("click", () => launchQuick10Sprint());
    const tipCycleBtn = document.getElementById("hero-tip-cycle");
    if (tipCycleBtn) {
      tipCycleBtn.addEventListener("click", () => {
        buddyTipIdx = (buddyTipIdx + 1) % getBuddyTips().length;
        tipCycleBtn.textContent = getBuddyTips()[buddyTipIdx];
        playSfx("tap");
      });
    }
    container.querySelectorAll("[data-goal-jump]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const g = btn.dataset.goalJump;
        playSfx("tap");
        if (g === "fc") { labTab = "flashcards"; showView("tools"); }
        else if (g === "session") { launchWeakTopicQuiz(); }
        else {
          const qb = document.getElementById("qotd-body");
          if (qb && qb.scrollIntoView) qb.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      });
    });

    const qotdNext = document.getElementById("qotd-next-btn");
    if (qotdNext) {
      qotdNext.addEventListener("click", () => {
        playSfx("tap");
        qotdOffset++;
        loadQotdQuestion(qotdOffset);
      });
    }
    container.querySelectorAll("[data-amb-mode]").forEach((btn) => {
      btn.addEventListener("click", () => toggleAmbientSound(btn.dataset.ambMode));
    });
    const ambSlider = document.getElementById("amb-vol-slider");
    if (ambSlider) {
      ambSlider.addEventListener("input", (e) => setAmbientVolume(e.target.value));
    }
    container.querySelectorAll("[data-plan-idx]").forEach((inp) => {
      inp.addEventListener("input", (e) => {
        const i = Number(inp.dataset.planIdx);
        targetScores[i] = Number(e.target.value);
        saveJson(STORE.targets, targetScores);
        const valEl = document.getElementById("planner-val-" + i);
        if (valEl) valEl.textContent = targetScores[i] + "/20";
        const sum = targetScores.reduce((s, n) => s + Number(n || 0), 0);
        const totEl = document.getElementById("planner-total-el");
        if (totEl) totEl.innerHTML = `${sum}<small> / 100</small>`;
        const band = getPlannerBand(sum, settings.lang === "hi");
        const bEl = document.getElementById("planner-band-el");
        if (bEl) { bEl.className = "badge " + band.cls; bEl.textContent = band.txt; }
        const svgWrap = document.getElementById("planner-svg-wrap");
        if (svgWrap) svgWrap.innerHTML = renderPlannerSvg(targetScores);
      });
    });

    // Subtle 3D tilt on companion desk frame
    bindHeroTilt();

    container.querySelectorAll("[data-live-theme]").forEach((btn) => {
      btn.addEventListener("click", () => {
        settings.theme = btn.dataset.liveTheme;
        saveJson(STORE.settings, settings);
        applyTheme(settings.theme);
        playSfx("chime");
      });
    });
    const pt = document.getElementById("pomo-toggle-btn");
    if (pt) pt.addEventListener("click", togglePomoTimer);
    const pr = document.getElementById("pomo-reset-btn");
    if (pr) pr.addEventListener("click", () => resetPomoTimer());
    container.querySelectorAll("[data-pomo-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        resetPomoTimer(btn.dataset.pomoMode);
        renderHome();
      });
    });
    container.querySelectorAll("[data-home-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        playSfx("tap");
        if (btn.dataset.homeTab !== homeTab) pushNavSnapshot();
        homeTab = btn.dataset.homeTab;
        renderHome();
        syncBackButtons();
      });
    });
    container.querySelectorAll("[data-sec-drill]").forEach((btn) => {
      btn.addEventListener("click", () => launchSectionalDrill(Number(btn.dataset.secDrill)));
    });
    const searchEl = document.getElementById("home-search-input");
    searchEl.addEventListener("input", () => {
      homeSearch = searchEl.value;
      const pos = searchEl.selectionStart;
      renderHome();
      const ns = document.getElementById("home-search-input");
      if (ns) { ns.focus(); try { ns.setSelectionRange(pos, pos); } catch (_) {} }
    });
    document.getElementById("home-status-select").addEventListener("change", (e) => {
      homeStatus = e.target.value;
      renderHome();
    });
    document.getElementById("home-sort-select").addEventListener("change", (e) => {
      homeSort = e.target.value;
      renderHome();
    });
    const cf = document.getElementById("clear-home-filters");
    if (cf) {
      cf.addEventListener("click", () => {
        homeTab = "all"; homeSearch = ""; homeStatus = "all";
        renderHome();
      });
    }
    container.querySelectorAll("[data-goto-view]").forEach((b) => {
      b.addEventListener("click", () => showView(b.dataset.gotoView));
    });
    container.querySelectorAll("[data-start-mock]").forEach((b) => {
      b.addEventListener("click", () => openExamGate(b.dataset.startMock));
    });
    container.querySelectorAll("[data-resume-mock]").forEach((b) => {
      b.addEventListener("click", () => launchMock(b.dataset.resumeMock, true));
    });
    container.querySelectorAll("[data-review-mock]").forEach((b) => {
      b.addEventListener("click", () => openLastResultForMock(b.dataset.reviewMock));
    });
    container.querySelectorAll("[data-discard-sess]").forEach((b) => {
      b.addEventListener("click", () => {
        const id = b.dataset.discardSess;
        delete sessions[id];
        saveJson(STORE.sessions, sessions);
        toast(settings.lang === "hi" ? "अधूरा सत्र हटाया गया" : "In-progress session discarded");
        renderHome();
      });
    });
  }

  function renderMockCard(m) {
    const lv = levelInfo(m.level);
    const sess = sessions[m.id];
    const best = getBestScore(m.id);
    const title = settings.lang === "hi" ? (m.titleHi || m.title) : m.title;
    const topics = (m.topics || []).slice(0, 3);
    const sc = m.sectionCounts || [20, 20, 20, 20, 20];
    const maxSc = Math.max(1, ...sc);

    let statusRow = `<div class="card-status-row"><span>${settings.lang === "hi" ? "स्थिति: प्रयास बाकी" : "Status: Not started"}</span><strong>0/${m.questionCount}</strong></div>`;
    if (sess) {
      const done = Object.keys(sess.answers || {}).length;
      statusRow = `<div class="card-status-row"><span>⏳ ${done}/${m.questionCount} ${settings.lang === "hi" ? "उत्तर" : "answered"}</span><strong>${formatClock(sess.timeLeft)}</strong></div>`;
    } else if (best) {
      statusRow = `<div class="card-status-row"><span>🏆 ${settings.lang === "hi" ? "सर्वश्रेष्ठ स्कोर" : "Best Score"}</span><strong>${best.score}/${best.total} (${best.pct.toFixed(0)}%)</strong></div>`;
    }

    const actions = sess
      ? `<button class="btn btn-primary btn-sm" data-resume-mock="${escapeHtml(m.id)}">▶ ${t("resumeMock")}</button>
         <button class="btn btn-sm" data-start-mock="${escapeHtml(m.id)}" title="${t("reattempt")}">↻</button>`
      : best
        ? `<button class="btn btn-soft btn-sm" data-start-mock="${escapeHtml(m.id)}">↻ ${t("reattempt")}</button>
           <button class="btn btn-sm" data-review-mock="${escapeHtml(m.id)}">${t("reviewLast")}</button>`
        : `<button class="btn btn-primary btn-sm" data-start-mock="${escapeHtml(m.id)}">${t("startMock")} →</button>`;

    return `
      <article class="mock-card mock-row spotlight-card lvl-${levelKey(m.level)} ${m.isNew ? "is-new" : ""} ${sess ? "in-progress" : ""}">
        <div class="mr-main">
          <div class="mr-top">
            <span class="mr-lvl-tag lvl-${levelKey(m.level)}">L${levelKey(m.level)}</span>
            ${m.setNumber != null ? `<span class="mr-set-tag">MOCK ${escapeHtml(m.setNumber)}</span>` : ""}
            ${m.isNew ? `<span class="mr-new-tag">NEW</span>` : ""}
            ${sess ? `<span class="mr-live-tag">${settings.lang === "hi" ? "जारी" : "IN PROGRESS"}</span>` : ""}
            ${!sess && best ? `<span class="mr-done-tag">✓ ${best.pct.toFixed(0)}%</span>` : ""}
          </div>
          <h3 class="mock-card-title">${escapeHtml(title)}</h3>
          <div class="mr-meta">
            <span>${m.questionCount} Qs</span>
            <span class="mr-dot">•</span>
            <span>${m.durationMin} min</span>
            <span class="mr-dot">•</span>
            <span>EN / हिंदी</span>
            ${topics.length ? `<span class="mr-dot">•</span><span class="mr-topics">${topics.map((tp) => escapeHtml(tp)).join(", ")}</span>` : ""}
          </div>
        </div>
        <div class="mr-status">
          ${statusRow}
          <div class="mini-sec-bar" title="Sections: GK ${sc[0]}, Maths ${sc[1]}, Hindi ${sc[2]}, Eng ${sc[3]}, Comp ${sc[4]}">
            ${sc.map((v) => `<span class="mini-sec-seg" style="opacity:${(0.35 + 0.65 * (v / maxSc)).toFixed(2)}"></span>`).join("")}
          </div>
        </div>
        <div class="card-actions mr-actions">
          ${actions}
        </div>
      </article>
    `;
  }

  // ─── EXAM ENGINE ───
  async function launchMock(mockId, resumeExisting) {
    const entry = getMockEntry(mockId);
    if (!entry) return toast("Mock not found");
    try {
      setLoading(true, settings.lang === "hi" ? "मॉक लोड हो रहा है…" : `Loading ${entry.title}…`);
      const payload = await loadMockPayload(entry);
      const questions = payload.questions || [];
      if (!questions.length) throw new Error("Empty question list");
      if (!activeExam) pushNavSnapshot();

      let sess = resumeExisting ? sessions[mockId] : null;
      if (!sess || sess.questionCount !== questions.length) {
        const seed = Math.floor(Math.random() * 2147483647) || 1337;
        sess = {
          mockId,
          isDrill: false,
          seed,
          questionCount: questions.length,
          currentIdx: 0,
          answers: {}, // origIdx -> shuffledOptionSlot (0..3)
          firstAnswers: {}, // origIdx -> first selected slot for flip audit
          marked: {},  // origIdx -> true
          visited: { 0: true }, // 5-state palette: visited vs not visited
          eliminated: {}, // origIdx -> [slots crossed out]
          confidence: {}, // origIdx -> "sure" | "guess"
          times: {},   // origIdx -> seconds spent
          timeLeft: (entry.durationMin || 120) * 60,
          marking: settings.marking,
          traps: settings.traps,
          strict: strictModeFlag,
          coach: settings.buddyCoach !== false,
          updatedAt: Date.now(),
        };
        sessions[mockId] = sess;
        saveJson(STORE.sessions, sessions);
      }

      if (!sess.visited) sess.visited = { [sess.currentIdx || 0]: true };
      if (!sess.firstAnswers) sess.firstAnswers = Object.assign({}, sess.answers);
      if (!sess.eliminated) sess.eliminated = {};
      if (!sess.confidence) sess.confidence = {};
      peekOtherLang = false;
      tabSwitchCount = 0;
      const shuffles = buildBalancedShuffles(questions, sess.seed);
      activeExam = {
        entry,
        questions,
        shuffles,
        sess,
        paused: false,
        qTimerDisplay: sess.times[sess.currentIdx] || 0,
      };
      enterExamShell();
    } catch (err) {
      toast("Error: " + err.message, 4500);
    } finally {
      setLoading(false);
    }
  }

  function launchDrill(title, titleHi, questions, parentMockId) {
    if (!questions || !questions.length) {
      return toast(settings.lang === "hi" ? "ड्रिल के लिए कोई प्रश्न नहीं" : "No questions to drill!");
    }
    if (!activeExam) pushNavSnapshot();
    const seed = Math.floor(Math.random() * 2147483647) || 4242;
    const shuffles = buildBalancedShuffles(questions, seed);
    const entry = {
      id: "drill-" + Date.now(),
      parentMockId: parentMockId || null,
      title,
      titleHi: titleHi || title,
      level: 2,
      questionCount: questions.length,
      durationMin: Math.max(5, Math.ceil(questions.length * 1.2)),
      isDrill: true,
    };
    const sess = {
      mockId: entry.id,
      isDrill: true,
      seed,
      questionCount: questions.length,
      currentIdx: 0,
      answers: {},
      firstAnswers: {},
      marked: {},
      visited: { 0: true },
      eliminated: {},
      confidence: {},
      times: {},
      timeLeft: entry.durationMin * 60,
      marking: settings.marking,
      traps: settings.traps,
      strict: false,
      coach: true,
      updatedAt: Date.now(),
    };
    peekOtherLang = false;
    tabSwitchCount = 0;
    activeExam = { entry, questions, shuffles, sess, paused: false, qTimerDisplay: 0 };
    enterExamShell();
  }

  async function launchSectionalDrill(secId) {
    const mocks = getFilteredExamMocks();
    if (!mocks.length) return toast(settings.lang === "hi" ? `${getActiveExamMeta().hi}: अभी कोई मॉक उपलब्ध नहीं` : `No mocks available yet for ${getActiveExamMeta().name}`);
    setLoading(true, settings.lang === "hi" ? "अनुभाग ड्रिल तैयार हो रही है…" : `Preparing ${secName(secId, true)} Drill…`);
    try {
      const pool = [];
      const seen = new Set();
      for (const m of mocks) {
        const payload = await loadMockPayload(m);
        for (const q of (payload.questions || [])) {
          if (q.sec !== secId) continue;
          const key = (q.en_q || "").trim().toLowerCase();
          if (seen.has(key)) continue;
          seen.add(key);
          pool.push(q);
        }
      }
      // Deterministic-free shuffle and pick 20
      const rng = mulberry32(Math.floor(Math.random() * 2147483647) || 777);
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        const tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
      }
      const picked = pool.slice(0, Math.min(20, pool.length));
      setLoading(false);
      launchDrill(
        `${secName(secId, true)} — Quick Sectional Drill (${picked.length} Qs)`,
        `${secName(secId, true)} — त्वरित अनुभाग ड्रिल (${picked.length} प्रश्न)`,
        picked,
        null
      );
    } catch (err) {
      setLoading(false);
      toast("Error: " + err.message, 4000);
    }
  }

  function enterExamShell() {
    stopFxCanvas();
    document.body.classList.add("in-exam");
    document.getElementById("portal-shell").classList.add("hidden");
    document.getElementById("exam-shell").classList.remove("hidden");
    document.getElementById("pause-overlay").classList.add("hidden");
    const sb = document.getElementById("study-buddy");
    if (sb && activeUser) sb.classList.remove("hidden");
    buddyWarnedQ = Object.create(null);
    buddyWarnedClock = Object.create(null);
    buddyRightStreak = 0;
    buddyWrongStreak = 0;
    applyFontScale(settings.fontScale);
    closeMobilePalette();
    const sd = document.getElementById("scratchpad-drawer");
    if (sd) sd.classList.add("hidden");
    const stg = document.getElementById("exam-question-stage");
    if (stg) stg.classList.toggle("exam-anti-copy", settings.antiCopy !== false);
    renderExamHeader();
    renderExamSections();
    renderExamQuestion();
    renderExamPalette();
    startExamTick();
    window.scrollTo(0, 0);
    syncStickyOffsets();
    setTimeout(syncStickyOffsets, 40);
    if (typeof syncBuddyUi === "function") syncBuddyUi();
    setTimeout(() => {
      if (activeExam && typeof buddyReact === "function") buddyReact("exam_start", { force: true });
    }, 350);
  }

  function exitExamToHub() {
    if (!activeExam) return navigateBack() || showView("home", true, { fromBack: true });
    persistActiveSession();
    stopExamTick();
    document.body.classList.remove("in-exam");
    const po = document.getElementById("pause-overlay");
    if (po) po.classList.add("hidden");
    const sd = document.getElementById("scratchpad-drawer");
    if (sd) sd.classList.add("hidden");
    const pw = document.getElementById("sec-pace-wrap");
    if (pw) pw.remove();
    closeMobilePalette();
    activeExam = null;
    try { if ("speechSynthesis" in window) window.speechSynthesis.cancel(); } catch (_) {}
    if (navStack.length > 0) {
      const prev = navStack.pop();
      if (prev.labTab) labTab = prev.labTab;
      if (prev.mistakeVaultTab) mistakeVaultTab = prev.mistakeVaultTab;
      if (prev.homeTab) homeTab = prev.homeTab;
      showView(prev.view || "home", true, { fromBack: true });
    } else {
      showView("home", true, { fromBack: true });
    }
    if (settings.motion !== false) startFxCanvas();
    if (typeof syncBuddyUi === "function") syncBuddyUi();
    toast(settings.lang === "hi" ? "प्रगति सेव की गई — पिछली स्क्रीन पर वापस आ गए।" : "Progress saved — returned to previous screen.");
  }

  function persistActiveSession() {
    if (!activeExam || activeExam.sess.isDrill) return;
    activeExam.sess.updatedAt = Date.now();
    sessions[activeExam.entry.id] = activeExam.sess;
    saveJson(STORE.sessions, sessions);
  }

  function startExamTick() {
    stopExamTick();
    lastAutosaveTs = Date.now();
    examTickHandle = setInterval(() => {
      if (!activeExam || activeExam.paused) return;
      const s = activeExam.sess;
      s.timeLeft = Math.max(0, s.timeLeft - 1);
      s.times[s.currentIdx] = (s.times[s.currentIdx] || 0) + 1;
      updateExamTimerDom();

      // Buddy timer awareness: prompt calmly if candidate stays unanswered too long or exam clock runs low
      const qt = s.times[s.currentIdx] || 0;
      const hasAns = s.answers[s.currentIdx] !== undefined;
      if (!hasAns && typeof buddyReact === "function") {
        if (qt === 45 && !buddyWarnedQ[s.currentIdx + ":45"]) {
          buddyWarnedQ[s.currentIdx + ":45"] = true;
          buddyReact("slow_question", { sec: qt, idx: s.currentIdx });
        } else if (qt === 85 && !buddyWarnedQ[s.currentIdx + ":85"]) {
          buddyWarnedQ[s.currentIdx + ":85"] = true;
          buddyReact("slow_question", { sec: qt, idx: s.currentIdx, urgent: true });
        }
      }
      if (typeof buddyReact === "function") {
        const durSec = (activeExam.entry.durationMin || 120) * 60;
        if (s.timeLeft === 900 && durSec >= 1800 && !buddyWarnedClock[900]) {
          buddyWarnedClock[900] = true;
          buddyReact("exam_time_low", { leftSec: 900 });
        } else if (s.timeLeft === 300 && durSec >= 600 && !buddyWarnedClock[300]) {
          buddyWarnedClock[300] = true;
          buddyReact("exam_time_low", { leftSec: 300 });
        } else if (s.timeLeft === 60 && !buddyWarnedClock[60]) {
          buddyWarnedClock[60] = true;
          buddyReact("exam_time_low", { leftSec: 60, urgent: true });
        }
      }

      if (Date.now() - lastAutosaveTs >= 5000) {
        lastAutosaveTs = Date.now();
        persistActiveSession();
      }
      if (s.timeLeft <= 0) {
        stopExamTick();
        toast(settings.lang === "hi" ? "समय समाप्त — परीक्षा स्वतः सबमिट हो रही है।" : "Time's up! Auto-submitting test…");
        finalizeExam();
      }
    }, 1000);
  }
  function stopExamTick() {
    if (examTickHandle) { clearInterval(examTickHandle); examTickHandle = null; }
  }

  function updateExamTimerDom() {
    if (!activeExam) return;
    const el = document.getElementById("exam-timer");
    const tl = activeExam.sess.timeLeft;
    el.textContent = "⏱ " + formatClock(tl);
    el.classList.toggle("warn", tl <= 900 && tl > 300);
    el.classList.toggle("danger", tl <= 300);

    const qw = document.getElementById("q-stopwatch");
    if (qw) {
      const qt = activeExam.sess.times[activeExam.sess.currentIdx] || 0;
      qw.textContent = "⌛ " + formatClock(qt) + (qt > 90 ? (settings.lang === "hi" ? " (धीमा)" : " (Slow)") : "");
      qw.classList.toggle("slow", qt > 90);
    }
  }

  function renderExamHeader() {
    if (!activeExam) return;
    const { entry, sess } = activeExam;
    document.getElementById("exam-mock-title").textContent = settings.lang === "hi" ? (entry.titleHi || entry.title) : entry.title;
    document.getElementById("exam-candidate-sub").textContent = settings.lang === "hi"
      ? `अभ्यर्थी: ${settings.candidateName} (${settings.candidateId}) • ${activeExam.questions.length} प्रश्न`
      : `Candidate: ${settings.candidateName} (${settings.candidateId}) • ${activeExam.questions.length} Qs`;
    document.getElementById("exam-marking-btn").textContent = sess.marking === "ssc" ? "SSC +1/−0.25" : "MPHC +1/0";
    const trapBtn = document.getElementById("exam-traps-btn");
    trapBtn.textContent = sess.traps ? "🛡️ Traps ON" : "🛡️ Traps OFF";
    trapBtn.classList.toggle("btn-soft", !!sess.traps);
    const ebBtn = document.getElementById("exam-buddy-toggle-btn");
    if (ebBtn) {
      const coachOn = sess.coach !== false;
      ebBtn.textContent = coachOn ? "⏱ Coach ON" : "🤫 Strict";
      ebBtn.classList.toggle("btn-soft", coachOn);
    }
    updateExamTimerDom();
    syncStickyOffsets();
  }

  function renderExamSections() {
    if (!activeExam) return;
    const bar = document.getElementById("exam-sec-bar");
    const { questions, sess } = activeExam;
    const curSec = questions[sess.currentIdx] ? questions[sess.currentIdx].sec : 0;

    // Group questions by sec id preserving order
    const buckets = [0, 1, 2, 3, 4].map((id) => ({ id, idxs: [] }));
    questions.forEach((q, idx) => {
      const sid = (q.sec >= 0 && q.sec < 5) ? q.sec : 0;
      buckets[sid].idxs.push(idx);
    });
    const activeBuckets = buckets.filter((b) => b.idxs.length > 0);
    bar.innerHTML = activeBuckets.map((b) => {
      const ans = b.idxs.filter((i) => sess.answers[i] !== undefined).length;
      return `<button class="exam-sec-tab ${b.id === curSec ? "active" : ""}" data-jump-idx="${b.idxs[0]}">
        ${escapeHtml(secName(b.id, true))} <span class="s-cnt">${ans}/${b.idxs.length}</span>
      </button>`;
    }).join("");
    bar.querySelectorAll("[data-jump-idx]").forEach((btn) => {
      btn.addEventListener("click", () => goToQuestion(Number(btn.dataset.jumpIdx)));
    });
    // Section pacing bar (recommended time share based on question count)
    const curBucket = activeBuckets.find((b) => b.id === curSec);
    if (curBucket && questions.length) {
      const totalDur = (activeExam.entry.durationMin || 120) * 60;
      const budget = Math.max(60, Math.round(totalDur * (curBucket.idxs.length / questions.length)));
      const used = curBucket.idxs.reduce((acc, i) => acc + (sess.times[i] || 0), 0);
      const pct = Math.min(100, Math.round((used / budget) * 100));
      const over = used > budget;
      let paceEl = document.getElementById("sec-pace-wrap");
      if (!paceEl) {
        paceEl = document.createElement("div");
        paceEl.id = "sec-pace-wrap";
        paceEl.className = "sec-pace-wrap";
        bar.insertAdjacentElement("afterend", paceEl);
      }
      paceEl.innerHTML = `
        <span>${escapeHtml(secName(curSec, true))} ${settings.lang === "hi" ? "गति" : "pace"}: <strong>${formatShortTime(used)}</strong> / ${formatShortTime(budget)}</span>
        <div class="sec-pace-track"><div class="sec-pace-fill ${over ? "over" : ""}" style="width:${pct}%"></div></div>
        ${sess.strict ? `<span class="strict-badge" id="strict-tab-badge">🔒 ${tabSwitchCount} ${settings.lang === "hi" ? "स्विच" : "switches"}</span>` : ""}
      `;
    }
  }

  function renderExamQuestion() {
    if (!activeExam) return;
    const { questions, shuffles, sess } = activeExam;
    const idx = sess.currentIdx;
    const q = questions[idx];
    const shuf = shuffles[idx];
    const selected = sess.answers[idx];
    const qt = sess.times[idx] || 0;
    const optsArr = settings.lang === "hi" ? (q.hi_opts || q.en_opts) : (q.en_opts || q.hi_opts);
    const stem = qText(q, "en_q", "hi_q");
    const letters = ["A", "B", "C", "D"];

    const stage = document.getElementById("exam-question-stage");
    const starred = isBookmarked(q);
    const otherLang = settings.lang === "hi" ? "en" : "hi";
    const otherStem = otherLang === "hi" ? (q.hi_q || "") : (q.en_q || "");
    const elimArr = (sess.eliminated && sess.eliminated[idx]) || [];
    const conf = sess.confidence ? sess.confidence[idx] : null;
    const noteKey = bookmarkKey(q);
    const curNote = qNotes[noteKey] || "";
    const slideCls = lastQSlideDir === "next" ? "q-slide-next" : lastQSlideDir === "prev" ? "q-slide-prev" : "";
    lastQSlideDir = "";
    stage.innerHTML = `
      <div class="question-card ${slideCls}">
        <div class="q-meta-row">
          <div class="q-meta-left">
            <span class="q-num-badge">Q${idx + 1} / ${questions.length}</span>
            <span class="q-topic-pill">${escapeHtml(q.topic || secName(q.sec, true))}</span>
            <span class="q-marking-pill">${sess.marking === "ssc" ? "+1.0 / −0.25" : "+1.0 / 0.0"}</span>
          </div>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            ${otherStem ? `<button type="button" class="q-star-btn ${peekOtherLang ? "active" : ""}" id="q-peek-btn" title="Peek question in ${otherLang === "hi" ? "Hindi" : "English"}">${otherLang === "hi" ? "हिं" : "EN"}</button>` : ""}
            <button type="button" class="q-star-btn ${starred ? "active" : ""}" id="q-bookmark-btn" title="Bookmark question (B)">${starred ? "★" : "☆"} ${settings.lang === "hi" ? (starred ? "सहेजा" : "बुकमार्क") : (starred ? "Starred" : "Star")}</button>
            <span class="q-stopwatch ${qt > 90 ? "slow" : ""}" id="q-stopwatch">⌛ ${formatClock(qt)}${qt > 90 ? (settings.lang === "hi" ? " (धीमा)" : " (Slow)") : ""}</span>
          </div>
        </div>

        <div class="q-stem">${highlightTraps(stem, sess.traps)}</div>
        ${(peekOtherLang && otherStem) ? `<div class="q-peek-box"><strong>${otherLang === "hi" ? "हिंदी अनुवाद" : "English Translation"}</strong>${highlightTraps(otherStem, sess.traps)}</div>` : ""}

        <div class="options-list">
          ${shuf.order.map((origOptIdx, slot) => {
            const label = (optsArr && optsArr[origOptIdx] !== undefined) ? optsArr[origOptIdx] : (q.en_opts[origOptIdx] || "");
            const isSel = selected === slot;
            const isElim = elimArr.includes(slot);
            return `<div class="opt-row">
              <button type="button" class="opt-btn ${isSel ? "selected" : ""} ${isElim ? "eliminated" : ""}" data-select-slot="${slot}">
                <span class="opt-key">${letters[slot]}</span>
                <span class="opt-text">${escapeHtml(label)}</span>
              </button>
              <button type="button" class="opt-elim-btn ${isElim ? "active" : ""}" data-elim-slot="${slot}" title="${settings.lang === "hi" ? "विकल्प काटें" : "Eliminate option"}" aria-label="Eliminate option ${letters[slot]}">×</button>
            </div>`;
          }).join("")}
        </div>

        <div class="q-aux-bar">
          <div class="q-conf-group">
            <span>${settings.lang === "hi" ? "आत्मविश्वास:" : "Confidence:"}</span>
            <button type="button" class="conf-chip sure ${conf === "sure" ? "active" : ""}" data-conf="sure">✓ ${settings.lang === "hi" ? "पक्का" : "Sure"}</button>
            <button type="button" class="conf-chip guess ${conf === "guess" ? "active" : ""}" data-conf="guess">? ${settings.lang === "hi" ? "अंदाज़ा" : "50-50"}</button>
          </div>
          <button type="button" class="btn btn-sm btn-ghost" id="q-note-toggle" style="font-size:0.74rem;padding:4px 8px;">📝 ${curNote ? (settings.lang === "hi" ? "नोट संपादित करें" : "Edit Note") : (settings.lang === "hi" ? "नोट जोड़ें" : "Add Note")}</button>
        </div>
        <div class="q-note-wrap ${curNote ? "" : "hidden"}" id="q-note-wrap">
          <input type="text" id="q-note-input" maxlength="240" value="${escapeHtml(curNote)}" placeholder="${settings.lang === "hi" ? "अपनी शॉर्ट ट्रिक या याद रखने का संकेत लिखें…" : "Jot a quick memory trick for this question…"}" />
          <button type="button" class="btn btn-sm btn-soft" id="q-note-save">${settings.lang === "hi" ? "सेव" : "Save"}</button>
        </div>

        <div class="kb-hint-row">
          <span><kbd class="kbd">1-4</kbd> / <kbd class="kbd">A-D</kbd> ${settings.lang === "hi" ? "विकल्प चुनें" : "Select option"}</span>
          <span><kbd class="kbd">←</kbd> <kbd class="kbd">→</kbd> ${settings.lang === "hi" ? "आगे/पीछे" : "Navigate"}</span>
          <span><kbd class="kbd">M</kbd> ${settings.lang === "hi" ? "चिह्नित करें" : "Mark & Next"}</span>
          <span><kbd class="kbd">B</kbd> ${settings.lang === "hi" ? "स्टार" : "Star"}</span>
          <span><kbd class="kbd">P</kbd> ${settings.lang === "hi" ? "रोकें" : "Pause"}</span>
          <span><kbd class="kbd">L</kbd> EN/हिं</span>
          <span><kbd class="kbd">T</kbd> Traps</span>
          <span><kbd class="kbd">?</kbd> ${settings.lang === "hi" ? "शॉर्टकट" : "Keys"}</span>
        </div>
        <div class="exam-swipe-hint">${settings.lang === "hi" ? "💡 टैबलेट टिप: प्रश्न बदलने हेतु स्वाइप करें; विकल्प काटने हेतु × दबाएँ" : "💡 Tip: swipe left/right to navigate; tap × or right-click an option to cross it out"}</div>
      </div>
    `;

    const toggleElim = (slot) => {
      if (!sess.eliminated) sess.eliminated = {};
      const list = Array.isArray(sess.eliminated[idx]) ? sess.eliminated[idx].slice() : [];
      const pos = list.indexOf(slot);
      if (pos >= 0) list.splice(pos, 1);
      else list.push(slot);
      sess.eliminated[idx] = list;
      playSfx("tap");
      renderExamQuestion();
      persistActiveSession();
    };

    stage.querySelectorAll("[data-select-slot]").forEach((btn) => {
      btn.addEventListener("click", () => selectOption(Number(btn.dataset.selectSlot)));
      btn.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        toggleElim(Number(btn.dataset.selectSlot));
      });
    });
    stage.querySelectorAll("[data-elim-slot]").forEach((btn) => {
      btn.addEventListener("click", () => toggleElim(Number(btn.dataset.elimSlot)));
    });
    stage.querySelectorAll("[data-conf]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!sess.confidence) sess.confidence = {};
        const val = btn.dataset.conf;
        if (sess.confidence[idx] === val) delete sess.confidence[idx];
        else sess.confidence[idx] = val;
        playSfx("tap");
        renderExamQuestion();
        persistActiveSession();
      });
    });
    const peekBtn = document.getElementById("q-peek-btn");
    if (peekBtn) peekBtn.addEventListener("click", () => { peekOtherLang = !peekOtherLang; playSfx("tap"); renderExamQuestion(); });
    const noteToggle = document.getElementById("q-note-toggle");
    const noteWrap = document.getElementById("q-note-wrap");
    const noteInp = document.getElementById("q-note-input");
    const noteSave = document.getElementById("q-note-save");
    if (noteToggle && noteWrap) noteToggle.addEventListener("click", () => {
      noteWrap.classList.toggle("hidden");
      if (!noteWrap.classList.contains("hidden") && noteInp) noteInp.focus();
    });
    if (noteSave && noteInp) noteSave.addEventListener("click", () => {
      const txt = noteInp.value.trim();
      if (txt) qNotes[noteKey] = txt;
      else delete qNotes[noteKey];
      saveJson("mphc_portal_qnotes_v1", qNotes);
      sbScheduleStateSync();
      toast(txt ? (settings.lang === "hi" ? "नोट सेव किया गया 📝" : "Personal note saved 📝") : (settings.lang === "hi" ? "नोट हटाया गया" : "Note cleared"), 1800);
    });
    const bmBtn = document.getElementById("q-bookmark-btn");
    if (bmBtn) {
      bmBtn.addEventListener("click", () => {
        const now = toggleBookmark(q);
        playSfx(now ? "chime" : "tap");
        toast(now ? (settings.lang === "hi" ? "प्रश्न बुकमार्क में जोड़ा गया ⭐" : "Question bookmarked for revision ⭐") : (settings.lang === "hi" ? "बुकमार्क हटाया गया" : "Bookmark removed"));
        renderExamQuestion();
      });
    }
    document.getElementById("dock-prev").disabled = idx === 0;
  }

  function renderExamPalette() {
    if (!activeExam) return;
    const { questions, sess } = activeExam;
    let answered = 0, marked = 0, ansMarked = 0, notAns = 0;
    const visitedMap = sess.visited || {};
    const grid = document.getElementById("exam-palette-grid");
    grid.innerHTML = questions.map((_, i) => {
      const hasAns = sess.answers[i] !== undefined;
      const isMark = !!sess.marked[i];
      const isVis = !!visitedMap[i];
      if (hasAns && isMark) ansMarked++;
      else if (hasAns) answered++;
      else if (isMark) marked++;
      else if (isVis) notAns++;
      const cls = [
        "pal-btn",
        hasAns && isMark ? "ans-marked" : hasAns ? "answered" : isMark ? "marked" : isVis ? "not-answered" : "",
        i === sess.currentIdx ? "current" : "",
      ].filter(Boolean).join(" ");
      return `<button class="${cls}" data-pal-idx="${i}">${i + 1}</button>`;
    }).join("");

    grid.querySelectorAll("[data-pal-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        goToQuestion(Number(btn.dataset.palIdx));
        closeMobilePalette();
      });
    });

    const unvisited = questions.length - answered - marked - ansMarked - notAns;
    document.getElementById("exam-palette-stats").innerHTML =
      `<span title="Answered">✅ ${answered + ansMarked}</span><span title="Visited, not answered">🟥 ${notAns}</span><span title="Marked">🟣 ${marked + ansMarked}</span><span title="Not visited">⬜ ${unvisited}</span>`;
  }

  function goToQuestion(idx) {
    if (!activeExam) return;
    const prev = activeExam.sess.currentIdx;
    const clamped = Math.max(0, Math.min(activeExam.questions.length - 1, idx));
    if (clamped > prev) lastQSlideDir = "next";
    else if (clamped < prev) lastQSlideDir = "prev";
    activeExam.sess.currentIdx = clamped;
    if (!activeExam.sess.visited) activeExam.sess.visited = {};
    activeExam.sess.visited[clamped] = true;
    peekOtherLang = false;
    renderExamSections();
    renderExamQuestion();
    renderExamPalette();
    persistActiveSession();
  }
  function selectOption(slot) {
    if (!activeExam || activeExam.paused) return;
    const idx = activeExam.sess.currentIdx;
    if (!activeExam.sess.firstAnswers) activeExam.sess.firstAnswers = {};
    if (activeExam.sess.firstAnswers[idx] === undefined) activeExam.sess.firstAnswers[idx] = slot;
    activeExam.sess.answers[idx] = slot;
    renderExamSections();
    renderExamQuestion();
    renderExamPalette();
    persistActiveSession();
    // Never leak right/wrong feedback during active mock exams or drills (live answer feedback is strictly QotD-only)
  }
  function clearOption() {
    if (!activeExam || activeExam.paused) return;
    const idx = activeExam.sess.currentIdx;
    delete activeExam.sess.answers[idx];
    renderExamSections();
    renderExamQuestion();
    renderExamPalette();
    persistActiveSession();
  }
  function markAndNext() {
    if (!activeExam || activeExam.paused) return;
    const idx = activeExam.sess.currentIdx;
    activeExam.sess.marked[idx] = true;
    if (idx < activeExam.questions.length - 1) activeExam.sess.currentIdx++;
    renderExamSections();
    renderExamQuestion();
    renderExamPalette();
    persistActiveSession();
  }
  function togglePause() {
    if (!activeExam) return;
    activeExam.paused = !activeExam.paused;
    document.getElementById("pause-overlay").classList.toggle("hidden", !activeExam.paused);
    persistActiveSession();
    if (activeExam.paused && typeof buddyReact === "function") {
      buddyReact("exam_pause");
    }
  }
  function openMobilePalette() {
    document.getElementById("exam-palette-card").classList.add("open");
    document.getElementById("palette-backdrop").classList.remove("hidden");
  }
  function closeMobilePalette() {
    document.getElementById("exam-palette-card").classList.remove("open");
    document.getElementById("palette-backdrop").classList.add("hidden");
  }

  function promptSubmitExam() {
    if (!activeExam) return;
    const total = activeExam.questions.length;
    const ans = Object.keys(activeExam.sess.answers).length;
    const mk = Object.keys(activeExam.sess.marked).length;
    const un = total - ans;
    openConfirm(
      settings.lang === "hi" ? "परीक्षा सबमिट करें?" : "Submit test now?",
      `<p>${settings.lang === "hi" ? "आपका सारांश:" : "Your attempt summary:"}</p>
       <ul style="margin:8px 0 0;padding-left:18px;">
         <li><strong>${ans}</strong> / ${total} ${settings.lang === "hi" ? "उत्तर दिए" : "answered"}</li>
         <li><strong>${mk}</strong> ${settings.lang === "hi" ? "पुनर्विचार हेतु चिह्नित" : "marked for review"}</li>
         <li><strong>${un}</strong> ${settings.lang === "hi" ? "छोड़े गए" : "unattempted"}</li>
       </ul>`,
      settings.lang === "hi" ? "हाँ, सबमिट करें" : "Submit Test",
      () => finalizeExam()
    );
  }

  function finalizeExam() {
    if (!activeExam) return;
    stopExamTick();
    const { entry, questions, shuffles, sess } = activeExam;
    const negPenalty = sess.marking === "ssc" ? 0.25 : 0;

    let correct = 0, wrong = 0, skipped = 0, slowCount = 0;
    let flipRightToWrong = 0, flipWrongToRight = 0, guessRight = 0, guessTotal = 0, sureWrong = 0;
    let totalTimeSpent = 0;
    const secStats = [0, 1, 2, 3, 4].map((id) => ({
      id, total: 0, attempted: 0, correct: 0, wrong: 0, skipped: 0, time: 0, score: 0,
    }));

    const items = questions.map((q, i) => {
      const shuf = shuffles[i];
      const userSlot = sess.answers[i];
      const firstSlot = sess.firstAnswers ? sess.firstAnswers[i] : undefined;
      const conf = sess.confidence ? sess.confidence[i] : null;
      const isMarked = !!sess.marked[i];
      const tSpent = sess.times[i] || 0;
      totalTimeSpent += tSpent;
      if (tSpent > 90) slowCount++;
      const sid = (q.sec >= 0 && q.sec < 5) ? q.sec : 0;
      secStats[sid].total++;
      secStats[sid].time += tSpent;

      let status = "skipped";
      if (userSlot === undefined) {
        skipped++;
        secStats[sid].skipped++;
      } else {
        if (firstSlot !== undefined && firstSlot !== userSlot) {
          if (firstSlot === shuf.ans && userSlot !== shuf.ans) flipRightToWrong++;
          else if (firstSlot !== shuf.ans && userSlot === shuf.ans) flipWrongToRight++;
        }
        if (conf === "guess") {
          guessTotal++;
          if (userSlot === shuf.ans) guessRight++;
        }
        if (userSlot === shuf.ans) {
          correct++;
          status = "correct";
          secStats[sid].attempted++;
          secStats[sid].correct++;
          secStats[sid].score += 1;
        } else {
          if (conf === "sure") sureWrong++;
          wrong++;
          status = "wrong";
          secStats[sid].attempted++;
          secStats[sid].wrong++;
          secStats[sid].score -= negPenalty;
        }
      }

      return {
        idx: i,
        q,
        order: shuf.order,
        correctSlot: shuf.ans,
        userSlot: userSlot === undefined ? null : userSlot,
        firstSlot: firstSlot === undefined ? null : firstSlot,
        conf,
        status,
        marked: isMarked,
        time: tSpent,
      };
    });

    const total = questions.length;
    const score = Math.round((correct - wrong * negPenalty) * 100) / 100;
    const pct = total ? (score / total) * 100 : 0;
    const attempted = correct + wrong;
    const accuracy = attempted ? (correct / attempted) * 100 : 0;

    // Save wrong items to cross-mock Mistake Notebook (unless mastering via mistake drill)
    if (!entry.isMistakeDrill) {
      let addedMistakes = 0;
      items.forEach((it) => {
        if (it.status === "wrong") {
          const fp = String(it.q.en_q || "").trim().toLowerCase().slice(0, 120);
          const existing = mistakes.find((m) => m.fp === fp);
          if (existing) {
            existing.wrongCount = (existing.wrongCount || 1) + 1;
            existing.mastered = false;
            existing.lastMockTitle = entry.title;
            existing.lastSeenAt = new Date().toISOString();
          } else {
            mistakes.unshift({
              id: "mk-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7),
              fp,
              mockId: entry.parentMockId || entry.id,
              lastMockTitle: entry.title,
              q: it.q,
              wrongCount: 1,
              mastered: false,
              lastSeenAt: new Date().toISOString(),
            });
            addedMistakes++;
          }
        }
      });
      // Cap mistake notebook at 400 latest items to stay lightweight
      if (mistakes.length > 400) mistakes = mistakes.slice(0, 400);
      saveJson(STORE.mistakes, mistakes);
      if (addedMistakes > 0) {
        setTimeout(() => toast(
          settings.lang === "hi"
            ? `${addedMistakes} गलत प्रश्न मिस्टेक नोटबुक में जोड़े गए`
            : `${addedMistakes} wrong Qs saved to Mistake Notebook`
        ), 600);
      }
    }

    const resultRecord = {
      attemptId: "att-" + Date.now(),
      mockId: entry.isDrill ? (entry.parentMockId || entry.id) : entry.id,
      title: entry.title,
      titleHi: entry.titleHi || entry.title,
      level: entry.level || 2,
      isDrill: !!entry.isDrill,
      submittedAt: new Date().toISOString(),
      marking: sess.marking,
      score,
      total,
      pct: Math.round(pct * 10) / 10,
      accuracy: Math.round(accuracy * 10) / 10,
      correct,
      wrong,
      skipped,
      slowCount,
      flipRightToWrong,
      flipWrongToRight,
      guessRight,
      guessTotal,
      sureWrong,
      tabSwitches: tabSwitchCount,
      timeSpent: totalTimeSpent,
      secSummary: secStats.filter((s) => s.total > 0).map((s) => ({
        id: s.id,
        total: s.total,
        attempted: s.attempted,
        correct: s.correct,
        wrong: s.wrong,
        skipped: s.skipped,
        time: s.time,
        score: Math.round(s.score * 100) / 100,
      })),
    };

    history.unshift(resultRecord);
    if (history.length > 250) history = history.slice(0, 250);
    saveJson(STORE.history, history);
    markDailyGoal("session");
    sbPushAttempt(resultRecord);
    sbScheduleStateSync();

    // Clear live session
    if (!entry.isDrill) {
      delete sessions[entry.id];
      saveJson(STORE.sessions, sessions);
    }

    // Store in-memory detailed review snapshot
    lastResult = Object.assign({}, resultRecord, {
      motiv: (entry.motiv || ""),
      items,
      entry,
    });
    try {
      sessionStorage.setItem("mphc_last_review_" + resultRecord.mockId, JSON.stringify({
        seed: sess.seed,
        answers: sess.answers,
        marked: sess.marked,
        times: sess.times,
        marking: sess.marking,
        record: resultRecord,
      }));
    } catch (_) { /* ignore */ }

    // Optional Google Sheets Webhook sync
    if (settings.webhookEnabled && settings.webhookUrl && !entry.isDrill) {
      sendWebhook(resultRecord);
    }

    const cm = document.getElementById("confirm-modal");
    if (cm) cm.classList.add("hidden");
    const po = document.getElementById("pause-overlay");
    if (po) po.classList.add("hidden");
    const sd = document.getElementById("scratchpad-drawer");
    if (sd) sd.classList.add("hidden");
    const pw = document.getElementById("sec-pace-wrap");
    if (pw) pw.remove();
    closeMobilePalette();
    document.body.classList.remove("in-exam");
    activeExam = null;
    try { if ("speechSynthesis" in window) window.speechSynthesis.cancel(); } catch (_) {}
    reviewFilter = "all";
    reviewSecFilter = "all";
    showView("results", true);
    if (settings.motion !== false) startFxCanvas();
    if (typeof syncBuddyUi === "function") syncBuddyUi();
    setTimeout(() => {
      if (typeof buddyReact === "function") buddyReact("exam_submit", { pct, wrong, slowCount, force: true });
    }, 350);
    if (!entry.isDrill && pct >= 60) {
      playSfx("success");
      launchConfetti();
    }
  }

  function sendWebhook(record) {
    try {
      const payload = {
        candidate: settings.candidateName,
        username: settings.candidateUsername || "",
        email: (activeUser && activeUser.email) || "",
        rollId: settings.candidateId,
        mock: record.title,
        level: record.level,
        score: record.score,
        total: record.total,
        pct: record.pct,
        accuracy: record.accuracy,
        correct: record.correct,
        wrong: record.wrong,
        skipped: record.skipped,
        marking: record.marking,
        timeSec: record.timeSpent,
        timestamp: record.submittedAt,
      };
      fetch(settings.webhookUrl, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
      }).catch(() => {});
    } catch (_) { /* ignore */ }
  }

  async function openLastResultForMock(mockId) {
    const entry = getMockEntry(mockId);
    if (!entry) return;
    const snapRaw = sessionStorage.getItem("mphc_last_review_" + mockId);
    if (snapRaw) {
      try {
        const snap = JSON.parse(snapRaw);
        const payload = await loadMockPayload(entry);
        const shuffles = buildBalancedShuffles(payload.questions, snap.seed);
        const items = payload.questions.map((q, i) => {
          const shuf = shuffles[i];
          const us = snap.answers[i];
          return {
            idx: i,
            q,
            order: shuf.order,
            correctSlot: shuf.ans,
            userSlot: us === undefined ? null : us,
            status: us === undefined ? "skipped" : us === shuf.ans ? "correct" : "wrong",
            marked: !!snap.marked[i],
            time: snap.times[i] || 0,
          };
        });
        lastResult = Object.assign({}, snap.record, { motiv: entry.motiv || "", items, entry });
        reviewFilter = "all";
        reviewSecFilter = "all";
        return showView("results", true);
      } catch (_) { /* fall through */ }
    }
    const rec = getMockHistory(mockId)[0];
    if (rec) {
      lastResult = Object.assign({}, rec, { motiv: entry.motiv || "", items: [], entry });
      return showView("results", true);
    }
    toast("No completed attempt found yet");
  }

  // ─── DIAGNOSTIC SCORECARD & REVIEW ───
  function renderResults() {
    const el = document.getElementById("view-results");
    if (!lastResult) {
      el.innerHTML = `${renderBackBarHtml(settings.lang === "hi" ? "स्कोरकार्ड" : "Scorecard")}<div class="empty-state"><h3>${settings.lang === "hi" ? "कोई परिणाम उपलब्ध नहीं" : "No scorecard selected"}</h3><button class="btn btn-primary" data-back-home>← ${t("hub")}</button></div>`;
      el.querySelector("[data-back-home]").addEventListener("click", () => showView("home"));
      bindBackBarEvents(el);
      return;
    }

    const r = lastResult;
    const circumference = 2 * Math.PI * 52;
    const pctClamped = Math.max(0, Math.min(100, r.pct));
    const dashOffset = circumference * (1 - pctClamped / 100);
    const avgQ = r.total ? (r.timeSpent / r.total) : 0;

    const bandMsg = r.pct >= 80
      ? (settings.lang === "hi" ? "उत्कृष्ट! हाई कोर्ट मेरिट स्तर का प्रदर्शन।" : "Outstanding! Strong District Court selection-zone score.")
      : r.pct >= 65
        ? (settings.lang === "hi" ? "बहुत अच्छा! ट्रैप प्रश्नों की समीक्षा से 80+ पार करें।" : "Great progress! Review the missed traps to push past 80%.")
        : (settings.lang === "hi" ? "अच्छा प्रयास! मिस्टेक नोटबुक और ट्रिक्स दोहराएँ।" : "Solid rep! Drill your wrong & skipped items to jump fast.");

    // Section SVG bar charts
    const secAccChart = renderSvgBarChart(
      r.secSummary.map((s) => ({
        label: secName(s.id, true),
        val: s.attempted ? Math.round((s.correct / s.attempted) * 100) : 0,
        display: (s.attempted ? Math.round((s.correct / s.attempted) * 100) : 0) + "%",
      })),
      100,
      settings.lang === "hi" ? "अनुभाग-वार सटीकता (%)" : "Section-wise Accuracy (%)",
      "var(--primary)"
    );
    const maxSecAvg = Math.max(30, ...r.secSummary.map((s) => (s.total ? Math.round(s.time / s.total) : 0)));
    const secTimeChart = renderSvgBarChart(
      r.secSummary.map((s) => {
        const avg = s.total ? Math.round(s.time / s.total) : 0;
        return { label: secName(s.id, true), val: avg, display: avg + "s" };
      }),
      maxSecAvg,
      settings.lang === "hi" ? "प्रति प्रश्न औसत समय (सेकंड)" : "Avg Time per Question (sec)",
      "var(--accent)"
    );

    const filterCounts = {
      all: r.items.length,
      wrong: r.items.filter((it) => it.status === "wrong").length,
      skipped: r.items.filter((it) => it.status === "skipped").length,
      marked: r.items.filter((it) => it.marked).length,
      starred: r.items.filter((it) => isBookmarked(it.q)).length,
      slow: r.items.filter((it) => it.time > 90).length,
      correct: r.items.filter((it) => it.status === "correct").length,
    };
    const filteredItems = r.items.filter((it) => {
      if (reviewSecFilter !== "all" && String(it.q.sec) !== reviewSecFilter) return false;
      if (reviewFilter === "all") return true;
      if (reviewFilter === "marked") return it.marked;
      if (reviewFilter === "starred") return isBookmarked(it.q);
      if (reviewFilter === "slow") return it.time > 90;
      return it.status === reviewFilter;
    });

    const letters = ["A", "B", "C", "D"];
    const reviewHtml = !r.items.length
      ? `<div class="empty-state"><p>${settings.lang === "hi" ? "इस पुराने रिकॉर्ड का विस्तृत प्रश्न स्नैपशॉट उपलब्ध नहीं है।" : "Detailed question snapshot is only kept for recent browser-session submissions."}</p></div>`
      : filteredItems.length
        ? filteredItems.map((it) => {
            const opts = settings.lang === "hi" ? (it.q.hi_opts || it.q.en_opts) : it.q.en_opts;
            const trick = qText(it.q, "en_trick", "hi_trick");
            const trap = qText(it.q, "en_trap", "hi_trap");
            const exp = qText(it.q, "en_exp", "hi_exp");
            const stBadge = it.status === "correct"
              ? `<span class="badge badge-done">✓ ${settings.lang === "hi" ? "सही" : "Correct"}</span>`
              : it.status === "wrong"
                ? `<span class="badge" style="background:var(--danger-soft);color:var(--danger);">✕ ${settings.lang === "hi" ? "गलत" : "Wrong"}</span>`
                : `<span class="badge" style="background:var(--surface-alt);color:var(--text-muted);">○ ${settings.lang === "hi" ? "छोड़ा" : "Skipped"}</span>`;
            return `
              <article class="review-card ${it.status}">
                <div class="rev-head">
                  <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                    <span class="q-num-badge">Q${it.idx + 1}</span>
                    ${stBadge}
                    <span class="q-topic-pill">${escapeHtml(it.q.topic || secName(it.q.sec, true))}</span>
                    ${it.marked ? `<span class="badge" style="background:var(--review-soft);color:var(--review);">🟣 Marked</span>` : ""}
                  </div>
                  <div style="display:flex;align-items:center;gap:8px;">
                    <button class="q-star-btn ${isBookmarked(it.q) ? "active" : ""}" data-rev-star="${it.idx}">${isBookmarked(it.q) ? "★" : "☆"}</button>
                    <span class="q-stopwatch ${it.time > 90 ? "slow" : ""}">⌛ ${formatShortTime(it.time)}</span>
                  </div>
                </div>
                <div class="rev-q">${escapeHtml(qText(it.q, "en_q", "hi_q"))}</div>
                <div class="rev-opts">
                  ${it.order.map((origIdx, slot) => {
                    const cls = slot === it.correctSlot ? "is-correct" : (slot === it.userSlot ? "is-wrong" : "");
                    return `<div class="rev-opt ${cls}"><strong>${letters[slot]}.</strong> ${escapeHtml(opts[origIdx] || it.q.en_opts[origIdx] || "")}</div>`;
                  }).join("")}
                </div>
                ${exp ? `<div class="exp-box"><strong>💡 ${settings.lang === "hi" ? "व्याख्या:" : "Explanation:"}</strong> ${escapeHtml(exp)}</div>` : ""}
                ${trick ? `<div class="trick-box">⚡ <strong>${settings.lang === "hi" ? "10-सेकंड ट्रिक:" : "10-Second Trick:"}</strong> ${escapeHtml(trick)}</div>` : ""}
                ${trap ? `<div class="trap-box">🛡️ <strong>${settings.lang === "hi" ? "एग्जाम ट्रैप अलर्ट:" : "Exam Trap Alert:"}</strong> ${escapeHtml(trap)}</div>` : ""}
                ${qNotes[bookmarkKey(it.q)] ? `<div class="rev-note-box">📝 <strong>${settings.lang === "hi" ? "आपका नोट:" : "Your Note:"}</strong> ${escapeHtml(qNotes[bookmarkKey(it.q)])}</div>` : ""}
              </article>
            `;
          }).join("")
        : `<div class="empty-state"><p>${settings.lang === "hi" ? "इस फ़िल्टर में कोई प्रश्न नहीं।" : "No questions match this filter."}</p></div>`;

    el.innerHTML = `
      ${renderBackBarHtml(settings.lang === "hi" ? (r.titleHi || "स्कोरकार्ड") : (r.title || "Scorecard"))}
      <div class="score-hero">
        <div class="score-ring-wrap">
          <svg width="132" height="132" viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="52" fill="none" stroke="var(--surface-alt)" stroke-width="10"/>
            <circle cx="60" cy="60" r="52" fill="none" stroke="var(--primary)" stroke-width="10"
              stroke-linecap="round" stroke-dasharray="${circumference.toFixed(1)}" stroke-dashoffset="${dashOffset.toFixed(1)}"
              transform="rotate(-90 60 60)"/>
          </svg>
          <div class="score-ring-text">
            <div class="score-ring-num">${r.score}</div>
            <div class="score-ring-den">/ ${r.total}</div>
          </div>
        </div>
        <div>
          <div class="badge ${levelInfo(r.level).cls}" style="margin-bottom:6px;">${escapeHtml(settings.lang === "hi" ? (r.titleHi || r.title) : r.title)}</div>
          <h1 style="margin:0;font-size:1.4rem;">${r.pct.toFixed(1)}% — ${escapeHtml(bandMsg)}</h1>
          <div class="motiv-banner">${escapeHtml(r.motiv || "Every full mock sharpens your exam-hall calm!")}</div>
          <div class="score-actions">
            ${(r.wrong + r.skipped > 0 && r.items.length) ? `<button class="btn btn-primary" id="res-retake-missed">🎯 ${settings.lang === "hi" ? "गलत व छोड़े पुनः हल करें" : "Drill Wrong & Skipped"} (${r.wrong + r.skipped})</button>` : ""}
            <button class="btn" id="res-png">🖼 ${settings.lang === "hi" ? "स्कोरकार्ड PNG" : "Save PNG Card"}</button>
            <button class="btn" id="res-print">🖨️ ${settings.lang === "hi" ? "प्रिंट / PDF" : "Print / PDF"}</button>
            <button class="btn" id="res-whatsapp">📲 ${settings.lang === "hi" ? "WhatsApp शेयर" : "Share WhatsApp"}</button>
            <button class="btn" id="res-reattempt">↻ ${t("reattempt")}</button>
            <button class="btn" id="res-mistakes">📓 ${t("navMistakes")}</button>
            <button class="btn btn-soft" id="res-back-btn">← ${t("back")}</button>
            <button class="btn" id="res-hub">⌂ ${t("hub")}</button>
          </div>
        </div>
      </div>

      <div class="kpi-strip">
        <div class="kpi-card"><div class="kpi-label">${settings.lang === "hi" ? "स्कोर" : "Score"}</div><div class="kpi-val primary">${r.score}/${r.total}</div><div class="kpi-sub">${r.marking === "ssc" ? "+1 / −0.25" : "+1 / 0"}</div></div>
        <div class="kpi-card"><div class="kpi-label">${settings.lang === "hi" ? "सटीकता" : "Accuracy"}</div><div class="kpi-val">${r.accuracy.toFixed(1)}%</div><div class="kpi-sub">${r.correct + r.wrong} attempted</div></div>
        <div class="kpi-card"><div class="kpi-label">${settings.lang === "hi" ? "सही" : "Correct"}</div><div class="kpi-val success">${r.correct}</div></div>
        <div class="kpi-card"><div class="kpi-label">${settings.lang === "hi" ? "गलत" : "Wrong"}</div><div class="kpi-val danger">${r.wrong}</div></div>
        <div class="kpi-card"><div class="kpi-label">${settings.lang === "hi" ? "छोड़े" : "Skipped"}</div><div class="kpi-val">${r.skipped}</div></div>
        <div class="kpi-card"><div class="kpi-label">${settings.lang === "hi" ? "औसत समय/प्र." : "Avg Time/Q"}</div><div class="kpi-val review">${Math.round(avgQ)}s</div><div class="kpi-sub">${r.slowCount} slow (&gt;90s)</div></div>
      </div>

      ${(r.flipRightToWrong || r.flipWrongToRight || r.guessTotal || r.sureWrong || r.tabSwitches) ? `
      <div class="flip-audit-strip">
        <div class="flip-card bad"><span>${settings.lang === "hi" ? "सही → गलत बदलाव" : "Flipped Right → Wrong"}</span><strong>${r.flipRightToWrong || 0}</strong></div>
        <div class="flip-card good"><span>${settings.lang === "hi" ? "गलत → सही बदलाव" : "Flipped Wrong → Right"}</span><strong>${r.flipWrongToRight || 0}</strong></div>
        <div class="flip-card warn"><span>${settings.lang === "hi" ? "50-50 अंदाज़ा सटीकता" : "50-50 Guess Accuracy"}</span><strong>${r.guessTotal ? Math.round(((r.guessRight || 0) / r.guessTotal) * 100) + "% (" + (r.guessRight || 0) + "/" + r.guessTotal + ")" : "—"}</strong></div>
        <div class="flip-card bad"><span>${settings.lang === "hi" ? "अति-आत्मविश्वास त्रुटि" : "Sure-Tagged Wrong"}</span><strong>${r.sureWrong || 0}</strong></div>
        ${r.tabSwitches ? `<div class="flip-card warn"><span>${settings.lang === "hi" ? "टैब स्विच" : "Tab Switches"}</span><strong>${r.tabSwitches}</strong></div>` : ""}
      </div>` : ""}

      <div class="charts-grid">
        <div class="panel">${secAccChart}</div>
        <div class="panel">${secTimeChart}</div>
      </div>

      <div class="panel">
        <div class="panel-head"><h3>${settings.lang === "hi" ? "अनुभाग-वार विश्लेषण तालिका" : "Section-wise Diagnostic Matrix"}</h3></div>
        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>${settings.lang === "hi" ? "अनुभाग" : "Section"}</th>
                <th>Qs</th><th>Attempted</th><th>Correct</th><th>Wrong</th><th>Skipped</th><th>Accuracy</th><th>Score</th><th>Avg Time</th>
              </tr>
            </thead>
            <tbody>
              ${r.secSummary.map((s) => {
                const acc = s.attempted ? ((s.correct / s.attempted) * 100).toFixed(0) + "%" : "—";
                const avg = s.total ? Math.round(s.time / s.total) + "s" : "—";
                return `<tr>
                  <td><strong>${escapeHtml(secName(s.id, false))}</strong></td>
                  <td>${s.total}</td><td>${s.attempted}</td>
                  <td style="color:var(--success);font-weight:700;">${s.correct}</td>
                  <td style="color:var(--danger);font-weight:700;">${s.wrong}</td>
                  <td>${s.skipped}</td><td>${acc}</td>
                  <td><strong>${s.score}</strong></td><td>${avg}</td>
                </tr>`;
              }).join("")}
            </tbody>
          </table>
        </div>
      </div>

      <div class="panel">
        <div class="panel-head">
          <h3>${settings.lang === "hi" ? "विस्तृत उत्तर एवं ट्रिक समीक्षा" : "Solution Review, Tricks & Traps"}</h3>
          <select id="rev-sec-select" class="theme-select">
            <option value="all">${settings.lang === "hi" ? "सभी अनुभाग" : "All Sections"}</option>
            ${SECTIONS.map((s) => `<option value="${s.id}" ${reviewSecFilter === String(s.id) ? "selected" : ""}>${escapeHtml(secName(s.id, true))}</option>`).join("")}
          </select>
        </div>
        <div class="review-filters">
          ${[
            ["all", settings.lang === "hi" ? "सभी" : "All", filterCounts.all],
            ["wrong", settings.lang === "hi" ? "गलत" : "Wrong", filterCounts.wrong],
            ["skipped", settings.lang === "hi" ? "छोड़े" : "Skipped", filterCounts.skipped],
            ["marked", settings.lang === "hi" ? "चिह्नित" : "Marked", filterCounts.marked],
            ["starred", settings.lang === "hi" ? "बुकमार्क ⭐" : "Starred ⭐", filterCounts.starred],
            ["slow", ">90s Slow", filterCounts.slow],
            ["correct", settings.lang === "hi" ? "सही" : "Correct", filterCounts.correct],
          ].map(([k, lbl, c]) => `
            <button class="sec-filter-tab ${reviewFilter === k ? "active" : ""}" data-rev-filter="${k}">${lbl} <span class="cnt">${c}</span></button>
          `).join("")}
        </div>
        ${reviewHtml}
      </div>
    `;

    el.querySelectorAll("[data-rev-filter]").forEach((b) => {
      b.addEventListener("click", () => { reviewFilter = b.dataset.revFilter; renderResults(); });
    });
    el.querySelectorAll("[data-rev-star]").forEach((b) => {
      b.addEventListener("click", () => {
        const it = r.items.find((x) => String(x.idx) === b.dataset.revStar);
        if (it) { toggleBookmark(it.q); renderResults(); }
      });
    });
    document.getElementById("rev-sec-select").addEventListener("change", (e) => {
      reviewSecFilter = e.target.value; renderResults();
    });
    const pngBtn = document.getElementById("res-png");
    if (pngBtn) pngBtn.addEventListener("click", () => downloadScorecardPng(r));
    document.getElementById("res-print").addEventListener("click", () => window.print());
    const resBack = document.getElementById("res-back-btn");
    if (resBack) resBack.addEventListener("click", () => navigateBack());
    document.getElementById("res-hub").addEventListener("click", () => showView("home"));
    bindBackBarEvents(el);
    document.getElementById("res-mistakes").addEventListener("click", () => showView("mistakes"));
    document.getElementById("res-reattempt").addEventListener("click", () => {
      if (r.mockId && getMockEntry(r.mockId)) launchMock(r.mockId, false);
      else showView("home");
    });
    document.getElementById("res-whatsapp").addEventListener("click", () => shareWhatsApp(r));
    const drillBtn = document.getElementById("res-retake-missed");
    if (drillBtn) {
      drillBtn.addEventListener("click", () => {
        const missed = r.items.filter((it) => it.status !== "correct").map((it) => it.q);
        launchDrill(
          `Drill: ${r.title} (Wrong & Skipped)`,
          `ड्रिल: ${r.titleHi || r.title} (गलत एवं छोड़े गए)`,
          missed,
          r.mockId
        );
      });
    }
  }

  function renderSvgBarChart(rows, maxVal, title, color) {
    const h = 34 * rows.length + 34;
    const m = Math.max(1, maxVal);
    return `
      <div style="font-weight:800;font-size:0.9rem;margin-bottom:8px;">${escapeHtml(title)}</div>
      <svg class="svg-chart" viewBox="0 0 420 ${h}" role="img" aria-label="${escapeHtml(title)}">
        ${rows.map((row, idx) => {
          const y = 12 + idx * 34;
          const barW = Math.max(2, Math.round((row.val / m) * 230));
          return `
            <text x="0" y="${y + 15}" font-size="11.5" font-weight="600" fill="var(--text-muted)">${escapeHtml(row.label)}</text>
            <rect x="112" y="${y + 3}" width="230" height="16" rx="6" fill="var(--surface-alt)"/>
            <rect x="112" y="${y + 3}" width="${barW}" height="16" rx="6" fill="${color}"/>
            <text x="350" y="${y + 15}" font-size="11.5" font-weight="800" fill="var(--text)">${escapeHtml(row.display)}</text>
          `;
        }).join("")}
      </svg>
    `;
  }

  function shareWhatsApp(r) {
    const text =
      `📊 *MPHC AG-3 / Steno Prelims Result*\n` +
      `Candidate: ${settings.candidateName} (${settings.candidateId})\n` +
      `Mock: ${r.title}\n` +
      `Score: *${r.score}/${r.total}* (${r.pct.toFixed(1)}%)\n` +
      `Correct: ${r.correct} | Wrong: ${r.wrong} | Skipped: ${r.skipped}\n` +
      `Accuracy: ${r.accuracy.toFixed(1)}% | Time: ${formatShortTime(r.timeSpent)}`;
    window.open("https://wa.me/?text=" + encodeURIComponent(text), "_blank", "noopener,noreferrer");
  }

  // ─── MISTAKE & BOOKMARK VAULT ───
  function renderMistakes() {
    const el = document.getElementById("view-mistakes");
    const hi = settings.lang === "hi";
    const openCount = mistakes.filter((m) => !m.mastered).length;
    const bmEntries = Object.entries(bookmarks || {}).sort((a, b) => (b[1].savedAt || 0) - (a[1].savedAt || 0));
    const filtered = mistakes.filter((m) => {
      if (mistakeStatusFilter === "open" && m.mastered) return false;
      if (mistakeStatusFilter === "mastered" && !m.mastered) return false;
      if (mistakeSecFilter !== "all" && String(m.q.sec) !== mistakeSecFilter) return false;
      return true;
    });
    const bmFiltered = bmEntries.filter(([, b]) => mistakeSecFilter === "all" || String(b.sec) === mistakeSecFilter);

    const vaultTabs = `
      <div class="section-tabs" style="margin-bottom:14px;">
        <button class="sec-filter-tab ${mistakeVaultTab === "mistakes" ? "active" : ""}" data-vault-tab="mistakes">📓 ${hi ? "गलत प्रश्न" : "Mistake Notebook"} <span class="cnt">${openCount}</span></button>
        <button class="sec-filter-tab ${mistakeVaultTab === "bookmarks" ? "active" : ""}" data-vault-tab="bookmarks">⭐ ${hi ? "बुकमार्क तिजोरी" : "Bookmark Vault"} <span class="cnt">${bmEntries.length}</span></button>
      </div>
    `;

    if (mistakeVaultTab === "bookmarks") {
      el.innerHTML = `
        ${renderBackBarHtml(hi ? "बुकमार्क तिजोरी" : "Bookmark Vault")}
        <div class="page-head">
          <div>
            <h1>⭐ ${hi ? "बुकमार्क तिजोरी" : "Starred Bookmark Vault"}</h1>
            <p>${hi ? "मॉक टेस्ट और 'आज का प्रश्न' से सहेजे गए सभी महत्वपूर्ण प्रश्न यहाँ सुरक्षित हैं।" : "All tricky and high-yield questions you starred across mocks and QotD."}</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${bmFiltered.some(([, b]) => b.q) ? `<button class="btn btn-primary" id="bm-drill-btn">🎯 ${hi ? "बुकमार्क ड्रिल" : "Drill Starred"} (${Math.min(bmFiltered.filter(([, b]) => b.q).length, 40)})</button>` : ""}
            <select id="mk-sec-sel" class="theme-select">
              <option value="all">${hi ? "सभी अनुभाग" : "All Sections"}</option>
              ${SECTIONS.map((s) => `<option value="${s.id}" ${mistakeSecFilter === String(s.id) ? "selected" : ""}>${escapeHtml(secName(s.id, true))}</option>`).join("")}
            </select>
          </div>
        </div>
        ${vaultTabs}
        ${!bmFiltered.length
          ? `<div class="empty-state">
               <img src="${avatarBuddySrc()}" alt="" class="empty-buddy" />
               <h3>${hi ? "अभी कोई प्रश्न बुकमार्क नहीं है" : "Your Bookmark Vault is empty!"}</h3>
               <p>${hi ? "मॉक टेस्ट या होम पेज के 'आज का प्रश्न' में ☆ दबाकर महत्वपूर्ण प्रश्न यहाँ सहेजें।" : "Tap ☆ during any mock test, solution review, or Question of the Day to save tricky questions here."}</p>
               <button class="btn btn-primary" id="mk-go-mocks">${t("navMocks")}</button>
             </div>`
          : bmFiltered.slice(0, 60).map(([key, b]) => {
              const q = b.q;
              const qStem = hi ? (b.hi_q || b.en_q) : (b.en_q || b.hi_q);
              const ansText = q ? ((hi ? (q.hi_opts || q.en_opts) : q.en_opts)[q.ans] || "") : "";
              const trick = q ? qText(q, "en_trick", "hi_trick") : "";
              return `
                <article class="review-card correct">
                  <div class="rev-head">
                    <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                      <span class="q-topic-pill">${escapeHtml(secName(b.sec || 0, true))}</span>
                      ${b.topic ? `<span class="chip">${escapeHtml(b.topic)}</span>` : ""}
                    </div>
                    <button class="q-star-btn active" data-bm-rm="${escapeHtml(key)}">★ ${hi ? "हटाएँ" : "Unstar"}</button>
                  </div>
                  <div class="rev-q">${escapeHtml(qStem)}</div>
                  ${ansText ? `<div class="exp-box" style="border-color:var(--success);background:var(--success-soft);color:var(--success);"><strong>✓ ${hi ? "सही उत्तर:" : "Correct Answer:"}</strong> ${escapeHtml(ansText)}</div>` : ""}
                  ${trick ? `<div class="trick-box">⚡ ${escapeHtml(trick)}</div>` : ""}
                </article>`;
            }).join("")}
      `;
      el.querySelectorAll("[data-vault-tab]").forEach((b) => b.addEventListener("click", () => { playSfx("tap"); if (b.dataset.vaultTab !== mistakeVaultTab) pushNavSnapshot(); mistakeVaultTab = b.dataset.vaultTab; syncBackButtons(); renderMistakes(); }));
      bindBackBarEvents(el);
      document.getElementById("mk-sec-sel").addEventListener("change", (e) => { mistakeSecFilter = e.target.value; renderMistakes(); });
      el.querySelectorAll("[data-bm-rm]").forEach((b) => {
        b.addEventListener("click", () => { delete bookmarks[b.dataset.bmRm]; saveJson(STORE.bookmarks, bookmarks); playSfx("tap"); renderMistakes(); });
      });
      const gm = document.getElementById("mk-go-mocks");
      if (gm) gm.addEventListener("click", () => showView("home"));
      const bd = document.getElementById("bm-drill-btn");
      if (bd) bd.addEventListener("click", () => {
        const qs = bmFiltered.map(([, b]) => b.q).filter(Boolean).slice(0, 40);
        launchDrill("Starred Bookmark Drill", "बुकमार्क रिवीज़न ड्रिल", qs, null);
      });
      return;
    }

    el.innerHTML = `
      ${renderBackBarHtml(hi ? "मिस्टेक नोटबुक" : "Mistake Notebook")}
      <div class="page-head">
        <div>
          <h1>📓 ${hi ? "मिस्टेक नोटबुक एवं बुकमार्क" : "Mistake Notebook & Vault"}</h1>
          <p>${hi ? "सभी मॉक टेस्ट में गलत हुए प्रश्नों का ऑटोमैटिक संग्रह — पुनः अभ्यास करके उन्हें पक्का करें।" : "Every wrong answer across completed mocks collects here automatically for targeted revision drills."}</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          ${filtered.length ? `<button class="btn btn-primary" id="mk-drill-btn">🎯 ${hi ? "इन प्रश्नों का ड्रिल करें" : "Practice Drill"} (${Math.min(filtered.length, 40)})</button>` : ""}
          ${filtered.length ? `<button class="btn btn-sm" id="mk-print-btn">🖨 ${hi ? "प्रिंट शीट" : "Print Sheet"}</button>` : ""}
          ${mistakes.length ? `<button class="btn btn-danger btn-sm" id="mk-clear-btn">🗑 ${hi ? "साफ़ करें" : "Clear All"}</button>` : ""}
        </div>
      </div>

      ${vaultTabs}

      <div class="toolbar-row">
        <div class="section-tabs" style="margin:0;">
          <button class="sec-filter-tab ${mistakeStatusFilter === "open" ? "active" : ""}" data-mk-st="open">${hi ? "समीक्षा शेष" : "Needs Review"} <span class="cnt">${openCount}</span></button>
          <button class="sec-filter-tab ${mistakeStatusFilter === "mastered" ? "active" : ""}" data-mk-st="mastered">${hi ? "तैयार" : "Mastered"} <span class="cnt">${mistakes.length - openCount}</span></button>
          <button class="sec-filter-tab ${mistakeStatusFilter === "all" ? "active" : ""}" data-mk-st="all">${hi ? "सभी" : "All"} <span class="cnt">${mistakes.length}</span></button>
        </div>
        <select id="mk-sec-sel" class="theme-select">
          <option value="all">${hi ? "सभी अनुभाग" : "All Sections"}</option>
          ${SECTIONS.map((s) => `<option value="${s.id}" ${mistakeSecFilter === String(s.id) ? "selected" : ""}>${escapeHtml(secName(s.id, true))}</option>`).join("")}
        </select>
      </div>

      ${!filtered.length
        ? `<div class="empty-state">
             <img src="${avatarBuddySrc()}" alt="" class="empty-buddy" />
             <h3>${hi ? "अभी कोई गलत प्रश्न सहेजा नहीं गया" : "No mistakes here yet!"}</h3>
             <p>${hi ? "जैसे ही आप कोई मॉक सबमिट करेंगे, गलत प्रश्न यहाँ स्वतः दिखेंगे।" : "Complete any mock test and missed questions will appear here automatically."}</p>
             <button class="btn btn-primary" id="mk-go-mocks">${t("navMocks")}</button>
           </div>`
        : filtered.slice(0, 60).map((m) => {
            const q = m.q;
            const opts = hi ? (q.hi_opts || q.en_opts) : q.en_opts;
            const ansText = (opts && opts[q.ans]) || (q.en_opts && q.en_opts[q.ans]) || "";
            const trick = qText(q, "en_trick", "hi_trick");
            return `
              <article class="review-card ${m.mastered ? "correct" : "wrong"}">
                <div class="rev-head">
                  <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                    <span class="q-topic-pill">${escapeHtml(secName(q.sec, true))}</span>
                    <span class="chip">${escapeHtml(m.lastMockTitle || "")}</span>
                    <span class="badge" style="background:var(--danger-soft);color:var(--danger);">×${m.wrongCount || 1}</span>
                  </div>
                  <div style="display:flex;gap:6px;">
                    <button class="btn btn-sm ${m.mastered ? "" : "btn-soft"}" data-mk-toggle="${escapeHtml(m.id)}">${m.mastered ? "↩ Reopen" : "✓ Mastered"}</button>
                    <button class="btn btn-sm btn-ghost" data-mk-del="${escapeHtml(m.id)}">✕</button>
                  </div>
                </div>
                <div class="rev-q">${escapeHtml(qText(q, "en_q", "hi_q"))}</div>
                <div class="exp-box" style="border-color:var(--success);background:var(--success-soft);color:var(--success);"><strong>✓ ${hi ? "सही उत्तर:" : "Correct Answer:"}</strong> ${escapeHtml(ansText)}</div>
                ${trick ? `<div class="trick-box">⚡ ${escapeHtml(trick)}</div>` : ""}
              </article>
            `;
          }).join("")
      }
    `;

    el.querySelectorAll("[data-vault-tab]").forEach((b) => b.addEventListener("click", () => { playSfx("tap"); if (b.dataset.vaultTab !== mistakeVaultTab) pushNavSnapshot(); mistakeVaultTab = b.dataset.vaultTab; syncBackButtons(); renderMistakes(); }));
    bindBackBarEvents(el);
    el.querySelectorAll("[data-mk-st]").forEach((b) => {
      b.addEventListener("click", () => { mistakeStatusFilter = b.dataset.mkSt; renderMistakes(); });
    });
    document.getElementById("mk-sec-sel").addEventListener("change", (e) => {
      mistakeSecFilter = e.target.value; renderMistakes();
    });
    el.querySelectorAll("[data-mk-toggle]").forEach((b) => {
      b.addEventListener("click", () => {
        const item = mistakes.find((x) => x.id === b.dataset.mkToggle);
        if (item) { item.mastered = !item.mastered; saveJson(STORE.mistakes, mistakes); updateNavCounts(); renderMistakes(); }
      });
    });
    el.querySelectorAll("[data-mk-del]").forEach((b) => {
      b.addEventListener("click", () => {
        mistakes = mistakes.filter((x) => x.id !== b.dataset.mkDel);
        saveJson(STORE.mistakes, mistakes); updateNavCounts(); renderMistakes();
      });
    });
    const gm = document.getElementById("mk-go-mocks");
    if (gm) gm.addEventListener("click", () => showView("home"));
    const db = document.getElementById("mk-drill-btn");
    if (db) {
      db.addEventListener("click", () => {
        const qs = filtered.slice(0, 40).map((m) => m.q);
        launchDrill("Mistake Notebook Drill", "मिस्टेक नोटबुक ड्रिल", qs, null);
      });
    }
    const mp = document.getElementById("mk-print-btn");
    if (mp) mp.addEventListener("click", () => {
      document.body.classList.add("print-mistakes-only");
      window.print();
      setTimeout(() => document.body.classList.remove("print-mistakes-only"), 500);
    });
    const cb = document.getElementById("mk-clear-btn");
    if (cb) {
      cb.addEventListener("click", () => openConfirm(
        settings.lang === "hi" ? "मिस्टेक नोटबुक साफ़ करें?" : "Clear Mistake Notebook?",
        `<p>${settings.lang === "hi" ? "सभी सहेजे गए प्रश्न हट जाएँगे।" : "This removes all saved mistake entries from this browser."}</p>`,
        "Clear All",
        () => { mistakes = []; saveJson(STORE.mistakes, mistakes); updateNavCounts(); renderMistakes(); }
      ));
    }
  }

  // ─── ANALYTICS & HISTORY ───
  function renderAnalytics() {
    const el = document.getElementById("view-analytics");
    const full = history.filter((h) => !h.isDrill);
    const ordered = full.slice().reverse(); // oldest -> newest for trend line

    // Cumulative section stats (with time for Quadrant chart)
    const secAgg = [0, 1, 2, 3, 4].map((id) => ({ id, attempted: 0, correct: 0, wrong: 0, total: 0, time: 0 }));
    full.forEach((h) => {
      (h.secSummary || []).forEach((s) => {
        if (secAgg[s.id]) {
          secAgg[s.id].attempted += s.attempted || 0;
          secAgg[s.id].correct += s.correct || 0;
          secAgg[s.id].wrong += s.wrong || 0;
          secAgg[s.id].total += s.total || 0;
          secAgg[s.id].time += s.time || 0;
        }
      });
    });

    // Smooth Gradient Area Score Trend SVG
    let trendHtml = `<div style="color:var(--text-muted);font-size:0.86rem;padding:24px 0;text-align:center;">${settings.lang === "hi" ? "ट्रेंड देखने के लिए कम से कम 1 मॉक पूरा करें।" : "Complete at least 1 full mock to view your score trend."}</div>`;
    if (ordered.length >= 1) {
      const W = 520, H = 190, padL = 36, padR = 16, padT = 18, padB = 28;
      const plotW = W - padL - padR;
      const plotH = H - padT - padB;
      const pts = ordered.map((h, i) => {
        const x = ordered.length === 1 ? padL + plotW / 2 : padL + (i / (ordered.length - 1)) * plotW;
        const y = padT + (1 - Math.max(0, Math.min(100, h.pct)) / 100) * plotH;
        return { x, y, h };
      });
      const poly = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
      const area = pts.length > 1
        ? `${pts[0].x.toFixed(1)},${(padT + plotH).toFixed(1)} ${poly} ${pts[pts.length - 1].x.toFixed(1)},${(padT + plotH).toFixed(1)}`
        : "";
      trendHtml = `
        <svg class="svg-chart" viewBox="0 0 ${W} ${H}">
          <defs>
            <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="var(--primary)" stop-opacity="0.30"/>
              <stop offset="100%" stop-color="var(--primary)" stop-opacity="0.01"/>
            </linearGradient>
          </defs>
          ${[0, 25, 50, 75, 100].map((v) => {
            const y = padT + (1 - v / 100) * plotH;
            return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="${v === 75 ? "var(--success)" : "var(--border-subtle)"}" stroke-dasharray="${v === 75 ? "5 4" : ""}" stroke-opacity="${v === 75 ? "0.7" : "1"}"/>
                    <text x="4" y="${y + 4}" font-size="10" fill="${v === 75 ? "var(--success)" : "var(--text-soft)"}">${v}%</text>`;
          }).join("")}
          ${area ? `<polygon fill="url(#trendGrad)" points="${area}"/>` : ""}
          ${ordered.length > 1 ? `<polyline fill="none" stroke="var(--primary)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" points="${poly}"/>` : ""}
          ${pts.map((p) => `<circle cx="${p.x}" cy="${p.y}" r="5" fill="var(--primary)" stroke="var(--surface)" stroke-width="2.2"><title>${escapeHtml(p.h.title)}: ${p.h.pct}% (${p.h.score}/${p.h.total})</title></circle>`).join("")}
          <text x="${W - padR}" y="${padT + 0.25 * plotH - 4}" text-anchor="end" font-size="9" fill="var(--success)" font-weight="700">Target 75%</text>
        </svg>`;
    }

    // Time vs Accuracy 2x2 Quadrant SVG
    const qPts = secAgg.filter((s) => s.attempted > 0 && s.total > 0).map((s) => ({
      name: secName(s.id, true),
      acc: Math.round((s.correct / s.attempted) * 100),
      avgSec: Math.round(s.time / s.total),
    }));
    let quadHtml = `<div style="color:var(--text-muted);font-size:0.86rem;padding:24px 0;text-align:center;">${settings.lang === "hi" ? "क्वाड्रेंट विश्लेषण के लिए 1 पूर्ण मॉक पूरा करें।" : "Complete 1 full mock to unlock your Time vs Accuracy quadrant."}</div>`;
    if (qPts.length) {
      const W = 480, H = 220, padL = 42, padR = 16, padT = 18, padB = 30;
      const pW = W - padL - padR, pH = H - padT - padB;
      const maxT = Math.max(90, ...qPts.map((p) => p.avgSec + 10));
      const midX = padL + (60 / maxT) * pW;
      const midY = padT + (1 - 70 / 100) * pH;
      quadHtml = `
        <svg class="svg-chart" viewBox="0 0 ${W} ${H}">
          <rect x="${padL}" y="${padT}" width="${midX - padL}" height="${midY - padT}" fill="var(--success)" fill-opacity="0.06"/>
          <rect x="${midX}" y="${padT}" width="${W - padR - midX}" height="${midY - padT}" fill="var(--primary)" fill-opacity="0.05"/>
          <rect x="${padL}" y="${midY}" width="${midX - padL}" height="${padT + pH - midY}" fill="var(--warning)" fill-opacity="0.06"/>
          <rect x="${midX}" y="${midY}" width="${W - padR - midX}" height="${padT + pH - midY}" fill="var(--danger)" fill-opacity="0.06"/>
          <line x1="${midX}" y1="${padT}" x2="${midX}" y2="${padT + pH}" stroke="var(--border)" stroke-dasharray="4 4"/>
          <line x1="${padL}" y1="${midY}" x2="${W - padR}" y2="${midY}" stroke="var(--border)" stroke-dasharray="4 4"/>
          <text x="${padL + 6}" y="${padT + 13}" font-size="9" fill="var(--success)" font-weight="700">STRONG (Fast &amp; High Acc)</text>
          <text x="${W - padR - 6}" y="${padT + 13}" text-anchor="end" font-size="9" fill="var(--primary)" font-weight="700">NEED SPEED</text>
          <text x="${padL + 6}" y="${padT + pH - 6}" font-size="9" fill="var(--warning)" font-weight="700">TRAPS / RUSHED</text>
          <text x="${W - padR - 6}" y="${padT + pH - 6}" text-anchor="end" font-size="9" fill="var(--danger)" font-weight="700">WEAK CONCEPT</text>
          <text x="${padL - 6}" y="${padT + 4}" text-anchor="end" font-size="9" fill="var(--text-soft)">100%</text>
          <text x="${padL - 6}" y="${midY + 3}" text-anchor="end" font-size="9" fill="var(--text-soft)">70%</text>
          <text x="${padL - 6}" y="${padT + pH}" text-anchor="end" font-size="9" fill="var(--text-soft)">0%</text>
          <text x="${padL}" y="${H - 8}" font-size="9" fill="var(--text-soft)">0s/Q</text>
          <text x="${midX}" y="${H - 8}" text-anchor="middle" font-size="9" fill="var(--text-soft)">60s/Q</text>
          <text x="${W - padR}" y="${H - 8}" text-anchor="end" font-size="9" fill="var(--text-soft)">${maxT}s/Q</text>
          ${qPts.map((p) => {
            const x = padL + (Math.min(maxT, p.avgSec) / maxT) * pW;
            const y = padT + (1 - p.acc / 100) * pH;
            const clr = p.acc >= 70 ? (p.avgSec <= 60 ? "var(--success)" : "var(--primary)") : (p.avgSec <= 60 ? "var(--warning)" : "var(--danger)");
            return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7" fill="${clr}" stroke="var(--surface)" stroke-width="2"><title>${escapeHtml(p.name)}: ${p.acc}% acc, ${p.avgSec}s/Q</title></circle>
                    <text x="${x.toFixed(1)}" y="${(y - 10).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--text)">${escapeHtml(p.name)}</text>`;
          }).join("")}
        </svg>`;
    }

    // 12-week Daily Activity Heatmap
    const dayCounts = {};
    history.forEach((h) => {
      if (!h.submittedAt) return;
      const d = new Date(h.submittedAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      dayCounts[key] = (dayCounts[key] || 0) + (h.total || 20);
    });
    const hmCells = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    for (let i = 83; i >= 0; i--) {
      const dt = new Date(today.getTime() - i * 86400000);
      const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
      const qn = dayCounts[key] || 0;
      const lvl = qn === 0 ? 0 : qn < 25 ? 1 : qn < 60 ? 2 : qn < 110 ? 3 : 4;
      hmCells.push(`<div class="hm-cell hm-lvl-${lvl}" title="${key}: ${qn} questions practiced"></div>`);
    }
    const hmHtml = `
      <div class="heatmap-wrap"><div class="heatmap-grid">${hmCells.join("")}</div></div>
      <div class="hm-legend">
        <span>Less</span>
        <span class="hm-cell hm-lvl-0"></span><span class="hm-cell hm-lvl-1"></span><span class="hm-cell hm-lvl-2"></span><span class="hm-cell hm-lvl-3"></span><span class="hm-cell hm-lvl-4"></span>
        <span>More</span>
      </div>`;

    const q = historySearch.trim().toLowerCase();
    const filteredHist = history.filter((h) => !q || ((h.title || "") + " " + (h.titleHi || "")).toLowerCase().includes(q));

    el.innerHTML = `
      ${renderBackBarHtml(settings.lang === "hi" ? "प्रदर्शन विश्लेषण" : "Analytics & History")}
      <div class="page-head">
        <div>
          <h1>📈 ${settings.lang === "hi" ? "प्रदर्शन विश्लेषण एवं इतिहास" : "Performance Analytics & History"}</h1>
          <p>${settings.lang === "hi" ? "आपके सभी प्रयासों का रुझान, अनुभाग-वार पकड़ और निर्यात योग्य लेज़र।" : "Track your score progression, section mastery across mocks, and exportable attempt ledger."}</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-sm" id="an-export-csv">⬇ CSV</button>
          <button class="btn btn-sm" id="an-export-json">⬇ JSON</button>
          ${history.length ? `<button class="btn btn-sm btn-danger" id="an-clear">🗑 ${settings.lang === "hi" ? "इतिहास हटाएँ" : "Clear"}</button>` : ""}
        </div>
      </div>

      <div class="charts-grid">
        <div class="panel">
          <div class="panel-head"><h3>${settings.lang === "hi" ? "स्कोर प्रगति चार्ट (%)" : "Score Trend Across Full Mocks (%)"}</h3></div>
          ${trendHtml}
        </div>
        <div class="panel">
          <div class="panel-head"><h3>${settings.lang === "hi" ? "अनुभाग-वार समग्र सटीकता" : "Cumulative Section Accuracy"}</h3></div>
          ${secAgg.map((s) => {
            const pct = s.attempted ? Math.round((s.correct / s.attempted) * 100) : 0;
            return `<div class="acc-bar-row">
              <div class="acc-bar-top"><span>${escapeHtml(secName(s.id, false))}</span><span>${s.attempted ? `${pct}% (${s.correct}/${s.attempted})` : "—"}</span></div>
              <div class="acc-bar-track"><div class="acc-bar-fill" style="width:${pct}%"></div></div>
            </div>`;
          }).join("")}
        </div>
      </div>

      <div class="charts-grid">
        <div class="panel">
          <div class="panel-head"><h3>${settings.lang === "hi" ? "समय बनाम सटीकता क्वाड्रेंट" : "Time vs Accuracy Quadrant"}</h3></div>
          ${quadHtml}
        </div>
        <div class="panel">
          <div class="panel-head"><h3>${settings.lang === "hi" ? "पिछले 12 सप्ताह का अभ्यास" : "12-Week Study Heatmap"}</h3></div>
          ${hmHtml}
        </div>
      </div>

      ${full.length >= 2 ? (() => {
        const cur = full[0];
        const prev = full[1];
        const dScore = Math.round((cur.pct - prev.pct) * 10) / 10;
        const dAcc = Math.round((cur.accuracy - prev.accuracy) * 10) / 10;
        const cls = (v) => v > 0 ? "compare-delta-up" : v < 0 ? "compare-delta-dn" : "compare-delta-flat";
        const fmt = (v, suf) => (v > 0 ? "+" : "") + v + suf;
        const prevMap = {};
        (prev.secSummary || []).forEach((s) => { prevMap[s.id] = s; });
        return `<div class="panel">
          <div class="panel-head">
            <h3>${settings.lang === "hi" ? "पिछले 2 मॉक की तुलना" : "Compare Last 2 Attempts"}</h3>
            <span style="font-size:0.78rem;color:var(--text-muted);">${escapeHtml(prev.title)} → <strong>${escapeHtml(cur.title)}</strong></span>
          </div>
          <div class="flip-audit-strip" style="margin-bottom:10px;">
            <div class="flip-card"><span>${settings.lang === "hi" ? "स्कोर परिवर्तन" : "Score Change"}</span><strong class="${cls(dScore)}">${fmt(dScore, "%")}</strong></div>
            <div class="flip-card"><span>${settings.lang === "hi" ? "सटीकता परिवर्तन" : "Accuracy Change"}</span><strong class="${cls(dAcc)}">${fmt(dAcc, "%")}</strong></div>
            <div class="flip-card"><span>${settings.lang === "hi" ? "नवीनतम स्कोर" : "Latest Score"}</span><strong>${cur.score}/${cur.total}</strong></div>
            <div class="flip-card"><span>${settings.lang === "hi" ? "पिछला स्कोर" : "Previous Score"}</span><strong>${prev.score}/${prev.total}</strong></div>
          </div>
          <div class="data-table-wrap">
            <table class="data-table">
              <thead><tr><th>Section</th><th>Previous</th><th>Latest</th><th>Δ Correct</th></tr></thead>
              <tbody>
                ${(cur.secSummary || []).map((s) => {
                  const ps = prevMap[s.id];
                  const delta = ps ? (s.correct - ps.correct) : 0;
                  return `<tr>
                    <td><strong>${escapeHtml(secName(s.id, true))}</strong></td>
                    <td>${ps ? `${ps.correct}/${ps.total}` : "—"}</td>
                    <td><strong>${s.correct}/${s.total}</strong></td>
                    <td class="${cls(delta)}">${ps ? fmt(delta, "") : "—"}</td>
                  </tr>`;
                }).join("")}
              </tbody>
            </table>
          </div>
        </div>`;
      })() : ""}

      <div class="panel">
        <div class="panel-head">
          <h3>${settings.lang === "hi" ? "पिछले प्रयासों का लेज़र" : "Past Attempts Ledger"} (${filteredHist.length})</h3>
          <input id="hist-search" type="search" value="${escapeHtml(historySearch)}" placeholder="${settings.lang === "hi" ? "खोजें…" : "Filter mock…"}" style="padding:6px 10px;border-radius:8px;border:1px solid var(--border);background:var(--surface);font-size:0.82rem;" />
        </div>
        ${!filteredHist.length
          ? `<div class="empty-state"><p>${settings.lang === "hi" ? "अभी कोई प्रयास दर्ज नहीं है।" : "No completed attempts yet."}</p></div>`
          : `<div class="data-table-wrap">
              <table class="data-table">
                <thead><tr><th>Date</th><th>Mock</th><th>Score</th><th>Accuracy</th><th>C / W / S</th><th>Time</th><th>Scheme</th></tr></thead>
                <tbody>
                  ${filteredHist.map((h) => `<tr>
                    <td>${new Date(h.submittedAt).toLocaleDateString()}</td>
                    <td><strong>${escapeHtml(settings.lang === "hi" ? (h.titleHi || h.title) : h.title)}</strong>${h.isDrill ? ' <span class="badge badge-custom">Drill</span>' : ""}</td>
                    <td><strong>${h.score}/${h.total}</strong> (${h.pct}%)</td>
                    <td>${h.accuracy}%</td>
                    <td><span style="color:var(--success)">${h.correct}</span> / <span style="color:var(--danger)">${h.wrong}</span> / ${h.skipped}</td>
                    <td>${formatShortTime(h.timeSpent)}</td>
                    <td>${h.marking === "ssc" ? "+1/−0.25" : "+1/0"}</td>
                  </tr>`).join("")}
                </tbody>
              </table>
            </div>`
        }
      </div>
    `;

    document.getElementById("hist-search").addEventListener("input", (e) => {
      historySearch = e.target.value; renderAnalytics();
      const el2 = document.getElementById("hist-search");
      if (el2) { el2.focus(); try { el2.setSelectionRange(el2.value.length, el2.value.length); } catch (_) {} }
    });
    document.getElementById("an-export-csv").addEventListener("click", exportHistoryCsv);
    document.getElementById("an-export-json").addEventListener("click", () => downloadFile("mphc-history.json", JSON.stringify(history, null, 2), "application/json"));
    const cl = document.getElementById("an-clear");
    if (cl) {
      cl.addEventListener("click", () => openConfirm(
        settings.lang === "hi" ? "इतिहास हटाएँ?" : "Clear attempt history?",
        `<p>${settings.lang === "hi" ? "सभी पिछले स्कोर रिकॉर्ड हट जाएँगे।" : "This deletes all saved scorecard history from this browser."}</p>`,
        "Clear History",
        () => { history = []; saveJson(STORE.history, history); renderAnalytics(); }
      ));
    }
    bindBackBarEvents(el);
  }

  function exportHistoryCsv() {
    if (!history.length) return toast("Nothing to export yet");
    const head = ["Date", "Mock", "Level", "Score", "Total", "Pct", "Accuracy", "Correct", "Wrong", "Skipped", "TimeSec", "Scheme"];
    const esc = (v) => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`;
    const rows = history.map((h) => [
      h.submittedAt, h.title, h.level, h.score, h.total, h.pct, h.accuracy, h.correct, h.wrong, h.skipped, h.timeSpent, h.marking,
    ].map(esc).join(","));
    downloadFile("mphc-history.csv", [head.join(","), ...rows].join("\n"), "text/csv");
  }
  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime || "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // ─── APPLE REMINDERS-INSPIRED STUDY REMINDERS MODULE ───
  function todayYmd() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }
  function addDaysYmd(ymd, days) {
    const parts = String(ymd || todayYmd()).split("-").map(Number);
    const dt = (parts.length === 3 && parts[0]) ? new Date(parts[0], parts[1] - 1, parts[2]) : new Date();
    dt.setDate(dt.getDate() + (days || 0));
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
  }
  function nextWeekdayYmd(ymd) {
    let next = addDaysYmd(ymd, 1);
    for (let i = 0; i < 4; i++) {
      const p = next.split("-").map(Number);
      const day = new Date(p[0], p[1] - 1, p[2]).getDay();
      if (day !== 0 && day !== 6) return next;
      next = addDaysYmd(next, 1);
    }
    return next;
  }
  function nextRecurringDate(ymd, repeat) {
    const base = ymd || todayYmd();
    if (repeat === "daily") return addDaysYmd(base, 1);
    if (repeat === "weekdays") return nextWeekdayYmd(base);
    if (repeat === "weekly") return addDaysYmd(base, 7);
    return "";
  }
  function getReminderListsMeta(hi) {
    return [
      { id: "mocks", label: hi ? "मॉक टेस्ट" : "Mock Tests", color: "#0d9488", icon: "📝" },
      { id: "revision", label: hi ? "रिवीज़न व गलतियाँ" : "Revision & Mistakes", color: "#8b5cf6", icon: "🧠" },
      { id: "skills", label: hi ? "टाइपिंग व फ़्लैशकार्ड" : "Typing & Flashcards", color: "#0ea5e9", icon: "⌨" },
      { id: "exams", label: hi ? "परीक्षा अलर्ट व फ़ॉर्म" : "Exam Alerts & Forms", color: "#f59e0b", icon: "🔔" },
    ];
  }
  function createDefaultReminders() {
    const tdy = todayYmd();
    const nowIso = new Date().toISOString();
    return [
      {
        id: "rem_seed_mock",
        title: "Attempt 1 Full Timed Mock Test (100 Qs)",
        notes: "Simulate real CBT exam posture with 0 distraction.",
        listId: "mocks",
        dueDate: tdy,
        dueTime: "19:00",
        priority: "high",
        repeat: "none",
        flagged: true,
        completed: false,
        completedAt: "",
        notifiedAt: "",
        action: "mock",
        createdAt: nowIso,
      },
      {
        id: "rem_seed_mistakes",
        title: "Revise Mistake Notebook & Starred Qs",
        notes: "Clear wrong questions from last mock before sleep.",
        listId: "revision",
        dueDate: tdy,
        dueTime: "21:00",
        priority: "medium",
        repeat: "daily",
        flagged: false,
        completed: false,
        completedAt: "",
        notifiedAt: "",
        action: "mistakes",
        createdAt: nowIso,
      },
      {
        id: "rem_seed_typing",
        title: "15-min Typing Speed & Flashcard Sprint",
        notes: "Keep speed steady in Practice Lab.",
        listId: "skills",
        dueDate: tdy,
        dueTime: "08:30",
        priority: "",
        repeat: "weekdays",
        flagged: false,
        completed: false,
        completedAt: "",
        notifiedAt: "",
        action: "typing",
        createdAt: nowIso,
      },
    ];
  }
  function getReminderDueState(r) {
    if (!r || !r.dueDate) return "none";
    const tdy = todayYmd();
    const now = new Date();
    const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    if (r.dueDate < tdy) return "overdue";
    if (r.dueDate === tdy) {
      if (r.dueTime && r.dueTime <= hhmm && !r.completed) return "overdue";
      return "today";
    }
    return "future";
  }
  function checkDueReminderNotifications() {
    if (!Array.isArray(reminders) || !reminders.length || activeExam) return;
    const tdy = todayYmd();
    const now = new Date();
    const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    let changed = false;
    reminders.forEach((r) => {
      if (!r || r.completed || r.notifiedAt || !r.dueDate || !r.dueTime) return;
      if (r.dueDate === tdy && r.dueTime <= hhmm) {
        r.notifiedAt = new Date().toISOString();
        changed = true;
        playSfx("chime");
        toast(`⏰ ${settings.lang === "hi" ? "अध्ययन रिमाइंडर:" : "Reminder Due:"} ${r.title}`, 5000);
      }
    });
    if (changed) saveJson(STORE.reminders, reminders);
  }
  function runReminderAction(action) {
    playSfx("tap");
    if (action === "mistakes") { showView("mistakes"); return; }
    if (action === "flashcards") { labTab = "flashcards"; showView("tools"); return; }
    if (action === "typing") { labTab = "typing"; showView("tools"); return; }
    if (action === "weak") { launchWeakTopicQuiz(); return; }
    showView("home");
  }
  function saveRemindersState() {
    saveJson(STORE.reminders, reminders);
    updateNavCounts();
  }
  function renderReminders() {
    const el = document.getElementById("view-reminders");
    if (!el) return;
    const hi = settings.lang === "hi";
    const lists = getReminderListsMeta(hi);
    const listMap = Object.fromEntries(lists.map((l) => [l.id, l]));
    const tdy = todayYmd();
    if (!Array.isArray(reminders)) reminders = [];

    const openItems = reminders.filter((r) => r && !r.completed);
    const cntToday = openItems.filter((r) => r.dueDate && r.dueDate <= tdy).length;
    const cntScheduled = openItems.filter((r) => Boolean(r.dueDate)).length;
    const cntAll = openItems.length;
    const cntFlagged = openItems.filter((r) => r.flagged).length;
    const cntCompleted = reminders.filter((r) => r && r.completed).length;

    const smartTiles = [
      { id: "today", label: hi ? "आज" : "Today", cnt: cntToday, color: "#0ea5e9", ic: "📅" },
      { id: "scheduled", label: hi ? "नियत समय" : "Scheduled", cnt: cntScheduled, color: "#ef4444", ic: "🗓" },
      { id: "all", label: hi ? "सभी कार्य" : "All", cnt: cntAll, color: "#475569", ic: "📥" },
      { id: "flagged", label: hi ? "फ़्लैग किए" : "Flagged", cnt: cntFlagged, color: "#f97316", ic: "⚑" },
      { id: "completed", label: hi ? "पूर्ण" : "Completed", cnt: cntCompleted, color: "#10b981", ic: "✓" },
    ];

    const activeSmart = smartTiles.find((s) => s.id === remViewFilter);
    const activeCatId = remViewFilter.startsWith("list:") ? remViewFilter.slice(5) : "";
    const activeCat = listMap[activeCatId];
    const headTitle = activeSmart ? activeSmart.label : (activeCat ? activeCat.label : (hi ? "रिमाइंडर" : "Reminders"));
    const headColor = activeSmart ? activeSmart.color : (activeCat ? activeCat.color : "var(--primary)");

    const q = remSearch.trim().toLowerCase();
    const visibleItems = reminders.filter((r) => {
      if (!r) return false;
      if (remViewFilter === "completed") {
        if (!r.completed) return false;
      } else {
        if (r.completed) return false;
        if (remViewFilter === "today" && !(r.dueDate && r.dueDate <= tdy)) return false;
        if (remViewFilter === "scheduled" && !r.dueDate) return false;
        if (remViewFilter === "flagged" && !r.flagged) return false;
        if (activeCatId && r.listId !== activeCatId) return false;
      }
      if (q) {
        return `${r.title || ""} ${r.notes || ""}`.toLowerCase().includes(q);
      }
      return true;
    }).sort((a, b) => {
      if (a.flagged !== b.flagged) return a.flagged ? -1 : 1;
      const ad = (a.dueDate || "9999-99-99") + (a.dueTime || "23:59");
      const bd = (b.dueDate || "9999-99-99") + (b.dueTime || "23:59");
      return ad.localeCompare(bd);
    });

    const presets = [
      { label: hi ? "🎯 शाम 7 बजे मॉक" : "🎯 Full Mock Today 7 PM", title: hi ? "शाम 7 बजे 1 पूर्ण मॉक टेस्ट दें" : "Attempt Full Timed Mock Test", listId: "mocks", dueDate: tdy, dueTime: "19:00", priority: "high", repeat: "none", action: "mock" },
      { label: hi ? "📓 रोज़ गलतियाँ रिवीज़न" : "📓 Daily Mistake Revision", title: hi ? "गलतियाँ नोटबुक का रिवीज़न करें" : "Revise Mistake Notebook Qs", listId: "revision", dueDate: tdy, dueTime: "21:00", priority: "medium", repeat: "daily", action: "mistakes" },
      { label: hi ? "⌨ दैनिक 15m टाइपिंग" : "⌨ Daily 15-min Typing Sprint", title: hi ? "15 मिनट टाइपिंग और शॉर्टहैंड अभ्यास" : "15-min Typing Speed Sprint", listId: "skills", dueDate: tdy, dueTime: "08:30", priority: "", repeat: "weekdays", action: "typing" },
      { label: hi ? "🃏 फ़्लैशकार्ड दोहराव" : "🃏 Flashcards Spaced Review", title: hi ? "फ़्लैशकार्ड डेक पूरा करें" : "Complete Due Flashcards Deck", listId: "skills", dueDate: tdy, dueTime: "16:30", priority: "", repeat: "daily", action: "flashcards" },
    ];

    const repeatLabel = (rep) => {
      if (rep === "daily") return hi ? "रोज़ाना" : "Daily";
      if (rep === "weekdays") return hi ? "सप्ताह के दिन" : "Weekdays";
      if (rep === "weekly") return hi ? "साप्ताहिक" : "Weekly";
      return "";
    };
    const actionLabel = (act) => {
      if (act === "mock") return hi ? "▶ मॉक खोलें" : "▶ Start Mock";
      if (act === "mistakes") return hi ? "📓 गलतियाँ खोलें" : "📓 Open Mistakes";
      if (act === "flashcards") return hi ? "🃏 फ़्लैशकार्ड" : "🃏 Flashcards";
      if (act === "typing") return hi ? "⌨ टाइपिंग लैब" : "⌨ Typing Lab";
      if (act === "weak") return hi ? "🎯 ऑटो-क्विज़" : "🎯 Weak Quiz";
      return "";
    };

    const itemsHtml = visibleItems.length ? visibleItems.map((r) => {
      const cat = listMap[r.listId] || lists[0];
      const dueSt = getReminderDueState(r);
      const dueCls = dueSt === "overdue" ? "is-overdue" : dueSt === "today" ? "is-today" : "";
      const dueTxt = r.dueDate
        ? `${dueSt === "overdue" ? (hi ? "समय समाप्त • " : "Overdue • ") : r.dueDate === tdy ? (hi ? "आज" : "Today") : r.dueDate}${r.dueTime ? " • " + r.dueTime : ""}`
        : "";
      const priMark = r.priority === "high" ? "!!!" : r.priority === "medium" ? "!!" : "";
      const repStr = repeatLabel(r.repeat);
      const actStr = actionLabel(r.action);
      return `
        <div class="rem-item ${r.completed ? "is-done" : ""}" data-rem-id="${escapeHtml(r.id)}">
          <button type="button" class="rem-check-ring" style="--rc:${cat.color};" data-rem-toggle="${escapeHtml(r.id)}" aria-label="${r.completed ? "Mark incomplete" : "Complete reminder"}"><span></span></button>
          <div class="rem-item-body">
            <div class="rem-item-title-row">
              ${priMark ? `<span class="rem-pri-tag">${priMark}</span>` : ""}
              <span class="rem-item-title">${escapeHtml(r.title)}</span>
            </div>
            ${r.notes ? `<div class="rem-item-notes">${escapeHtml(r.notes)}</div>` : ""}
            <div class="rem-meta-row">
              <span class="rem-cat-pill" style="color:${cat.color};">${cat.icon} ${escapeHtml(cat.label)}</span>
              ${dueTxt ? `<span class="rem-due-pill ${dueCls}">🕒 ${escapeHtml(dueTxt)}</span>` : ""}
              ${repStr ? `<span class="rem-rep-pill">↻ ${escapeHtml(repStr)}</span>` : ""}
              ${actStr && !r.completed ? `<button type="button" class="btn btn-sm btn-soft" style="padding:2px 9px;font-size:0.71rem;" data-rem-act="${escapeHtml(r.action)}">${escapeHtml(actStr)}</button>` : ""}
            </div>
          </div>
          <div class="rem-item-actions">
            <button type="button" class="rem-act-icon ${r.flagged ? "is-flagged" : ""}" data-rem-flag="${escapeHtml(r.id)}" title="${r.flagged ? "Unflag" : "Flag"}">⚑</button>
            <button type="button" class="rem-act-icon" data-rem-del="${escapeHtml(r.id)}" title="Delete">🗑</button>
          </div>
        </div>
      `;
    }).join("") : `
      <div class="rem-empty">
        <strong>${hi ? "इस सूची में कोई रिमाइंडर नहीं" : "No Reminders Here"}</strong>
        <span>${hi ? "ऊपर नया रिमाइंडर जोड़ें या 1-टैप अध्ययन टेम्प्लेट चुनें।" : "Add a custom study task above or pick a 1-tap preset chip."}</span>
      </div>
    `;

    el.innerHTML = `
      ${renderBackBarHtml(hi ? "अध्ययन रिमाइंडर (Apple Style)" : "Study Reminders • Apple Style")}
      <div class="rem-shell">
        <aside class="rem-sidebar" aria-label="Smart Reminder Lists">
          <div class="rem-smart-grid">
            ${smartTiles.map((s) => `
              <button type="button" class="rem-smart-card ${remViewFilter === s.id ? "active" : ""}" style="--sc:${s.color};" data-rem-filter="${s.id}">
                <div class="rem-smart-top">
                  <span class="rem-smart-ic">${s.ic}</span>
                  <span class="rem-smart-cnt">${s.cnt}</span>
                </div>
                <span class="rem-smart-lbl">${escapeHtml(s.label)}</span>
              </button>
            `).join("")}
          </div>
          <div class="rem-section-lbl">${hi ? "मेरी अध्ययन सूचियाँ" : "My Study Lists"}</div>
          <div class="rem-list-rows">
            ${lists.map((l) => {
              const cnt = openItems.filter((r) => r.listId === l.id).length;
              const active = remViewFilter === ("list:" + l.id);
              return `
                <button type="button" class="rem-list-btn ${active ? "active" : ""}" style="--lc:${l.color};" data-rem-filter="list:${l.id}">
                  <span class="rem-list-left">
                    <span class="rem-list-dot">${l.icon}</span>
                    <span>${escapeHtml(l.label)}</span>
                  </span>
                  <span class="rem-list-cnt">${cnt}</span>
                </button>
              `;
            }).join("")}
          </div>
        </aside>

        <div class="rem-main">
          <div class="rem-header-bar">
            <div class="rem-title-group">
              <h1 class="rem-big-title" style="--rem-head-c:${headColor};">${escapeHtml(headTitle)}</h1>
              <span class="rem-sub-cnt">${visibleItems.length} ${hi ? "आइटम" : (visibleItems.length === 1 ? "item" : "items")}</span>
            </div>
            <div class="rem-toolbar">
              <input type="search" class="rem-search-inp" id="rem-search-inp" value="${escapeHtml(remSearch)}" placeholder="${hi ? "रिमाइंडर खोजें…" : "Search reminders…"}" />
              ${cntCompleted > 0 ? `<button type="button" class="btn btn-sm" id="rem-clear-done-btn">${hi ? "पूर्ण हटाएँ" : "Clear Done"}</button>` : ""}
            </div>
          </div>

          <form class="rem-composer" id="rem-add-form">
            <div class="rem-comp-top">
              <input type="text" id="rem-title-inp" required maxlength="140" placeholder="${hi ? "+ नया अध्ययन रिमाइंडर जोड़ें (जैसे: शाम 7 बजे मॉक 4)…" : "+ New Study Reminder (e.g., Attempt Mock 4 at 7 PM)…"}" />
              <button type="submit" class="btn btn-primary btn-sm" id="rem-add-submit">${hi ? "जोड़ें" : "+ Add"}</button>
            </div>
            <div class="rem-comp-grid">
              <input type="text" id="rem-notes-inp" maxlength="160" placeholder="${hi ? "नोट्स (वैकल्पिक)" : "Notes / chapters (optional)"}" />
              <input type="date" id="rem-date-inp" value="${tdy}" aria-label="Due date" />
              <input type="time" id="rem-time-inp" value="19:00" aria-label="Due time" />
              <select id="rem-list-sel" aria-label="Study list">
                ${lists.map((l) => `<option value="${l.id}" ${activeCatId === l.id ? "selected" : ""}>${l.icon} ${escapeHtml(l.label)}</option>`).join("")}
              </select>
              <select id="rem-repeat-sel" aria-label="Repeat cadence">
                <option value="none">${hi ? "कोई दोहराव नहीं" : "No Repeat"}</option>
                <option value="daily">${hi ? "रोज़ाना" : "Daily"}</option>
                <option value="weekdays">${hi ? "सप्ताह के दिन" : "Weekdays"}</option>
                <option value="weekly">${hi ? "साप्ताहिक" : "Weekly"}</option>
              </select>
            </div>
            <div class="rem-preset-row">
              <select id="rem-pri-sel" class="rem-preset-chip" style="padding:4px 8px;" aria-label="Priority">
                <option value="">${hi ? "प्राथमिकता: सामान्य" : "Priority: Normal"}</option>
                <option value="medium">${hi ? "!! मध्यम" : "!! Medium"}</option>
                <option value="high">${hi ? "!!! उच्च" : "!!! High"}</option>
              </select>
              <select id="rem-act-sel" class="rem-preset-chip" style="padding:4px 8px;" aria-label="Linked portal action">
                <option value="">${hi ? "लिंक क्रिया: कोई नहीं" : "Shortcut: None"}</option>
                <option value="mock">${hi ? "▶ मॉक टेस्ट" : "▶ Start Mock"}</option>
                <option value="mistakes">${hi ? "📓 गलतियाँ" : "📓 Mistake Notebook"}</option>
                <option value="flashcards">${hi ? "🃏 फ़्लैशकार्ड" : "🃏 Flashcards"}</option>
                <option value="typing">${hi ? "⌨ टाइपिंग लैब" : "⌨ Typing Lab"}</option>
                <option value="weak">${hi ? "🎯 कमज़ोर क्विज़" : "🎯 Weak Quiz"}</option>
              </select>
              ${presets.map((p, idx) => `<button type="button" class="rem-preset-chip" data-rem-preset="${idx}">${escapeHtml(p.label)}</button>`).join("")}
            </div>
          </form>

          <div class="rem-items-list">${itemsHtml}</div>
        </div>
      </div>
    `;

    el.querySelectorAll("[data-rem-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        remViewFilter = btn.dataset.remFilter;
        playSfx("tap");
        renderReminders();
      });
    });
    const srch = document.getElementById("rem-search-inp");
    if (srch) {
      srch.addEventListener("input", () => {
        remSearch = srch.value;
        const caret = srch.selectionStart;
        renderReminders();
        const nextInp = document.getElementById("rem-search-inp");
        if (nextInp) {
          nextInp.focus();
          try { if (typeof caret === "number") nextInp.setSelectionRange(caret, caret); } catch (_) {}
        }
      });
    }
    const clrDone = document.getElementById("rem-clear-done-btn");
    if (clrDone) {
      clrDone.addEventListener("click", () => {
        reminders = reminders.filter((r) => !r.completed);
        saveRemindersState();
        playSfx("tap");
        renderReminders();
      });
    }
    const addForm = document.getElementById("rem-add-form");
    if (addForm) {
      addForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const title = (document.getElementById("rem-title-inp").value || "").trim();
        if (!title) return;
        const newRem = {
          id: "rem_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
          title,
          notes: (document.getElementById("rem-notes-inp").value || "").trim(),
          listId: document.getElementById("rem-list-sel").value || "mocks",
          dueDate: document.getElementById("rem-date-inp").value || "",
          dueTime: document.getElementById("rem-time-inp").value || "",
          priority: document.getElementById("rem-pri-sel").value || "",
          repeat: document.getElementById("rem-repeat-sel").value || "none",
          flagged: remViewFilter === "flagged",
          completed: false,
          completedAt: "",
          notifiedAt: "",
          action: document.getElementById("rem-act-sel").value || "",
          createdAt: new Date().toISOString(),
        };
        reminders.unshift(newRem);
        if (remViewFilter === "completed") remViewFilter = "all";
        saveRemindersState();
        playSfx("chime");
        toast(hi ? "रिमाइंडर जोड़ा गया!" : "Reminder added!");
        renderReminders();
      });
    }
    el.querySelectorAll("[data-rem-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = presets[Number(btn.dataset.remPreset)];
        if (!p) return;
        reminders.unshift({
          id: "rem_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
          title: p.title,
          notes: "",
          listId: p.listId,
          dueDate: p.dueDate,
          dueTime: p.dueTime,
          priority: p.priority,
          repeat: p.repeat,
          flagged: false,
          completed: false,
          completedAt: "",
          notifiedAt: "",
          action: p.action,
          createdAt: new Date().toISOString(),
        });
        saveRemindersState();
        playSfx("chime");
        toast(hi ? "क्विक रिमाइंडर जोड़ा गया!" : "Preset reminder added!");
        renderReminders();
      });
    });
    el.querySelectorAll("[data-rem-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = reminders.find((r) => r.id === btn.dataset.remToggle);
        if (!item) return;
        item.completed = !item.completed;
        item.completedAt = item.completed ? new Date().toISOString() : "";
        if (item.completed && item.repeat && item.repeat !== "none") {
          const nextDate = nextRecurringDate(item.dueDate || tdy, item.repeat);
          if (nextDate) {
            reminders.unshift(Object.assign({}, item, {
              id: "rem_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
              dueDate: nextDate,
              completed: false,
              completedAt: "",
              notifiedAt: "",
              createdAt: new Date().toISOString(),
            }));
            toast(hi ? `पूर्ण! अगला रिमाइंडर ${nextDate} के लिए सेट।` : `Completed! Next scheduled for ${nextDate}.`);
          }
        }
        playSfx(item.completed ? "chime" : "tap");
        saveRemindersState();
        renderReminders();
      });
    });
    el.querySelectorAll("[data-rem-flag]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = reminders.find((r) => r.id === btn.dataset.remFlag);
        if (!item) return;
        item.flagged = !item.flagged;
        playSfx("tap");
        saveRemindersState();
        renderReminders();
      });
    });
    el.querySelectorAll("[data-rem-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        reminders = reminders.filter((r) => r.id !== btn.dataset.remDel);
        playSfx("tap");
        saveRemindersState();
        renderReminders();
      });
    });
    el.querySelectorAll("[data-rem-act]").forEach((btn) => {
      btn.addEventListener("click", () => runReminderAction(btn.dataset.remAct));
    });
    bindBackBarEvents(el);
  }

  // ─── PYQ BLUEPRINT ───
  function renderBlueprint() {
    const el = document.getElementById("view-blueprint");
    const hi = settings.lang === "hi";
    const activeMeta = getActiveExamMeta();
    const examMocks = getFilteredExamMocks();
    if (!examMocks.length) {
      el.innerHTML = `
        ${renderBackBarHtml(hi ? (activeMeta.hi + " • ब्लूप्रिंट") : (activeMeta.name + " • Blueprint"))}
        <div class="page-head">
          <div>
            <h1>⚖️ ${escapeHtml(hi ? activeMeta.hi : activeMeta.name)} — ${hi ? "परीक्षा ब्लूप्रिंट" : "Exam Blueprint"}</h1>
            <p>${hi ? "चयनित परीक्षा के लिए अभी कोई मॉक या ब्लूप्रिंट अपलोड नहीं किया गया है।" : `No syllabus blueprint or mocks have been uploaded for ${activeMeta.name} yet.`}</p>
          </div>
        </div>
        <div class="empty-state">
          <h3>${hi ? `${activeMeta.hi}: ब्लूप्रिंट जल्द उपलब्ध होगा` : `${activeMeta.name} Blueprint Pending`}</h3>
          <p>${hi ? "दूसरी परीक्षा देखने के लिए नीचे 'परीक्षा बदलें' पर टैप करें।" : "Only blueprint details for your selected target exam appear here. Switch exams anytime."}</p>
          <button type="button" class="btn btn-primary btn-sm" id="bp-switch-exam">${hi ? "परीक्षा बदलें" : "Change Target Exam"}</button>
        </div>
      `;
      const bpBtn = document.getElementById("bp-switch-exam");
      if (bpBtn) bpBtn.addEventListener("click", openExamsModal);
      bindBackBarEvents(el);
      return;
    }
    el.innerHTML = `
      ${renderBackBarHtml(hi ? "MPHC परीक्षा ब्लूप्रिंट" : "MPHC Exam Blueprint")}
      <div class="page-head">
        <div>
          <h1>⚖️ ${hi ? "MPHC जिला कोर्ट AG-3 / स्टेनो परीक्षा ब्लूप्रिंट" : "MPHC District Court AG-3 / Steno Exam Blueprint"}</h1>
          <p>${hi ? "पिछले वर्षों के प्रश्नपत्रों (PYQ) के आधार पर प्रारंभिक CBT पैटर्न और उच्च-उपज विषय।" : "PYQ-calibrated Prelims CBT structure, marking scheme, and high-yield topics for MPHC District Court Prelims."}</p>
        </div>
      </div>

      <div class="kpi-strip">
        <div class="kpi-card"><div class="kpi-label">${hi ? "कुल प्रश्न" : "Total MCQs"}</div><div class="kpi-val primary">100</div><div class="kpi-sub">${hi ? "वस्तुनिष्ठ CBT" : "Objective CBT"}</div></div>
        <div class="kpi-card"><div class="kpi-label">${hi ? "समय" : "Duration"}</div><div class="kpi-val">120m</div><div class="kpi-sub">${hi ? "2 घंटे" : "2 Hours"}</div></div>
        <div class="kpi-card"><div class="kpi-label">${hi ? "नेगेटिव मार्किंग" : "Negative Marking"}</div><div class="kpi-val success">0</div><div class="kpi-sub">${hi ? "कोई कटौती नहीं" : "No penalty"}</div></div>
        <div class="kpi-card"><div class="kpi-label">${hi ? "प्रकृति" : "Stage 1 Nature"}</div><div class="kpi-val review">${hi ? "क्वालिफाइंग" : "Screening"}</div><div class="kpi-sub">${hi ? "स्किल टेस्ट से पहले" : "Before Skill Test"}</div></div>
        <div class="kpi-card"><div class="kpi-label">${hi ? "भाषा" : "Medium"}</div><div class="kpi-val">EN | हिं</div><div class="kpi-sub">${hi ? "द्विभाषी" : "Bilingual"}</div></div>
        <div class="kpi-card"><div class="kpi-label">${hi ? "स्टेज 2" : "Stage 2"}</div><div class="kpi-val">Skill</div><div class="kpi-sub">${hi ? "शॉर्टहैंड / टाइपिंग" : "Steno / Typing"}</div></div>
      </div>

      <div class="panel" style="border-left:4px solid var(--primary);">
        <strong>${hi ? "महत्वपूर्ण नोट:" : "Important Stage Note:"}</strong>
        <span style="font-size:0.86rem;color:var(--text-muted);">
          ${hi
            ? "प्रारंभिक परीक्षा (Prelims CBT) केवल 100 बहुविकल्पीय प्रश्नों की स्क्रीनिंग परीक्षा है (सभी मॉक 20×5 अनुभाग में हैं; कुछ आधिकारिक सूचनाओं में 30 GK / 10 Hindi भी आता है)। हिंदी/अंग्रेज़ी शॉर्टहैंड व कंप्यूटर टाइपिंग (जैसे रेमिंगटन गेल) अगले चरण यानी Skill Test में होती है।"
            : "Prelims CBT is strictly a 100-MCQ screening test (all mocks follow 20×5 balanced sections; note some MPHC cycles shift to 30 GK / 10 Hindi). Shorthand dictation & Hindi/English typing (e.g., Remington Gail) are evaluated in Stage 2 (Skill Test) after qualifying Prelims."}
        </span>
      </div>

      <div class="bp-grid">
        <div class="bp-card"><h3>1. ${escapeHtml(secName(0, false))}</h3><ul>
          <li>${hi ? "म.प्र. उच्च न्यायालय (स्थापना 1956, खंडपीठ 1968, धारा 51)" : "MP High Court Act, Benches (Jabalpur / Indore / Gwalior)"}</li>
          <li>${hi ? "म.प्र. भूगोल, नदियाँ, राष्ट्रीय उद्यान, जनगणना 2011, पुरस्कार" : "MP Geography, Rivers, Parks, Census 2011, Awards"}</li>
          <li>${hi ? "संविधान (अनु. 214–235, संशोधन, मौलिक अधिकार, न्यायपालिका)" : "Indian Polity & Judiciary (Art. 214–235, Amendments)"}</li>
          <li>${hi ? "सामान्य विज्ञान, इतिहास एवं समसामयिकी" : "General Science, Modern History & Current Affairs"}</li>
        </ul></div>
        <div class="bp-card"><h3>2. ${escapeHtml(secName(1, false))}</h3><ul>
          <li>${hi ? "प्रतिशत, लाभ-हानि, छूट, साधारण/चक्रवृद्धि ब्याज" : "Percentage, Profit & Loss, Discount, SI & CI"}</li>
          <li>${hi ? "अनुपात, औसत, समय-कार्य, रेलगाड़ी, नाव-धारा, क्षेत्रमिति" : "Ratio, Average, Time & Work, Trains, Boats, Mensuration"}</li>
          <li>${hi ? "LCM/HCF, संख्या पद्धति, आयु, BODMAS" : "LCM/HCF, Number System, Ages, Simplification"}</li>
          <li>${hi ? "श्रृंखला, कोडिंग-डिकोडिंग, रक्त संबंध, घड़ी, कैलेंडर, न्यायवाक्य" : "Series, Coding, Blood Relations, Clock, Calendar, Syllogism"}</li>
        </ul></div>
        <div class="bp-card"><h3>3. ${escapeHtml(secName(2, false))}</h3><ul>
          <li>${hi ? "संधि, समास, उपसर्ग, प्रत्यय, कारक" : "Sandhi, Samas, Upsarg, Pratyay, Karak"}</li>
          <li>${hi ? "विलोम, पर्यायवाची, तत्सम-तद्भव, शुद्ध वर्तनी" : "Vilom, Paryayvachi, Tatsam-Tadbhav, Shudh Vartani"}</li>
          <li>${hi ? "मुहावरे, लोकोक्तियाँ, वाक्यांश के लिए एक शब्द" : "Muhavare, Lokoktiyan, One-word substitutions"}</li>
          <li>${hi ? "रस, छंद, अलंकार एवं प्रमुख हिंदी साहित्यकार" : "Ras, Chhand, Alankar & Classic Hindi Literature"}</li>
        </ul></div>
        <div class="bp-card"><h3>4. ${escapeHtml(secName(3, false))}</h3><ul>
          <li>${hi ? "Fixed Prepositions, Subject-Verb Concord, Articles" : "Fixed Prepositions, Subject-Verb Concord, Articles"}</li>
          <li>${hi ? "Active/Passive Voice, Direct/Indirect Narration" : "Active/Passive Voice, Direct/Indirect Narration"}</li>
          <li>${hi ? "Synonyms, Antonyms, Idioms & One-Word" : "Synonyms, Antonyms, Idioms & Legal Vocabulary"}</li>
          <li>${hi ? "Spelling Traps & Error Spotting" : "Spelling Traps & Error Spotting"}</li>
        </ul></div>
        <div class="bp-card"><h3>5. ${escapeHtml(secName(4, false))}</h3><ul>
          <li>${hi ? "MS Word, MS Excel, PowerPoint शॉर्टकट व सूत्र" : "MS Word, MS Excel & PowerPoint Shortcuts & Formulas"}</li>
          <li>${hi ? "CPU, मेमोरी पदानुक्रम, इनपुट/आउटपुट, स्टोरेज" : "CPU, Memory Hierarchy, I/O Devices & Storage"}</li>
          <li>${hi ? "OSI लेयर, नेटवर्किंग, प्रोटोकॉल (HTTP/SMTP/IMAP)" : "OSI Layers, Networking & Protocols (HTTP/SMTP/IMAP)"}</li>
          <li>${hi ? "साइबर सुरक्षा, नंबर सिस्टम (बाइनरी), पूर्ण रूप" : "Cyber Security, Binary/Hex, OS & Full Forms"}</li>
        </ul></div>
      </div>
    `;
  }

  // ─── Settings Modal ───
  function renderThemeSwatches() {
    const box = document.getElementById("settings-theme-swatches");
    if (!box) return;
    box.innerHTML = THEMES.map((th) => `
      <button type="button" class="theme-swatch ${settings.theme === th.id ? "active" : ""}" data-theme-pick="${th.id}">
        <span class="swatch-dots">${th.dots.map((c) => `<i style="background:${c}"></i>`).join("")}</span>
        <span>${th.icon} ${escapeHtml(settings.lang === "hi" ? th.hi : th.en)}</span>
      </button>
    `).join("");
    box.querySelectorAll("[data-theme-pick]").forEach((btn) => {
      btn.addEventListener("click", () => {
        settings.theme = btn.dataset.themePick;
        saveJson(STORE.settings, settings);
        applyTheme(settings.theme);
      });
    });
  }
  function openSettingsModal() {
    closeBuddyPanel();
    document.getElementById("set-name").value = settings.candidateName;
    document.getElementById("set-roll").value = settings.candidateId;
    document.getElementById("set-theme").value = settings.theme;
    document.getElementById("set-lang").value = settings.lang;
    document.getElementById("set-marking").value = settings.marking;
    document.getElementById("set-exam-date").value = settings.examDate;
    document.getElementById("set-traps").checked = !!settings.traps;
    const mEl = document.getElementById("set-motion");
    if (mEl) mEl.checked = settings.motion !== false;
    const sEl = document.getElementById("set-sound");
    if (sEl) sEl.checked = settings.sound !== false;
    const acEl = document.getElementById("set-anticopy");
    if (acEl) acEl.checked = settings.antiCopy !== false;
    const sbU = document.getElementById("set-sb-url");
    if (sbU) sbU.value = settings.sbUrl || "";
    const sbK = document.getElementById("set-sb-key");
    if (sbK) sbK.value = settings.sbKey || "";
    const bvEl = document.getElementById("set-buddy-voice");
    if (bvEl) bvEl.checked = settings.buddyVoice !== false;
    const bcEl = document.getElementById("set-buddy-coach");
    if (bcEl) bcEl.checked = settings.buddyCoach !== false;
    const blEl = document.getElementById("set-buddy-lang");
    if (blEl) blEl.value = settings.buddyLang || "auto";
    document.getElementById("set-webhook-on").checked = !!settings.webhookEnabled;
    document.getElementById("set-webhook-url").value = settings.webhookUrl || "";
    renderThemeSwatches();
    document.getElementById("settings-modal").classList.remove("hidden");
  }
  function saveSettingsFromModal() {
    settings.candidateName = document.getElementById("set-name").value.trim() || "Candidate";
    settings.candidateId = document.getElementById("set-roll").value.trim() || "MPHC-2027-0001";
    if (activeUser) {
      activeUser.name = settings.candidateName;
      activeUser.rollId = settings.candidateId;
      const idx = accounts.findIndex((a) => a.id === activeUser.id);
      if (idx >= 0) { accounts[idx] = activeUser; saveJson(STORE.accounts, accounts); }
    }
    settings.theme = document.getElementById("set-theme").value;
    settings.lang = document.getElementById("set-lang").value;
    settings.marking = document.getElementById("set-marking").value;
    settings.examDate = document.getElementById("set-exam-date").value || "2027-01-15";
    settings.traps = document.getElementById("set-traps").checked;
    const mEl = document.getElementById("set-motion");
    if (mEl) settings.motion = mEl.checked;
    const sEl = document.getElementById("set-sound");
    if (sEl) settings.sound = sEl.checked;
    const acEl = document.getElementById("set-anticopy");
    if (acEl) settings.antiCopy = acEl.checked;
    const sbU = document.getElementById("set-sb-url");
    if (sbU) settings.sbUrl = sbU.value.trim();
    const sbK = document.getElementById("set-sb-key");
    if (sbK) settings.sbKey = sbK.value.trim();
    const bvEl = document.getElementById("set-buddy-voice");
    if (bvEl) settings.buddyVoice = bvEl.checked;
    const bcEl = document.getElementById("set-buddy-coach");
    if (bcEl) settings.buddyCoach = bcEl.checked;
    const blEl = document.getElementById("set-buddy-lang");
    if (blEl) settings.buddyLang = blEl.value || "auto";
    settings.webhookEnabled = document.getElementById("set-webhook-on").checked;
    settings.webhookUrl = document.getElementById("set-webhook-url").value.trim();
    saveJson(STORE.settings, settings);
    applyTheme(settings.theme);
    applyAvatarArt(settings.avatar);
    applyMotion(settings.motion);
    updateSoundBtn();
    applyLanguage(settings.lang);
    document.getElementById("settings-modal").classList.add("hidden");
    toast(settings.lang === "hi" ? "सेटिंग्स सेव की गईं" : "Settings saved!");
  }

  // ─── Global Event Wiring ───
  function initEvents() {
    document.getElementById("brand-home").addEventListener("click", () => showView("home"));
    const gbBtn = document.getElementById("global-back-btn");
    if (gbBtn) gbBtn.addEventListener("click", () => navigateBack());
    window.addEventListener("popstate", () => {
      if (canGoBack() || OPEN_MODAL_ORDER.some((id) => {
        const m = document.getElementById(id);
        return m && !m.classList.contains("hidden");
      })) {
        navigateBack();
      }
    });
    document.querySelectorAll(".nav-pill[data-view], .mbn-btn[data-view]").forEach((btn) => {
      btn.addEventListener("click", () => showView(btn.dataset.view));
    });
    // Password show/hide toggles on login/register forms
    document.querySelectorAll("[data-toggle-pw]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const inp = document.getElementById(btn.dataset.togglePw);
        if (!inp) return;
        const show = inp.type === "password";
        inp.type = show ? "text" : "password";
        btn.textContent = show ? "🙈" : "👁";
        btn.setAttribute("aria-label", show ? "Hide password" : "Show password");
      });
    });
    // Shortcuts modal opener
    const scOpen = document.getElementById("shortcuts-open-btn");
    if (scOpen) scOpen.addEventListener("click", () => {
      closeBuddyPanel();
      const m = document.getElementById("shortcuts-modal");
      if (m) m.classList.remove("hidden");
    });
    // Collapsible ambient puppy / buddy toggle
    const widPref = (() => { try { return localStorage.getItem("mphc_widgets_mode") || "full"; } catch (_) { return "full"; } })();
    document.documentElement.setAttribute("data-widgets", widPref);
    const pupTog = document.getElementById("puppy-toggle-btn");
    if (pupTog) {
      pupTog.textContent = widPref === "min" ? "+" : "−";
      pupTog.addEventListener("click", () => {
        const next = document.documentElement.getAttribute("data-widgets") === "min" ? "full" : "min";
        document.documentElement.setAttribute("data-widgets", next);
        pupTog.textContent = next === "min" ? "+" : "−";
        try { localStorage.setItem("mphc_widgets_mode", next); } catch (_) {}
      });
    }
    // Online/Offline sync status listener
    window.addEventListener("offline", () => setSyncStatus("offline", "Offline"));
    window.addEventListener("online", () => setSyncStatus(sbSession && activeUser && activeUser.isCloud ? "synced" : "local"));
    // Strict mode tab-switch alert
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && activeExam && !activeExam.paused && activeExam.sess.strict) {
        tabSwitchCount++;
        const b = document.getElementById("strict-tab-badge");
        if (b) b.textContent = `🔒 ${tabSwitchCount} ${settings.lang === "hi" ? "स्विच" : "switches"}`;
        toast(settings.lang === "hi" ? `चेतावनी: परीक्षा के दौरान टैब बदला गया (${tabSwitchCount})` : `Proctor warning: tab switch detected (${tabSwitchCount})`, 3500);
        if (typeof buddyReact === "function") buddyReact("tab_switch", { force: true });
      }
    });
    document.querySelectorAll(".segmented button[data-lang]").forEach((btn) => {
      btn.addEventListener("click", () => applyLanguage(btn.dataset.lang));
    });
    ["theme-select", "exam-theme-select"].forEach((id) => {
      document.getElementById(id).addEventListener("change", (e) => {
        settings.theme = e.target.value;
        saveJson(STORE.settings, settings);
        applyTheme(settings.theme);
      });
    });

    document.getElementById("open-settings-btn").addEventListener("click", openSettingsModal);
    const exBtn = document.getElementById("open-exams-btn");
    if (exBtn) exBtn.addEventListener("click", openExamsModal);
    const exInp = document.getElementById("exams-search-input");
    if (exInp) exInp.addEventListener("input", (e) => { examModalSearch = e.target.value; renderExamsModal(); });
    document.getElementById("save-settings-btn").addEventListener("click", saveSettingsFromModal);
    const chipBtn = document.getElementById("candidate-chip-btn");
    if (chipBtn) chipBtn.addEventListener("click", openIdCardModal);
    const idPrint = document.getElementById("idcard-print-btn");
    if (idPrint) idPrint.addEventListener("click", () => window.print());
    const idSignOut = document.getElementById("idcard-signout-btn");
    if (idSignOut) idSignOut.addEventListener("click", signOutUser);
    document.querySelectorAll("[data-auth-tab]").forEach((btn) => {
      btn.addEventListener("click", () => { playSfx("tap"); switchAuthTab(btn.dataset.authTab); });
    });
    document.querySelectorAll("[data-avatar-pick]").forEach((btn) => {
      btn.addEventListener("click", () => {
        playSfx("tap");
        applyAvatarArt(btn.dataset.avatarPick);
        saveJson(STORE.settings, settings);
      });
    });
    const siForm = document.getElementById("auth-signin-form");
    if (siForm) {
      let siBusy = false;
      siForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (siBusy) return;
        const hi = settings.lang === "hi";
        clearAuthBanners();
        const email = document.getElementById("auth-email").value.trim().toLowerCase();
        const rawUser = document.getElementById("auth-username").value.trim().toLowerCase().replace(/^@/, "");
        const pass = document.getElementById("auth-pass").value;
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          setAuthBanner("auth-error", "auth-error-actions", "err", hi ? "कृपया सही ईमेल आईडी लिखें।" : "Please enter a valid Email ID.");
          return;
        }
        if (rawUser && !/^[a-z0-9_.-]{2,24}$/.test(rawUser)) {
          setAuthBanner("auth-error", "auth-error-actions", "err", hi ? "यूज़रनेम 2–24 अक्षरों का हो (या इसे खाली छोड़ दें)।" : "Username must be 2–24 chars (letters, digits, _, ., -) — or leave it blank.");
          return;
        }
        const typedUser = rawUser || deriveUsernameFromEmail(email);
        const submitBtn = document.getElementById("auth-signin-submit");
        const prevLabel = submitBtn ? submitBtn.textContent : "";
        siBusy = true;
        if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = hi ? "लॉगिन हो रहा है…" : "Signing in…"; }
        try {
          if (sbConfig() && navigator.onLine !== false) {
            try {
              const authData = await sbAuthSignIn(email, pass);
              saveSbSession({ access_token: authData.access_token, refresh_token: authData.refresh_token, user: authData.user });
              const uid = authData.user.id;
              let prof = await sbFetchProfile(uid);
              const fallbackRoll = `MPHC-2027-${1000 + Math.floor(Math.random() * 8999)}`;
              const fallbackName = (authData.user.user_metadata && authData.user.user_metadata.full_name) || typedUser;
              if (!prof) {
                await sbUpsertProfile(uid, fallbackName, typedUser, email, fallbackRoll);
                prof = { id: uid, full_name: fallbackName, username: typedUser, email, roll_id: fallbackRoll };
              } else if (rawUser && prof.username !== rawUser) {
                prof.username = rawUser;
                sbUpsertProfile(uid, prof.full_name, rawUser, email, prof.roll_id).catch(() => {});
              }
              const plan = await sbFetchPlan(uid);
              const acc = {
                id: uid,
                name: prof.full_name || fallbackName,
                username: prof.username || typedUser,
                email,
                rollId: prof.roll_id || fallbackRoll,
                plan,
                isCloud: true,
                createdAt: authData.user.created_at || new Date().toISOString(),
              };
              const existingIdx = accounts.findIndex((a) => a.id === uid || (a.email || "").toLowerCase() === email);
              if (existingIdx >= 0) accounts[existingIdx] = Object.assign({}, accounts[existingIdx], acc);
              else accounts.push(acc);
              saveJson(STORE.accounts, accounts);
              finishSignIn(acc, false);
              sbPullCloudUser(uid);
              return;
            } catch (cloudErr) {
              const msg = String(cloudErr.message || "");
              const code = String(cloudErr.code || "");
              const isRate = cloudErr.status === 429 || /rate limit|too many/i.test(msg + " " + code);
              const isUnconfirmed = code === "email_not_confirmed" || /confirm/i.test(msg);
              const isInvalid = code === "invalid_credentials" || /invalid login|invalid email or password/i.test(msg);
              if (isUnconfirmed) {
                setAuthBanner(
                  "auth-error",
                  "auth-error-actions",
                  "info",
                  hi
                    ? "आपका ईमेल अभी सत्यापित (confirm) नहीं हुआ है — आप चाहें तो अभी तुरंत लोकल मोड में प्रवेश कर सकते हैं।"
                    : "Email verification is still pending on this account. You can jump straight into full practice right now.",
                  {
                    label: hi ? "अभी तुरंत पोर्टल खोलें →" : "Enter Portal Immediately →",
                    onClick: () => enterLocalAccess({
                      name: typedUser,
                      username: typedUser,
                      email,
                      pass,
                      notice: hi ? "लोकल मोड में स्वागत है — सभी 10 मॉक खुले हैं!" : "Welcome! All 10 mocks are unlocked on this device.",
                    }),
                  }
                );
                return;
              }
              if (isRate) {
                await enterLocalAccess({
                  name: typedUser,
                  username: typedUser,
                  email,
                  pass,
                  notice: hi ? "क्लाउड सीमा पूर्ण होने पर लोकल मोड में तुरंत प्रवेश मिल गया!" : "Signed in immediately via local mode while cloud auth cools down.",
                });
                return;
              }
              if (isInvalid) {
                const localAcc = accounts.find((a) => (a.email || "").toLowerCase() === email && !a.isCloud && a.passHash);
                if (localAcc) {
                  const computed = await hashPassword(pass, localAcc.salt || "v2");
                  if (computed === localAcc.passHash) {
                    finishSignIn(localAcc, false);
                    return;
                  }
                }
                setAuthBanner(
                  "auth-error",
                  "auth-error-actions",
                  "info",
                  hi
                    ? "पासवर्ड मेल नहीं खाया — या यह नया Gmail अभी पंजीकृत नहीं है।"
                    : "Password didn't match — or this Gmail isn't registered yet.",
                  {
                    label: hi ? "इस Gmail से नया खाता बनाएँ →" : "Create Account with this Gmail →",
                    onClick: () => {
                      switchAuthTab("register");
                      const rE = document.getElementById("reg-email");
                      const rU = document.getElementById("reg-username");
                      const rP = document.getElementById("reg-pass");
                      const rP2 = document.getElementById("reg-pass2");
                      const rN = document.getElementById("reg-name");
                      if (rE) rE.value = email;
                      if (rU) rU.value = typedUser;
                      if (rP) rP.value = pass;
                      if (rP2) rP2.value = pass;
                      if (rN) rN.focus();
                    },
                  }
                );
                return;
              }
              if (!/failed to fetch|network/i.test(msg)) {
                setAuthBanner("auth-error", "auth-error-actions", "err", msg);
                return;
              }
            }
          }
          const acc = accounts.find((a) => (a.email || "").toLowerCase() === email);
          if (!acc) {
            switchAuthTab("register");
            document.getElementById("reg-email").value = email;
            document.getElementById("reg-username").value = typedUser;
            document.getElementById("reg-pass").value = pass;
            document.getElementById("reg-pass2").value = pass;
            setAuthBanner(
              "reg-error",
              "reg-error-actions",
              "info",
              hi
                ? "यह ईमेल नया है — बस अपना नाम भरें और खाता तुरंत खुल जाएगा!"
                : "New email detected — enter your full name below to open your account."
            );
            document.getElementById("reg-name").focus();
            return;
          }
          const computed = await hashPassword(pass, acc.salt || "v2");
          if (computed !== acc.passHash) {
            setAuthBanner("auth-error", "auth-error-actions", "err", hi ? "पासवर्ड गलत है। कृपया पुनः प्रयास करें।" : "Incorrect password. Please try again.");
            return;
          }
          if (rawUser && acc.username !== rawUser && !accounts.some((x) => x.id !== acc.id && x.username === rawUser)) {
            acc.username = rawUser;
          }
          finishSignIn(acc, false);
        } finally {
          siBusy = false;
          if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = prevLabel || (hi ? "लॉगिन करें व पोर्टल खोलें →" : "Sign In & Unlock Portal →"); }
        }
      });
    }
    const rgForm = document.getElementById("auth-register-form");
    if (rgForm) {
      let rgBusy = false;
      rgForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (rgBusy) return;
        const hi = settings.lang === "hi";
        clearAuthBanners();
        const name = document.getElementById("reg-name").value.trim();
        const username = document.getElementById("reg-username").value.trim().toLowerCase().replace(/^@/, "");
        const email = document.getElementById("reg-email").value.trim().toLowerCase();
        const pass = document.getElementById("reg-pass").value;
        const pass2 = document.getElementById("reg-pass2").value;
        if (!name || name.length < 2) {
          setAuthBanner("reg-error", "reg-error-actions", "err", hi ? "कृपया अपना पूरा नाम लिखें।" : "Please enter your full name.");
          return;
        }
        if (!/^[a-z0-9_.-]{3,24}$/.test(username)) {
          setAuthBanner("reg-error", "reg-error-actions", "err", hi ? "यूज़रनेम 3–24 अक्षरों का हो (केवल अंग्रेज़ी अक्षर, अंक, _, ., -)।" : "Username must be 3–24 chars (letters, digits, _, ., - only).");
          return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          setAuthBanner("reg-error", "reg-error-actions", "err", hi ? "कृपया सही ईमेल आईडी लिखें।" : "Please enter a valid email address.");
          return;
        }
        if (pass.length < 6) {
          setAuthBanner("reg-error", "reg-error-actions", "err", hi ? "पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।" : "Password must be at least 6 characters.");
          return;
        }
        if (pass !== pass2) {
          setAuthBanner("reg-error", "reg-error-actions", "err", hi ? "दोनों पासवर्ड मेल नहीं खा रहे हैं।" : "Passwords do not match.");
          return;
        }
        const termsChk = document.getElementById("reg-terms");
        if (termsChk && !termsChk.checked) {
          setAuthBanner("reg-error", "reg-error-actions", "err", hi ? "कृपया आगे बढ़ने से पहले नियम एवं शर्तें स्वीकार करें।" : "Please accept the Terms & Single-User License to continue.");
          return;
        }
        const submitBtn = document.getElementById("auth-reg-submit");
        const prevLabel = submitBtn ? submitBtn.textContent : "";
        rgBusy = true;
        if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = hi ? "खाता बन रहा है…" : "Creating account…"; }
        try {
          const rollNum = String(1000 + Math.floor(Math.random() * 8999));
          const rollId = `MPHC-2027-${rollNum}`;
          if (sbConfig() && navigator.onLine !== false) {
            try {
              const data = await sbAuthSignUp(email, pass, name, username);
              if (data.access_token && data.user) {
                saveSbSession({ access_token: data.access_token, refresh_token: data.refresh_token, user: data.user });
                await sbUpsertProfile(data.user.id, name, username, email, rollId);
                const acc = { id: data.user.id, name, username, email, rollId, plan: "free", isCloud: true, createdAt: new Date().toISOString() };
                const idx = accounts.findIndex((a) => a.id === acc.id || (a.email || "").toLowerCase() === email);
                if (idx >= 0) accounts[idx] = Object.assign({}, accounts[idx], acc);
                else accounts.push(acc);
                saveJson(STORE.accounts, accounts);
                finishSignIn(acc, true);
                return;
              }
              // Email confirmation is still enabled in Supabase project settings — let candidate enter immediately via local mode too
              setAuthBanner(
                "reg-error",
                "reg-error-actions",
                "ok",
                hi
                  ? "📩 खाता बन गया! ईमेल लिंक की प्रतीक्षा किए बिना आप अभी तुरंत प्रवेश कर सकते हैं।"
                  : "📩 Account created! You can confirm later or jump straight in right now.",
                {
                  label: hi ? "अभी तुरंत पोर्टल खोलें →" : "Enter Portal Now →",
                  onClick: () => enterLocalAccess({
                    name,
                    username,
                    email,
                    pass,
                    notice: hi ? `स्वागत है, ${username}! अभी लोकल मोड में सभी मॉक उपलब्ध हैं।` : `Welcome, ${username}! Full access is unlocked right away.`,
                  }),
                }
              );
              return;
            } catch (cloudErr) {
              const msg = String(cloudErr.message || "");
              const code = String(cloudErr.code || "");
              const isRateLimit = cloudErr.status === 429 || code === "over_email_send_rate_limit" || /rate limit|too many|security purposes/i.test(msg + " " + code);
              const isExists = code === "user_already_exists" || /already registered|already exists/i.test(msg);
              if (isRateLimit) {
                await enterLocalAccess({
                  name,
                  username,
                  email,
                  pass,
                  notice: hi
                    ? `स्वागत है, ${username}! तुरंत प्रवेश मिल गया (क्लाउड ईमेल सीमा पूरी होने पर लोकल खाता सक्रिय)।`
                    : `Welcome, ${username}! Instant access enabled while cloud signup emails reset.`,
                });
                return;
              }
              if (isExists) {
                setAuthBanner(
                  "reg-error",
                  "reg-error-actions",
                  "info",
                  hi ? "यह ईमेल पहले से पंजीकृत है — कृपया लॉगिन टैब चुनें।" : "That Gmail is already registered — sign in directly.",
                  {
                    label: hi ? "लॉगिन टैब खोलें →" : "Switch to Sign In →",
                    onClick: () => {
                      switchAuthTab("signin");
                      const se = document.getElementById("auth-email");
                      const su = document.getElementById("auth-username");
                      const sp = document.getElementById("auth-pass");
                      if (se) se.value = email;
                      if (su) su.value = username;
                      if (sp) sp.value = pass;
                    },
                  }
                );
                return;
              }
              if (!/failed to fetch|network/i.test(msg)) {
                setAuthBanner("reg-error", "reg-error-actions", "err", msg);
                return;
              }
            }
          }
          if (accounts.some((a) => (a.email || "").toLowerCase() === email)) {
            setAuthBanner("reg-error", "reg-error-actions", "err", hi ? "यह ईमेल आईडी पहले से पंजीकृत है — लॉगिन टैब चुनें।" : "That email is already registered — please sign in.");
            return;
          }
          if (accounts.some((a) => (a.username || "").toLowerCase() === username)) {
            setAuthBanner("reg-error", "reg-error-actions", "err", hi ? "यह यूज़रनेम पहले से लिया गया है — दूसरा चुनें।" : "That username is already taken — try another.");
            return;
          }
          await enterLocalAccess({ name, username, email, pass });
        } finally {
          rgBusy = false;
          if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = prevLabel || (hi ? "खाता बनाएँ व लॉगिन करें →" : "Create Account & Sign In →"); }
        }
      });
    }
    const cmdkBtn = document.getElementById("cmdk-open-btn");
    if (cmdkBtn) cmdkBtn.addEventListener("click", openCmdk);
    const cmdkInp = document.getElementById("cmdk-input");
    if (cmdkInp) cmdkInp.addEventListener("input", () => renderCmdkList(cmdkInp.value));
    const soundBtn = document.getElementById("sound-toggle-btn");
    if (soundBtn) {
      soundBtn.addEventListener("click", () => {
        settings.sound = settings.sound === false;
        saveJson(STORE.settings, settings);
        updateSoundBtn();
        if (settings.sound) playSfx("chime");
        toast(settings.sound ? (settings.lang === "hi" ? "साउंड चालू 🔊" : "Sound effects ON 🔊") : (settings.lang === "hi" ? "साउंड बंद 🔇" : "Sound muted 🔇"));
      });
    }
    if (typeof initBuddyConsole === "function") initBuddyConsole();

    let scrollParallaxRaf = 0;
    let lastScrollY = window.scrollY || 0;
    window.addEventListener("scroll", () => {
      const sy = window.scrollY || 0;
      lastScrollY = sy;
      if (!activeExam && !scrollParallaxRaf && typeof requestAnimationFrame === "function") {
        scrollParallaxRaf = requestAnimationFrame(() => {
          scrollParallaxRaf = 0;
          const syNow = window.scrollY || 0;
          const vh = window.innerHeight || 800;
          const bar = document.getElementById("scroll-progress");
          if (bar) {
            const docH = Math.max(1, document.documentElement.scrollHeight - vh);
            const pct = Math.min(100, Math.max(0, (syNow / docH) * 100));
            bar.style.width = pct.toFixed(1) + "%";
          }
          if (settings.motion !== false) {
            document.documentElement.style.setProperty("--scroll-shift-2", (syNow * 0.08).toFixed(1) + "px");
            document.querySelectorAll("#portal-shell .reveal-on-scroll:not(.is-visible)").forEach((el) => {
              const r = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
              if (r && r.top < vh - 12) {
                el.classList.add("is-visible");
                if (el.classList.contains("section-heading-row")) el.classList.add("heading-swept");
              }
            });
          }
        });
      }
    }, { passive: true });
    let ptrMoveRaf = 0;
    let pendingPtrEvent = null;
    document.addEventListener("pointermove", (e) => {
      fxPointer.x = e.clientX;
      fxPointer.y = e.clientY;
      if (activeExam || settings.motion === false) return;
      pendingPtrEvent = e;
      if (ptrMoveRaf || typeof requestAnimationFrame !== "function") return;
      ptrMoveRaf = requestAnimationFrame(() => {
        ptrMoveRaf = 0;
        const ev = pendingPtrEvent;
        if (!ev) return;
        const tiltEl = ev.target && ev.target.closest ? ev.target.closest("[data-tilt3d]") : null;
        if (tiltEl) {
          const r = tiltEl.getBoundingClientRect();
          const nx = (ev.clientX - r.left) / Math.max(1, r.width) - 0.5;
          const ny = (ev.clientY - r.top) / Math.max(1, r.height) - 0.5;
          const isLogin = tiltEl.classList && tiltEl.classList.contains("login-card");
          const ampX = isLogin ? 1.8 : 6.0;
          const ampY = isLogin ? 2.2 : 8.0;
          tiltEl.style.setProperty("--hx", (((ev.clientX - r.left) / Math.max(1, r.width)) * 100).toFixed(0) + "%");
          tiltEl.style.setProperty("--hy", (((ev.clientY - r.top) / Math.max(1, r.height)) * 100).toFixed(0) + "%");
          tiltEl.style.transform = `perspective(1100px) rotateX(${(-ny * ampX).toFixed(2)}deg) rotateY(${(nx * ampY).toFixed(2)}deg) translateY(${isLogin ? -1 : -2}px)`;
        }
        const card = ev.target && ev.target.closest ? ev.target.closest(".spotlight-card") : null;
        if (!card) return;
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", (ev.clientX - rect.left).toFixed(0) + "px");
        card.style.setProperty("--my", (ev.clientY - rect.top).toFixed(0) + "px");
      });
    }, { passive: true });
    document.addEventListener("pointerout", (e) => {
      const tiltEl = e.target && e.target.closest ? e.target.closest("[data-tilt3d]") : null;
      if (tiltEl && (!e.relatedTarget || !tiltEl.contains(e.relatedTarget))) {
        tiltEl.style.transform = "";
      }
    }, { passive: true });
    window.addEventListener("resize", () => {
      if (window.__MPHC_FX_RESIZE__) window.__MPHC_FX_RESIZE__();
      syncNavGlideBar();
      syncStickyOffsets();
      const sd = document.getElementById("scratchpad-drawer");
      if (sd && !sd.classList.contains("hidden")) sizeScratchCanvas();
    });
    // Unlock AudioContext on first gesture + crisp tactile tap sound + ink ripple & sparkle burst
    document.addEventListener("pointerdown", (e) => {
      ensureAudioCtx();
      const tapHit = e.target && e.target.closest ? e.target.closest(".btn, .nav-pill, .mbn-btn, .mock-row, .level-track-card, .sec-drill-card, .qotd-opt, .lts-pill, .sec-filter-tab, .login-tab, .avatar-pick-btn, .bp-chip, .bp-style-chip, .opt-btn, .pal-btn") : null;
      if (tapHit && !tapHit.disabled && settings.sound !== false) {
        playSfx("tap");
      }
      if (settings.motion === false) return;
      const hit = e.target && e.target.closest ? e.target.closest(".btn, .mock-row, .level-track-card, .sec-drill-card, .qotd-opt, .amb-btn, .lts-pill") : null;
      if (hit) spawnRipple(hit, e.clientX, e.clientY);
      if (!activeExam && e.target && !e.target.closest("input, select, textarea, .modal-box")) {
        burstFxAt(e.clientX, e.clientY);
      }
    }, { passive: true });
    // Smooth hand-guided touch swipe between portal views, modal sheets & mobile palette drawer
    const VIEW_ORDER = ["home", "mistakes", "reminders", "analytics", "tools", "blueprint"];
    const pMain = document.querySelector("#portal-shell .portal-main");
    if (pMain) {
      let dragStartX = null, dragStartY = null, dragDx = 0, dragActive = false, dragEl = null;
      const SKIP_SWIPE = "input, select, textarea, canvas, button, a, .live-theme-strip, .section-tabs, .table-wrap, .charts-grid, .portal-nav, .modal-box, .buddy-panel, .scratch-drawer, .exam-shell";
      pMain.addEventListener("touchstart", (e) => {
        if (activeExam || settings.motion === false || !e.touches || e.touches.length !== 1) return;
        if (e.target && e.target.closest && e.target.closest(SKIP_SWIPE)) return;
        if (OPEN_MODAL_ORDER.some((id) => { const m = document.getElementById(id); return m && !m.classList.contains("hidden"); })) return;
        const idx = VIEW_ORDER.indexOf(currentView);
        if (idx < 0) return;
        dragStartX = e.touches[0].clientX;
        dragStartY = e.touches[0].clientY;
        dragDx = 0;
        dragActive = false;
        dragEl = document.getElementById("view-" + currentView);
      }, { passive: true });
      pMain.addEventListener("touchmove", (e) => {
        if (dragStartX === null || !dragEl || !e.touches || e.touches.length !== 1) return;
        const dx = e.touches[0].clientX - dragStartX;
        const dy = e.touches[0].clientY - dragStartY;
        if (!dragActive) {
          if (Math.abs(dy) > Math.abs(dx) * 1.1 && Math.abs(dy) > 10) { dragStartX = null; return; }
          if (Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy) * 1.4) {
            dragActive = true;
            dragEl.classList.add("is-hand-dragging");
          }
        }
        if (dragActive) {
          const idx = VIEW_ORDER.indexOf(currentView);
          const atEdge = (dx > 0 && idx === 0) || (dx < 0 && idx === VIEW_ORDER.length - 1);
          dragDx = atEdge ? dx * 0.22 : Math.max(-110, Math.min(110, dx * 0.52));
          dragEl.style.transform = `translate3d(${dragDx.toFixed(1)}px, 0, 0)`;
          dragEl.style.opacity = String(Math.max(0.84, 1 - Math.abs(dragDx) / 420));
        }
      }, { passive: true });
      const settleMainDrag = () => {
        if (dragEl) {
          dragEl.classList.remove("is-hand-dragging");
          dragEl.style.transform = "";
          dragEl.style.opacity = "";
        }
        if (dragActive) {
          const idx = VIEW_ORDER.indexOf(currentView);
          if (dragDx < -42 && idx >= 0 && idx < VIEW_ORDER.length - 1) showView(VIEW_ORDER[idx + 1]);
          else if (dragDx > 42 && idx > 0) showView(VIEW_ORDER[idx - 1]);
        }
        dragStartX = null; dragStartY = null; dragDx = 0; dragActive = false; dragEl = null;
      };
      pMain.addEventListener("touchend", settleMainDrag, { passive: true });
      pMain.addEventListener("touchcancel", settleMainDrag, { passive: true });
    }
    const palCard = document.getElementById("exam-palette-card");
    if (palCard) {
      let px0 = null, py0 = null, pdx = 0;
      palCard.addEventListener("touchstart", (e) => {
        if (!activeExam || !palCard.classList.contains("open") || !e.touches || e.touches.length !== 1) return;
        px0 = e.touches[0].clientX; py0 = e.touches[0].clientY; pdx = 0;
      }, { passive: true });
      palCard.addEventListener("touchmove", (e) => {
        if (px0 === null || !e.touches || e.touches.length !== 1) return;
        const dx = e.touches[0].clientX - px0;
        const dy = e.touches[0].clientY - py0;
        if (dx > 12 && Math.abs(dx) > Math.abs(dy) * 1.3) {
          pdx = dx;
          palCard.classList.add("is-hand-dragging");
          palCard.style.transform = `translate3d(${pdx.toFixed(1)}px, 0, 0)`;
        }
      }, { passive: true });
      const settlePal = () => {
        palCard.classList.remove("is-hand-dragging");
        palCard.style.transform = "";
        if (pdx > 75) closeMobilePalette();
        px0 = null; py0 = null; pdx = 0;
      };
      palCard.addEventListener("touchend", settlePal, { passive: true });
      palCard.addEventListener("touchcancel", settlePal, { passive: true });
    }
    document.querySelectorAll(".modal-box").forEach((box) => {
      const head = box.querySelector ? box.querySelector(".modal-head") : null;
      if (!head) return;
      let my0 = null, mdy = 0;
      head.addEventListener("touchstart", (e) => {
        if (!e.touches || e.touches.length !== 1 || window.innerWidth > 760) return;
        my0 = e.touches[0].clientY; mdy = 0;
      }, { passive: true });
      head.addEventListener("touchmove", (e) => {
        if (my0 === null || !e.touches || e.touches.length !== 1) return;
        const dy = e.touches[0].clientY - my0;
        if (dy > 8) {
          mdy = dy;
          box.classList.add("is-hand-dragging");
          box.style.transform = `translate3d(0, ${Math.min(180, dy * 0.72).toFixed(1)}px, 0)`;
        }
      }, { passive: true });
      const settleModal = () => {
        box.classList.remove("is-hand-dragging");
        box.style.transform = "";
        if (mdy > 90) closeTopOpenModal();
        my0 = null; mdy = 0;
      };
      head.addEventListener("touchend", settleModal, { passive: true });
      head.addEventListener("touchcancel", settleModal, { passive: true });
    });

    // Tablet touch-swipe Left/Right inside Exam CBT question stage
    let swipeX = null, swipeY = null;
    const qStage = document.getElementById("exam-question-stage");
    if (qStage) {
      qStage.addEventListener("touchstart", (e) => {
        if (!activeExam || activeExam.paused || !e.touches || !e.touches[0]) return;
        swipeX = e.touches[0].clientX;
        swipeY = e.touches[0].clientY;
      }, { passive: true });
      qStage.addEventListener("touchend", (e) => {
        if (swipeX === null || !activeExam || activeExam.paused || !e.changedTouches || !e.changedTouches[0]) return;
        const dx = e.changedTouches[0].clientX - swipeX;
        const dy = e.changedTouches[0].clientY - swipeY;
        swipeX = null; swipeY = null;
        if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          if (dx < 0) goToQuestion(activeExam.sess.currentIdx + 1);
          else goToQuestion(activeExam.sess.currentIdx - 1);
        }
      }, { passive: true });
    }
    const gSsc = document.getElementById("gate-ssc");
    if (gSsc) gSsc.addEventListener("change", () => {
      document.getElementById("gate-mark").textContent = gSsc.checked ? "+1 / −0.25" : "+1 / 0";
    });
    const gEnter = document.getElementById("gate-enter-btn");
    if (gEnter) gEnter.addEventListener("click", () => {
      const id = pendingGateMockId;
      if (!id) return;
      settings.traps = !!document.getElementById("gate-traps").checked;
      settings.marking = document.getElementById("gate-ssc").checked ? "ssc" : "mphc";
      const gCoach = document.getElementById("gate-coach");
      if (gCoach) settings.buddyCoach = !!gCoach.checked;
      saveJson(STORE.settings, settings);
      const wantFs = !!document.getElementById("gate-fs").checked;
      const gStrict = document.getElementById("gate-strict");
      strictModeFlag = !!(gStrict && gStrict.checked);
      document.getElementById("exam-gate-modal").classList.add("hidden");
      if (wantFs) { try { document.documentElement.requestFullscreen(); } catch (_) {} }
      playSfx("tap");
      launchMock(id, false);
    });
    document.getElementById("backup-export-btn").addEventListener("click", () => {
      const backup = { exportedAt: new Date().toISOString(), settings, history, mistakes, bookmarks, targetScores, sessions, reminders };
      downloadFile("mockpulse-portal-backup.json", JSON.stringify(backup, null, 2), "application/json");
    });
    document.getElementById("backup-import-input").addEventListener("change", async (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      try {
        const data = JSON.parse(await f.text());
        if (data.settings) { settings = Object.assign({}, DEFAULT_SETTINGS, data.settings); saveJson(STORE.settings, settings); }
        if (Array.isArray(data.history)) { history = data.history; saveJson(STORE.history, history); }
        if (Array.isArray(data.mistakes)) { mistakes = data.mistakes; saveJson(STORE.mistakes, mistakes); }
        if (data.bookmarks && typeof data.bookmarks === "object") { bookmarks = data.bookmarks; saveJson(STORE.bookmarks, bookmarks); }
        if (Array.isArray(data.targetScores) && data.targetScores.length === 5) { targetScores = data.targetScores; saveJson(STORE.targets, targetScores); }
        if (data.sessions && typeof data.sessions === "object") { sessions = data.sessions; saveJson(STORE.sessions, sessions); }
        if (Array.isArray(data.reminders)) { reminders = data.reminders; saveJson(STORE.reminders, reminders); }
        applyTheme(settings.theme);
        applyLanguage(settings.lang);
        toast("Backup restored!");
        document.getElementById("settings-modal").classList.add("hidden");
      } catch (err) {
        toast("Invalid backup JSON: " + err.message, 4000);
      }
    });

    // Modals (close buttons + safe backdrop click dismiss)
    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.closeModal === "confirm-modal") confirmCallback = null;
        document.getElementById(btn.dataset.closeModal).classList.add("hidden");
      });
    });
    document.querySelectorAll(".modal-overlay").forEach((ov) => {
      ov.addEventListener("click", (e) => {
        if (e.target !== ov) return;
        if (ov.id === "confirm-modal") confirmCallback = null;
        ov.classList.add("hidden");
      });
    });
    document.getElementById("confirm-ok-btn").addEventListener("click", () => {
      document.getElementById("confirm-modal").classList.add("hidden");
      if (typeof confirmCallback === "function") {
        const fn = confirmCallback; confirmCallback = null; fn();
      }
    });

    // Exam controls
    document.getElementById("exam-exit-btn").addEventListener("click", exitExamToHub);
    document.getElementById("exam-pause-btn").addEventListener("click", togglePause);
    document.getElementById("resume-exam-btn").addEventListener("click", togglePause);
    const pBackBtn = document.getElementById("pause-back-btn");
    if (pBackBtn) pBackBtn.addEventListener("click", exitExamToHub);
    document.getElementById("exam-marking-btn").addEventListener("click", () => {
      if (!activeExam) return;
      activeExam.sess.marking = activeExam.sess.marking === "ssc" ? "mphc" : "ssc";
      renderExamHeader(); renderExamQuestion(); persistActiveSession();
    });
    document.getElementById("exam-traps-btn").addEventListener("click", () => {
      if (!activeExam) return;
      activeExam.sess.traps = !activeExam.sess.traps;
      renderExamHeader(); renderExamQuestion(); persistActiveSession();
    });
    const ebBtn = document.getElementById("exam-buddy-toggle-btn");
    if (ebBtn) ebBtn.addEventListener("click", () => {
      if (!activeExam) return;
      activeExam.sess.coach = activeExam.sess.coach === false;
      settings.buddyCoach = activeExam.sess.coach;
      saveJson(STORE.settings, settings);
      renderExamHeader();
      if (typeof syncBuddyUi === "function") syncBuddyUi();
      playSfx("tap");
      toast(activeExam.sess.coach
        ? (settings.lang === "hi" ? "⏱ स्टडी कोच समय अलर्ट चालू (नो स्पॉइलर)" : "⏱ Study Coach Pacing Alerts ON (spoiler-free)")
        : (settings.lang === "hi" ? "🤫 स्ट्रिक्ट साइलेंट मोड" : "🤫 Strict Silent Mode ON"));
    });
    document.getElementById("exam-font-btn").addEventListener("click", () => {
      const order = ["sm", "md", "lg"];
      const next = order[(order.indexOf(settings.fontScale || "md") + 1) % order.length];
      settings.fontScale = next;
      saveJson(STORE.settings, settings);
      applyFontScale(next);
    });
    const zenBtn = document.getElementById("exam-zen-btn");
    if (zenBtn) zenBtn.addEventListener("click", () => {
      document.getElementById("exam-shell").classList.toggle("zen-mode");
      playSfx("tap");
    });
    const btBtn = document.getElementById("back-top-btn");
    if (btBtn) {
      btBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
      window.addEventListener("scroll", () => {
        if (activeExam) { btBtn.classList.add("hidden"); return; }
        btBtn.classList.toggle("hidden", window.scrollY < 420);
      }, { passive: true });
    }
    document.getElementById("exam-fs-btn").addEventListener("click", () => {
      try {
        if (!document.fullscreenElement) document.documentElement.requestFullscreen();
        else document.exitFullscreen();
      } catch (_) {}
    });
    document.getElementById("mobile-pal-open").addEventListener("click", openMobilePalette);
    document.getElementById("mobile-pal-close").addEventListener("click", closeMobilePalette);
    document.getElementById("palette-backdrop").addEventListener("click", closeMobilePalette);

    document.getElementById("dock-prev").addEventListener("click", () => activeExam && goToQuestion(activeExam.sess.currentIdx - 1));
    document.getElementById("dock-clear").addEventListener("click", clearOption);
    document.getElementById("dock-mark").addEventListener("click", markAndNext);
    document.getElementById("dock-next").addEventListener("click", () => {
      if (!activeExam) return;
      if (activeExam.sess.currentIdx < activeExam.questions.length - 1) goToQuestion(activeExam.sess.currentIdx + 1);
      else promptSubmitExam();
    });
    document.getElementById("dock-submit").addEventListener("click", promptSubmitExam);

    // Keyboard shortcuts
    document.addEventListener("keydown", (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k" && !activeExam) {
        e.preventDefault();
        openCmdk();
        return;
      }
      if (e.key === "Escape") {
        if (buddyPanelOpen) { closeBuddyPanel(); return; }
        if (closeTopOpenModal()) return;
        const sd = document.getElementById("scratchpad-drawer");
        if (sd) sd.classList.add("hidden");
        closeMobilePalette();
        return;
      }
      const tagAny = (e.target && e.target.tagName) || "";
      if (e.key === "?" && tagAny !== "INPUT" && tagAny !== "TEXTAREA" && tagAny !== "SELECT") {
        e.preventDefault();
        const kbm = document.getElementById("shortcuts-modal");
        if (kbm) kbm.classList.toggle("hidden");
        return;
      }
      if (!activeExam) return;
      const tag = (e.target && e.target.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      const k = e.key.toLowerCase();
      if (k === "p") { e.preventDefault(); togglePause(); return; }
      if (activeExam.paused) return;
      if (["1", "2", "3", "4"].includes(k)) { e.preventDefault(); selectOption(Number(k) - 1); }
      else if (["a", "b", "c", "d"].includes(k)) { e.preventDefault(); selectOption("abcd".indexOf(k)); }
      else if (e.key === "ArrowRight") { e.preventDefault(); goToQuestion(activeExam.sess.currentIdx + 1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); goToQuestion(activeExam.sess.currentIdx - 1); }
      else if (k === "m") { e.preventDefault(); markAndNext(); }
      else if (k === "b") {
        e.preventDefault();
        const curQ = activeExam.questions[activeExam.sess.currentIdx];
        if (curQ) { const now = toggleBookmark(curQ); playSfx(now ? "chime" : "tap"); renderExamQuestion(); }
      }
      else if (k === "l") { e.preventDefault(); applyLanguage(settings.lang === "en" ? "hi" : "en"); }
      else if (k === "t") { e.preventDefault(); activeExam.sess.traps = !activeExam.sess.traps; renderExamHeader(); renderExamQuestion(); }
      else if (k === "s") { e.preventDefault(); toggleScratchpad(); }
      else if (k === "z") { e.preventDefault(); document.getElementById("exam-shell").classList.toggle("zen-mode"); }
    });
  }

  // ─── v12: WEAK-TOPIC AUTO-QUIZ, FLASHCARDS, TYPING LAB, SCRATCHPAD, PNG SCORECARD & PWA ───
  let labTab = "flashcards"; // flashcards | typing
  let fcCat = "all";
  let fcIdx = 0;
  let fcFlipped = false;
  let fcKnown = loadJson("mphc_portal_fc_known_v1", {});
  let typingLang = "en";
  let typingDurSec = 120;
  let typingPassageIdx = 0;
  let typingStartedAt = null;
  let typingTimerHandle = null;
  let typingFinished = false;
  let typingBestWpm = loadJson("mphc_portal_typing_best_v1", { en: 0, hi: 0 });
  let deferredInstallPrompt = null;

  const FLASHCARDS = [
    { id: "mp1", cat: "MP GK", frontEn: "Principal Seat & Benches of MP High Court?", frontHi: "म.प्र. उच्च न्यायालय की मुख्य पीठ व खंडपीठ?", backEn: "Principal Seat: Jabalpur (1956) • Benches: Indore & Gwalior (1968).", backHi: "मुख्य पीठ: जबलपुर (1956) • खंडपीठ: इंदौर व ग्वालियर (1968)।" },
    { id: "mp2", cat: "MP GK", frontEn: "First Chief Justice of MP High Court?", frontHi: "म.प्र. उच्च न्यायालय के प्रथम मुख्य न्यायाधीश?", backEn: "Justice M. Hidayatullah (later CJI & Acting President of India).", backHi: "न्यायमूर्ति एम. हिदायतुल्लाह (बाद में CJI व कार्यवाहक राष्ट्रपति)।" },
    { id: "mp3", cat: "MP GK", frontEn: "Security Paper Mill vs Bank Note Press?", frontHi: "सिक्योरिटी पेपर मिल बनाम बैंक नोट प्रेस?", backEn: "Paper Mill: Narmadapuram • Bank Note Press: Dewas • Newsprint: Nepanagar.", backHi: "पेपर मिल: नर्मदापुरम • बैंक नोट प्रेस: देवास • अखबारी कागज़: नेपानगर।" },
    { id: "mp4", cat: "MP GK", frontEn: "MP's 3 UNESCO World Heritage Sites?", frontHi: "म.प्र. के 3 यूनेस्को विश्व धरोहर स्थल?", backEn: "Khajuraho (1986), Sanchi Stupa (1989), Bhimbetka Caves (2003).", backHi: "खजुराहो (1986), साँची स्तूप (1989), भीमबेटका गुफाएँ (2003)।" },
    { id: "mp5", cat: "MP GK", frontEn: "Narmada & Tapti origins?", frontHi: "नर्मदा और ताप्ती के उद्गम स्थल?", backEn: "Narmada: Amarkantak (Anuppur) • Tapti: Multai (Betul). Both flow West!", backHi: "नर्मदा: अमरकंटक (अनूपपुर) • ताप्ती: मुलताई (बैतूल)। दोनों पश्चिमगामी!" },
    { id: "mp6", cat: "MP GK", frontEn: "State Bird, Tree & Sport of MP?", frontHi: "म.प्र. का राजकीय पक्षी, वृक्ष एवं खेल?", backEn: "Bird: Dudhraj (Paradise Flycatcher) • Tree: Banyan • Sport: Mallakhamb.", backHi: "पक्षी: दूधराज • वृक्ष: बरगद • खेल: मलखंभ।" },
    { id: "lm1", cat: "Legal Maxims", frontEn: "Res Judicata", frontHi: "Res Judicata (पूर्व न्याय)", backEn: "A matter already finally decided by a competent court cannot be re-litigated.", backHi: "सक्षम न्यायालय द्वारा निर्णित मामला पुनः विचारित नहीं हो सकता (CPC Sec 11)।" },
    { id: "lm2", cat: "Legal Maxims", frontEn: "Audi Alteram Partem", frontHi: "Audi Alteram Partem", backEn: "'Hear the other side' — core rule of Natural Justice.", backHi: "'दूसरे पक्ष को भी सुनें' — नैसर्गिक न्याय का मूल सिद्धांत।" },
    { id: "lm3", cat: "Legal Maxims", frontEn: "Stare Decisis", frontHi: "Stare Decisis", backEn: "Stand by decided precedents (binding ratio of higher courts, Art. 141).", backHi: "पूर्व निर्णयों (नज़ीर) का पालन करना — अनु. 141 से संबंधित।" },
    { id: "lm4", cat: "Legal Maxims", frontEn: "Ultra Vires", frontHi: "Ultra Vires", backEn: "Beyond the lawful powers or authority granted by law/constitution.", backHi: "विधि या संविधान द्वारा प्रदत्त अधिकार क्षेत्र से बाहर।" },
    { id: "lm5", cat: "Legal Maxims", frontEn: "Caveat Emptor", frontHi: "Caveat Emptor", backEn: "'Let the buyer beware' — buyer must inspect quality before purchasing.", backHi: "'क्रेता सावधान रहे' — क्रय से पूर्व गुणवत्ता जाँचना खरीदार की ज़िम्मेदारी।" },
    { id: "lm6", cat: "Legal Maxims", frontEn: "Amicus Curiae", frontHi: "Amicus Curiae", backEn: "'Friend of the court' — impartial advisor assisting the court in a case.", backHi: "'न्यायालय मित्र' — किसी मामले में कोर्ट की सहायता करने वाला निष्पक्ष विशेषज्ञ।" },
    { id: "hi1", cat: "Hindi", frontEn: "उच्च न्यायालय vs उच्चतम न्यायालय — 'अभिलेख न्यायालय' अनुच्छेद?", frontHi: "'अभिलेख न्यायालय' (Court of Record) अनुच्छेद?", backEn: "SC = Article 129 • High Court = Article 215.", backHi: "उच्चतम न्यायालय = अनु. 129 • उच्च न्यायालय = अनु. 215।" },
    { id: "hi2", cat: "Hindi", frontEn: "शुद्ध वर्तनी: कवियित्री / कवयित्री?", frontHi: "शुद्ध वर्तनी चुनें: कवियित्री या कवयित्री?", backEn: "शुद्ध: कवयित्री • उज्ज्वल • ज्योत्स्ना • आशीर्वाद • शृंगार", backHi: "कवयित्री (क-व-यि-त्री), उज्ज्वल (दो आधे ज), आशीर्वाद ('व' पर रेफ़)।" },
    { id: "hi3", cat: "Hindi", frontEn: "उपमा बनाम रूपक अलंकार?", frontHi: "उपमा व रूपक अलंकार में अंतर?", backEn: "उपमा में सा/सी/सम/सरिस जैसे वाचक शब्द होते हैं; रूपक में सीधा आरोप (जैसे: मुख चंद्र है)।", backHi: "उपमा = तुलना ('सा/सम'); रूपक = अभेद आरोप ('चरण-कमल')।" },
    { id: "hi4", cat: "Hindi", frontEn: "निः + चल = ? (संधि भेद)", frontHi: "निः + चल में कौन-सी संधि है?", backEn: "निश्चल — विसर्ग संधि (निः + च/छ/श → निश्)।", backHi: "विसर्ग संधि: निः + चल = निश्चल; दुः + शासन = दुःशासन।" },
    { id: "hi5", cat: "Hindi", frontEn: "तत्सम-तद्भव: अक्षि, घृत, कर्पूर?", frontHi: "तद्भव बताएँ: अक्षि, घृत, कर्पूर?", backEn: "अक्षि → आँख • घृत → घी • कर्पूर → कपूर।", backHi: "तत्सम (संस्कृतनिष्ठ) → तद्भव (बदला रूप): आँख, घी, कपूर।" },
    { id: "hi6", cat: "Hindi", frontEn: "Affidavit, Summons, Stay Order — हिंदी शब्द?", frontHi: "Affidavit, Summons, Stay Order का हिंदी रूप?", backEn: "शपथ-पत्र (Affidavit) • समन/आह्वान-पत्र (Summons) • स्थगन आदेश (Stay Order)।", backHi: "आधिकारिक विधिक शब्दावली — परीक्षा में बार-बार पूछी जाती है।" },
    { id: "en1", cat: "English", frontEn: "At sixes and sevens", frontHi: "Idiom: At sixes and sevens", backEn: "In a state of total disorder or confusion.", backHi: "पूरी तरह अव्यवस्थित या उलझन में।" },
    { id: "en2", cat: "English", frontEn: "Hardly had he arrived ___ the phone rang.", frontHi: "Hardly / Scarcely के साथ संयोजक?", backEn: "Hardly / Scarcely → WHEN • No sooner → THAN.", backHi: "Hardly/Scarcely के बाद WHEN और No sooner के बाद THAN आता है।" },
    { id: "en3", cat: "English", frontEn: "Affect vs Effect", frontHi: "Affect बनाम Effect?", backEn: "Affect = Verb (to influence) • Effect = Noun (result/outcome).", backHi: "Affect = क्रिया (प्रभावित करना) • Effect = संज्ञा (परिणाम/प्रभाव)।" },
    { id: "en4", cat: "English", frontEn: "One word: Killing of a king / brother / self?", frontHi: "राजा / भाई / स्वयं की हत्या?", backEn: "King: Regicide • Brother: Fratricide • Self: Suicide • Mother: Matricide.", backHi: "Regicide (राजहत्या), Fratricide (भ्रातृहत्या), Matricide (मातृहत्या)।" },
    { id: "en5", cat: "English", frontEn: "Abstain ___ vs Refrain ___ vs Prevent ___?", frontHi: "Abstain, Refrain, Prevent के साथ preposition?", backEn: "All take FROM + V-ing / noun (e.g., abstain from voting).", backHi: "तीनों के साथ 'from' लगता है।" },
    { id: "en6", cat: "English", frontEn: "Principal vs Principle", frontHi: "Principal बनाम Principle?", backEn: "Principal = Head of school / main sum • Principle = Moral rule / law.", backHi: "Principal = प्रधानाचार्य/मूलधन • Principle = सिद्धांत।" },
    { id: "cp1", cat: "Computer", frontEn: "IPv4 vs IPv6 bit length?", frontHi: "IPv4 और IPv6 कितने बिट के होते हैं?", backEn: "IPv4 = 32-bit (4 octets) • IPv6 = 128-bit (hexadecimal).", backHi: "IPv4 = 32 बिट • IPv6 = 128 बिट।" },
    { id: "cp2", cat: "Computer", frontEn: "SMTP vs IMAP vs POP3?", frontHi: "ईमेल प्रोटोकॉल: SMTP, IMAP, POP3?", backEn: "SMTP = Send mail (Port 25/587) • IMAP/POP3 = Receive mail.", backHi: "SMTP = भेजना • IMAP/POP3 = प्राप्त करना।" },
    { id: "cp3", cat: "Computer", frontEn: "F5 vs Shift+F5 in PowerPoint?", frontHi: "PowerPoint में F5 बनाम Shift+F5?", backEn: "F5 = Start slideshow from Slide 1 • Shift+F5 = From current slide.", backHi: "F5 = शुरुआत से • Shift+F5 = वर्तमान स्लाइड से।" },
    { id: "cp4", cat: "Computer", frontEn: "Excel: Relative A1 vs Absolute $A$1?", frontHi: "Excel में $A$1 का अर्थ?", backEn: "$ locks row & column so the reference stays fixed when copied.", backHi: "$ चिह्न सेल को फ़िक्स (लॉक) करता है (Absolute Reference)।" },
    { id: "cp5", cat: "Computer", frontEn: "Ctrl+Shift+Esc vs Win+L vs F7?", frontHi: "Ctrl+Shift+Esc, Win+L, F7 शॉर्टकट?", backEn: "Task Manager • Lock Screen • Spell & Grammar Check (MS Word).", backHi: "टास्क मैनेजर • स्क्रीन लॉक • स्पेलिंग जाँच।" },
    { id: "cp6", cat: "Computer", frontEn: "Phishing vs Vishing vs Smishing?", frontHi: "फ़िशिंग, विशिंग, स्मिशिंग में अंतर?", backEn: "Phishing = Email/Web • Vishing = Voice call • Smishing = SMS fraud.", backHi: "Phishing = ईमेल/लिंक • Vishing = कॉल • Smishing = SMS।" },
  ];

  const TYPING_PASSAGES = {
    en: [
      "The High Court of Madhya Pradesh is the apex judicial institution of the state with its principal seat at Jabalpur and permanent benches at Indore and Gwalior. Calm reading, accurate spelling, and steady rhythm matter far more than frantic rushing during district court typing and stenography skill examinations.",
      "Article 215 of the Constitution of India declares every High Court to be a Court of Record enjoying all powers to punish for contempt of itself. Consistent daily practice improves both keyboard muscle memory and proof-reading focus for administrative and clerical appointments across judicial establishments.",
      "Good time management inside a computer based examination hall begins with answering familiar questions cleanly and flagging doubtful items for calm review. Never leave easy marks behind, double check negative words like NOT and EXCEPT, and maintain proper posture while typing long legal dictation paragraphs.",
    ],
    hi: [
      "मध्य प्रदेश उच्च न्यायालय राज्य की सर्वोच्च न्यायिक संस्था है। इसकी मुख्य पीठ जबलपुर में स्थित है तथा इंदौर और ग्वालियर में इसकी दो स्थायी खंडपीठ कार्यरत हैं। नियमित अभ्यास से गति और शुद्धता दोनों में निरंतर सुधार होता है।",
      "न्यायालयीन परीक्षाओं में धैर्य, सटीक वर्तनी और एकाग्रता सफलता की प्रमुख कुंजी हैं। प्रतिदिन कम से कम पंद्रह मिनट शांत मन से टाइपिंग अभ्यास करने से अशुद्धियाँ कम होती हैं और आत्मविश्वास बढ़ता है।",
    ],
  };

  // ─── One-Click Quick 10 Lightning Sprint (10 mixed bilingual Qs • 10 min) ───
  async function launchQuick10Sprint() {
    const mocks = getFilteredExamMocks();
    if (!mocks.length) return toast(settings.lang === "hi" ? `${getActiveExamMeta().hi}: अभी कोई मॉक उपलब्ध नहीं` : `No mocks available yet for ${getActiveExamMeta().name}`);
    setLoading(true, settings.lang === "hi" ? "क्विक 10 स्प्रिंट तैयार हो रहा है…" : "Starting Quick 10 Sprint…");
    try {
      const buckets = [[], [], [], [], []];
      const seen = new Set();
      for (const m of mocks) {
        const payload = await loadMockPayload(m);
        for (const q of (payload.questions || [])) {
          const k = (q.en_q || "").trim().toLowerCase();
          if (seen.has(k)) continue;
          seen.add(k);
          if (q.sec >= 0 && q.sec < 5) buckets[q.sec].push(q);
        }
      }
      const rng = mulberry32(Math.floor(Math.random() * 2147483647) || 314);
      const picked = [];
      for (let s = 0; s < 5; s++) {
        shuffleInPlace(buckets[s], rng);
        picked.push(...buckets[s].slice(0, 2));
      }
      setLoading(false);
      launchDrill("Quick 10 Sprint (2 per Section)", "क्विक 10 स्प्रिंट", picked.slice(0, 10), null);
      if (activeExam) {
        activeExam.entry.durationMin = 10;
        activeExam.sess.timeLeft = 600;
        renderExamHeader();
      }
    } catch (err) {
      setLoading(false);
      toast("Error: " + err.message, 4000);
    }
  }

  // ─── Custom Test Builder ───
  function openCustomTestModal() {
    closeBuddyPanel();
    const m = document.getElementById("custom-test-modal");
    if (!m) return;
    const grid = document.getElementById("ct-sec-grid");
    if (grid) {
      grid.innerHTML = SECTIONS.map((s) =>
        `<label class="ct-sec-chip"><input type="checkbox" value="${s.id}" checked /><span>${escapeHtml(settings.lang === "hi" ? s.hi : s.en)}</span></label>`
      ).join("");
    }
    const mk = document.getElementById("ct-marking");
    if (mk) mk.value = settings.marking || "mphc";
    m.classList.remove("hidden");
  }
  async function launchCustomTestFromModal() {
    const count = Number((document.getElementById("ct-count") || {}).value || 20);
    const dur = Math.max(5, Math.min(120, Number((document.getElementById("ct-dur") || {}).value || 24)));
    const marking = (document.getElementById("ct-marking") || {}).value || "mphc";
    const secIds = Array.from(document.querySelectorAll("#ct-sec-grid input:checked")).map((i) => Number(i.value));
    if (!secIds.length) return toast(settings.lang === "hi" ? "कम से कम 1 अनुभाग चुनें।" : "Select at least 1 section.");
    document.getElementById("custom-test-modal").classList.add("hidden");
    let pool = [];
    if (customTestSrc === "mistakes") {
      pool = mistakes.filter((x) => !x.mastered && x.q && secIds.includes(x.q.sec)).map((x) => x.q);
    } else if (customTestSrc === "bookmarks") {
      pool = Object.values(bookmarks || {}).filter((b) => b && b.q && secIds.includes(b.q.sec)).map((b) => b.q);
    } else {
      const mocks = getFilteredExamMocks();
      if (!mocks.length) return toast(settings.lang === "hi" ? `${getActiveExamMeta().hi}: अभी कोई मॉक उपलब्ध नहीं` : `No mocks available yet for ${getActiveExamMeta().name}`);
      setLoading(true, settings.lang === "hi" ? "कस्टम टेस्ट तैयार हो रहा है…" : "Assembling custom test…");
      try {
        const seen = new Set();
        for (const entry of mocks) {
          const payload = await loadMockPayload(entry);
          for (const q of (payload.questions || [])) {
            const k = (q.en_q || "").trim().toLowerCase();
            if (!seen.has(k) && secIds.includes(q.sec)) { seen.add(k); pool.push(q); }
          }
        }
      } catch (err) {
        setLoading(false);
        return toast("Error: " + err.message, 4000);
      }
      setLoading(false);
    }
    if (!pool.length) return toast(settings.lang === "hi" ? "इस स्रोत में कोई प्रश्न नहीं मिला।" : "No questions found for this source & section filter.");
    const rng = mulberry32(Math.floor(Math.random() * 2147483647) || 777);
    shuffleInPlace(pool, rng);
    const chosen = pool.slice(0, count);
    const prevMarking = settings.marking;
    settings.marking = marking;
    launchDrill(`Custom Drill (${chosen.length} Qs)`, `कस्टम ड्रिल (${chosen.length} प्रश्न)`, chosen, null);
    if (activeExam) {
      activeExam.entry.durationMin = dur;
      activeExam.sess.timeLeft = dur * 60;
      activeExam.sess.marking = marking;
      renderExamHeader();
    }
    settings.marking = prevMarking;
  }

  async function launchWeakTopicQuiz() {
    const mocks = getFilteredExamMocks();
    if (!mocks.length) return toast(settings.lang === "hi" ? `${getActiveExamMeta().hi}: अभी कोई मॉक उपलब्ध नहीं` : `No mocks available yet for ${getActiveExamMeta().name}`);
    // Score each section's accuracy from candidate history (supports both secSummary & legacy secStats)
    const secTot = [0, 0, 0, 0, 0];
    const secOk = [0, 0, 0, 0, 0];
    for (const h of history) {
      const arr = Array.isArray(h.secSummary) ? h.secSummary : (Array.isArray(h.secStats) ? h.secStats : null);
      if (arr) {
        arr.forEach((st, idx) => {
          const sid = st && typeof st.id === "number" ? st.id : idx;
          if (sid >= 0 && sid < 5 && st) {
            secTot[sid] += (st.correct || 0) + (st.wrong || 0);
            secOk[sid] += st.correct || 0;
          }
        });
      }
    }
    const ranked = [0, 1, 2, 3, 4]
      .map((id) => ({ id, acc: secTot[id] > 0 ? secOk[id] / secTot[id] : 0.5 }))
      .sort((a, b) => a.acc - b.acc);
    // Weight 20 questions toward weakest 2–3 sections (or balanced 4 each if no history)
    const hasHist = secTot.some((n) => n > 0);
    const quotas = hasHist
      ? { [ranked[0].id]: 7, [ranked[1].id]: 5, [ranked[2].id]: 4, [ranked[3].id]: 2, [ranked[4].id]: 2 }
      : { 0: 4, 1: 4, 2: 4, 3: 4, 4: 4 };
    setLoading(true, settings.lang === "hi" ? "कमज़ोर विषय क्विज़ तैयार हो रहा है…" : "Building Weak-Topic Auto-Quiz…");
    try {
      const buckets = [[], [], [], [], []];
      const seen = new Set();
      for (const m of mocks) {
        const payload = await loadMockPayload(m);
        for (const q of (payload.questions || [])) {
          const key = (q.en_q || "").trim().toLowerCase();
          if (seen.has(key)) continue;
          seen.add(key);
          if (q.sec >= 0 && q.sec < 5) buckets[q.sec].push(q);
        }
      }
      const picked = [];
      const rng = mulberry32(Math.floor(Math.random() * 2147483647) || 919);
      for (let s = 0; s < 5; s++) {
        const arr = buckets[s];
        for (let i = arr.length - 1; i > 0; i--) {
          const j = Math.floor(rng() * (i + 1));
          const tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
        }
        picked.push(...arr.slice(0, quotas[s] || 0));
      }
      setLoading(false);
      const focusName = hasHist ? secName(ranked[0].id, true) : (settings.lang === "hi" ? "सभी विषय" : "Mixed");
      launchDrill(
        `Weak-Topic Auto-Quiz (Focus: ${focusName})`,
        `कमज़ोर विषय ऑटो-क्विज़ (फ़ोकस: ${focusName})`,
        picked.slice(0, 20),
        null
      );
    } catch (err) {
      setLoading(false);
      toast("Error: " + err.message, 4000);
    }
  }

  function renderToolsLab() {
    const el = document.getElementById("view-tools");
    if (!el) return;
    const hi = settings.lang === "hi";
    el.innerHTML = `
      ${renderBackBarHtml(hi ? "प्रैक्टिस लैब" : "Practice Lab")}
      <div class="page-head">
        <div>
          <h1>🧪 ${hi ? "प्रैक्टिस लैब — फ़्लैशकार्ड व टाइपिंग WPM" : "Practice Lab — Flashcards & Typing WPM"}</h1>
          <p>${hi ? "सभी परीक्षाओं के लिए 2-मिनट फ़्लैशकार्ड रिवीज़न और कंप्यूटर टाइपिंग व डिक्टेशन अभ्यास।" : "Fast spaced-repetition flashcards and typing speed, dictation & coding-key accuracy drills for all exams."}</p>
        </div>
      </div>
      <div class="lab-tabs">
        <button type="button" class="lab-tab ${labTab === "flashcards" ? "active" : ""}" data-lab-tab="flashcards">🃏 ${hi ? "फ़्लैशकार्ड डेक (30)" : "Flashcards Deck (30)"}</button>
        <button type="button" class="lab-tab ${labTab === "typing" ? "active" : ""}" data-lab-tab="typing">⌨ ${hi ? "टाइपिंग / WPM लैब" : "Typing / WPM Lab"}</button>
      </div>
      <div id="lab-body"></div>
    `;
    el.querySelectorAll("[data-lab-tab]").forEach((b) => {
      b.addEventListener("click", () => {
        if (typingTimerHandle) { clearInterval(typingTimerHandle); typingTimerHandle = null; }
        if (typeof stopDictation === "function") stopDictation();
        if (b.dataset.labTab !== labTab) pushNavSnapshot();
        labTab = b.dataset.labTab;
        syncBackButtons();
        playSfx("tap");
        renderToolsLab();
      });
    });
    bindBackBarEvents(el);
    if (labTab === "flashcards") renderFlashcardsPane();
    else renderTypingPane();
  }

  function rateFlashcard(cardId, rating) {
    // SM-2 lightweight spaced repetition
    const now = Date.now();
    const DAY = 86400000;
    const prev = srData[cardId] || { interval: 0, ease: 2.5, reps: 0, due: 0 };
    let { interval, ease, reps } = prev;
    let due = now;
    if (rating === "again") {
      reps = 0; interval = 0; ease = Math.max(1.3, ease - 0.2); due = now + 60000;
      delete fcKnown[cardId];
    } else if (rating === "hard") {
      reps = reps + 1; interval = Math.max(1, Math.round((interval || 1) * 1.2)); ease = Math.max(1.3, ease - 0.15); due = now + interval * DAY;
      fcKnown[cardId] = 1;
    } else if (rating === "good") {
      reps = reps + 1; interval = reps === 1 ? 1 : reps === 2 ? 3 : Math.round(interval * ease); due = now + interval * DAY;
      fcKnown[cardId] = 1;
    } else {
      reps = reps + 1; interval = reps === 1 ? 4 : Math.round(Math.max(interval, 2) * ease * 1.3); ease = Math.min(3.0, ease + 0.15); due = now + interval * DAY;
      fcKnown[cardId] = 1;
    }
    srData[cardId] = { interval, ease: Math.round(ease * 100) / 100, reps, due };
    saveJson("mphc_portal_fc_sr_v1", srData);
    saveJson("mphc_portal_fc_known_v1", fcKnown);
    markDailyGoal("fc");
    sbScheduleStateSync();
  }
  function isCardDue(c) {
    const rec = srData[c.id];
    if (!rec) return !fcKnown[c.id];
    return (rec.due || 0) <= Date.now();
  }
  function renderFlashcardsPane() {
    const body = document.getElementById("lab-body");
    if (!body) return;
    const hi = settings.lang === "hi";
    const cats = ["all", "due", "MP GK", "Legal Maxims", "Hindi", "English", "Computer"];
    const dueTotal = FLASHCARDS.filter(isCardDue).length;
    const deck = fcCat === "all"
      ? FLASHCARDS
      : fcCat === "due"
        ? FLASHCARDS.filter(isCardDue)
        : FLASHCARDS.filter((c) => c.cat === fcCat);
    if (!deck.length) {
      body.innerHTML = `<div class="fc-cats">
        ${cats.map((c) => `<button type="button" class="fc-cat-pill ${fcCat === c ? "active" : ""}" data-fc-cat="${escapeHtml(c)}">${c === "all" ? (hi ? "सभी (30)" : "All (30)") : c === "due" ? (hi ? `आज देय (${dueTotal})` : `Due (${dueTotal})`) : escapeHtml(c)}</button>`).join("")}
      </div>
      <div class="empty-state"><h3>🎉 ${hi ? "आज के सभी कार्ड पूर्ण!" : "All caught up for today!"}</h3><p>${hi ? "अन्य श्रेणी चुनें या सभी कार्ड दोहराएँ।" : "Switch to All cards to review ahead of schedule."}</p></div>`;
      body.querySelectorAll("[data-fc-cat]").forEach((b) => b.addEventListener("click", () => { fcCat = b.dataset.fcCat; fcIdx = 0; fcFlipped = false; renderFlashcardsPane(); }));
      return;
    }
    if (fcIdx >= deck.length) fcIdx = 0;
    if (fcIdx < 0) fcIdx = deck.length - 1;
    const card = deck[fcIdx];
    const rec = srData[card.id];
    const knownCount = FLASHCARDS.filter((c) => fcKnown[c.id]).length;
    const isKnown = !!fcKnown[card.id];
    body.innerHTML = `
      <div class="fc-cats">
        ${cats.map((c) => `<button type="button" class="fc-cat-pill ${fcCat === c ? "active" : ""}" data-fc-cat="${escapeHtml(c)}">${c === "all" ? (hi ? "सभी (30)" : "All (30)") : c === "due" ? (hi ? `⏰ आज देय (${dueTotal})` : `⏰ Due (${dueTotal})`) : escapeHtml(c)}</button>`).join("")}
        <span style="margin-left:auto;align-self:center;font-size:0.8rem;font-weight:700;color:var(--success);">✓ ${knownCount}/${FLASHCARDS.length} ${hi ? "पक्का" : "mastered"}</span>
      </div>
      <div class="fc-stage">
        <div class="fc-card ${fcFlipped ? "flipped" : ""}" id="fc-card-el" tabindex="0" role="button" aria-label="Tap to flip flashcard">
          <div class="fc-face fc-front">
            <div class="fc-face-top">
              <span class="badge badge-lvl2">${escapeHtml(card.cat)}</span>
              <span style="font-size:0.78rem;color:var(--text-soft);">${fcIdx + 1} / ${deck.length}${rec && rec.interval ? ` • ${rec.interval}d` : ""}</span>
            </div>
            <div>
              <div class="fc-main-text">${escapeHtml(hi ? card.frontHi : card.frontEn)}</div>
              <div class="fc-sub-text">${escapeHtml(hi ? card.frontEn : card.frontHi)}</div>
            </div>
            <div class="fc-hint">${hi ? "उत्तर देखने के लिए कार्ड टैप करें" : "Tap card to flip & reveal answer"}</div>
          </div>
          <div class="fc-face fc-back">
            <div class="fc-face-top">
              <span class="badge badge-lvl1">ANSWER</span>
              <span style="font-size:0.78rem;color:var(--text-soft);">${isKnown ? "✓ Scheduled" : "Review"}</span>
            </div>
            <div>
              <div class="fc-main-text" style="font-size:1.08rem;">${escapeHtml(hi ? card.backHi : card.backEn)}</div>
              <div class="fc-sub-text">${escapeHtml(hi ? card.backEn : card.backHi)}</div>
            </div>
            <div class="fc-hint">${hi ? "नीचे अपनी याददाश्त चुनें (Spaced Repetition)" : "Rate recall below to schedule next review"}</div>
          </div>
        </div>
      </div>
      <div class="sr-rate-row" role="group" aria-label="Spaced repetition rating">
        <button type="button" class="sr-btn again" data-sr-rate="again"><span>${hi ? "फिर से" : "Again"}</span><small>1 min</small></button>
        <button type="button" class="sr-btn hard" data-sr-rate="hard"><span>${hi ? "कठिन" : "Hard"}</span><small>1 day</small></button>
        <button type="button" class="sr-btn good" data-sr-rate="good"><span>${hi ? "अच्छा" : "Good"}</span><small>${rec && rec.reps >= 1 ? Math.max(3, Math.round((rec.interval || 1) * (rec.ease || 2.5))) + "d" : "1 day"}</small></button>
        <button type="button" class="sr-btn easy" data-sr-rate="easy"><span>${hi ? "आसान" : "Easy"}</span><small>${rec && rec.reps >= 1 ? Math.round(Math.max(rec.interval || 2, 2) * (rec.ease || 2.5) * 1.3) + "d" : "4 days"}</small></button>
      </div>
      <div class="fc-controls" style="margin-top:12px;">
        <button type="button" class="btn" id="fc-prev">← ${hi ? "पिछला" : "Prev"}</button>
        <button type="button" class="btn" id="fc-shuffle">🔀 ${hi ? "क्रम बदलें" : "Shuffle"}</button>
        <button type="button" class="btn" id="fc-next">${hi ? "अगला" : "Next"} →</button>
      </div>
    `;
    const flipEl = document.getElementById("fc-card-el");
    const doFlip = () => { fcFlipped = !fcFlipped; flipEl.classList.toggle("flipped", fcFlipped); playSfx("tap"); };
    flipEl.addEventListener("click", doFlip);
    flipEl.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); doFlip(); } });
    body.querySelectorAll("[data-fc-cat]").forEach((b) => b.addEventListener("click", () => {
      fcCat = b.dataset.fcCat; fcIdx = 0; fcFlipped = false; renderFlashcardsPane();
    }));
    body.querySelectorAll("[data-sr-rate]").forEach((b) => b.addEventListener("click", () => {
      const r = b.dataset.srRate;
      rateFlashcard(card.id, r);
      playSfx(r === "again" ? "tap" : "chime");
      fcIdx++; fcFlipped = false;
      renderFlashcardsPane();
    }));
    document.getElementById("fc-prev").addEventListener("click", () => { fcIdx--; fcFlipped = false; playSfx("tap"); renderFlashcardsPane(); });
    document.getElementById("fc-next").addEventListener("click", () => { fcIdx++; fcFlipped = false; playSfx("tap"); renderFlashcardsPane(); });
    document.getElementById("fc-shuffle").addEventListener("click", () => {
      fcIdx = Math.floor(Math.random() * deck.length); fcFlipped = false; playSfx("tap"); renderFlashcardsPane();
    });
  }

  let typingNoBackspace = false;
  let typingCustomText = "";
  let typingShowCustom = false;
  let dictationWpm = 80;
  let activeDictationUtterance = null;
  let dictTimer = null;
  function stopDictation() {
    if (dictTimer) { clearTimeout(dictTimer); dictTimer = null; }
    activeDictationUtterance = null;
    try { if ("speechSynthesis" in window) window.speechSynthesis.cancel(); } catch (_) {}
  }
  function buildWordDiffHtml(expected, typed) {
    const ew = expected.trim().split(/\s+/).filter(Boolean);
    const tw = typed.trim().split(/\s+/).filter(Boolean);
    const out = [];
    for (let i = 0; i < Math.max(ew.length, tw.length); i++) {
      if (i < ew.length && i < tw.length) {
        if (ew[i] === tw[i]) out.push(`<span class="dw-ok">${escapeHtml(ew[i])}</span>`);
        else out.push(`<span class="dw-bad">${escapeHtml(tw[i])}</span> <span class="dw-miss">${escapeHtml(ew[i])}</span>`);
      } else if (i < ew.length) {
        out.push(`<span class="dw-miss">${escapeHtml(ew[i])}</span>`);
      } else {
        out.push(`<span class="dw-bad">${escapeHtml(tw[i])}</span>`);
      }
    }
    return out.join(" ");
  }
  function renderTypingPane() {
    const body = document.getElementById("lab-body");
    if (!body) return;
    stopDictation();
    const hi = settings.lang === "hi";
    const list = TYPING_PASSAGES[typingLang] || TYPING_PASSAGES.en;
    const passage = (typingCustomText && typingCustomText.trim().length >= 20)
      ? typingCustomText.trim()
      : list[typingPassageIdx % list.length];
    typingStartedAt = null;
    typingFinished = false;
    if (typingTimerHandle) { clearInterval(typingTimerHandle); typingTimerHandle = null; }
    body.innerHTML = `
      <div class="kpi-strip typing-kpi-strip" style="margin-bottom:14px;">
        <div class="kpi-card"><div class="kpi-label">${hi ? "शेष समय" : "Time Left"}</div><div class="kpi-val primary" id="tp-time">${formatClock(typingDurSec)}</div><div class="kpi-sub">${typingDurSec / 60} min drill</div></div>
        <div class="kpi-card"><div class="kpi-label">Net WPM</div><div class="kpi-val" id="tp-wpm">0</div><div class="kpi-sub" id="tp-gross">Gross 0 • 0 KPH</div></div>
        <div class="kpi-card"><div class="kpi-label">${hi ? "सटीकता" : "Accuracy"}</div><div class="kpi-val success" id="tp-acc">100%</div><div class="kpi-sub" id="tp-err">0 errors</div></div>
        <div class="kpi-card"><div class="kpi-label">${hi ? "सर्वश्रेष्ठ WPM" : "Best WPM"}</div><div class="kpi-val" id="tp-best">${typingBestWpm[typingLang] || 0}</div><div class="kpi-sub">${typingLang.toUpperCase()}</div></div>
      </div>
      <div class="typing-bar">
        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
          <button type="button" class="btn btn-sm ${typingLang === "en" ? "btn-primary" : ""}" data-tp-lang="en">English</button>
          <button type="button" class="btn btn-sm ${typingLang === "hi" ? "btn-primary" : ""}" data-tp-lang="hi">हिंदी (Unicode)</button>
          <label class="gate-toggle-chip" style="padding:4px 9px;font-size:0.74rem;"><input type="checkbox" id="tp-nobs" ${typingNoBackspace ? "checked" : ""} /> <span>${hi ? "बैकस्पेस लॉक" : "No Backspace"}</span></label>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          ${[60, 120, 180, 300].map((d) => `<button type="button" class="btn btn-sm ${typingDurSec === d ? "btn-soft" : ""}" data-tp-dur="${d}">${d / 60}m</button>`).join("")}
          <button type="button" class="btn btn-sm" id="tp-custom-toggle">✎ ${hi ? "कस्टम" : "Custom"}</button>
          <button type="button" class="btn btn-sm" id="tp-new-btn">↻ ${hi ? "नया अनुच्छेद" : "Next Passage"}</button>
        </div>
      </div>
      <div class="dictation-bar">
        <label>🎧 ${hi ? "स्टेनो ऑडियो डिक्टेशन:" : "Steno Audio Dictation:"}</label>
        <select id="tp-dict-speed" class="theme-select" style="padding:4px 8px;font-size:0.76rem;">
          ${[60, 80, 100, 120].map((w) => `<option value="${w}" ${dictationWpm === w ? "selected" : ""}>${w} WPM</option>`).join("")}
        </select>
        <button type="button" class="btn btn-sm btn-soft" id="tp-dict-play">▶ ${hi ? "सुनें" : "Play"}</button>
        <button type="button" class="btn btn-sm" id="tp-dict-stop">■ ${hi ? "रोकें" : "Stop"}</button>
        <small style="color:var(--text-soft);margin-left:auto;">${"speechSynthesis" in window ? (hi ? "ब्राउज़र वॉइस" : "Uses browser TTS") : "TTS unavailable"}</small>
      </div>
      <div class="tp-custom-box ${typingShowCustom ? "" : "hidden"}" id="tp-custom-box">
        <textarea id="tp-custom-input" placeholder="${hi ? "अपना कोई भी पैराग्राफ़ यहाँ पेस्ट करें (कम से कम 20 अक्षर)…" : "Paste any legal/exam paragraph here (min. 20 characters)…"}">${escapeHtml(typingCustomText)}</textarea>
        <div style="display:flex;gap:8px;justify-content:flex-end;">
          <button type="button" class="btn btn-sm" id="tp-custom-clear">${hi ? "रीसेट" : "Reset Default"}</button>
          <button type="button" class="btn btn-sm btn-primary" id="tp-custom-apply">${hi ? "लागू करें" : "Use Passage"}</button>
        </div>
      </div>
      <div class="typing-passage" id="tp-passage"></div>
      <textarea id="tp-input" class="typing-input" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off" placeholder="${hi ? "यहाँ टाइप करना शुरू करें — टाइमर अपने-आप शुरू होगा…" : "Start typing here — timer starts on your first keystroke…"}"></textarea>
      <div id="tp-diff-wrap"></div>
    `;
    const passEl = document.getElementById("tp-passage");
    const inpEl = document.getElementById("tp-input");
    const diffWrap = document.getElementById("tp-diff-wrap");
    const paintPassage = (typed) => {
      let html = "";
      for (let i = 0; i < passage.length; i++) {
        const ch = escapeHtml(passage[i]);
        if (i < typed.length) html += typed[i] === passage[i] ? `<span class="tc-ok">${ch}</span>` : `<span class="tc-bad">${ch}</span>`;
        else if (i === typed.length) html += `<span class="tc-cur">${ch}</span>`;
        else html += ch;
      }
      passEl.innerHTML = html;
    };
    const updateMetrics = () => {
      const typed = inpEl.value;
      const elapsedSec = typingStartedAt ? Math.max(1, (Date.now() - typingStartedAt) / 1000) : 1;
      const leftSec = typingStartedAt ? Math.max(0, typingDurSec - Math.floor(elapsedSec)) : typingDurSec;
      let correct = 0, errors = 0;
      for (let i = 0; i < typed.length; i++) {
        if (typed[i] === passage[i]) correct++;
        else errors++;
      }
      const mins = elapsedSec / 60;
      const grossWpm = Math.max(0, Math.round((typed.length / 5) / mins));
      const wpm = Math.max(0, Math.round((correct / 5) / mins));
      const kph = Math.max(0, Math.round(typed.length / (elapsedSec / 3600)));
      const acc = typed.length ? Math.round((correct / typed.length) * 100) : 100;
      const tEl = document.getElementById("tp-time");
      if (tEl) tEl.textContent = formatClock(leftSec);
      const wEl = document.getElementById("tp-wpm");
      if (wEl) wEl.textContent = String(wpm);
      const gEl = document.getElementById("tp-gross");
      if (gEl) gEl.textContent = `Gross ${grossWpm} • ${kph} KPH`;
      const aEl = document.getElementById("tp-acc");
      if (aEl) aEl.textContent = acc + "%";
      const eEl = document.getElementById("tp-err");
      if (eEl) eEl.textContent = `${errors} ${errors === 1 ? "error" : "errors"}`;
      if ((leftSec === 0 || typed.length >= passage.length) && typingStartedAt && !typingFinished) {
        typingFinished = true;
        stopDictation();
        if (typingTimerHandle) { clearInterval(typingTimerHandle); typingTimerHandle = null; }
        inpEl.disabled = true;
        if (wpm > (typingBestWpm[typingLang] || 0)) {
          typingBestWpm[typingLang] = wpm;
          saveJson("mphc_portal_typing_best_v1", typingBestWpm);
          sbScheduleStateSync();
          const bEl = document.getElementById("tp-best");
          if (bEl) bEl.textContent = String(wpm);
        }
        if (diffWrap) {
          diffWrap.innerHTML = `<div class="diff-box"><div style="font-size:0.78rem;font-weight:700;color:var(--text-muted);margin-bottom:6px;">${hi ? "शब्द-दर-शब्द अंतर समीक्षा (हरा = सही, लाल = गलत, पीला = अपेक्षित)" : "Word-by-word Diff (green = match, red = typed wrong, amber = expected)"}</div>${buildWordDiffHtml(passage, typed)}</div>`;
        }
        playSfx("success");
        toast(`Typing complete! ${wpm} Net WPM (Gross ${grossWpm}) • ${acc}%`, 4500);
      }
    };
    paintPassage("");
    inpEl.addEventListener("keydown", (e) => {
      if (typingNoBackspace && (e.key === "Backspace" || e.key === "Delete")) {
        e.preventDefault();
      }
    });
    inpEl.addEventListener("input", () => {
      if (typingFinished) return;
      if (!typingStartedAt && inpEl.value.length > 0) {
        typingStartedAt = Date.now();
        typingTimerHandle = setInterval(updateMetrics, 400);
      }
      paintPassage(inpEl.value);
      updateMetrics();
    });
    document.getElementById("tp-nobs").addEventListener("change", (e) => { typingNoBackspace = !!e.target.checked; });
    document.getElementById("tp-custom-toggle").addEventListener("click", () => {
      typingShowCustom = !typingShowCustom;
      document.getElementById("tp-custom-box").classList.toggle("hidden", !typingShowCustom);
    });
    document.getElementById("tp-custom-apply").addEventListener("click", () => {
      typingCustomText = (document.getElementById("tp-custom-input").value || "").trim();
      typingShowCustom = false;
      renderTypingPane();
    });
    document.getElementById("tp-custom-clear").addEventListener("click", () => {
      typingCustomText = "";
      typingShowCustom = false;
      renderTypingPane();
    });
    document.getElementById("tp-dict-speed").addEventListener("change", (e) => { dictationWpm = Number(e.target.value); });
    document.getElementById("tp-dict-play").addEventListener("click", () => {
      if (!("speechSynthesis" in window)) return toast("Browser speech dictation not supported.");
      stopDictation();
      if (dictTimer) clearTimeout(dictTimer);
      dictTimer = setTimeout(() => {
        try {
          if (typeof window.speechSynthesis.resume === "function") window.speechSynthesis.resume();
          const u = new SpeechSynthesisUtterance(passage);
          activeDictationUtterance = u;
          const langCode = typingLang === "hi" ? "hi" : "en";
          const v = pickPreferredVoice(detectSpeechLang(passage, langCode));
          if (v) { u.voice = v; u.lang = v.lang || (langCode === "hi" ? "hi-IN" : "en-IN"); }
          else u.lang = langCode === "hi" ? "hi-IN" : "en-IN";
          u.rate = Math.max(0.55, Math.min(1.35, dictationWpm / 115));
          u.onend = () => { activeDictationUtterance = null; };
          u.onerror = () => { activeDictationUtterance = null; };
          window.speechSynthesis.speak(u);
          toast(`Dictation started (~${dictationWpm} WPM)`);
        } catch (_) { activeDictationUtterance = null; }
      }, 90);
    });
    document.getElementById("tp-dict-stop").addEventListener("click", stopDictation);
    body.querySelectorAll("[data-tp-lang]").forEach((b) => b.addEventListener("click", () => {
      typingLang = b.dataset.tpLang; typingPassageIdx = 0; typingCustomText = ""; renderTypingPane();
    }));
    body.querySelectorAll("[data-tp-dur]").forEach((b) => b.addEventListener("click", () => {
      typingDurSec = Number(b.dataset.tpDur); renderTypingPane();
    }));
    document.getElementById("tp-new-btn").addEventListener("click", () => {
      typingCustomText = ""; typingPassageIdx++; renderTypingPane();
    });
  }

  // ─── Tablet Rough-Work Scratchpad (touch / stylus / mouse) ───
  let spInitDone = false;
  let spTool = "pen";
  let spStrokes = [];
  let spCurStroke = null;
  function sizeScratchCanvas() {
    const cvs = document.getElementById("sp-canvas");
    const wrap = document.getElementById("sp-wrap");
    if (!cvs || !wrap) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(200, wrap.clientWidth);
    const h = Math.max(150, wrap.clientHeight);
    cvs.width = Math.floor(w * dpr);
    cvs.height = Math.floor(h * dpr);
    const ctx = cvs.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    redrawScratch();
  }
  function redrawScratch() {
    const cvs = document.getElementById("sp-canvas");
    if (!cvs) return;
    const ctx = cvs.getContext("2d");
    ctx.clearRect(0, 0, cvs.width, cvs.height);
    for (const st of spStrokes) {
      if (!st.pts.length) continue;
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      if (st.tool === "eraser") {
        ctx.globalCompositeOperation = "destination-out";
        ctx.lineWidth = 18;
        ctx.strokeStyle = "#000";
      } else if (st.tool === "hl") {
        ctx.globalAlpha = 0.32;
        ctx.lineWidth = 14;
        ctx.strokeStyle = "#facc15";
      } else if (st.tool === "blue") {
        ctx.lineWidth = 2.4;
        ctx.strokeStyle = "#2563eb";
      } else {
        ctx.lineWidth = 2.4;
        ctx.strokeStyle = ["slate", "obsidian", "midnight", "cyber", "espresso"].includes(settings.theme) ? "#e2e8f0" : "#18261f";
      }
      ctx.beginPath();
      ctx.moveTo(st.pts[0].x, st.pts[0].y);
      for (let i = 1; i < st.pts.length; i++) ctx.lineTo(st.pts[i].x, st.pts[i].y);
      ctx.stroke();
      ctx.restore();
    }
  }
  function initScratchpad() {
    if (spInitDone) return;
    const cvs = document.getElementById("sp-canvas");
    if (!cvs) return;
    spInitDone = true;
    const getPos = (e) => {
      const r = cvs.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    cvs.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      try { cvs.setPointerCapture(e.pointerId); } catch (_) {}
      spCurStroke = { tool: spTool, pts: [getPos(e)] };
      spStrokes.push(spCurStroke);
      redrawScratch();
    });
    cvs.addEventListener("pointermove", (e) => {
      if (!spCurStroke) return;
      e.preventDefault();
      spCurStroke.pts.push(getPos(e));
      redrawScratch();
    });
    const endStroke = () => { spCurStroke = null; };
    cvs.addEventListener("pointerup", endStroke);
    cvs.addEventListener("pointercancel", endStroke);
    document.querySelectorAll("[data-sp-tool]").forEach((b) => b.addEventListener("click", () => {
      spTool = b.dataset.spTool;
      document.querySelectorAll("[data-sp-tool]").forEach((x) => x.classList.toggle("active", x === b));
    }));
    const undoBtn = document.getElementById("sp-undo-btn");
    if (undoBtn) undoBtn.addEventListener("click", () => { spStrokes.pop(); redrawScratch(); });
    const clrBtn = document.getElementById("sp-clear-btn");
    if (clrBtn) clrBtn.addEventListener("click", () => { spStrokes = []; redrawScratch(); });
    const grdBtn = document.getElementById("sp-grid-btn");
    if (grdBtn) grdBtn.addEventListener("click", () => {
      document.getElementById("sp-wrap").classList.toggle("with-grid");
    });
    const clsBtn = document.getElementById("sp-close-btn");
    if (clsBtn) clsBtn.addEventListener("click", () => {
      document.getElementById("scratchpad-drawer").classList.add("hidden");
    });
  }
  function toggleScratchpad() {
    const dr = document.getElementById("scratchpad-drawer");
    if (!dr) return;
    initScratchpad();
    dr.classList.toggle("hidden");
    if (!dr.classList.contains("hidden")) setTimeout(sizeScratchCanvas, 20);
  }

  // ─── Shareable Scorecard PNG (1080×1350) ───
  function downloadScorecardPng(r) {
    try {
      const cvs = document.createElement("canvas");
      cvs.width = 1080;
      cvs.height = 1350;
      const ctx = cvs.getContext("2d");
      // Background
      const bg = ctx.createLinearGradient(0, 0, 1080, 1350);
      bg.addColorStop(0, "#153d2c");
      bg.addColorStop(1, "#0d241b");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 1080, 1350);
      // Outer hairline card
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(64, 72, 952, 1206, 20);
      else ctx.rect(64, 72, 952, 1206);
      ctx.fill();
      // Header bar
      ctx.fillStyle = "#256b4d";
      ctx.fillRect(64, 72, 952, 180);
      ctx.fillStyle = "#f5d98a";
      ctx.font = "700 22px system-ui, -apple-system, sans-serif";
      ctx.fillText("MPHC DISTRICT COURT AG-3 / STENO PRELIMS CBT", 112, 134);
      ctx.fillStyle = "#ffffff";
      ctx.font = "800 38px system-ui, -apple-system, sans-serif";
      ctx.fillText(String(r.title || "Mock Scorecard").slice(0, 42), 112, 192);
      ctx.fillStyle = "#d7ebe0";
      ctx.font = "600 22px system-ui, -apple-system, sans-serif";
      ctx.fillText(`Candidate: ${settings.candidateName || "Candidate"}${settings.candidateUsername ? ` (@${settings.candidateUsername})` : ""}`, 112, 228);
      // Score badge
      ctx.fillStyle = "#16261f";
      ctx.font = "800 108px system-ui, -apple-system, sans-serif";
      ctx.fillText(`${Number(r.pct || 0).toFixed(1)}%`, 112, 396);
      ctx.fillStyle = "#4b6356";
      ctx.font = "600 28px system-ui, -apple-system, sans-serif";
      ctx.fillText(`Score: ${r.score} / ${r.total}  •  Accuracy: ${Number(r.accuracy || 0).toFixed(1)}%`, 112, 444);
      ctx.fillStyle = "#e7f0eb";
      ctx.fillRect(112, 480, 856, 2);
      // KPI Pills
      const kpis = [
        ["CORRECT", String(r.correct || 0), "#1b7a4a"],
        ["WRONG", String(r.wrong || 0), "#b83232"],
        ["SKIPPED", String(r.skipped || 0), "#b45309"],
        ["TIME", formatClock(r.timeSpent || 0), "#256b4d"],
      ];
      kpis.forEach((k, i) => {
        const x = 112 + i * 218;
        ctx.fillStyle = "#f4f8f5";
        ctx.fillRect(x, 514, 196, 118);
        ctx.fillStyle = k[2];
        ctx.font = "800 44px system-ui, -apple-system, sans-serif";
        ctx.fillText(k[1], x + 22, 582);
        ctx.fillStyle = "#6c8276";
        ctx.font = "700 17px system-ui, -apple-system, sans-serif";
        ctx.fillText(k[0], x + 22, 614);
      });
      // Section bars
      ctx.fillStyle = "#16261f";
      ctx.font = "700 24px system-ui, -apple-system, sans-serif";
      ctx.fillText("SECTION-WISE PERFORMANCE", 112, 704);
      const secArr = Array.isArray(r.secSummary) ? r.secSummary : (Array.isArray(r.secStats) ? r.secStats : []);
      SECTIONS.forEach((s, i) => {
        const st = secArr[i] || { correct: 0, wrong: 0, skipped: 0 };
        const tot = Math.max(1, (st.correct || 0) + (st.wrong || 0) + (st.skipped || 0));
        const pct = Math.round(((st.correct || 0) / tot) * 100);
        const y = 762 + i * 74;
        ctx.fillStyle = "#16261f";
        ctx.font = "600 22px system-ui, -apple-system, sans-serif";
        ctx.fillText(s.shortEn, 112, y);
        ctx.fillStyle = "#e7f0eb";
        ctx.fillRect(320, y - 20, 520, 26);
        ctx.fillStyle = pct >= 75 ? "#1b7a4a" : pct >= 50 ? "#256b4d" : "#b45309";
        ctx.fillRect(320, y - 20, Math.round((pct / 100) * 520), 26);
        ctx.fillStyle = "#16261f";
        ctx.font = "700 22px system-ui, -apple-system, sans-serif";
        ctx.fillText(`${st.correct || 0}/${tot} (${pct}%)`, 860, y);
      });
      // Footer
      ctx.fillStyle = "#e7f0eb";
      ctx.fillRect(112, 1148, 856, 2);
      ctx.fillStyle = "#4b6356";
      ctx.font = "600 20px system-ui, -apple-system, sans-serif";
      ctx.fillText(`Generated: ${new Date().toLocaleDateString()} • Independent Practice Portal`, 112, 1204);
      ctx.fillStyle = "#256b4d";
      ctx.font = "800 20px system-ui, -apple-system, sans-serif";
      ctx.fillText("MockPulse by Pulak", 760, 1204);
      cvs.toBlob((blob) => {
        if (!blob) return toast("Could not generate PNG");
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `mphc-scorecard-set${r.setNumber || "mock"}.png`;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        playSfx("chime");
        toast(settings.lang === "hi" ? "स्कोरकार्ड PNG डाउनलोड हो गया!" : "Scorecard PNG saved!");
      }, "image/png");
    } catch (err) {
      toast("PNG export failed: " + err.message, 4000);
    }
  }

  // ─── Wire v12 Controls & PWA Service Worker ───
  function wireV12Features() {
    const scBtn = document.getElementById("exam-scratch-btn");
    if (scBtn) scBtn.addEventListener("click", toggleScratchpad);
    const openTerms = () => { closeBuddyPanel(); const m = document.getElementById("terms-modal"); if (m) m.classList.remove("hidden"); };
    ["open-terms-btn", "login-open-terms", "reg-open-terms"].forEach((id) => {
      const b = document.getElementById(id);
      if (b) b.addEventListener("click", openTerms);
    });
    // Soft anti-copy deterrent inside active exam question stage ONLY (never affects inputs/portal pages)
    const stage = document.getElementById("exam-question-stage");
    if (stage) {
      stage.addEventListener("copy", (e) => {
        if (activeExam && settings.antiCopy !== false) {
          e.preventDefault();
          toast(settings.lang === "hi" ? "परीक्षा के दौरान प्रश्न कॉपी करना प्रतिबंधित है।" : "Copying questions during an exam is disabled.", 2200);
        }
      });
      stage.addEventListener("contextmenu", (e) => {
        if (activeExam && settings.antiCopy !== false) e.preventDefault();
      });
    }
    // PWA install prompt
    const showInstallBtns = () => {
      ["pwa-install-btn", "settings-install-btn"].forEach((id) => {
        const b = document.getElementById(id);
        if (b) b.classList.remove("hidden");
      });
    };
    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      showInstallBtns();
    });
    ["pwa-install-btn", "settings-install-btn"].forEach((id) => {
      const b = document.getElementById(id);
      if (!b) return;
      b.addEventListener("click", async () => {
        if (!deferredInstallPrompt) return toast("Use browser menu → Add to Home Screen");
        deferredInstallPrompt.prompt();
        try { await deferredInstallPrompt.userChoice; } catch (_) {}
        deferredInstallPrompt = null;
        ["pwa-install-btn", "settings-install-btn"].forEach((k) => {
          const el = document.getElementById(k);
          if (el) el.classList.add("hidden");
        });
      });
    });
    // Wire Custom Test Builder controls
    document.querySelectorAll("[data-ct-src]").forEach((b) => {
      b.addEventListener("click", () => {
        customTestSrc = b.dataset.ctSrc;
        document.querySelectorAll("[data-ct-src]").forEach((x) => x.classList.toggle("btn-primary", x === b));
      });
    });
    const ctLaunch = document.getElementById("ct-launch-btn");
    if (ctLaunch) ctLaunch.addEventListener("click", launchCustomTestFromModal);

    // Service worker only on http(s) origins (skip file://) + update toast
    if ("serviceWorker" in navigator && navigator.serviceWorker && /^https?:$/i.test(location.protocol)) {
      navigator.serviceWorker.register("sw.js").then((reg) => {
        reg.addEventListener("updatefound", () => {
          const nw = reg.installing;
          if (!nw) return;
          nw.addEventListener("statechange", () => {
            if (nw.state === "installed" && navigator.serviceWorker.controller) {
              toast("New portal update ready — refresh page to apply ✨", 6000);
            }
          });
        });
      }).catch(() => {});
    }
  }
  wireV12Features();

  // ─── Interactive Galaxy-Star Running Puppy (Bottom Lane, Theme-Adaptive Coat) ───
  function initPuppyLane() {
    const cvs = document.getElementById("puppy-canvas");
    if (!cvs) return;
    const ctx = cvs.getContext("2d");
    const countEl = document.getElementById("puppy-star-count");
    let w = 800, h = 58, dpr = 1;
    const size = () => {
      dpr = Math.min(1.5, window.devicePixelRatio || 1);
      w = Math.max(300, window.innerWidth || 800);
      const laneEl = document.getElementById("puppy-lane");
      const cssH = (laneEl && laneEl.clientHeight) || 58;
      h = Math.max(36, Math.min(64, cssH));
      cvs.width = Math.floor(w * dpr);
      cvs.height = Math.floor(h * dpr);
      cvs.style.width = w + "px";
      cvs.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    window.addEventListener("resize", size);
    window.addEventListener("orientationchange", () => {
      setTimeout(() => {
        size();
        const sd = document.getElementById("scratchpad-drawer");
        if (sd && !sd.classList.contains("hidden")) sizeScratchCanvas();
        if (!activeExam && settings.motion !== false) startFxCanvas();
      }, 180);
    });

    const DARK_THEMES = new Set(["slate", "obsidian", "midnight", "cyber", "espresso"]);
    const isDark = () => DARK_THEMES.has(settings.theme);

    let starsCaught = 0;
    let puppyX = 64;
    let puppyDir = 1; // 1 = running right, -1 = running left
    let runPhase = 0;
    let hopY = 0;
    let hopVy = 0;
    let blinkTimer = 0; // >0 forces cute blink
    let naturalBlinkCooldown = 140;
    let heartPop = 0; // >0 shows floating heart/sparkle
    const starPalette = ["#fbbf24", "#38bdf8", "#c084fc", "#f472b6", "#fde68a"];

    const stars = [];
    const bursts = [];
    const spawnStar = (xPos, yPos) => {
      stars.push({
        x: xPos !== undefined ? xPos : Math.random() * Math.max(120, w - 120) + 60,
        y: yPos !== undefined ? yPos : -8 - Math.random() * 24,
        vy: 0.28 + Math.random() * 0.38,
        vx: (Math.random() - 0.5) * 0.22,
        r: 4.2 + Math.random() * 3.2,
        color: starPalette[Math.floor(Math.random() * starPalette.length)],
        tw: Math.random() * Math.PI * 2,
      });
    };
    for (let i = 0; i < 8; i++) spawnStar(undefined, Math.random() * 38);

    const addBurst = (x, y, color, count) => {
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const spd = 1.2 + Math.random() * 2.4;
        bursts.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 0.6, life: 1, color, r: 2 + Math.random() * 2 });
      }
    };

    const drawStar = (x, y, r, color, rot) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = 0.25;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.55, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.rotate(rot);
      ctx.fillStyle = color;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4;
        const rad = i % 2 === 0 ? r : r * 0.42;
        if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
        else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const drawPuppy = (x, y, phase, blinking, darkMode, dir, sc) => {
      const coat = darkMode ? "#f8fafc" : "#1c1f24";
      const coatShade = darkMode ? "#cbd5e1" : "#343a44";
      const earInner = darkMode ? "#f9a8d4" : "#64748b";
      const eyeColor = darkMode ? "#0f172a" : "#ffffff";
      const pupilColor = darkMode ? "#ffffff" : "#111827";
      const noseColor = darkMode ? "#334155" : "#0b0d10";
      const bounce = Math.abs(Math.sin(phase)) * 3.5;

      ctx.save();
      ctx.translate(x, y - bounce * (sc || 1));
      ctx.scale((dir === 1 ? -1 : 1) * (sc || 1), sc || 1);

      // Soft ground shadow
      ctx.fillStyle = darkMode ? "rgba(0,0,0,0.38)" : "rgba(22,38,31,0.14)";
      ctx.beginPath();
      ctx.ellipse(2, 16 + bounce * 0.65, 16 - bounce * 0.3, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Wagging fluffy tail (right side since puppy runs left!)
      const wag = Math.sin(phase * 2.2) * 0.45;
      ctx.save();
      ctx.translate(16, 1);
      ctx.rotate(-0.6 + wag);
      ctx.fillStyle = coat;
      ctx.beginPath();
      ctx.ellipse(4, -5, 3.4, 7.2, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Back & front legs (animated trot cycle)
      const legA = Math.sin(phase) * 5;
      const legB = Math.sin(phase + Math.PI) * 5;
      ctx.strokeStyle = coatShade;
      ctx.lineWidth = 4.2;
      ctx.lineCap = "round";
      [[-8, legA], [-2, legB], [7, legB], [12, legA]].forEach(([lx, off]) => {
        ctx.beginPath();
        ctx.moveTo(lx, 7);
        ctx.lineTo(lx + off * 0.55, 15 - Math.abs(off) * 0.25);
        ctx.stroke();
      });

      // Chubby cute body
      ctx.fillStyle = coat;
      ctx.beginPath();
      ctx.ellipse(2, 4, 14, 9.2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Cute collar matching portal accent
      ctx.strokeStyle = darkMode ? "#f43f5e" : "#b91c1c";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-7, -1);
      ctx.lineTo(-10, 5);
      ctx.stroke();

      // Round puppy head (facing LEFT)
      ctx.fillStyle = coat;
      ctx.beginPath();
      ctx.arc(-12, -5, 10.5, 0, Math.PI * 2);
      ctx.fill();

      // Floppy bouncing ear
      const earFlap = Math.sin(phase * 1.4) * 0.22;
      ctx.save();
      ctx.translate(-7, -10);
      ctx.rotate(0.35 + earFlap);
      ctx.fillStyle = coatShade;
      ctx.beginPath();
      ctx.ellipse(2, 6, 4.2, 7.2, 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = earInner;
      ctx.beginPath();
      ctx.ellipse(2, 6, 1.8, 4.0, 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Little snout & nose
      ctx.fillStyle = noseColor;
      ctx.beginPath();
      ctx.ellipse(-22, -4, 2.3, 1.8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Happy tiny tongue peeking out
      ctx.fillStyle = "#fb7185";
      ctx.beginPath();
      ctx.ellipse(-20, 0.2, 2.1, 1.6, 0.25, 0, Math.PI * 2);
      ctx.fill();

      // Expressive blinking eye
      if (blinking) {
        ctx.strokeStyle = eyeColor;
        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(-15, -6.5, 2.8, 0.2, Math.PI - 0.2);
        ctx.stroke();
      } else {
        ctx.fillStyle = eyeColor;
        ctx.beginPath();
        ctx.arc(-15, -6.8, 2.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = pupilColor;
        ctx.beginPath();
        ctx.arc(-15.7, -7.6, 0.95, 0, Math.PI * 2);
        ctx.fill();
      }

      // Cute floating heart when clicked!
      if (heartPop > 0) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, heartPop);
        ctx.fillStyle = "#f43f5e";
        ctx.font = "bold 12px system-ui, sans-serif";
        ctx.fillText("♥", -16, -20 - (1 - heartPop) * 14);
        ctx.restore();
      }

      ctx.restore();
    };

    // Click / tap interaction: click puppy to blink + hop + heart, or click anywhere to drop a star!
    cvs.addEventListener("pointerdown", (e) => {
      const r = cvs.getBoundingClientRect();
      const cx = e.clientX - r.left;
      const cy = e.clientY - r.top;
      const pSc = h < 46 ? 0.78 : 1;
      const groundY = h - (h < 46 ? 15 : 21);
      const dist = Math.hypot(cx - puppyX, cy - (groundY + hopY));
      if (dist < 44 * pSc) {
        blinkTimer = 28;
        heartPop = 1;
        hopVy = h < 46 ? -4.8 : -5.6;
        addBurst(puppyX - 10, groundY - 10 + hopY, "#f472b6", 7);
        playSfx("chime");
      } else {
        spawnStar(cx, Math.min(h - 16, Math.max(8, cy)));
        addBurst(cx, Math.min(h - 16, Math.max(8, cy)), "#fbbf24", 5);
        playSfx("tap");
      }
    });

    const tick = () => {
      if (!activeExam && settings.motion !== false && document.getElementById("portal-shell") && !document.getElementById("portal-shell").classList.contains("hidden")) {
        ctx.clearRect(0, 0, w, h);

        // Move puppy smoothly LEFT <-> RIGHT, turning around at both edges
        const speed = 1.38;
        puppyX += speed * puppyDir;
        const leftBound = 58;
        const rightBound = Math.max(leftBound + 40, w - 58);
        if (puppyX >= rightBound) {
          puppyX = rightBound;
          puppyDir = -1;
        } else if (puppyX <= leftBound) {
          puppyX = leftBound;
          puppyDir = 1;
        }
        runPhase += 0.24;

        // Keep stars continuously falling from the top
        if (stars.length < 8 && Math.random() < 0.04) spawnStar();

        // Hop physics
        hopY += hopVy;
        hopVy += 0.34;
        if (hopY >= 0) { hopY = 0; hopVy = 0; }

        // Automatic subtle blink + click blink
        let blinking = false;
        if (blinkTimer > 0) { blinkTimer--; blinking = blinkTimer > 18 || (blinkTimer < 11 && blinkTimer > 2); }
        else {
          naturalBlinkCooldown--;
          if (naturalBlinkCooldown <= 0) {
            if (naturalBlinkCooldown > -8) blinking = true;
            else naturalBlinkCooldown = 120 + Math.floor(Math.random() * 160);
          }
        }
        if (heartPop > 0) heartPop = Math.max(0, heartPop - 0.025);

        // Head position in current facing direction
        const headX = puppyX + (puppyDir === 1 ? 12 : -12);

        const pSc = h < 46 ? 0.78 : 1;
        const groundY = h - (h < 46 ? 15 : 21);
        const catchY = groundY - 3;

        // Draw & catch falling stars coming from the top of the background sky!
        const vh = window.innerHeight || 800;
        const skyStars = window.__MPHC_SKY_STARS__ || [];
        const laneTopY = vh - h;
        for (let i = 0; i < skyStars.length; i++) {
          const sk = skyStars[i];
          if (sk.caught || sk.y < laneTopY - 22 || sk.y > vh + 12) continue;
          const localY = sk.y - laneTopY;
          if (Math.abs(sk.x - headX) < 28 && hopY === 0 && localY > 4 && localY < h - 8) {
            hopVy = h < 46 ? -3.4 : -4.1;
          }
          if (Math.hypot(sk.x - headX, localY - (catchY + hopY)) < 30 * pSc + 4) {
            sk.caught = true;
            addBurst(sk.x, Math.max(8, Math.min(h - 8, localY)), sk.color, 9);
            starsCaught++;
            blinkTimer = Math.max(blinkTimer, 12);
            if (countEl) countEl.textContent = String(starsCaught);
          }
        }
        // Also draw any tap-dropped local stars inside the lane
        for (let i = stars.length - 1; i >= 0; i--) {
          const st = stars[i];
          st.tw += 0.08;
          st.y += st.vy || 0.42;
          st.x += (st.vx || 0) + Math.sin(st.tw * 0.5) * 0.14;
          if (st.y > h + 8) { stars.splice(i, 1); continue; }
          const sr = st.r * (0.88 + 0.16 * Math.sin(st.tw));
          drawStar(st.x, st.y, sr, st.color, st.tw * 0.2);
          if (Math.abs(st.x - headX) < 22 && hopY === 0 && st.y > 8 && st.y < h - 14) {
            hopVy = h < 46 ? -3.2 : -3.8;
          }
          if (Math.hypot(st.x - headX, st.y - (catchY + hopY)) < 26 * pSc + 4) {
            addBurst(st.x, st.y, st.color, 8);
            stars.splice(i, 1);
            starsCaught++;
            blinkTimer = Math.max(blinkTimer, 10);
            if (countEl) countEl.textContent = String(starsCaught);
          }
        }

        // Draw burst dust particles
        for (let i = bursts.length - 1; i >= 0; i--) {
          const p = bursts[i];
          p.x += p.vx; p.y += p.vy; p.vy += 0.06; p.life -= 0.04;
          if (p.life <= 0) { bursts.splice(i, 1); continue; }
          ctx.save();
          ctx.globalAlpha = p.life;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        drawPuppy(puppyX, groundY + hopY, runPhase, blinking, isDark(), puppyDir, pSc);
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  initPuppyLane();

  // ─── 3D Study Coach & Bilingual Voice Assistant ───
  function resolveBuddyLang() {
    if (settings.buddyLang === "hi") return "hi";
    if (settings.buddyLang === "en") return "en";
    if (!activeExam && currentView === "tools" && labTab === "typing") return typingLang === "hi" ? "hi" : "en";
    if (activeExam && activeExam.questions && activeExam.questions[activeExam.sess.currentIdx]) {
      return settings.lang === "hi" ? "hi" : "en";
    }
    return settings.lang === "hi" ? "hi" : "en";
  }

  function appendBuddyChat(role, text) {
    if (!text) return;
    buddyChatLog.push({ role, text });
    if (buddyChatLog.length > 30) buddyChatLog.shift();
    const box = document.getElementById("buddy-chat-log");
    if (!box) return;
    box.innerHTML = buddyChatLog.map((m) =>
      `<div class="bp-msg ${m.role === "user" ? "user" : "buddy"}">${escapeHtml(m.text)}</div>`
    ).join("");
    box.scrollTop = box.scrollHeight;
  }

  const MALE_VOICE_RX = /\b(madhur|prabhat|rishi|neel|daniel|arthur|aaron|oliver|ryan|andrew|brian|guy|christopher|eric|roger|steffan|george|alex|david|mark|thomas|james|gordon|liam|connor)\b|\bmale\b|x-(hie|hid|enc|end|gbd|gbb|inm|m\d)\b/i;
  const FEMALE_VOICE_RX = /\b(swara|lekha|veena|neerja|samantha|ava|aria|jenny|sonia|libby|maisie|karen|kate|moira|tessa|fiona|victoria|zira|heera|kalpana|priya|ananya|susan|hazel|natasha|claire|serena)\b|\bfemale\b|google us english$|google हिन्दी|x-(hia|hif|enf|eng|gba|gbc|f\d)\b/i;

  function detectVoiceGender(v) {
    const sig = ((v && v.name) || "") + " " + ((v && v.voiceURI) || "");
    if (MALE_VOICE_RX.test(sig) && !/female/i.test(sig)) return "male";
    if (FEMALE_VOICE_RX.test(sig)) return "female";
    return "neutral";
  }

  let cachedSpeechVoices = [];
  function populateVoiceDropdown() {
    const sel = document.getElementById("buddy-voice-select");
    const badge = document.getElementById("buddy-voice-badge");
    const persona = getCoachPersona();
    const lang = resolveBuddyLang();
    const active = pickPreferredVoice(lang);
    if (badge) {
      const pName = persona === "mikasa" ? "Mikasa" : "Gojo";
      badge.textContent = active
        ? `🎙 ${pName}: ${active.name.replace(/Microsoft |Google |Online \(Natural\) - /gi, "").slice(0, 26)}`
        : `🎙 ${pName}: Auto Neural`;
    }
    if (!sel) return;
    const list = cachedSpeechVoices.filter((v) => v && /^(hi|en)/i.test(v.lang || "") && scoreSpeechVoice(v, /^hi/i.test(v.lang) ? "hi" : "en") > -150);
    const cur = settings.buddyVoiceName || "";
    const autoLabel = persona === "mikasa" ? "Auto — Mikasa (Female Best)" : "Auto — Gojo (Male Best)";
    sel.innerHTML = `<option value="">${autoLabel}</option>` + list.map((v) => {
      const g = detectVoiceGender(v);
      const tag = g === "male" ? "♂" : g === "female" ? "♀" : "•";
      const val = voiceKey(v);
      const selAttr = val === cur ? "selected" : "";
      return `<option value="${escapeHtml(val)}" ${selAttr}>${tag} ${escapeHtml(v.name)} (${escapeHtml(v.lang)})</option>`;
    }).join("");
  }

  function refreshSpeechVoices() {
    try {
      if ("speechSynthesis" in window) {
        const list = window.speechSynthesis.getVoices();
        if (list && list.length) {
          cachedSpeechVoices = list.slice();
          populateVoiceDropdown();
        }
      }
    } catch (_) {}
    return cachedSpeechVoices;
  }
  try {
    if ("speechSynthesis" in window) {
      refreshSpeechVoices();
      if (typeof window.speechSynthesis.addEventListener === "function") {
        window.speechSynthesis.addEventListener("voiceschanged", refreshSpeechVoices);
      } else {
        window.speechSynthesis.onvoiceschanged = refreshSpeechVoices;
      }
    }
  } catch (_) {}

  const failedVoiceKeys = new Set();
  function voiceKey(v) {
    return v ? String(v.voiceURI || v.name || "") : "";
  }
  function scoreSpeechVoice(v, langCode) {
    if (!v || !v.name) return -999;
    if (failedVoiceKeys.has(voiceKey(v))) return -999;
    const name = v.name;
    const lang = v.lang || "";
    if (/espeak|eloquence|compact|albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|fred|good news|hysterical|junior|kathy|organ|ralph|trinoids|whisper|zarvox|jester/i.test(name)) {
      return -200;
    }
    let score = 0;
    const wantHi = langCode === "hi";
    if (wantHi) {
      if (/^hi[-_]/i.test(lang)) score += 140;
      else return -200;
    } else {
      if (/^en[-_](IN|US|GB|AU)/i.test(lang)) score += 110;
      else if (/^en/i.test(lang)) score += 75;
      else return -200;
    }
    const online = typeof navigator === "undefined" || navigator.onLine !== false;
    if (!online) {
      score += v.localService !== false ? 120 : -120;
    } else {
      if (/enhanced|premium|siri|natural|neural|studio|google|online/i.test(name)) score += 95;
      score += v.localService !== false ? 28 : 10;
    }
    if (/lekha|rishi|daniel|samantha|ava|aria|andrew|brian|ryan|madhur|prabhat|swara|veena|neerja|neel/i.test(name)) score += 45;
    // Character-strict gender affinity: Male = Gojo, Female = Mikasa
    const wantGender = getCoachPersona() === "mikasa" ? "female" : "male";
    const vGender = detectVoiceGender(v);
    if (vGender === wantGender) score += 220;
    else if (vGender === "neutral") score += 60;
    if (/^en[-_]IN/i.test(lang)) score += 18;
    return score;
  }

  function pickPreferredVoice(langCode, skipUserOverride) {
    if (!("speechSynthesis" in window)) return null;
    const voices = refreshSpeechVoices();
    if (!voices.length) return null;
    if (!skipUserOverride && settings.buddyVoiceName) {
      const manualV = voices.find((v) => v && !failedVoiceKeys.has(voiceKey(v)) && voiceKey(v) === settings.buddyVoiceName);
      if (manualV && (langCode !== "hi" || /^hi[-_]/i.test(manualV.lang || ""))) {
        return manualV;
      }
    }
    let best = null;
    let bestScore = -999;
    for (let i = 0; i < voices.length; i++) {
      const sc = scoreSpeechVoice(voices[i], langCode);
      if (sc > bestScore) { bestScore = sc; best = voices[i]; }
    }
    return bestScore > 0 ? best : null;
  }

  function getCoachVoiceProfile(chosenVoice, urgent) {
    const persona = getCoachPersona();
    const vg = chosenVoice ? detectVoiceGender(chosenVoice) : "neutral";
    if (persona === "mikasa") {
      // Mikasa Ackerman: composed, clear, resolute
      return { pitch: vg === "male" ? 1.12 : 1.03, rate: urgent ? 1.01 : 0.94 };
    }
    // Gojo Satoru: effortless, cool, relaxed baritone-tenor cadence
    return { pitch: vg === "female" ? 0.84 : 0.92, rate: urgent ? 1.03 : 0.97 };
  }

  function hasWorkingHindiVoice() {
    return Boolean(pickPreferredVoice("hi", true));
  }

  function normalizeTtsText(raw, langCode) {
    const hi = langCode === "hi";
    let s = String(raw || "")
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, " ")
      .replace(/[•✦✓✕★☆→←↑↓⏱⌛🎙🎧⚡🔥🗡️🛡️]/g, " ")
      .replace(/\s*[—–]\s*/g, ", ")
      .replace(/\s+\/\s+/g, hi ? " या " : ", ");
    const lex = hi ? [
      [/\bQotD\b/gi, "डेली क्विज़"],
      [/\bMPHC\b/g, "एम पी एच सी"],
      [/\bAG-?3\b/gi, "ए जी थ्री"],
      [/\bPYQs?\b/gi, "पिछले वर्ष के प्रश्न"],
      [/\bMCQs?\b/gi, "बहुविकल्पीय प्रश्न"],
      [/\bGK\b/g, "सामान्य ज्ञान"],
      [/\bGS\b/g, "सामान्य अध्ययन"],
      [/\bWPM\b/gi, "शब्द प्रति मिनट"],
      [/म\.प्र\./g, "मध्य प्रदेश"],
      [/अनु\./g, "अनुच्छेद"],
      [/प्र\.पु\./g, "प्रश्न पुस्तिका"],
      [/\+(\d+)\s*\/\s*0/g, "प्लस $1, कोई नकारात्मक अंकन नहीं"],
      [/−\s*0\.25|-0\.25/g, "माइनस 0 दशमलव 2 5"],
      [/(\d+)\s*s\b/g, "$1 सेकंड"],
      [/(\d+)\s*m\b/g, "$1 मिनट"],
      [/%/g, " प्रतिशत"],
    ] : [
      [/\bQotD\b/gi, "Question of the Day"],
      [/\bMPHC\b/g, "M P H C"],
      [/\bAG-?3\b/gi, "A G 3"],
      [/\bPYQs\b/gi, "previous year questions"],
      [/\bPYQ\b/gi, "previous year question"],
      [/\bMCQs\b/gi, "questions"],
      [/\bMCQ\b/gi, "question"],
      [/\bCrPC\b/gi, "C R P C"],
      [/\bCPC\b/gi, "C P C"],
      [/\bIPC\b/gi, "I P C"],
      [/\bBNSS\b/gi, "B N S S"],
      [/\bBNS\b/gi, "B N S"],
      [/\bGK\s*\/\s*GS\b/gi, "G K and G S"],
      [/\bGK\b/g, "G K"],
      [/\bM\.P\.\b|\bMP\b/g, "Madhya Pradesh"],
      [/\bWPM\b/gi, "words per minute"],
      [/\bArt\.\s*/g, "Article "],
      [/\bSec\.\s*/g, "Section "],
      [/\be\.g\.,?/gi, "for example,"],
      [/\bi\.e\.,?/gi, "that is,"],
      [/\bvs\.?\b/gi, "versus"],
      [/\+(\d+)\s*\/\s*0/g, "plus $1, no negative marking"],
      [/[−-]0\.25/g, "minus 0 point 2 5"],
      [/\b(\d+)\s*s\b/g, "$1 seconds"],
      [/\b(\d+)\s*m\b/g, "$1 minutes"],
      [/%/g, " percent"],
    ];
    for (let i = 0; i < lex.length; i++) {
      s = s.replace(lex[i][0], lex[i][1]);
    }
    return s.replace(/\s{2,}/g, " ").trim();
  }

  function playGeminiVoiceCue(mood) {
    if (settings.sound === false) return;
    try {
      const ctx = ensureAudioCtx();
      if (!ctx) return;
      const out = getAudioOutNode(ctx);
      const now = ctx.currentTime + 0.005;
      const notes = mood === "happy" ? [523.25, 659.25] : mood === "warning" ? [587.33, 440] : [493.88, 659.25];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + i * 0.055);
        gain.gain.setValueAtTime(0.0001, now + i * 0.055);
        gain.gain.linearRampToValueAtTime(0.065, now + i * 0.055 + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.055 + 0.14);
        osc.connect(gain);
        gain.connect(out);
        osc.start(now + i * 0.055);
        osc.stop(now + i * 0.055 + 0.15);
      });
    } catch (_) {}
  }

  function detectSpeechLang(text, fallbackLang) {
    const s = String(text || "");
    if (/[\u0900-\u097F]/.test(s)) return "hi";
    if (/[A-Za-z]/.test(s) && !/[\u0900-\u097F]/.test(s)) return "en";
    return fallbackLang === "hi" ? "hi" : "en";
  }

  function splitSpeechChunks(text, maxLen) {
    const limit = maxLen || 140;
    const clean = String(text || "").replace(/\s+/g, " ").trim();
    if (!clean) return [];
    if (clean.length <= limit) return [clean];
    const parts = clean.split(/(?<=[.!?।])\s+/);
    const out = [];
    let buf = "";
    for (let i = 0; i < parts.length; i++) {
      const seg = parts[i].trim();
      if (!seg) continue;
      if ((buf + " " + seg).trim().length <= limit) {
        buf = (buf + " " + seg).trim();
      } else {
        if (buf) out.push(buf);
        if (seg.length <= limit) {
          buf = seg;
        } else {
          // Split long clause safely on commas/spaces so Android Chrome never truncates
          const sub = seg.split(/(?<=,)\s+/);
          let cb = "";
          for (let j = 0; j < sub.length; j++) {
            const p = sub[j].trim();
            if (!p) continue;
            if ((cb + " " + p).trim().length <= limit) cb = (cb + " " + p).trim();
            else {
              if (cb) out.push(cb);
              if (p.length <= limit) cb = p;
              else {
                const words = p.split(/\s+/);
                let wb = "";
                for (let k = 0; k < words.length; k++) {
                  if ((wb + " " + words[k]).trim().length <= limit) wb = (wb + " " + words[k]).trim();
                  else { if (wb) out.push(wb); wb = words[k]; }
                }
                cb = wb;
              }
            }
          }
          buf = cb;
        }
      }
    }
    if (buf) out.push(buf);
    return out;
  }

  function pickLocalFallbackVoice(langCode) {
    const voices = refreshSpeechVoices();
    const wantHi = langCode === "hi";
    let best = null;
    let bestScore = -999;
    for (let i = 0; i < voices.length; i++) {
      const v = voices[i];
      if (!v || v.localService === false) continue;
      const sc = scoreSpeechVoice(v, wantHi ? "hi" : "en");
      if (sc > bestScore) { bestScore = sc; best = v; }
    }
    return bestScore > 0 ? best : null;
  }

  let buddySpeechEndTimer = null;
  let buddySpeakDelayTimer = null;
  let buddyKeepAliveTimer = null;
  let activeSpeechUtterance = null;
  let speechQueue = [];
  let speechToken = 0;

  function stopBuddySpeech() {
    speechToken++;
    speechQueue = [];
    activeSpeechUtterance = null;
    if (buddySpeechEndTimer) { clearTimeout(buddySpeechEndTimer); buddySpeechEndTimer = null; }
    if (buddySpeakDelayTimer) { clearTimeout(buddySpeakDelayTimer); buddySpeakDelayTimer = null; }
    if (buddyKeepAliveTimer) { clearInterval(buddyKeepAliveTimer); buddyKeepAliveTimer = null; }
    try { if ("speechSynthesis" in window) window.speechSynthesis.cancel(); } catch (_) {}
    buddyIsSpeaking = false;
    const sb = document.getElementById("study-buddy");
    if (sb) sb.classList.remove("is-speaking");
  }

  function buddySpeak(bubbleText, ttsText, langCode, mood, opts) {
    const o = opts || {};
    buddyMood = mood || "speaking";
    buddyMoodUntil = Date.now() + (o.durationMs || 5600);
    buddyLastSpeech = { bubble: bubbleText, tts: ttsText || bubbleText, lang: langCode || "en", mood: buddyMood };
    const sb = document.getElementById("study-buddy");
    const bubble = document.getElementById("buddy-bubble");
    const txtEl = document.getElementById("buddy-text");
    const tagEl = document.getElementById("buddy-speaker-tag");
    const dotEl = document.getElementById("buddy-mood-dot");
    const pKey = getCoachPersona();
    if (txtEl) txtEl.textContent = bubbleText;
    if (tagEl) {
      tagEl.textContent = pKey === "mikasa"
        ? `🗡️ MIKASA • ${langCode === "hi" ? "हिंदी COACH" : "VANGUARD COACH"}`
        : `⚡ GOJO • ${langCode === "hi" ? "हिंदी COACH" : "LIMITLESS COACH"}`;
    }
    if (bubble) {
      bubble.classList.remove("hidden", "mood-scolding", "mood-warning", "mood-happy", "mood-speaking");
      if (buddyMood === "scolding" || buddyMood === "warning" || buddyMood === "happy") {
        bubble.classList.add("mood-" + buddyMood);
      } else {
        bubble.classList.add("mood-speaking");
      }
    }
    if (dotEl) {
      dotEl.className = "bp-status-dot" + (buddyMood === "scolding" ? " scolding" : buddyMood === "warning" ? " warning" : "");
    }
    if (o.logChat) appendBuddyChat("buddy", bubbleText);

    if (buddyMin && (buddyMood === "scolding" || buddyMood === "warning")) {
      buddyMin = false;
      try { localStorage.setItem("mphc_buddy_min", "0"); } catch (_) {}
      if (sb) sb.classList.remove("is-min");
      document.body.classList.remove("coach-min");
    }

    // Strict guard: speak out loud ONLY during mock/exam sessions OR explicit user chat/QotD/replay (never on login/refresh)
    const shouldSpeakVoice = settings.buddyVoice !== false && !o.silent && (Boolean(activeExam) || Boolean(o.manual));
    if (shouldSpeakVoice && "speechSynthesis" in window) {
      try {
        const synth = window.speechSynthesis;
        const wasActive = Boolean(synth.speaking || synth.pending || activeSpeechUtterance);
        stopBuddySpeech();
        const myToken = speechToken;
        let speechSource = String(ttsText || bubbleText || "");
        const needsHi = /[\u0900-\u097F]/.test(speechSource) || langCode === "hi";
        if (needsHi && !hasWorkingHindiVoice()) {
          if (o.fallbackTts) {
            speechSource = String(o.fallbackTts);
          } else {
            const latinOnly = speechSource.replace(/[\u0900-\u097F]+/g, " ").replace(/\s+/g, " ").trim();
            if (/[A-Za-z]{3,}/.test(latinOnly)) {
              speechSource = latinOnly;
            } else {
              playGeminiVoiceCue(buddyMood);
              if (o.manual) toast("Hindi voice pack isn't installed on this device — showing Hindi text above.");
              return;
            }
          }
        }
        const cleanSpeech = normalizeTtsText(speechSource, langCode) || "";
        const chunks = splitSpeechChunks(cleanSpeech, 140);
        if (!chunks.length) return;
        speechQueue = chunks.slice();

        const setSpeaking = (flag) => {
          buddyIsSpeaking = flag;
          if (sb) sb.classList.toggle("is-speaking", flag);
        };

        const finishAll = () => {
          if (myToken !== speechToken) return;
          activeSpeechUtterance = null;
          speechQueue = [];
          if (buddySpeechEndTimer) { clearTimeout(buddySpeechEndTimer); buddySpeechEndTimer = null; }
          if (buddyKeepAliveTimer) { clearInterval(buddyKeepAliveTimer); buddyKeepAliveTimer = null; }
          setSpeaking(false);
        };

        const speakNextChunk = (forceLocal) => {
          if (myToken !== speechToken) return;
          if (!speechQueue.length) { finishAll(); return; }
          const chunk = speechQueue[0];
          const chunkLang = detectSpeechLang(chunk, langCode);
          let retriedLocal = Boolean(forceLocal);
          const u = new SpeechSynthesisUtterance(chunk);
          activeSpeechUtterance = u;
          const chosenVoice = forceLocal ? pickLocalFallbackVoice(chunkLang) : pickPreferredVoice(chunkLang);
          if (chosenVoice) {
            u.voice = chosenVoice;
            u.lang = chosenVoice.lang || (chunkLang === "hi" ? "hi-IN" : "en-IN");
          } else if (chunkLang === "hi") {
            speechQueue.shift();
            if (speechQueue.length) speakNextChunk(false);
            else finishAll();
            return;
          } else {
            u.lang = "en-IN";
          }
          const vp = getCoachVoiceProfile(chosenVoice, buddyMood === "warning");
          u.pitch = vp.pitch;
          u.rate = vp.rate;
          u.volume = 1.0;

          if (buddySpeechEndTimer) clearTimeout(buddySpeechEndTimer);
          buddySpeechEndTimer = setTimeout(() => {
            if (myToken !== speechToken) return;
            if (!synth.speaking) {
              speechQueue.shift();
              speakNextChunk(false);
            } else {
              buddySpeechEndTimer = setTimeout(finishAll, 12000);
            }
          }, Math.max(4500, chunk.length * 140));

          u.onstart = () => {
            if (myToken !== speechToken) return;
            setSpeaking(true);
          };
          u.onend = () => {
            if (myToken !== speechToken) return;
            if (buddySpeechEndTimer) { clearTimeout(buddySpeechEndTimer); buddySpeechEndTimer = null; }
            speechQueue.shift();
            if (speechQueue.length) {
              buddySpeakDelayTimer = setTimeout(() => speakNextChunk(false), 45);
            } else {
              finishAll();
            }
          };
          u.onerror = (ev) => {
            if (myToken !== speechToken) return;
            const errType = (ev && ev.error) || "";
            if (errType === "canceled" || errType === "interrupted") {
              finishAll();
              return;
            }
            if (chosenVoice) failedVoiceKeys.add(voiceKey(chosenVoice));
            if (!retriedLocal) {
              retriedLocal = true;
              const fb = pickLocalFallbackVoice(chunkLang);
              if (fb) {
                buddySpeakDelayTimer = setTimeout(() => speakNextChunk(true), 70);
                return;
              }
            }
            speechQueue.shift();
            if (speechQueue.length) speakNextChunk(false);
            else finishAll();
          };
          try {
            if (typeof synth.resume === "function" && synth.paused) synth.resume();
            synth.speak(u);
          } catch (_) {
            finishAll();
          }
        };

        playGeminiVoiceCue(buddyMood);
        setSpeaking(true);
        // Android/Chrome keepalive prevents automatic pause mid-sentence
        buddyKeepAliveTimer = setInterval(() => {
          if (myToken !== speechToken) { clearInterval(buddyKeepAliveTimer); buddyKeepAliveTimer = null; return; }
          try { if (synth.paused && typeof synth.resume === "function") synth.resume(); } catch (_) {}
        }, 3200);
        // Allow async cancel flush + soft cue chime to settle so the first word is never swallowed
        buddySpeakDelayTimer = setTimeout(() => {
          if (myToken !== speechToken) return;
          speakNextChunk(false);
        }, wasActive ? 110 : 85);
      } catch (_) {
        stopBuddySpeech();
      }
    }
  }

  let buddyDialogSpin = 0;
  function pickVariant(arr) {
    buddyDialogSpin = (buddyDialogSpin + 1) % 997;
    return arr[buddyDialogSpin % arr.length];
  }

  const COACH_PERSONA_BANK = {
    gojo: {
      wrong_answer: [
        {
          bubbleHi: "अरे, जल्दबाज़ी कर दी! परीक्षक के ट्रैप शब्द से चूक गए — इस नियम को ध्यान से रिवाइज़ करो।",
          bubbleHinglish: "Arre, thodi jaldi kar di! Trap word miss ho gaya — explanation dekho aur rule revise karo.",
          ttsHi: "अरे, जल्दबाज़ी कर दी। परीक्षक के ट्रैप शब्द से चूक गए, इस नियम को ध्यान से रिवाइज़ करो।",
          en: "Careful—you walked right into the examiner's trap! Even Infinity slows down for tricky words. Check the rule below.",
          ttsEn: "Careful, you walked right into the trap! Read the rule calmly and lock it in.",
        },
        {
          bubbleHi: "यह विकल्प भ्रामक था — सभी विकल्प ध्यान से पढ़कर सही अवधारणा नोट कर लो।",
          bubbleHinglish: "Yeh trap option tha! Sare options dhyan se padho aur apna concept pakka karo.",
          ttsHi: "यह विकल्प भ्रामक था। सभी विकल्प ध्यान से पढ़कर सही अवधारणा पक्की करो।",
          en: "Missed that decoy! Read all four options twice—sharp eyes spot the twist before clicking.",
          ttsEn: "Missed that decoy! Read all four options twice, sharp eyes catch the twist.",
        },
      ],
      flippedFromRight: [{
        bubbleHi: "अरे! तुम्हारा पहला उत्तर बिल्कुल सही था — बिना प्रमाण के विकल्प मत बदला करो।",
        bubbleHinglish: "Arre! Pehla option bilkul sahi tha — bina pakke logic ke change mat kiya karo.",
        ttsHi: "अरे, तुम्हारा पहला विकल्प बिल्कुल सही था। बिना पक्के तर्क के उत्तर मत बदलो।",
        en: "Whoa—your first instinct actually had it! Don't second-guess yourself without proof.",
        ttsEn: "Whoa, your first instinct actually had it! Don't second-guess yourself without clear proof.",
      }],
      correct_answer: [
        {
          bubbleHi: "शानदार सटीकता! बिल्कुल निशाने पर — यही लय बनाए रखो।",
          bubbleHinglish: "Sahi hit! Ekdum crisp accuracy — isi rhythm se aage badho.",
          ttsHi: "शानदार सटीकता! बिल्कुल सही उत्तर, यही लय बनाए रखो।",
          en: "Clean hit! Sharp eyes—not even a fraction of a second wasted. Keep that domain steady!",
          ttsEn: "Clean hit! Sharp eyes. Keep that steady domain going!",
        },
        {
          bubbleHi: "बहुत बढ़िया! सटीक और आत्मविश्वास भरा उत्तर।",
          bubbleHinglish: "Bahut badhiya! Bilkul solid logic aur accuracy.",
          ttsHi: "बहुत बढ़िया! बिल्कुल सटीक और आत्मविश्वास भरा उत्तर।",
          en: "Easy! Clean read, zero hesitation—that's topper sharpness.",
          ttsEn: "Easy! Clean read, zero hesitation, that is topper sharpness.",
        },
      ],
      slow_question: [
        {
          bubbleHi: "अरे, एक ही प्रश्न पर पूरा समय मत लगाओ — इसे मार्क करके आगे बढ़ो!",
          bubbleHinglish: "Ek hi sawal me mat uljho! Mark for Review dabao aur next easy win par niklo.",
          ttsHi: "एक ही प्रश्न पर पूरा समय मत लगाओ। इसे मार्क करके तुरंत आगे बढ़ो!",
          en: "Hey, don't spend your whole Domain on one question! Mark it for review and teleport to the next easy win.",
          ttsEn: "Hey, don't spend all day on one question! Mark it for review and jump to the next win.",
        },
      ],
      tab_switch: [{
        bubbleHi: "अरे कहाँ भटके? पूरा ध्यान परीक्षा हॉल की स्क्रीन पर रखो!",
        bubbleHinglish: "Tab switch mat karo — poora focus screen par rakho!",
        ttsHi: "ध्यान मत भटकाओ, पूरा ध्यान परीक्षा की स्क्रीन पर रखो।",
        en: "Eyes back on the paper—don't break your Infinity concentration now!",
        ttsEn: "Eyes back on the paper! Keep your concentration locked inside the exam hall.",
      }],
    },
    mikasa: {
      wrong_answer: [
        {
          bubbleHi: "रुको, यह विकल्प भ्रामक था। ध्यान मत भटकाओ — नीचे की व्याख्या पढ़कर यह नियम पक्का करो।",
          bubbleHinglish: "Ruko, yeh option trap tha. Focus mat khona — explanation padhkar is rule ko pakka karo.",
          ttsHi: "रुको, यह विकल्प भ्रामक था। ध्यान मत भटकाओ, व्याख्या पढ़कर यह नियम अभी पक्का करो।",
          en: "Wait—that option was a decoy. Don't lose focus. Inspect the keyword in the explanation and lock this rule in.",
          ttsEn: "Wait, that option was a decoy. Stay focused, read the explanation carefully, and revise this rule.",
        },
        {
          bubbleHi: "यहाँ सटीकता टूटी — नकारात्मक शब्द ध्यान से पढ़ो और इसे दोहराओ।",
          bubbleHinglish: "Yahan accuracy chooki — negative words dhyan se dekho aur concept revise karo.",
          ttsHi: "यहाँ सटीकता टूटी है। नकारात्मक शब्द ध्यान से पढ़कर इसे दोबारा दोहराओ।",
          en: "Precision slipped here. Re-read the cue words carefully and eliminate traps before choosing.",
          ttsEn: "Precision slipped here. Read the cue words carefully and revise this concept.",
        },
      ],
      flippedFromRight: [{
        bubbleHi: "तुम्हारा पहला उत्तर सही था। अपनी तैयारी पर भरोसा रखो और बदलाव से पहले जांचो।",
        bubbleHinglish: "Pehla answer sahi tha. Apni tayyari par bharosa rakho — change karne se pehle check karo.",
        ttsHi: "तुम्हारा पहला उत्तर बिल्कुल सही था। बदलने से पहले कारण की जांच अवश्य करो।",
        en: "Your first pick was accurate. Trust your preparation and verify carefully before changing.",
        ttsEn: "Your first pick was accurate. Trust your preparation before switching options.",
      }],
      correct_answer: [
        {
          bubbleHi: "सटीक प्रहार। शांत और एकाग्र रहकर इसी तरह आगे बढ़ो।",
          bubbleHinglish: "Sahi strike! Calm aur focused rehkar aage badho.",
          ttsHi: "सटीक उत्तर। शांत और एकाग्र रहकर इसी तरह आगे बढ़ो।",
          en: "Target cleared. Clean reading and resolute focus—keep executing step by step.",
          ttsEn: "Target cleared. Clean reading and sharp focus, keep executing.",
        },
        {
          bubbleHi: "बिल्कुल सही। यही अनुशासन परीक्षा हॉल में काम आएगा।",
          bubbleHinglish: "Bilkul sahi. Yahi discipline exam hall me kaam aayega.",
          ttsHi: "बिल्कुल सही। यही अनुशासन परीक्षा में जीत दिलाएगा।",
          en: "Spot on. Stay composed and carry that exact precision to the next question.",
          ttsEn: "Spot on. Stay composed and carry that precision forward.",
        },
      ],
      slow_question: [
        {
          bubbleHi: "इस प्रश्न पर बहुत समय निकल रहा है — तुरंत मार्क करके अगले प्रश्न पर बढ़ो।",
          bubbleHinglish: "Is question par time zyada lag raha hai — mark karo aur turant aage badho.",
          ttsHi: "इस प्रश्न पर समय अधिक निकल रहा है। इसे मार्क करके तुरंत अगले प्रश्न पर बढ़ो।",
          en: "Hold on—this question is draining your clock. Mark it for review and move forward immediately.",
          ttsEn: "Hold on, this question is draining your clock. Mark it and move forward now.",
        },
      ],
      tab_switch: [{
        bubbleHi: "परीक्षा स्क्रीन से बाहर मत जाओ — अपना ध्यान लक्ष्य पर केंद्रित रखो।",
        bubbleHinglish: "Exam window se bahar mat jao — apna focus paper par rakhna.",
        ttsHi: "परीक्षा स्क्रीन पर बने रहो और पूरा ध्यान प्रश्नपत्र पर रखो।",
        en: "Stay locked inside the exam window. Do not let your focus drift.",
        ttsEn: "Stay locked inside the exam window. Keep your focus steady.",
      }],
    },
  };

  function buddyReact(eventType, ctx) {
    const c = ctx || {};
    const now = Date.now();
    if (!c.force && now - buddyLastSpokenAt < 3200) return;
    buddyLastSpokenAt = now;

    const lang = resolveBuddyLang();
    const uiHi = settings.lang === "hi";
    const name = (settings.candidateName || "Friend").split(/\s+/)[0];
    const persona = getCoachPersona();
    const pBank = COACH_PERSONA_BANK[persona] || COACH_PERSONA_BANK.gojo;

    const pickMsg = (variants) => {
      const item = pickVariant(variants);
      if (lang === "hi") {
        const bubble = uiHi ? item.bubbleHi : (item.bubbleHinglish || item.bubbleHi);
        return { bubble, tts: item.ttsHi || item.bubbleHi };
      }
      return { bubble: item.en, tts: item.ttsEn || item.en };
    };

    if (eventType === "wrong_answer") {
      if (c.source !== "qotd") return;
      const list = c.flippedFromRight ? pBank.flippedFromRight : pBank.wrong_answer;
      const msg = pickMsg(list);
      buddySpeak(msg.bubble, msg.tts, lang, "scolding", { logChat: true, silent: !!c.quietThreshold, manual: !!c.manual });
      return;
    }

    if (eventType === "correct_answer") {
      if (c.source !== "qotd") return;
      if (c.streak >= 3) {
        const sMsg = persona === "mikasa"
          ? {
              bubbleHi: `लगातार ${c.streak} सही उत्तर! तुम्हारा फ़ोकस अटूट है — ऐसे ही चलते रहो, ${name}।`,
              bubbleHinglish: `${c.streak} lagatar sahi! Tumhara focus solid hai — aise hi execute karte raho, ${name}.`,
              ttsHi: `लगातार ${c.streak} सही उत्तर! तुम्हारा फ़ोकस बहुत मज़बूत है, ऐसे ही आगे बढ़ो।`,
              en: `${c.streak} straight hits! Your focus is unbreakable right now—keep executing, ${name}.`,
              ttsEn: `${c.streak} straight hits! Your focus is sharp and steady, keep going.`,
            }
          : {
              bubbleHi: `अरे वाह! लगातार ${c.streak} सही उत्तर — लगता है आज तुम पूरे फ़ॉर्म में हो, ${name}!`,
              bubbleHinglish: `Kya baat hai ${name}! ${c.streak} in a row sahi — aaj full Infinity streak mode ON hai!`,
              ttsHi: `शानदार ${name}! लगातार ${c.streak} सही उत्तर, आज पूरी रफ़्तार और सटीकता चल रही है!`,
              en: `${c.streak} straight wins, ${name}! Looks like Six Eyes accuracy is fully awake today!`,
              ttsEn: `${c.streak} straight wins! Looks like Six Eyes accuracy is wide awake today!`,
            };
        const chosen = lang === "hi"
          ? { bubble: uiHi ? sMsg.bubbleHi : sMsg.bubbleHinglish, tts: sMsg.ttsHi }
          : { bubble: sMsg.en, tts: sMsg.ttsEn };
        buddySpeak(chosen.bubble, chosen.tts, lang, "happy", { logChat: true, manual: !!c.manual });
        return;
      }
      const msg = pickMsg(pBank.correct_answer);
      buddySpeak(msg.bubble, msg.tts, lang, "happy", { manual: !!c.manual });
      return;
    }

    if (eventType === "slow_question") {
      if (activeExam && activeExam.sess.coach === false) return;
      const msg = pickMsg(pBank.slow_question);
      buddySpeak(msg.bubble, msg.tts, lang, "warning", { logChat: true });
      return;
    }

    if (eventType === "exam_time_low") {
      if (activeExam && activeExam.sess.coach === false) return;
      const mins = Math.max(1, Math.round((c.leftSec || 300) / 60));
      const msg = persona === "mikasa" ? {
        bubbleHi: c.urgent ? "अंतिम 1 मिनट शेष — बिना घबराए सभी उत्तर सुरक्षित करो!" : `केवल ${mins} मिनट बचे हैं — सटीक रहते हुए शेष प्रश्न पूरे करो।`,
        bubbleHinglish: c.urgent ? "Last 1 minute bacha hai — shaant rehkar final answers lock karo!" : `Sirf ${mins} minutes bache hain — tezi aur accuracy se finish karo.`,
        ttsHi: c.urgent ? "अंतिम एक मिनट बचा है। शांत रहकर अपने उत्तर सुरक्षित करो।" : `केवल ${mins} मिनट शेष हैं। शांत और तेज़ गति से बचे प्रश्न पूरे करो।`,
        en: c.urgent ? "Final minute—stay disciplined and lock every answer!" : `Only ${mins} minutes remaining—keep moving cleanly and finish strong.`,
        ttsEn: c.urgent ? "Final minute remaining! Stay disciplined and lock in your answers." : `Only ${mins} minutes remaining. Stay composed and finish strong.`,
      } : {
        bubbleHi: c.urgent ? "अंतिम 1 मिनट! रिलैक्स रहकर सारे बचे उत्तर लॉक कर दो!" : `बस ${mins} मिनट बचे हैं — शांत दिमाग से फिनिश लाइन पार करो!`,
        bubbleHinglish: c.urgent ? "Last 1 minute! Chill rehkar bache answers fatafat lock karo!" : `Sirf ${mins} minutes baaki hain — easy finish maaro, panic nahi!`,
        ttsHi: c.urgent ? "अंतिम एक मिनट बचा है! बिना घबराए अपने बचे उत्तर जल्दी लॉक करो।" : `बस ${mins} मिनट बचे हैं। शांत दिमाग से आसान सवाल पूरे करो।`,
        en: c.urgent ? "Last 60 seconds! Lock those final answers cleanly—no panic!" : `${mins} minutes left on the clock—cruise smoothly through your marked questions!`,
        ttsEn: c.urgent ? "Last 60 seconds! Lock your final answers cleanly, no panic." : `${mins} minutes left on the clock. Stay cool and finish strong!`,
      };
      const chosen = lang === "hi"
        ? { bubble: uiHi ? msg.bubbleHi : msg.bubbleHinglish, tts: msg.ttsHi }
        : { bubble: msg.en, tts: msg.ttsEn };
      buddySpeak(chosen.bubble, chosen.tts, lang, "warning", { logChat: true });
      return;
    }

    if (eventType === "tab_switch") {
      const msg = pickMsg(pBank.tab_switch);
      buddySpeak(msg.bubble, msg.tts, lang, "scolding", { logChat: true });
      return;
    }

    if (eventType === "exam_start") {
      const msg = pickMsg(persona === "mikasa" ? [{
        bubbleHi: `तैयार हो जाओ ${name}। शांत दिमाग, साफ़ दृष्टि — पहला आसान राउंड जल्दी पूरा करो।`,
        bubbleHinglish: `Ready raho ${name}. Shaant dimaag aur sharp focus se pehla round clear karo.`,
        ttsHi: `तैयार हो जाओ ${name}। शांत मन और तेज़ एकाग्रता से हर प्रश्न पढ़कर हल करो।`,
        en: `Stay disciplined, ${name}. Read cues carefully, clear easy questions fast, and guard your accuracy.`,
        ttsEn: `Stay disciplined, ${name}. Read cues carefully, clear fast questions first, and protect your accuracy.`,
      }] : [{
        bubbleHi: `चलो ${name}, डोमेन ऑन है! मज़े से पेपर सॉल्व करो — बस ट्रैप शब्दों से सावधान रहना।`,
        bubbleHinglish: `Chalo ${name}, game on! Relax hokar solve karo — bas trap words par nazar rakhna.`,
        ttsHi: `चलो ${name}, शुरुआत करते हैं। शांत मन से ट्रैप शब्दों को देखते हुए आराम से हल करो।`,
        en: `Alright ${name}, Domain's up! Stay relaxed, spot those examiner traps early, and dominate this set.`,
        ttsEn: `Alright ${name}, game on! Stay relaxed, spot the examiner traps early, and have a crisp mock.`,
      }]);
      buddySpeak(msg.bubble, msg.tts, lang, "happy", { logChat: true, manual: !!c.manual });
      return;
    }

    if (eventType === "exam_pause") {
      const msg = pickMsg([{
        bubbleHi: "थोड़ा विश्राम लो, पानी पियो और फिर नए फोकस के साथ लौटो।",
        bubbleHinglish: "Chhota break lo, paani piyo aur fresh focus ke saath wapas aao.",
        ttsHi: "थोड़ा आराम लो, पानी पियो और फिर नई ऊर्जा से शुरू करो।",
        en: "Quick breather! Sip water, reset your eyes, and jump back fresh.",
        ttsEn: "Take a quick breather, sip some water, and return fresh.",
      }]);
      buddySpeak(msg.bubble, msg.tts, lang, "thinking", { silent: true });
      return;
    }

    if (eventType === "exam_submit") {
      const p = Math.round(Number(c.pct || 0));
      const wr = Number(c.wrong || 0);
      const msg = p >= 75
        ? pickMsg(persona === "mikasa" ? [{
            bubbleHi: `मज़बूत प्रदर्शन ${name} — ${p}%। अब ${wr} गलत प्रश्न देखकर अपनी धार और तेज़ करो।`,
            bubbleHinglish: `Solid ${p}%, ${name}. Ab bas ${wr} galat questions review karke perfection pakdo.`,
            ttsHi: `मज़बूत स्कोर ${name}, ${p} प्रतिशत। अब ${wr} गलत प्रश्नों को देखकर अपनी धार और तेज़ करो।`,
            en: `Strong execution, ${name}—${p}%. Review those ${wr} misses so no trap gets past you again.`,
            ttsEn: `Strong execution, ${name}, ${p} percent. Review those ${wr} misses cleanly.`,
          }] : [{
            bubbleHi: `कमाल कर दिया ${name}! ${p}% स्कोर — बस ${wr} गलत सवाल देख लो, रैंक पक्की समझो!`,
            bubbleHinglish: `Zabardast ${name}! ${p}% aaya — bas woh ${wr} galtiyan check kar lo, top form chal raha hai!`,
            ttsHi: `कमाल कर दिया ${name}! ${p} प्रतिशत स्कोर मिला। बस इन ${wr} सवालों की समीक्षा कर लो।`,
            en: `Whoa, ${p}%, ${name}! Clean sweep—inspect those ${wr} misses and you're basically untouchable!`,
            ttsEn: `Awesome ${p} percent, ${name}! Check those ${wr} misses and you'll be unbeatable.`,
          }])
        : pickMsg(persona === "mikasa" ? [{
            bubbleHi: `${p}% स्कोर रहा। घबराना नहीं — मिस्टेक नोटबुक से ${wr} प्रश्न सुधारकर दुबारा कोशिश करो।`,
            bubbleHinglish: `${p}% score raha. Himmat rakho — Mistake Notebook se ${wr} traps revise karke wapas aao.`,
            ttsHi: `${p} प्रतिशत स्कोर रहा। हिम्मत रखो, मिस्टेक नोटबुक से इन ${wr} प्रश्नों को पक्का करो।`,
            en: `${p}% with ${wr} wrong. Do not back down—drill those missed concepts in Mistake Notebook and raise your floor.`,
            ttsEn: `${p} percent with ${wr} wrong. Drill those missed concepts in your Mistake Notebook right away.`,
          }] : [{
            bubbleHi: `${p}% रहा — कोई टेंशन नहीं! ये ${wr} गलत प्रश्न सीख लिए तो अगले मॉक में स्कोर अपने-आप उड़ेगा।`,
            bubbleHinglish: `${p}% score raha — tension mat lo! Yeh ${wr} traps samajh lo, next attempt me pakka jump aayega.`,
            ttsHi: `${p} प्रतिशत रहा, कोई चिंता नहीं। इन ${wr} प्रश्नों को रिवाइज़ करो, अगले मॉक में बड़ा सुधार होगा।`,
            en: `Landed at ${p}% (${wr} misses). No stress—turn those misses into XP in Mistake Notebook and watch your next score jump!`,
            ttsEn: `Landed at ${p} percent with ${wr} misses. Turn those misses into XP in Mistake Notebook!`,
          }]);
      buddySpeak(msg.bubble, msg.tts, lang, p >= 75 ? "happy" : "scolding", { logChat: true });
      return;
    }

    if (eventType === "portal_greet") {
      const msg = pickMsg(persona === "mikasa" ? [{
        bubbleHi: `नमस्ते ${name}, मैं मिकासा हूँ। आज का अभ्यास लक्ष्य तय करें — किस मॉक से शुरू करना है?`,
        bubbleHinglish: `Hello ${name}, Mikasa here. Aaj ka target set karte hain — kaunsa mock shuru karein?`,
        ttsHi: `नमस्ते ${name}, मैं मिकासा हूँ। चलिए आज का लक्ष्य शुरू करते हैं।`,
        en: `Mikasa ready, ${name}. Lock your focus and pick today's mock.`,
        ttsEn: `Mikasa ready, ${name}. Lock your focus and pick today's mock.`,
      }] : [{
        bubbleHi: `यो ${name}! मैं गोजो हूँ — चलो आज मॉक में फुल स्कोर की तैयारी करते हैं!`,
        bubbleHinglish: `Yo ${name}! Gojo ready hai — chalo aaj mock phodte hain!`,
        ttsHi: `नमस्ते ${name}! मैं गोजो हूँ — चलिए आज पूरे आत्मविश्वास से अभ्यास करते हैं।`,
        en: `Yo ${name}! Gojo here—tap me anytime for strategy, shortcuts, or QotD coaching.`,
        ttsEn: `Yo ${name}! Gojo here, tap me anytime for shortcuts, MP GK, or coaching.`,
      }]);
      buddySpeak(msg.bubble, msg.tts, lang, "happy", { silent: !c.speakGreet, logChat: true });
      return;
    }

    const tips = getBuddyTips();
    const tipTxt = tips[buddyTipIdx % tips.length];
    buddySpeak(tipTxt, tipTxt, lang, "thinking", { logChat: false, manual: !!c.manual, silent: !c.manual });
  }

  const COACH_KNOWLEDGE_BASE = [
    {
      rx: /cutoff|cut.?off|safe|score.?plan|time.?split|budget|strategy|blueprint|120/i,
      mood: "happy",
      replyHi: "MPHC प्रारंभिक रणनीति: 100 अंक (120 मिनट, शून्य नेगेटिव मार्किंग)! सुरक्षित कटऑफ लक्ष्य 82–88। समय बँटवारा: GK 10m, हिंदी 10m, अंग्रेजी 10m, कंप्यूटर 10m, गणित/तर्क 55m + 25m बफ़र। कोई भी प्रश्न खाली न छोड़ें!",
      replyHinglish: "MPHC Cutoff Target: 82–88/100 (Zero Negative Marking!). Time Split (120m): GK 10m + Hindi 10m + English 10m + Computer 10m + Maths 55m + 25m Review. Koi bhi Q khali mat chhodo!",
      replyEn: "MPHC Safe Target is 82–88 out of 100 with NO negative marking (+1/0)! Optimal 120m split: GK 10m, Hindi 10m, English 10m, Computer 10m, Maths & Reasoning 55m, plus 25m review buffer. Attempt all 100!",
    },
    {
      rx: /mp.?gk|madhya|jabalpur|narmada|high.?court|indore|gwalior|state|bhopal/i,
      mood: "happy",
      replyHi: "म.प्र. सामान्य ज्ञान क्विक पैक: म.प्र. हाई कोर्ट स्थापना 1 नवंबर 1956 (मुख्य पीठ जबलपुर; खंडपीठ इंदौर व ग्वालियर, 1968)। अनुच्छेद 214–231 उच्च न्यायालय। नर्मदा (अमरकंटक), कूनो व कान्हा राष्ट्रीय उद्यान, भीमबेटका और सांची स्तूप पक्के करें।",
      replyHinglish: "MP GK Vault: MP High Court estab. 1 Nov 1956 (Principal Seat: Jabalpur; Benches: Indore & Gwalior 1968). Articles 214–231 cover High Courts! Revise Narmada origin Amarkantak, Kuno, Kanha, Khajuraho & Sanchi.",
      replyEn: "MP GK Key Facts: MP High Court (Nov 1, 1956) Principal Seat is Jabalpur with Benches at Indore & Gwalior (est. 1968). Articles 214–231 cover High Courts. Revise Narmada rivers, Kanha/Kuno parks, and UNESCO heritage sites!",
    },
    {
      rx: /polity|constit|article|writ|fundamental|dpsp|president|governor|parliament/i,
      mood: "thinking",
      replyHi: "संविधान शॉर्टकट: भाग-3 (अनु. 12–35 मूल अधिकार), अनु. 32 संवैधानिक उपचार व 5 रिट (बंदी प्रत्यक्षीकरण, परमादेश, प्रतिषेध, उत्प्रेषण, अधिकार पृच्छा), अनु. 226 उच्च न्यायालय की रिट शक्ति, अनु. 368 संशोधन प्रक्रिया।",
      replyHinglish: "Polity Shortcut: Fundamental Rights Art 12–35, Writ Jurisdiction Art 32 (SC) & Art 226 (HC — wider than SC!), DPSP Art 36–51, Fundamental Duties Art 51A (42nd Amendment 1976), Amendment Art 368.",
      replyEn: "Polity Cheat Code: Fundamental Rights Art. 12–35; Supreme Court writs under Art. 32 & High Court writs under Art. 226 (broader scope!); DPSP Art. 36–51; Fundamental Duties Art. 51A; Amendment Art. 368.",
    },
    {
      rx: /hindi|samas|sandhi|alankar|vartani|paryay|vilom|muhav|हिंदी|समास|संधि|अलंकार/i,
      mood: "happy",
      replyHi: "हिंदी स्कोर बूस्टर: 6 समास ट्रिक — अव्ययीभाव (पहला पद उपसर्ग/अव्यय), तत्पुरुष (कारक चिन्ह लोप), कर्मधारय (विशेषण-विशेष्य), द्विगु (प्रथम पद संख्यावाची), द्वंद्व (और/या लोप), बहुव्रीहि (तीसरा अर्थ)। वर्तनी में 'उज्ज्वल', 'कवयित्री', 'आशीर्वाद' और 'अहल्या' ज़रूर देखें।",
      replyHinglish: "Hindi Booster: 6 Samas — Avyayibhav (prefix), Tatpurush (karak case), Karmadharaya (adjective-noun), Dwigu (number first e.g. Chauraha), Dwandwa (aur/or e.g. Mata-Pita), Bahuvrihi (3rd meaning e.g. Dashanan). Vartani traps: Ujjwal, Kavayitri, Ashirwad!",
      replyEn: "Hindi Booster: Remember the 6 Samas cues — Dwigu starts with a number, Dwandwa joins opposites with aur/ya, Bahuvrihi points to a third symbolic meaning! Double-check classic Vartani traps like Ujjwal, Kavayitri, and Ashirwad.",
    },
    {
      rx: /comput|typ|wpm|shortcut|osi|memory|ram|rom|tcp|key|f1|ctrl|कंप्यूटर|टाइपिंग/i,
      mood: "happy",
      replyHi: "कंप्यूटर व टाइपिंग मास्टरी: OSI 7 लेयर ट्रिक — 'Please Do Not Throw Sausage Pizza Away' (Physical, Data Link, Network, Transport, Session, Presentation, Application)। कोर्ट टाइपिंग: पहले 95%+ सटीकता बनाएं, बैकस्पेस सीमित रखें, फिर गति बढ़ाएं (Practice Lab खोलें)।",
      replyHinglish: "Computer + Typing Rule: OSI 7 Layers — Please Do Not Throw Sausage Pizza Away (Physical to Application). Ctrl+H Replace, Ctrl+K Hyperlink, F12 Save As, F7 Spell Check. Typing Lab me pehle 96% accuracy rakho phir speed badhao!",
      replyEn: "Computer & Typing Tip: Memorize OSI 7 layers with 'Please Do Not Throw Sausage Pizza Away' (Physical up to Application). Remember F7 Spell Check, F12 Save As, Ctrl+K Hyperlink. In Typing Lab, lock 96%+ accuracy before chasing WPM!",
    },
    {
      rx: /math|reas|formula|ci|si|clock|syllog|percent|ratio|profit|speed|गणित/i,
      mood: "thinking",
      replyHi: "गणित व तर्क सूत्र: घड़ी की सुइयों का कोण = |30H − 5.5M|। 2 वर्ष CI−SI अंतर = P×(r/100)²। औसत चाल = 2xy/(x+y)। नाव/धारा: अनुकूल (u+v), प्रतिकूल (u−v)। 1/6 = 16.67%, 1/7 = 14.28%, 1/8 = 12.5%, 1/12 = 8.33% याद रखें!",
      replyHinglish: "Maths/Reasoning Pack: Clock Angle = |30H - 5.5M|; 2-yr CI-SI diff = P*(r/100)^2; Avg Speed = 2xy/(x+y). Fraction table: 1/6=16.67%, 1/7=14.28%, 1/8=12.5%, 1/9=11.11%, 1/12=8.33%!",
      replyEn: "Maths & Reasoning Formulas: Clock angle = |30H minus 5.5M|; 2-year CI minus SI difference = P times (r/100)^2; equal-distance Average Speed = 2xy/(x+y). Keep fractions 1/6 (16.67%), 1/7 (14.28%), and 1/8 (12.5%) instant!",
    },
    {
      rx: /eng|gram|tense|passive|scarcely|neither|either|error|synonym|antonym/i,
      mood: "thinking",
      replyHi: "अंग्रेज़ी ग्रामर ट्रैप: Each, Every, Either, Neither के साथ एकवचन क्रिया लगती है। Neither–Nor व Either–Or में क्रिया नजदीकी कर्ता के अनुसार आती है। Scarcely/Hardly के बाद 'when' तथा No sooner के बाद 'than' आता है।",
      replyHinglish: "English Grammar Traps: Each/Every/Either/Neither -> Singular verb! Neither A nor B -> verb follows nearest subject B! Hardly/Scarcely takes 'when', No sooner takes 'than'. Never use 'until/unless' with 'not'!",
      replyEn: "English Grammar Rules: Each, Every, Either, and Neither take a singular verb. In Neither-Nor / Either-Or, the verb agrees with the nearest subject. Pair Hardly/Scarcely with 'when', and No sooner with 'than'!",
    },
    {
      rx: /neg|ssc|minus|0\.25|marks|marking/i,
      mood: "warning",
      replyHi: "मार्किंग नियम: MPHC में (+1 / 0) यानी कोई नेगेटिव मार्किंग नहीं है — सभी 100 प्रश्न हल करें। जबकि SSC / MPESB मोड में (+1 / −0.25) लागू होता है — केवल तभी अनुमान लगाएँ जब कम-से-कम 2 विकल्प बाहर हों।",
      replyHinglish: "Marking Strategy: MPHC (+1/0) me zero penalty hai — 100/100 attempt karo! SSC (-0.25) mode me tabhi attempt karo jab kam se kam 2 wrong options eliminate ho jayein.",
      replyEn: "Marking Rule: MPHC Prelims uses +1 / 0 with zero negative penalty—answer all 100! Under SSC / -0.25 mode, guess only after cleanly eliminating at least 2 options.",
    },
  ];

  function askStudyBuddy(rawInput) {
    const q = String(rawInput || "").trim();
    if (!q) return;
    appendBuddyChat("user", q);
    const low = q.toLowerCase();
    const lang = resolveBuddyLang();
    const uiHi = settings.lang === "hi";
    const stats = getOverallStats();
    const weakest = getWeakestSectionFromHistory();
    const openMk = mistakes.filter((m) => !m.mastered).length;
    const persona = getCoachPersona();
    const pNameHi = persona === "mikasa" ? "मिकासा" : "गोजो";

    let replyHi = "", replyHinglish = "", replyEn = "", mood = "thinking";
    const kbHit = COACH_KNOWLEDGE_BASE.find((entry) => entry.rx.test(low));
    if (/weak|kamzor|कमज़ोर|score|अंक|progress|status|kais/i.test(low)) {
      if (weakest) {
        const sLbl = secName(weakest.id, true);
        replyHi = `${sLbl} अभी सबसे कमज़ोर अनुभाग है (${weakest.acc}% सटीकता)। आज इसके 20 प्रश्न ड्रिल करें और ${openMk} मिस्टेक प्रश्न रिवाइज़ करें।`;
        replyHinglish = `${sLbl} abhi sabse weak section hai (${weakest.acc}% accuracy). Aaj iske 20 Qs drill karein aur ${openMk} mistakes revise karein.`;
        replyEn = `${sLbl} is currently your lowest section at ${weakest.acc}% accuracy. Run a 20-question section drill there and clear ${openMk} Mistake Notebook items.`;
        mood = "scolding";
      } else if (stats.completedCount > 0) {
        replyHi = `आपका औसत स्कोर ${stats.avgPct.toFixed(1)}% और सर्वश्रेष्ठ स्कोर ${stats.bestPct.toFixed(1)}% है। ${openMk} सहेजी गलतियाँ रिवाइज़ करें।`;
        replyHinglish = `Aapka avg score ${stats.avgPct.toFixed(1)}% aur best ${stats.bestPct.toFixed(1)}% hai! Bas ${openMk} open mistakes revise karein.`;
        replyEn = `Your average is ${stats.avgPct.toFixed(1)}% with a ${stats.bestPct.toFixed(1)}% best! Revise your ${openMk} saved mistakes to climb cleanly.`;
        mood = "happy";
      } else {
        replyHi = "अभी तक कोई फुल मॉक पूरा नहीं हुआ है — पहले क्विक 10 या मॉक 1 शुरू करें, फिर मैं आपके कमज़ोर अनुभाग बताऊँगा।";
        replyHinglish = "Abhi tak koi full mock complete nahi hua — Quick 10 ya Mock 1 start karein, phir main weak sections bataunga.";
        replyEn = "You haven't finished a full mock yet—start Quick 10 or Mock 1 and I'll pinpoint your weak sections automatically.";
      }
    } else if (/revise|mistake|galat|गलत|रिवाइज|book|star/i.test(low)) {
      if (openMk > 0) {
        const sample = mistakes.find((m) => !m.mastered && m.q);
        const top = sample && sample.q ? (sample.q.topic || secName(sample.q.sec, true)) : "Weak Concepts";
        replyHi = `आपकी मिस्टेक नोटबुक में ${openMk} प्रश्न शेष हैं (जैसे: ${top})। आज 'Mistakes' टैब में इनका अभ्यास करें।`;
        replyHinglish = `Mistake Notebook me ${openMk} questions pending hain (e.g. ${top}). Inhe revise karein taaki repeat errors na hon.`;
        replyEn = `You have ${openMk} pending questions in your Mistake Notebook (such as ${top}). Drill them now so traps never repeat.`;
        mood = "scolding";
      } else {
        replyHi = "शानदार! कोई ओपन मिस्टेक शेष नहीं है — फ़्लैशकार्ड डेक में ड्यू कार्ड्स दोहराएँ।";
        replyHinglish = "Badhiya! Koi open mistake pending nahi hai — Flashcards ke due cards revise karein.";
        replyEn = "Zero open mistakes right now! Review your Due Flashcards in the Practice Lab to lock long-term recall.";
        mood = "happy";
      }
    } else if (/trick|memory|yaad|ट्रिक|hint|card/i.test(low)) {
      const card = FLASHCARDS[Math.floor(Math.random() * FLASHCARDS.length)];
      replyHi = `फ़्लैशकार्ड ट्रिक (${card.cat}): ${card.frontHi} → ${card.backHi}`;
      replyHinglish = `Quick Trick (${card.cat}): ${card.frontEn} => ${card.backEn}`;
      replyEn = `Quick Trick (${card.cat}): ${card.frontEn} — ${card.backEn}`;
      mood = "happy";
    } else if (kbHit) {
      replyHi = kbHit.replyHi;
      replyHinglish = kbHit.replyHinglish;
      replyEn = kbHit.replyEn;
      mood = kbHit.mood || "happy";
    } else if (/\bpomo|focus\s*timer|start\s*(focus|timer)|\btimer\b|\bclock\b|waqt|वक्त|कितना समय/i.test(low)) {
      if (activeExam) {
        const rem = formatClock(activeExam.sess.timeLeft);
        const qt = activeExam.sess.times[activeExam.sess.currentIdx] || 0;
        replyHi = `परीक्षा में अभी ${rem} शेष हैं और इस प्रश्न पर ${qt} सेकंड हुए हैं। शांत मन से गति बनाए रखें।`;
        replyHinglish = `Exam me ${rem} baaki hain aur is question par ${qt}s ho gaye. Calm rehkar steady pace rakhein.`;
        replyEn = `${rem} left on the exam clock and ${qt}s spent on this question. Keep your rhythm steady!`;
      } else {
        if (!pomoHandle) togglePomoTimer();
        replyHi = "25-मिनट डीप फ़ोकस पोमोडोरो टाइमर शुरू हो गया है — विकर्षण दूर रखें और लक्ष्य पर ध्यान दें।";
        replyHinglish = "25-minute Focus Timer start ho gaya hai! Distractions door rakhein aur focus karein.";
        replyEn = "Started your 25-minute Deep Focus timer! Silence distractions and complete one clean block.";
      }
      mood = "warning";
    } else if (/motiv|pep|himmat|हिम्मत|bore|tired|thak|dar/i.test(low)) {
      if (persona === "mikasa") {
        replyHi = "डर या थकान से रुकना विकल्प नहीं है। छोटी-छोटी सटीकता ही बड़ा स्कोर बनाती है — एक और सेट पूरे अनुशासन से हल करो।";
        replyHinglish = "Dar ya thakaan se rukna option nahi hai. Chhoti-chhoti accuracy hi rank banati hai — ek aur set focus se solve karo.";
        replyEn = "Standing still won't move your rank forward. Discipline beats mood—finish one more clean drill and inspect your misses.";
      } else {
        replyHi = "टेंशन मत लो — शीर्ष रैंकर जादू नहीं करते, वे बस पुराने मॉक की गलतियाँ रिवाइज़ करते रहते हैं। अगला सेट आराम से जीतेंगे!";
        replyHinglish = "Relax raho! Toppers koi magic nahi karte — bas purani galtiyan repeat nahi karte. Chalo next drill phodte hain!";
        replyEn = "Don't overthink it—top rankers aren't superhuman, they just refuse to repeat old mistakes. Reset, breathe, and run one more clean drill!";
      }
      mood = "happy";
    } else {
      replyHi = `मैं ${pNameHi} कोच तैयार हूँ! मुझसे पूछें: 'cutoff', 'MP GK', 'Hindi samas', 'computer', 'maths formulas', 'English grammar', या 'weak areas'!`;
      replyHinglish = `Main ${persona === "mikasa" ? "Mikasa" : "Gojo"} Coach ready hoon! Mujhse puchhein: cutoff plan, MP GK, Hindi rules, Computer shortcuts, ya weak areas.`;
      replyEn = `${persona === "mikasa" ? "Mikasa" : "Gojo"} Coach ready! Ask me about cutoff plan, MP GK, Polity articles, Hindi Samas, Computer/Typing, Maths formulas, English grammar traps, or your weak areas.`;
      mood = "speaking";
    }

    const bubble = lang === "hi" ? (uiHi ? replyHi : replyHinglish) : replyEn;
    const tts = lang === "hi" ? replyHi : replyEn;
    buddySpeak(bubble, tts, lang, mood, { logChat: true, manual: true, durationMs: 7600 });
  }

  function syncBuddyUi() {
    const sb = document.getElementById("study-buddy");
    if (!sb) return;
    const persona = getCoachPersona();
    const isMikasa = persona === "mikasa";
    sb.classList.toggle("is-min", !!buddyMin);
    document.body.classList.toggle("coach-min", !!buddyMin);
    try { document.documentElement.setAttribute("data-coach-persona", persona); } catch (_) {}
    const vBtn = document.getElementById("buddy-voice-toggle");
    const vMini = document.getElementById("buddy-voice-mini");
    const voiceOn = settings.buddyVoice !== false;
    if (vBtn) {
      vBtn.classList.toggle("active", voiceOn);
      vBtn.textContent = voiceOn ? "🔊 Voice ON" : "🔇 Muted";
    }
    if (vMini) {
      vMini.textContent = voiceOn ? "🔊" : "🔇";
      vMini.classList.toggle("muted", !voiceOn);
    }
    const cBtn = document.getElementById("buddy-coach-toggle");
    const coachOn = activeExam ? (activeExam.sess.coach !== false) : (settings.buddyCoach !== false);
    if (cBtn) {
      cBtn.classList.toggle("active", coachOn);
      cBtn.textContent = coachOn ? "⏱ Timer Hints ON" : "🤫 Strict Silent";
    }
    const bl = settings.buddyLang || "auto";
    document.querySelectorAll("[data-buddy-lang]").forEach((b) => b.classList.toggle("active", b.dataset.buddyLang === bl));
    const st = settings.buddyStyle || "kdrama";
    document.querySelectorAll("[data-buddy-style]").forEach((b) => {
      b.classList.toggle("active", b.dataset.buddyStyle === st);
      if (b.dataset.buddyStyle === "kdrama") b.textContent = isMikasa ? "Vanguard Crimson" : "Six Eyes Blue";
      else if (b.dataset.buddyStyle === "light") b.textContent = isMikasa ? "Blade Steel" : "Reversal Red";
      else if (b.dataset.buddyStyle === "cyber") b.textContent = isMikasa ? "Night Watch" : "Hollow Purple";
    });
    const auraLbl = document.getElementById("buddy-aura-label");
    if (auraLbl) auraLbl.textContent = isMikasa ? "Vanguard Aura:" : "Domain Aura:";
    const pName = document.getElementById("buddy-panel-name");
    const pSub = document.getElementById("buddy-panel-sub");
    const bLbl = document.getElementById("buddy-btn-label");
    const hiUi = settings.lang === "hi";
    if (pName) {
      pName.textContent = isMikasa
        ? (hiUi ? "मिकासा • वैनगार्ड कोच" : "Mikasa • Vanguard Coach")
        : (hiUi ? "गोजो • लिमिटलेस कोच" : "Gojo • Limitless Coach");
    }
    if (pSub) {
      pSub.textContent = isMikasa
        ? "Female Neural Voice • QotD, Timing & Revision"
        : "Male Neural Voice • QotD, Shortcuts & Pacing";
    }
    if (bLbl) {
      const shortName = isMikasa ? "Mikasa" : "Gojo";
      bLbl.textContent = buddyMin ? (shortName + " +") : shortName;
    }
    const minBtn = document.getElementById("buddy-min-btn");
    if (minBtn) minBtn.textContent = buddyMin ? "+" : "−";
    populateVoiceDropdown();
  }

  function initBuddyConsole() {
    const panel = document.getElementById("buddy-agent-panel");
    const openBtn = document.getElementById("buddy-avatar-btn");
    const cvs = document.getElementById("hoodie-buddy-canvas");
    const closePanel = document.getElementById("buddy-panel-close");
    const closeBubble = document.getElementById("buddy-close-btn");
    const replayBtn = document.getElementById("buddy-replay-btn");
    const voiceToggle = document.getElementById("buddy-voice-toggle");
    const voiceMini = document.getElementById("buddy-voice-mini");
    const voiceSel = document.getElementById("buddy-voice-select");
    const coachToggle = document.getElementById("buddy-coach-toggle");
    const minBtn = document.getElementById("buddy-min-btn");
    const chatForm = document.getElementById("buddy-chat-form");
    const chatInput = document.getElementById("buddy-chat-input");
    const micBtn = document.getElementById("buddy-mic-btn");
    const pBuddyBtn = document.getElementById("portal-buddy-btn");
    const pBuddyClose = document.getElementById("portal-buddy-close");

    if (pBuddyBtn) pBuddyBtn.addEventListener("click", () => { playSfx("chime"); updateBuddyMessage(true); });
    if (pBuddyClose) pBuddyClose.addEventListener("click", () => {
      const pb = document.getElementById("portal-buddy-bubble");
      if (pb) pb.classList.add("hidden");
    });

    const togglePanel = (forceState) => {
      buddyPanelOpen = forceState !== undefined ? !!forceState : !buddyPanelOpen;
      if (panel) panel.classList.toggle("hidden", !buddyPanelOpen);
      document.body.classList.toggle("buddy-panel-open", buddyPanelOpen);
      if (buddyPanelOpen && buddyMin) {
        buddyMin = false;
        try { localStorage.setItem("mphc_buddy_min", "0"); } catch (_) {}
      }
      if (buddyPanelOpen && !buddyChatLog.length) {
        const hi = resolveBuddyLang() === "hi";
        const isMikasa = getCoachPersona() === "mikasa";
        appendBuddyChat("buddy", isMikasa
          ? (hi
            ? "नमस्ते, मैं मिकासा हूँ — Question of the Day पर सटीक फीडबैक, MP GK, हिंदी नियम और परीक्षा समय-प्रबंधन में साथ दूँगी। पूछिए क्या अभ्यास करना है?"
            : "Mikasa here. I give crisp answer coaching on Question of the Day, MP GK & Hindi rules, and spoiler-free timer pacing during mocks.")
          : (hi
            ? "यो! मैं गोजो हूँ — Question of the Day में तुरंत उत्तर जाँच, शॉर्टकट ट्रिक्स और मॉक टाइमर गाइडेंस सब तैयार है। पूछो क्या जानना है!"
            : "Yo! Gojo here—your Infinity Study Coach. I handle QotD coaching, subject shortcuts, cutoff plans, and spoiler-free exam pacing."));
      }
      syncBuddyUi();
      playSfx("tap");
    };

    if (openBtn) openBtn.addEventListener("click", () => togglePanel());
    if (closePanel) closePanel.addEventListener("click", () => togglePanel(false));
    if (closeBubble) closeBubble.addEventListener("click", () => {
      const bb = document.getElementById("buddy-bubble");
      if (bb) bb.classList.add("hidden");
    });
    if (replayBtn) replayBtn.addEventListener("click", () => {
      if (buddyLastSpeech.bubble) {
        buddySpeak(buddyLastSpeech.bubble, buddyLastSpeech.tts, buddyLastSpeech.lang, buddyLastSpeech.mood, { force: true, manual: true });
      }
    });

    if (voiceSel) {
      voiceSel.addEventListener("change", () => {
        settings.buddyVoiceName = voiceSel.value || "";
        saveJson(STORE.settings, settings);
        populateVoiceDropdown();
        const l = resolveBuddyLang();
        const isM = getCoachPersona() === "mikasa";
        buddySpeak(
          isM ? "Mikasa voice profile updated and ready." : "Gojo voice profile updated and locked in!",
          isM ? "Mikasa voice updated and ready for study." : "Gojo voice updated and ready!",
          l,
          "happy",
          { manual: true }
        );
      });
    }

    const flipVoice = () => {
      settings.buddyVoice = settings.buddyVoice === false;
      saveJson(STORE.settings, settings);
      syncBuddyUi();
      playSfx("tap");
      if (settings.buddyVoice) {
        const lang = resolveBuddyLang();
        const isM = getCoachPersona() === "mikasa";
        const hiMsg = isM ? "मिकासा वॉइस कोच चालू है — लक्ष्य पर ध्यान रखो।" : "गोजो वॉइस कोच चालू है — चलो शुरू करते हैं!";
        const enMsg = isM ? "Mikasa voice active—stay sharp and stay on pace." : "Gojo voice active—pacing alerts are locked in!";
        buddySpeak(lang === "hi" ? hiMsg : enMsg, lang === "hi" ? hiMsg : enMsg, lang, "happy", {
          manual: true,
          fallbackTts: enMsg,
        });
      } else {
        stopBuddySpeech();
      }
    };
    if (voiceToggle) voiceToggle.addEventListener("click", flipVoice);
    if (voiceMini) voiceMini.addEventListener("click", flipVoice);

    if (coachToggle) coachToggle.addEventListener("click", () => {
      const next = activeExam ? (activeExam.sess.coach === false) : (settings.buddyCoach === false);
      settings.buddyCoach = next;
      if (activeExam) {
        activeExam.sess.coach = next;
        renderExamHeader();
      }
      saveJson(STORE.settings, settings);
      syncBuddyUi();
      playSfx("tap");
      toast(next ? "Pacing timer alerts ON ⏱" : "Strict silent exam mode 🤫");
    });
    const voiceTestBtn = document.getElementById("buddy-voice-test");
    if (voiceTestBtn) voiceTestBtn.addEventListener("click", () => {
      const lang = resolveBuddyLang();
      const v = pickPreferredVoice(lang);
      const isM = getCoachPersona() === "mikasa";
      const vLabel = v ? v.name : "Studio Voice";
      const sampleBubble = isM
        ? (lang === "hi"
          ? `नमस्ते! मैं मिकासा (${vLabel}) हूँ — शांत रहो, एकाग्र रहो और आज का लक्ष्य पूरा करो।`
          : `Mikasa (${vLabel}) online. Keep your eyes steady, ignore distractions, and clear today's target.`)
        : (lang === "hi"
          ? `यो! मैं गोजो (${vLabel}) हूँ — बिल्कुल रिलैक्स रहो, ट्रैप शब्दों को पकड़ो और मॉक में टॉप स्कोर लाओ!`
          : `Yo! Gojo (${vLabel}) calibrated cleanly. Stay sharp on traps, trust your prep, and crush this mock!`);
      const sampleTts = isM
        ? (lang === "hi"
          ? "नमस्ते! मैं मिकासा हूँ। शांत और एकाग्र रहकर आज का अभ्यास लक्ष्य पूरा करो।"
          : "Mikasa voice check, loud and clear. Keep your focus locked and hit your target today.")
        : (lang === "hi"
          ? "यो! मैं गोजो हूँ। शांत दिमाग और तेज़ नज़र के साथ आज का मॉक जीतते हैं!"
          : "Yo! Gojo voice check, loud and clear. Read the traps calmly and ace today's target!");
      buddySpeak(sampleBubble, sampleTts, lang, "happy", {
        manual: true,
        logChat: true,
        fallbackTts: isM
          ? "Mikasa voice check, clear and ready. Stay focused on your goal today."
          : "Yo, Gojo voice check! Stay calm, spot the traps, and crush today's mock!",
      });
    });

    if (minBtn) minBtn.addEventListener("click", () => {
      buddyMin = !buddyMin;
      if (buddyMin && buddyPanelOpen) {
        closeBuddyPanel();
      }
      try { localStorage.setItem("mphc_buddy_min", buddyMin ? "1" : "0"); } catch (_) {}
      syncBuddyUi();
      playSfx("tap");
    });

    document.querySelectorAll("[data-buddy-lang]").forEach((btn) => {
      btn.addEventListener("click", () => {
        settings.buddyLang = btn.dataset.buddyLang;
        saveJson(STORE.settings, settings);
        syncBuddyUi();
        playSfx("tap");
        const l = resolveBuddyLang();
        const isM = getCoachPersona() === "mikasa";
        buddySpeak(
          l === "hi"
            ? (isM ? "मिकासा हिंदी कोचिंग मोड सक्रिय है।" : "गोजो हिंदी कोचिंग मोड सक्रिय है!")
            : (isM ? "Mikasa English coaching mode active." : "Gojo English mode locked and loaded!"),
          l === "hi"
            ? (isM ? "मिकासा हिंदी मोड सक्रिय है।" : "गोजो हिंदी मोड सक्रिय है।")
            : (isM ? "Mikasa English mode is active." : "Gojo English mode is ready!"),
          l,
          "happy",
          { manual: true, fallbackTts: isM ? "Mikasa coaching mode active." : "Gojo coaching mode active!" }
        );
      });
    });

    document.querySelectorAll("[data-buddy-style]").forEach((btn) => {
      btn.addEventListener("click", () => {
        settings.buddyStyle = btn.dataset.buddyStyle;
        saveJson(STORE.settings, settings);
        syncBuddyUi();
        playSfx("chime");
      });
    });

    document.querySelectorAll("[data-buddy-ask]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.buddyAsk;
        const map = {
          weak: "My weak areas?",
          cutoff: "MPHC cutoff and time split strategy?",
          mpgk: "Give key MP GK High Court facts",
          hindi: "Teach key Hindi Samas & Vartani rules",
          computer: "Computer OSI layers & typing speed tips",
          revise: "What should I revise?",
          trick: "Give me a quick trick",
          motivate: "Motivate me!",
          focus: "Start focus timer",
        };
        askStudyBuddy(map[key] || key);
      });
    });

    if (chatForm && chatInput) {
      chatForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const txt = chatInput.value.trim();
        if (!txt) return;
        chatInput.value = "";
        askStudyBuddy(txt);
      });
    }

    if (micBtn) {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) {
        micBtn.title = "Voice mic unavailable in this browser (type below instead)";
        micBtn.style.opacity = "0.45";
      }
      let activeRec = null;
      micBtn.addEventListener("click", () => {
        if (!SR) return toast("Microphone voice input isn't supported here—type your question to Buddy!");
        if (activeRec) {
          try { activeRec.stop(); } catch (_) {}
          return;
        }
        try {
          const rec = new SR();
          activeRec = rec;
          rec.lang = resolveBuddyLang() === "hi" ? "hi-IN" : "en-IN";
          rec.interimResults = false;
          rec.maxAlternatives = 1;
          micBtn.classList.add("recording");
          rec.onresult = (ev) => {
            const heard = ev.results && ev.results[0] && ev.results[0][0] ? ev.results[0][0].transcript : "";
            if (heard) askStudyBuddy(heard);
          };
          rec.onerror = () => toast("Couldn't hear mic—try typing below!");
          rec.onend = () => {
            micBtn.classList.remove("recording");
            activeRec = null;
          };
          rec.start();
        } catch (_) {
          micBtn.classList.remove("recording");
          activeRec = null;
        }
      });
    }

    const gojoWrap = document.getElementById("gojo-orb-wrap");
    const openTarget = gojoWrap || cvs;
    if (openTarget) {
      openTarget.addEventListener("pointerdown", () => {
        buddyMood = "happy";
        buddyMoodUntil = Date.now() + 2000;
        playSfx("chime");
        togglePanel(!buddyPanelOpen);
      });
    }
    if ("speechSynthesis" in window && typeof window.speechSynthesis.addEventListener === "function") {
      try { window.speechSynthesis.getVoices(); } catch (_) {}
    }
    syncBuddyUi();
  }

  function initHoodieBuddyEngine() {
    // Gojo Satoru Limitless / Infinity 3D Canvas Aura around the real Gojo portrait (assets/gloomytech-mark.jpg)
    const cvs = document.getElementById("hoodie-buddy-canvas");
    const ringEl = document.getElementById("gojo-portrait-ring");
    if (!cvs) return;
    const ctx = cvs.getContext("2d");
    const LOGICAL_W = 168;
    const LOGICAL_H = 182;
    let lastCw = 0, lastCh = 0;
    const size = () => {
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      const cw = Math.max(88, cvs.clientWidth || LOGICAL_W);
      const ch = Math.max(96, cvs.clientHeight || LOGICAL_H);
      lastCw = cw;
      lastCh = ch;
      const tw = Math.round(cw * dpr);
      const th = Math.round(ch * dpr);
      if (cvs.width !== tw || cvs.height !== th) {
        cvs.width = tw;
        cvs.height = th;
      }
      ctx.setTransform((cw / LOGICAL_W) * dpr, 0, 0, (ch / LOGICAL_H) * dpr, 0, 0);
    };
    size();
    window.addEventListener("resize", size);

    const GOJO_AURAS = {
      kdrama: { main: "#38bdf8", secondary: "#0ea5e9", core: "#e0f2fe", opp: "#f43f5e", ring: "#7dd3fc" },
      light:  { main: "#fb7185", secondary: "#ef4444", core: "#ffe4e6", opp: "#38bdf8", ring: "#fda4af" },
      cyber:  { main: "#c084fc", secondary: "#7c3aed", core: "#f3e8ff", opp: "#38bdf8", ring: "#d8b4fe" },
    };
    const MIKASA_AURAS = {
      kdrama: { main: "#fb7185", secondary: "#e11d48", core: "#ffe4e6", opp: "#38bdf8", ring: "#fda4af" },
      light:  { main: "#38bdf8", secondary: "#0284c7", core: "#e0f2fe", opp: "#f43f5e", ring: "#7dd3fc" },
      cyber:  { main: "#f43f5e", secondary: "#818cf8", core: "#ffe4e6", opp: "#22d3ee", ring: "#a5b4fc" },
    };

    const PARTICLES = Array.from({ length: 14 }, (_, i) => ({
      ang: (Math.PI * 2 * i) / 14,
      rad: 52 + (i % 3) * 8,
      spd: 0.012 + (i % 4) * 0.004,
      size: 1.5 + (i % 3) * 0.9,
      phase: i * 0.9,
    }));

    let t = 0;
    const drawOrbitalRing = (cx, cy, rx, ry, rot, color, alpha, width, dash) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.strokeStyle = color;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = width;
      if (dash && ctx.setLineDash) ctx.setLineDash(dash);
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    };

    const drawEnergyOrb = (x, y, r, color, core) => {
      ctx.save();
      const g = ctx.createRadialGradient(x, y, 0.5, x, y, r * 2.6);
      g.addColorStop(0, core);
      g.addColorStop(0.35, color);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r * 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(x, y, r * 0.65, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    let lastCoachTs = 0;
    const tick = (ts) => {
      const sb = document.getElementById("study-buddy");
      const nowTs = ts || Date.now();
      const stepMs = buddyIsSpeaking ? 20 : 40;
      if (sb && !sb.classList.contains("hidden") && !buddyMin && (nowTs - lastCoachTs >= stepMs)) {
        lastCoachTs = nowTs;
        if (cvs.clientWidth && (cvs.clientWidth !== lastCw || cvs.clientHeight !== lastCh)) size();
        ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);
        t += buddyIsSpeaking ? 0.08 : 0.065;

        const now = Date.now();
        const activeMood = buddyIsSpeaking
          ? (buddyMood === "scolding" || buddyMood === "warning" ? buddyMood : "speaking")
          : (now < buddyMoodUntil ? buddyMood : "idle");

        const isMikasa = getCoachPersona() === "mikasa";
        const auraMap = isMikasa ? MIKASA_AURAS : GOJO_AURAS;
        const aura = auraMap[settings.buddyStyle] || auraMap.kdrama;
        const primaryClr = activeMood === "scolding" ? "#ef4444"
          : activeMood === "warning" ? "#f59e0b"
          : activeMood === "happy" ? "#10b981"
          : aura.main;
        const secClr = activeMood === "happy" ? "#38bdf8" : aura.opp;

        const cx = 84;
        const cy = 84 + Math.sin(t * 0.9) * 2.5;

        if (ringEl && ringEl.style && ringEl.style.setProperty) {
          ringEl.style.setProperty("--gojo-aura", primaryClr);
          ringEl.style.setProperty("--gojo-sec", secClr);
        }

        // Volumetric Infinity backdrop glow
        ctx.save();
        const bg = ctx.createRadialGradient(cx, cy, 18, cx, cy, 74);
        bg.addColorStop(0, primaryClr + "55");
        bg.addColorStop(0.55, secClr + "22");
        bg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.arc(cx, cy, 74, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Rotating 3D tilted Limitless / Infinity orbital rings
        drawOrbitalRing(cx, cy, 62, 22, -0.34 + Math.sin(t * 0.35) * 0.08, primaryClr, 0.72, 1.7, [14, 7]);
        drawOrbitalRing(cx, cy, 58, 20, 0.42 + Math.cos(t * 0.3) * 0.08, secClr, 0.56, 1.35, [8, 9]);
        drawOrbitalRing(cx, cy, 51, 51, 0, aura.ring, buddyIsSpeaking ? 0.85 : 0.42, 1.15, [4, 10]);

        // Dual energy orbs: Lapse/Reversal (Gojo) or Vanguard Crimson/Steel sparks (Mikasa)
        const orbA = t * 1.15;
        const orbB = t * 1.15 + Math.PI;
        const orbRad = buddyIsSpeaking ? 49 : 59;
        const isMikasaOrb = getCoachPersona() === "mikasa";
        drawEnergyOrb(cx + Math.cos(orbA) * orbRad, cy + Math.sin(orbA) * 21, buddyIsSpeaking ? 4.4 : 3.5, isMikasaOrb ? "#f43f5e" : "#38bdf8", isMikasaOrb ? "#ffe4e6" : "#e0f2fe");
        drawEnergyOrb(cx + Math.cos(orbB) * orbRad, cy + Math.sin(orbB) * 21, buddyIsSpeaking ? 4.4 : 3.5, isMikasaOrb ? "#38bdf8" : "#f43f5e", isMikasaOrb ? "#e0f2fe" : "#ffe4e6");

        // Hollow Purple / Infinity sparks orbiting smoothly
        PARTICLES.forEach((p) => {
          p.ang += p.spd * (buddyIsSpeaking ? 1.8 : 1);
          const px = cx + Math.cos(p.ang) * (p.rad + Math.sin(t + p.phase) * 4);
          const py = cy + Math.sin(p.ang) * (p.rad * 0.72 + Math.cos(t + p.phase) * 4);
          ctx.save();
          ctx.globalAlpha = 0.32 + 0.52 * Math.abs(Math.sin(t * 1.6 + p.phase));
          ctx.fillStyle = p.phase % 2 > 1 ? primaryClr : aura.core;
          ctx.beginPath();
          ctx.arc(px, py, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });

        // Floating refractive shadow pedestal beneath orb
        ctx.save();
        const pg = ctx.createRadialGradient(cx, 158, 4, cx, 158, 48);
        pg.addColorStop(0, primaryClr + "55");
        pg.addColorStop(0.6, "rgba(15,23,42,0.22)");
        pg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.ellipse(cx, 158, 48, 8.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Expanding audio-pulse Limitless shockwave rings when speaking
        if (buddyIsSpeaking) {
          for (let wIdx = 0; wIdx < 2; wIdx++) {
            const prog = (t * 0.72 + wIdx * 0.5) % 1;
            ctx.save();
            ctx.strokeStyle = primaryClr;
            ctx.lineWidth = 2.0;
            ctx.globalAlpha = (1 - prog) * 0.85;
            ctx.beginPath();
            ctx.arc(cx, cy, 46 + prog * 28, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
        }
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  initHoodieBuddyEngine();

  // ─── Boot ───
  syncDeviceLayout();
  applyTheme(settings.theme);
  applyAvatarArt(settings.avatar);
  applyMotion(settings.motion);
  updateSoundBtn();
  initEvents();
  // Session unlock lives in sessionStorage: F5 keeps you logged in within this tab,
  // while opening ANY new tab/window strictly locks the portal and asks for login again!
  // Saved accounts, SHA-256 password hashes, history, mistakes & bookmarks stay safe in localStorage.
  try { localStorage.removeItem(STORE.activeUserId); } catch (_) {}
  const savedUid = (() => { try { return sessionStorage.getItem(STORE.activeUserId); } catch (_) { return null; } })();
  const matchedAcc = savedUid ? accounts.find((a) => a.id === savedUid) : null;
  applyLanguage(settings.lang);
  startCountdownTick();
    if (matchedAcc) {
    activeUser = matchedAcc;
    if (matchedAcc.avatar === "male" || matchedAcc.avatar === "female") {
      settings.avatar = matchedAcc.avatar;
    }
    settings.candidateName = matchedAcc.name;
    settings.candidateId = matchedAcc.rollId;
    settings.candidateUsername = matchedAcc.username;
    loadActiveUserData(matchedAcc.id);
    applyAvatarArt(settings.avatar);
    document.getElementById("login-gate").classList.add("hidden");
    document.getElementById("portal-shell").classList.remove("hidden");
    const sb = document.getElementById("study-buddy");
    if (sb) sb.classList.remove("hidden");
    syncBuddyUi();
    syncProfileHeader();
    showView("home", true);
    if (settings.motion !== false) startFxCanvas();
    if (sbSession && matchedAcc.isCloud) sbPullCloudUser(matchedAcc.id);
  } else {
    showLoginGate();
  }
})();
