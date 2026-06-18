// StudyFlow – script.js (Premium v4)
// Fixed bugs, improved functions, Pomodoro timer, toast notifications, tab navigation
'use strict';

/* ============================================================
   CONSTANTS & QUOTES
   ============================================================ */
const STORAGE_KEY = 'studyflow_v4';

const QUOTES = [
  { text: "Education is the passport to the future, for tomorrow belongs to those who prepare for it today.", author: "Malcolm X" },
  { text: "The beautiful thing about learning is that nobody can take it away from you.", author: "B.B. King" },
  { text: "Success is the sum of small efforts, repeated day in and day out.", author: "Robert Collier" },
  { text: "Hard work beats talent when talent doesn't work hard.", author: "Tim Notke" },
  { text: "Discipline is the bridge between goals and accomplishment.", author: "Jim Rohn" },
  { text: "Don't wish it were easier, wish you were better.", author: "Jim Rohn" },
  { text: "Consistency is what transforms average into excellence.", author: "Anonymous" },
  { text: "Your future is created by what you do today, not tomorrow.", author: "Anonymous" },
  { text: "Focus on progress, not perfection.", author: "Anonymous" },
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "Believe you can, and you're halfway there.", author: "Theodore Roosevelt" },
  { text: "Every study session is a step toward mastery.", author: "Anonymous" },
  { text: "Learning is a treasure that will follow its owner everywhere.", author: "Chinese Proverb" },
  { text: "Small daily improvements over time lead to stunning results.", author: "Robin Sharma" },
  { text: "Push yourself because no one else is going to do it for you.", author: "Anonymous" },
  { text: "The more you learn, the more you earn.", author: "Warren Buffett" },
  { text: "Set your goals high, and don't stop till you get there.", author: "Bo Jackson" },
  { text: "A disciplined mind makes the impossible possible.", author: "Anonymous" },
  { text: "Your education is the best investment you can make.", author: "Benjamin Franklin" },
  { text: "Never give up on a dream just because of the time it will take.", author: "Earl Nightingale" },
  { text: "The journey of a thousand miles begins with a single step.", author: "Lao Tzu" },
  { text: "Knowledge is power. Ignorance is not bliss.", author: "Francis Bacon" },
  { text: "An investment in knowledge pays the best interest.", author: "Benjamin Franklin" },
  { text: "Don't count the days, make the days count.", author: "Muhammad Ali" },
  { text: "You don't have to be great to start, but you have to start to be great.", author: "Zig Ziglar" },
  { text: "Strive for progress, not perfection.", author: "Anonymous" },
  { text: "Success is no accident. It is hard work, perseverance, learning.", author: "Pelé" },
  { text: "Study hard, for the well is deep, and our brains are shallow.", author: "Richard Baxter" },
  { text: "The difference between ordinary and extraordinary is that little extra.", author: "Jimmy Johnson" },
  { text: "Develop a passion for learning. If you do, you will never cease to grow.", author: "Anthony J. D'Angelo" },
  { text: "Education is not the filling of a pail, but the lighting of a fire.", author: "W.B. Yeats" }
];

/* ============================================================
   DEFAULT STATE
   ============================================================ */
const defaultState = () => ({
  subjects: [],
  dailyGoal: { targetHours: 5, loggedHours: 0, lastLogDate: null },
  streak:    { count: 0, daysCompleted: [] },
  todayStudied: false,
  todayStudiedDate: null,
  timer: { sessions: 0, totalFocusMinutes: 0, lastSessionDate: null },
  seeded: false
});

/* ============================================================
   SAFE STORAGE WRAPPER
   ============================================================ */
const SafeStorage = {
  getItem(key) {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      console.warn('localStorage.getItem failed:', e);
      return null;
    }
  },
  setItem(key, value) {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch (e) {
      console.warn('localStorage.setItem failed:', e);
      return false;
    }
  },
  removeItem(key) {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (e) {
      console.warn('localStorage.removeItem failed:', e);
      return false;
    }
  }
};

/* ============================================================
   STATE VALIDATION & HEALING
   ============================================================ */
function validateAndHealState(st) {
  const d = defaultState();
  if (!st || typeof st !== 'object') return d;
  
  st.subjects = Array.isArray(st.subjects) ? st.subjects : d.subjects;
  st.subjects = st.subjects.filter(s => s && typeof s === 'object').map(s => ({
    id: s.id || (Date.now().toString(36) + Math.random().toString(36).slice(2)),
    name: s.name || 'Unnamed Subject',
    examDate: s.examDate || new Date().toISOString().slice(0, 10),
    prep: typeof s.prep === 'number' ? s.prep : 0,
    difficulty: s.difficulty || 'Medium',
    notes: s.notes || '',
    topics: Array.isArray(s.topics) ? s.topics : [],
    syllabus: Array.isArray(s.syllabus) ? s.syllabus : []
  }));
  
  if (!st.dailyGoal || typeof st.dailyGoal !== 'object') {
    st.dailyGoal = d.dailyGoal;
  } else {
    st.dailyGoal = {
      targetHours: typeof st.dailyGoal.targetHours === 'number' ? st.dailyGoal.targetHours : d.dailyGoal.targetHours,
      loggedHours: typeof st.dailyGoal.loggedHours === 'number' ? st.dailyGoal.loggedHours : d.dailyGoal.loggedHours,
      lastLogDate: st.dailyGoal.lastLogDate || d.dailyGoal.lastLogDate
    };
  }
  
  if (!st.streak || typeof st.streak !== 'object') {
    st.streak = d.streak;
  } else {
    st.streak = {
      count: typeof st.streak.count === 'number' ? st.streak.count : d.streak.count,
      daysCompleted: Array.isArray(st.streak.daysCompleted) ? st.streak.daysCompleted : d.streak.daysCompleted
    };
  }
  
  if (typeof st.todayStudied !== 'boolean') st.todayStudied = d.todayStudied;
  st.todayStudiedDate = st.todayStudiedDate || d.todayStudiedDate;
  
  if (!st.timer || typeof st.timer !== 'object') {
    st.timer = d.timer;
  } else {
    st.timer = {
      sessions: typeof st.timer.sessions === 'number' ? st.timer.sessions : d.timer.sessions,
      totalFocusMinutes: typeof st.timer.totalFocusMinutes === 'number' ? st.timer.totalFocusMinutes : d.timer.totalFocusMinutes,
      lastSessionDate: st.timer.lastSessionDate || d.timer.lastSessionDate
    };
  }
  
  if (typeof st.seeded !== 'boolean') st.seeded = d.seeded;
  
  return st;
}


/* ============================================================
   SAMPLE DATA
   ============================================================ */
function getSampleData() {
  const today = new Date();
  const addDays = (n) => { const d = new Date(today); d.setDate(d.getDate() + n); return d.toISOString().slice(0,10); };
  return [
    {
      id: uid(), name: 'Mathematics',
      examDate: addDays(14), prep: 65, difficulty: 'Hard',
      notes: 'Focus on integration by parts and differential equations. Practice 10 problems daily.',
      topics: [],
      syllabus: [
        { text: 'Calculus – Differentiation', important: true,  status: 'completed' },
        { text: 'Calculus – Integration',     important: true,  status: 'in-progress' },
        { text: 'Differential Equations',      important: true,  status: 'not-started' },
        { text: 'Matrices & Determinants',     important: false, status: 'completed' },
        { text: 'Probability & Statistics',    important: false, status: 'not-started' },
        { text: 'Vectors & 3D Geometry',       important: false, status: 'not-started' },
      ]
    },
    {
      id: uid(), name: 'Physics',
      examDate: addDays(21), prep: 45, difficulty: 'Hard',
      notes: 'Revise all formulas. Optics and electrostatics are frequently tested.',
      topics: [],
      syllabus: [
        { text: 'Laws of Motion & Friction',  important: true,  status: 'completed' },
        { text: 'Thermodynamics',              important: true,  status: 'not-started' },
        { text: 'Optics – Ray & Wave',         important: true,  status: 'not-started' },
        { text: 'Electrostatics',              important: true,  status: 'in-progress' },
        { text: 'Current Electricity',         important: false, status: 'not-started' },
        { text: 'Magnetism',                   important: false, status: 'not-started' },
      ]
    },
    {
      id: uid(), name: 'Chemistry',
      examDate: addDays(10), prep: 75, difficulty: 'Medium',
      notes: 'Organic reactions need more attention. Inorganic is mostly memorization.',
      topics: [],
      syllabus: [
        { text: 'Organic Chemistry – Reactions',    important: true,  status: 'in-progress' },
        { text: 'Periodic Table & Properties',       important: false, status: 'completed' },
        { text: 'Chemical Bonding',                  important: true,  status: 'completed' },
        { text: 'Equilibrium & Thermochemistry',     important: false, status: 'completed' },
        { text: 'Electrochemistry',                  important: true,  status: 'not-started' },
        { text: 'Coordination Compounds',            important: false, status: 'not-started' },
      ]
    },
    {
      id: uid(), name: 'Biology',
      examDate: addDays(28), prep: 80, difficulty: 'Easy',
      notes: 'Strong on most topics. Revise genetics and ecology chapters.',
      topics: [],
      syllabus: [
        { text: 'Cell Biology & Division',          important: true,  status: 'completed' },
        { text: 'Genetics & Heredity',              important: true,  status: 'completed' },
        { text: 'Photosynthesis & Respiration',     important: false, status: 'completed' },
        { text: 'Human Physiology',                 important: true,  status: 'in-progress' },
        { text: 'Ecology & Environment',            important: false, status: 'not-started' },
      ]
    },
    {
      id: uid(), name: 'English Literature',
      examDate: addDays(7), prep: 55, difficulty: 'Medium',
      notes: 'Practice essay writing. Focus on Shakespeare and modern poetry analysis.',
      topics: [],
      syllabus: [
        { text: 'Shakespeare – Hamlet Analysis',    important: true,  status: 'in-progress' },
        { text: 'Modern Poetry Appreciation',        important: true,  status: 'not-started' },
        { text: 'Essay Writing Techniques',          important: true,  status: 'not-started' },
        { text: 'Prose Fiction – Short Stories',     important: false, status: 'completed' },
        { text: 'Grammar & Comprehension',           important: false, status: 'completed' },
      ]
    }
  ];
}

/*
  Subject schema:
  {
    id:         string,
    name:       string,
    examDate:   string (YYYY-MM-DD),
    prep:       number (0-100),
    difficulty: 'Easy' | 'Medium' | 'Hard',
    notes:      string,
    topics:     SyllabusTopic[]   (legacy quick topics)
    syllabus:   SyllabusTopic[]   (full syllabus)
  }

  SyllabusTopic:
  {
    text:      string,
    important: boolean,
    status:    'not-started' | 'in-progress' | 'completed'
  }
*/

/* ============================================================
   STORAGE
   ============================================================ */
const Store = {
  load() {
    try {
      const raw = SafeStorage.getItem(STORAGE_KEY);
      if (!raw) return validateAndHealState(defaultState());
      const parsed = JSON.parse(raw);
      // Migrate: ensure every subject has syllabus/topics arrays
      if (parsed.subjects) {
        parsed.subjects = parsed.subjects.map(s => ({
          ...s,
          syllabus: s.syllabus || [],
          topics:   s.topics   || [],
          notes:    s.notes    || ''
        }));
      }
      // Merge defaults for any missing top-level keys
      const merged = { ...defaultState(), ...parsed };
      return validateAndHealState(merged);
    } catch { return validateAndHealState(defaultState()); }
  },
  save(st) {
    const healed = validateAndHealState(st);
    SafeStorage.setItem(STORAGE_KEY, JSON.stringify(healed));
  }
};

function seedSampleDataIfNeeded() {
  if (state.seeded || state.subjects.length > 0) return;
  state.subjects = getSampleData();
  // Recalc prep from syllabus completion
  state.subjects.forEach(s => {
    const total = s.syllabus.length;
    if (total > 0) {
      const done = s.syllabus.filter(t => t.status === 'completed').length;
      s.prep = Math.round((done / total) * 100);
    }
  });
  // Add a 3-day streak for demo
  const today = new Date();
  for (let i = 2; i >= 0; i--) {
    const d = new Date(today); d.setDate(d.getDate() - i);
    state.streak.daysCompleted.push(d.toISOString().slice(0,10));
  }
  state.streak.count = 3;
  state.todayStudied = true;
  state.todayStudiedDate = todayStr();
  state.dailyGoal.loggedHours = 2.5;
  state.dailyGoal.lastLogDate = todayStr();
  state.seeded = true;
  Store.save(state);
}

/* ============================================================
   UTILITY FUNCTIONS
   ============================================================ */
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2);

const todayStr = () => new Date().toISOString().slice(0, 10);

const daysLeft = (dateStr) => {
  const today = new Date(); today.setHours(0,0,0,0);
  const exam  = new Date(dateStr); exam.setHours(0,0,0,0);
  return Math.round((exam - today) / 86400000);
};

const fmt = (dateStr) =>
  new Date(dateStr).toLocaleDateString('en-US', { weekday:'short', month:'short', day:'numeric', year:'numeric' });

const getPriority = (s) => {
  const d = daysLeft(s.examDate);
  if (d < 0)  return 'overdue';
  if (d <= 7 || s.prep < 40) return 'high';
  if (d <= 21 || s.prep < 70) return 'medium';
  return 'low';
};

const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

const debounce = (fn, ms) => {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
};

const escHtml = (str = '') =>
  String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');

/* ============================================================
   TOAST NOTIFICATIONS
   ============================================================ */
function showToast(message, type = 'info', duration = 3000) {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const icons = { success: '✅', error: '❌', info: '💡', warning: '⚠️' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span class="toast-icon">${icons[type] || '💡'}</span><span>${escHtml(message)}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('toast-out');
    toast.addEventListener('animationend', () => toast.remove(), { once: true });
  }, duration);
}

/* ============================================================
   APP STATE
   ============================================================ */
let state = Store.load();
let currentQuoteIndex   = -1;
let editingSubjectId    = null;
let syllabusSubjectId   = null;
let syllabusEditIdx     = null;
let pendingDeleteId     = null;

/* ── Daily goal reset check (run once on load) ── */
(function checkDailyReset() {
  try {
    const today = todayStr();
    if (state.dailyGoal.lastLogDate !== today) {
      state.dailyGoal.loggedHours = 0;
      state.dailyGoal.lastLogDate = today;
    }
    // Reset todayStudied flag if it was a different day
    if (state.todayStudiedDate !== today) {
      state.todayStudied = false;
      state.todayStudiedDate = today;
    }
    // Reset timer session counts if different day
    if (state.timer.lastSessionDate !== today) {
      state.timer.sessions = 0;
      state.timer.totalFocusMinutes = 0;
      state.timer.lastSessionDate = today;
    }
    Store.save(state);
  } catch (e) {
    console.error('Failed to run daily reset check:', e);
  }
})();

/* ============================================================
   RENDER – QUOTE BANNER
   ============================================================ */
function renderQuote(forceIndex = null) {
  const el = document.getElementById('quoteText');
  const au = document.getElementById('quoteAuthor');
  if (!el || !au) return;
  let idx;
  if (forceIndex !== null) { idx = forceIndex; }
  else {
    do { idx = Math.floor(Math.random() * QUOTES.length); }
    while (idx === currentQuoteIndex && QUOTES.length > 1);
  }
  currentQuoteIndex = idx;
  el.style.opacity = '0';
  setTimeout(() => {
    el.textContent = `"${QUOTES[idx].text}"`;
    au.textContent = `— ${QUOTES[idx].author.toUpperCase()}`;
    el.style.transition = 'opacity 0.5s ease';
    el.style.opacity = '1';
  }, 200);
}

/* ============================================================
   RENDER – STATS
   ============================================================ */
function renderStats() {
  const total   = state.subjects.length;
  const avgPrep = total
    ? Math.round(state.subjects.reduce((a, s) => a + s.prep, 0) / total)
    : 0;
  animateNumber('dayStreak',      state.streak.count);
  animateNumber('completionRate', avgPrep, '%');
  animateNumber('totalSubjects',  total);
}

function animateNumber(id, target, suffix = '') {
  const el = document.getElementById(id);
  if (!el) return;
  const duration = 900;
  const step = (ts) => {
    if (!step.start) step.start = ts;
    const p = Math.min((ts - step.start) / duration, 1);
    // Ease out quad
    const eased = 1 - (1 - p) * (1 - p);
    el.textContent = Math.round(target * eased) + suffix;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* ============================================================
   RENDER – STREAK
   ============================================================ */
function renderStreak() {
  const filled = state.streak.daysCompleted.length;
  const pct    = clamp((filled / 30) * 100, 0, 100);
  const lbl    = document.getElementById('streakLabel');
  const fill   = document.getElementById('streakFill');
  if (lbl)  lbl.textContent  = `${filled} / 30 Days`;
  if (fill) fill.style.width = `${pct}%`;
  const cb = document.getElementById('todayStudied');
  if (cb)  cb.checked = state.todayStudied;
}

/* ============================================================
   RENDER – SUBJECT LIST
   ============================================================ */
function renderSubjects() {
  const container = document.getElementById('subjectList');
  if (!container) return;
  container.innerHTML = '';

  if (!state.subjects.length) {
    container.innerHTML = '<p class="empty-text">No subjects added yet. Add your first subject above! 📚</p>';
    return;
  }

  const priorityOrder = { high:0, medium:1, low:2, overdue:3 };
  const sorted = [...state.subjects].sort((a, b) =>
    (priorityOrder[getPriority(a)] ?? 4) - (priorityOrder[getPriority(b)] ?? 4)
  );

  sorted.forEach(s => {
    const priority   = getPriority(s);
    const syllabus   = s.syllabus || [];
    const totalT     = syllabus.length;
    const doneT      = syllabus.filter(t => t.status === 'completed').length;
    const impT       = syllabus.filter(t => t.important).length;
    const topicLabel = totalT
      ? `${doneT}/${totalT} topics · ${impT} ⭐`
      : 'No syllabus topics yet';

    const item = document.createElement('div');
    item.className = 'subject-item';
    const priorityLabel = priority === 'overdue' ? 'OVERDUE' : priority.toUpperCase();
    const priorityCls   = priority === 'overdue' ? 'priority-high' : `priority-${priority}`;
    item.innerHTML = `
      <div class="subject-item-left">
        <div class="subject-item-name">${escHtml(s.name)}</div>
        <div class="subject-item-date">📅 ${fmt(s.examDate)}</div>
        <div class="subject-item-topics">${escHtml(topicLabel)}</div>
      </div>
      <div class="subject-item-right">
        <span class="subject-prep-mini">${s.prep}%</span>
        <span class="priority-badge ${priorityCls}">${priorityLabel}</span>
        <button class="btn-topics" data-action="manage-topics" data-id="${s.id}" title="Manage Syllabus Topics">Topics</button>
        <button class="btn-icon edit" data-action="edit" data-id="${s.id}" title="Edit subject">✏</button>
        <button class="btn-icon" data-action="delete" data-id="${s.id}" title="Delete subject">🗑</button>
      </div>`;
    container.appendChild(item);
  });
}

/* ============================================================
   RENDER – PER-SUBJECT PROGRESS BARS
   ============================================================ */
function renderSubjectProgress() {
  const container = document.getElementById('subjectProgressList');
  if (!container) return;
  container.innerHTML = '';

  state.subjects.forEach(s => {
    const syllabus = s.syllabus || [];
    const pct = syllabus.length
      ? clamp(Math.round((syllabus.filter(t => t.status === 'completed').length / syllabus.length) * 100), 0, 100)
      : clamp(s.prep, 0, 100);

    const colorClass = pct >= 70 ? 'success' : pct >= 40 ? 'accent' : '';

    const div = document.createElement('div');
    div.className = 'subject-progress-item';
    div.innerHTML = `
      <div class="sp-label">
        <span><strong>${escHtml(s.name)}</strong></span>
        <span>${pct}%</span>
      </div>
      <div class="progress-track">
        <div class="progress-fill ${colorClass}" style="width:0%"></div>
      </div>`;
    container.appendChild(div);
    // Animate after append
    requestAnimationFrame(() => {
      setTimeout(() => {
        const fill = div.querySelector('.progress-fill');
        if (fill) fill.style.width = pct + '%';
      }, 60);
    });
  });
}

/* ============================================================
   RENDER – EXAM COUNTDOWN
   ============================================================ */
function renderCountdown() {
  const container = document.getElementById('countdownList');
  if (!container) return;
  container.innerHTML = '';

  if (!state.subjects.length) {
    container.innerHTML = '<p class="empty-text">No exams added yet.</p>';
    return;
  }

  [...state.subjects]
    .sort((a, b) => new Date(a.examDate) - new Date(b.examDate))
    .forEach(s => {
      const d   = daysLeft(s.examDate);
      let cls, txt;
      if (d < 0)      { cls = 'countdown-overdue'; txt = '⚠ OVERDUE'; }
      else if (d === 0) { cls = 'countdown-today';   txt = '🔥 TODAY!'; }
      else              { cls = 'countdown-badge';   txt = `${d} Day${d !== 1 ? 's' : ''} Left`; }

      const item = document.createElement('div');
      item.className = 'countdown-item';
      item.innerHTML = `
        <div>
          <div class="countdown-name">${escHtml(s.name)}</div>
          <div class="countdown-date">${fmt(s.examDate)} · ${s.difficulty}</div>
        </div>
        <span class="${cls}">${txt}</span>`;
      container.appendChild(item);
    });
}

/* ============================================================
   RENDER – DAILY GOAL
   ============================================================ */
function renderGoal() {
  const { targetHours: target, loggedHours: logged } = state.dailyGoal;
  const pct = clamp((logged / target) * 100, 0, 100);
  const tEl = document.getElementById('goalTarget');
  const lEl = document.getElementById('goalLogged');
  const fEl = document.getElementById('goalFill');
  const tIn = document.getElementById('goalTargetInput');
  if (tEl) tEl.textContent = target;
  if (lEl) lEl.textContent = logged.toFixed(1);
  if (fEl) setTimeout(() => { fEl.style.width = pct + '%'; }, 50);
  if (tIn) tIn.value = target;
}

/* ============================================================
   RENDER – NOTES
   ============================================================ */
function renderNotes() {
  const container = document.getElementById('notesContainer');
  if (!container) return;
  container.innerHTML = '';

  if (!state.subjects.length) {
    container.innerHTML = '<p class="empty-text">Add a subject to manage notes. 📝</p>';
    return;
  }

  state.subjects.forEach(s => {
    const grp = document.createElement('div');
    grp.className = 'notes-group';
    grp.innerHTML = `
      <div class="notes-group-label">${escHtml(s.name)}</div>
      <textarea class="notes-textarea" rows="4" data-id="${s.id}"
        placeholder="Write your notes here...">${escHtml(s.notes || '')}</textarea>`;
    container.appendChild(grp);
  });
}

/* ============================================================
   RENDER – IMPORTANT TOPICS (legacy quick-view)
   ============================================================ */
function renderTopics() {
  const container = document.getElementById('topicsContainer');
  if (!container) return;
  container.innerHTML = '';

  if (!state.subjects.length) {
    container.innerHTML = '<p class="empty-text">Add a subject to track important topics.</p>';
    return;
  }

  // Count all important topics across subjects
  let totalImportant = 0;
  state.subjects.forEach(s => {
    totalImportant += (s.syllabus || []).filter(t => t.important).length;
    totalImportant += (s.topics   || []).filter(t => t.important).length;
  });
  const badge = document.getElementById('importantCountBadge');
  if (badge) badge.textContent = totalImportant;

  state.subjects.forEach(s => {
    const grp = document.createElement('div');
    grp.className = 'topics-group';

    grp.innerHTML = `
      <div class="topics-group-label">${escHtml(s.name)}</div>
      <div class="topic-add-row">
        <input type="text" placeholder="Add quick topic..." class="topic-input" data-id="${s.id}" />
        <button class="btn-add-topic" data-id="${s.id}">Add</button>
      </div>
      <ul class="topic-list" data-id="${s.id}"></ul>`;

    const list = grp.querySelector('.topic-list');

    const topics = s.topics || [];
    if (topics.length) {
      topics.forEach((t, idx) => {
        const li = document.createElement('li');
        li.className = 'topic-item';
        li.innerHTML = `
          <span class="topic-item-text ${t.important ? 'important' : ''}">${escHtml(t.text)}</span>
          <button class="btn-icon star ${t.important ? 'important' : ''}"
            data-action="toggle-topic" data-subject-id="${s.id}" data-idx="${idx}"
            title="${t.important ? 'Unmark' : 'Mark important'}">${t.important ? '★' : '☆'}</button>
          <button class="btn-icon" data-action="delete-topic" data-subject-id="${s.id}" data-idx="${idx}" title="Remove">✖</button>`;
        list.appendChild(li);
      });
    } else {
      const li = document.createElement('li');
      li.innerHTML = `<span class="empty-text" style="padding:6px 0">No quick topics yet.</span>`;
      list.appendChild(li);
    }

    container.appendChild(grp);
  });
}

/* ============================================================
   FEATURE 4 – STUDY READINESS SCORE
   ============================================================ */
function calcReadinessScore() {
  if (!state.subjects.length) return { score: 0, breakdown: [] };

  let totalScore = 0;
  const breakdown = [];

  state.subjects.forEach(s => {
    const d        = daysLeft(s.examDate);
    const syllabus = s.syllabus || [];
    const totalT   = syllabus.length;
    const doneT    = syllabus.filter(t => t.status === 'completed').length;
    const impT     = syllabus.filter(t => t.important).length;
    const doneImp  = syllabus.filter(t => t.important && t.status === 'completed').length;

    // Component A – Preparation % (0-40 pts)
    const prepScore = Math.round((s.prep / 100) * 40);

    // Component B – Days urgency (0-30 pts). More days → higher score. Cap at 60 days.
    const urgencyScore = d >= 0 ? Math.round(clamp(d / 60, 0, 1) * 30) : 0;

    // Component C – Topic completion (0-20 pts)
    const topicScore = totalT ? Math.round((doneT / totalT) * 20) : 10;

    // Component D – Important topics done (0-10 pts)
    const impScore = impT ? Math.round((doneImp / impT) * 10) : 5;

    const subScore = prepScore + urgencyScore + topicScore + impScore;
    totalScore += subScore;

    breakdown.push({ name: s.name, prep: prepScore, urgency: urgencyScore, topics: topicScore, important: impScore, total: subScore });
  });

  const avg = Math.round(totalScore / state.subjects.length);
  return { score: clamp(avg, 0, 100), breakdown };
}

function renderReadiness() {
  const { score, breakdown } = calcReadinessScore();
  const scoreEl  = document.getElementById('readinessScore');
  const ring     = document.getElementById('readinessRing');
  const statusEl = document.getElementById('readinessStatus');
  const breakEl  = document.getElementById('readinessBreakdown');
  if (!scoreEl || !ring || !statusEl || !breakEl) return;

  animateNumber('readinessScore', score);

  const circumference = 314;
  const offset = circumference - (score / 100) * circumference;
  setTimeout(() => { ring.style.strokeDashoffset = offset; }, 80);

  let statusClass, statusText, ringClass;
  if (score >= 70) {
    statusClass = 'on-track';  statusText = '🟢 On Track';  ringClass = 'green';
  } else if (score >= 40) {
    statusClass = 'needs-att'; statusText = '🟡 Needs Attention'; ringClass = 'yellow';
  } else {
    statusClass = 'high-risk'; statusText = '🔴 High Risk';  ringClass = 'red';
  }
  ring.setAttribute('class', `readiness-ring ${ringClass}`);
  statusEl.className = `readiness-status ${statusClass}`;
  statusEl.textContent = statusText;

  if (breakdown.length === 0) {
    breakEl.innerHTML = '<li>Add subjects to see breakdown.</li>';
  } else {
    breakEl.innerHTML = breakdown.map(b => `
      <li>
        <span>${escHtml(b.name)}</span>
        <strong>${b.total}/100</strong>
      </li>`).join('');
  }
}

/* ============================================================
   FEATURE 5 – TODAY'S RECOMMENDATIONS
   ============================================================ */
function renderRecommendations() {
  const container = document.getElementById('recommendList');
  if (!container) return;
  container.innerHTML = '';

  if (!state.subjects.length) {
    container.innerHTML = '<p class="empty-text">Add subjects with topics to get recommendations.</p>';
    return;
  }

  const recs = [];
  const addedTopicTexts = new Set();

  // Sort by priority
  const sorted = [...state.subjects].sort((a, b) => {
    const order = { high:0, medium:1, low:2, overdue:3 };
    return (order[getPriority(a)] ?? 4) - (order[getPriority(b)] ?? 4);
  });

  sorted.forEach(s => {
    const syllabus = (s.syllabus || []).filter(t => t.status !== 'completed');
    if (!syllabus.length) return;

    const priority = getPriority(s);

    // 1. Most important unfinished topic
    const important = syllabus.filter(t => t.important);
    if (important.length && !addedTopicTexts.has(important[0].text)) {
      addedTopicTexts.add(important[0].text);
      recs.push({
        pin:   '📌',
        title: `Study "${important[0].text}"`,
        sub:   `${escHtml(s.name)} · Marked Important ⭐`,
        badge: priority === 'overdue' ? 'OVERDUE' : priority.toUpperCase()
      });
    }

    // 2. First unfinished non-important topic (if < 5 recs)
    if (recs.length < 5) {
      const first = syllabus.find(t => !t.important);
      if (first && !addedTopicTexts.has(first.text)) {
        addedTopicTexts.add(first.text);
        const d = daysLeft(s.examDate);
        recs.push({
          pin:   '📚',
          title: `Continue "${first.text}"`,
          sub:   `${escHtml(s.name)} · ${d >= 0 ? d + ' days until exam' : 'OVERDUE'}`,
          badge: s.difficulty
        });
      }
    }
  });

  // 3. Weakest subject (lowest prep, below 80%)
  if (recs.length < 5) {
    const weakest = [...state.subjects]
      .filter(s => s.prep < 80)
      .sort((a, b) => a.prep - b.prep)[0];
    if (weakest) {
      const unfinished = (weakest.syllabus || []).filter(t => t.status !== 'completed');
      const topic = unfinished[0];
      if (topic && !addedTopicTexts.has(topic.text)) {
        addedTopicTexts.add(topic.text);
        recs.push({
          pin:   '⚠️',
          title: `Revise "${topic.text}"`,
          sub:   `${escHtml(weakest.name)} · Only ${weakest.prep}% prepared`,
          badge: 'Weak Subject'
        });
      } else if (!topic && !recs.find(r => r.sub.includes(weakest.name))) {
        recs.push({
          pin:   '⚠️',
          title: `Focus on ${escHtml(weakest.name)}`,
          sub:   `Only ${weakest.prep}% prepared`,
          badge: 'Weak Subject'
        });
      }
    }
  }

  if (!recs.length) {
    container.innerHTML = '<p class="empty-text">Great job! All topics seem on track. 🎉</p>';
    return;
  }

  recs.slice(0, 5).forEach(r => {
    const item = document.createElement('div');
    item.className = 'recommend-item';
    item.innerHTML = `
      <span class="recommend-pin">${r.pin}</span>
      <div class="recommend-body">
        <div class="recommend-title">${r.title}</div>
        <div class="recommend-sub">${r.sub}</div>
      </div>
      <span class="recommend-badge">${escHtml(r.badge)}</span>`;
    container.appendChild(item);
  });
}

/* ============================================================
   SYLLABUS TOPICS MODAL
   ============================================================ */
function openSyllabusModal(subjectId) {
  syllabusSubjectId = subjectId;
  syllabusEditIdx   = null;
  const s = state.subjects.find(x => x.id === subjectId);
  if (!s) return;

  document.getElementById('syllabusModalTitle').textContent = `📋 Topics – ${s.name}`;
  document.getElementById('syllabusTopicInput').value = '';
  document.getElementById('syllabusEditRow').style.display = 'none';
  document.getElementById('syllabusSubjectId').value = subjectId;

  renderSyllabusList(s);
  renderSyllabusStats(s);

  const modal = document.getElementById('syllabusModal');
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  setTimeout(() => document.getElementById('syllabusTopicInput').focus(), 100);
}

function closeSyllabusModal() {
  const modal = document.getElementById('syllabusModal');
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  syllabusSubjectId = null;
  syllabusEditIdx   = null;
}

function renderSyllabusStats(s) {
  const container = document.getElementById('syllabusStats');
  if (!container) return;
  const syllabus = s.syllabus || [];
  const total  = syllabus.length;
  const done   = syllabus.filter(t => t.status === 'completed').length;
  const inProg = syllabus.filter(t => t.status === 'in-progress').length;
  const imp    = syllabus.filter(t => t.important).length;

  if (!total) { container.innerHTML = ''; return; }

  container.innerHTML = `
    <span class="syllabus-stat-pill" style="background:var(--success-dim);color:var(--success)">✅ ${done} Done</span>
    <span class="syllabus-stat-pill" style="background:var(--accent-dim);color:var(--accent)">◐ ${inProg} In Progress</span>
    <span class="syllabus-stat-pill" style="background:var(--warning-dim);color:var(--warning)">⭐ ${imp} Important</span>
    <span class="syllabus-stat-pill" style="background:var(--input-bg);color:var(--text-muted)">📝 ${total} Total</span>`;
}

function renderSyllabusList(s) {
  const list = document.getElementById('syllabusList');
  if (!list) return;
  list.innerHTML = '';
  const syllabus = s.syllabus || [];

  if (!syllabus.length) {
    list.innerHTML = '<li style="color:var(--text-muted);font-size:0.82rem;padding:12px 0;text-align:center">No topics yet. Add your first topic above ☝️</li>';
    return;
  }

  // Sort: important first, then by status
  const statusOrder = { 'not-started': 0, 'in-progress': 1, 'completed': 2 };
  const sorted = [...syllabus].map((t, i) => ({ ...t, _orig: i }))
    .sort((a, b) => {
      if (b.important !== a.important) return b.important ? 1 : -1;
      return statusOrder[a.status] - statusOrder[b.status];
    });

  sorted.forEach(t => {
    const idx = t._orig;
    const statusClass =
      t.status === 'completed'   ? 'status-completed' :
      t.status === 'in-progress' ? 'status-in-progress' : 'status-not-started';

    const li = document.createElement('li');
    li.className = 'syllabus-item';
    li.innerHTML = `
      <span class="syllabus-item-text ${statusClass} ${t.important ? 'important' : ''}">${escHtml(t.text)}</span>
      ${t.important ? '<span class="syllabus-important-badge">⭐ Important</span>' : ''}
      <select class="syllabus-status-select" data-syllabus-idx="${idx}" title="Set status">
        <option value="not-started" ${t.status === 'not-started' ? 'selected' : ''}>☐ Not Started</option>
        <option value="in-progress" ${t.status === 'in-progress' ? 'selected' : ''}>◐ In Progress</option>
        <option value="completed"   ${t.status === 'completed'   ? 'selected' : ''}>☑ Completed</option>
      </select>
      <button class="btn-icon star ${t.important ? 'important' : ''}"
        data-syllabus-action="toggle-important" data-syllabus-idx="${idx}"
        title="${t.important ? 'Unmark important' : 'Mark important'}">${t.important ? '★' : '☆'}</button>
      <button class="btn-icon edit"
        data-syllabus-action="edit" data-syllabus-idx="${idx}" title="Edit topic">✏</button>
      <button class="btn-icon"
        data-syllabus-action="delete" data-syllabus-idx="${idx}" title="Delete topic">🗑</button>`;
    list.appendChild(li);
  });
}

function syllabusAddTopic() {
  const input = document.getElementById('syllabusTopicInput');
  const text  = input.value.trim();
  if (!text)              { showToast('Please enter a topic name.', 'warning'); return; }
  if (!syllabusSubjectId) return;
  const s = state.subjects.find(x => x.id === syllabusSubjectId);
  if (!s) return;
  if (!s.syllabus) s.syllabus = [];
  s.syllabus.push({ text, important: false, status: 'not-started' });
  Store.save(state);
  input.value = '';
  input.focus();
  renderSyllabusList(s);
  renderSyllabusStats(s);
  renderAll();
  showToast(`Topic "${text}" added!`, 'success', 2000);
}

function syllabusDeleteTopic(idx) {
  const s = state.subjects.find(x => x.id === syllabusSubjectId);
  if (!s) return;
  const topicName = s.syllabus[idx]?.text || 'Topic';
  s.syllabus.splice(idx, 1);
  Store.save(state);
  renderSyllabusList(s);
  renderSyllabusStats(s);
  renderAll();
  showToast(`"${topicName}" removed.`, 'info', 2000);
}

function syllabusToggleImportant(idx) {
  const s = state.subjects.find(x => x.id === syllabusSubjectId);
  if (!s || !s.syllabus[idx]) return;
  s.syllabus[idx].important = !s.syllabus[idx].important;
  const isNowImportant = s.syllabus[idx].important;
  Store.save(state);
  renderSyllabusList(s);
  renderSyllabusStats(s);
  renderTopics();
  renderRecommendations();
  showToast(isNowImportant ? '⭐ Marked as important!' : 'Unmarked important.', 'info', 2000);
}

function syllabusSetStatus(idx, status) {
  const s = state.subjects.find(x => x.id === syllabusSubjectId);
  if (!s || !s.syllabus[idx]) return;
  s.syllabus[idx].status = status;
  // Auto-recalc subject prep based on topic completion
  const total = s.syllabus.length;
  if (total > 0) {
    const done = s.syllabus.filter(t => t.status === 'completed').length;
    s.prep = Math.round((done / total) * 100);
  }
  Store.save(state);
  renderSyllabusList(s);
  renderSyllabusStats(s);
  renderAll();
  if (status === 'completed') showToast('Topic completed! 🎉', 'success', 2000);
}

function syllabusStartEdit(idx) {
  const s = state.subjects.find(x => x.id === syllabusSubjectId);
  if (!s || !s.syllabus[idx]) return;
  syllabusEditIdx = idx;
  const editRow   = document.getElementById('syllabusEditRow');
  const editInput = document.getElementById('syllabusEditInput');
  editInput.value = s.syllabus[idx].text;
  editRow.style.display = 'flex';
  editInput.focus();
  editInput.select();
}

function syllabusConfirmEdit() {
  if (syllabusEditIdx === null || !syllabusSubjectId) return;
  const s    = state.subjects.find(x => x.id === syllabusSubjectId);
  const text = document.getElementById('syllabusEditInput').value.trim();
  if (!s || !text) { showToast('Please enter a topic name.', 'warning'); return; }
  s.syllabus[syllabusEditIdx].text = text;
  Store.save(state);
  syllabusEditIdx = null;
  document.getElementById('syllabusEditRow').style.display = 'none';
  renderSyllabusList(s);
  renderAll();
  showToast('Topic updated!', 'success', 2000);
}

function syllabusCancelEdit() {
  syllabusEditIdx = null;
  document.getElementById('syllabusEditRow').style.display = 'none';
}

/* ============================================================
   SMART STUDY PLAN
   ============================================================ */
function generatePlan() {
  const output = document.getElementById('planOutput');
  if (!output) return;

  if (!state.subjects.length) {
    output.innerHTML = '<p class="empty-text">Add subjects first to generate a plan. 📚</p>';
    return;
  }

  const diffFactor = { Easy: 1, Medium: 1.5, Hard: 2 };
  const today = new Date(); today.setHours(0,0,0,0);

  // Sort subjects by priority (overdue + high first)
  const sorted = [...state.subjects].sort((a, b) => {
    const order = { high:0, medium:1, low:2, overdue:3 };
    return (order[getPriority(a)] ?? 4) - (order[getPriority(b)] ?? 4);
  });

  // Build 7-day plan shell
  const plan = {};
  for (let i = 0; i < 7; i++) {
    const d = new Date(today); d.setDate(today.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    const label = i === 0 ? 'Today' : i === 1 ? 'Tomorrow'
      : d.toLocaleDateString('en-US', { weekday:'long', month:'short', day:'numeric' });
    plan[key] = { label, subjects: {} };
  }

  sorted.forEach(s => {
    const d = daysLeft(s.examDate);
    if (d < 0) return; // skip overdue subjects

    const factor     = diffFactor[s.difficulty] || 1;
    const daysToStudy = Math.min(7, Math.max(1, Math.ceil(d * 0.5)));
    const syllabus   = (s.syllabus || []).filter(t => t.status !== 'completed');

    // Sort topics: important first
    const topicQueue = [
      ...syllabus.filter(t => t.important),
      ...syllabus.filter(t => !t.important)
    ];

    const perDay = Math.max(1, Math.ceil(topicQueue.length / Math.max(daysToStudy, 1)));

    for (let i = 0; i < daysToStudy; i++) {
      const dayD = new Date(today); dayD.setDate(today.getDate() + i);
      const key  = dayD.toISOString().slice(0, 10);
      if (!plan[key]) continue;

      const dayTopics = topicQueue.splice(0, perDay);
      // Fallback: no topics defined
      if (!dayTopics.length && !syllabus.length) {
        const hrs = Math.max(0.5, Math.round((factor * ((100 - s.prep) / 100)) * 2) / 2);
        dayTopics.push({ text: `${s.name} – ${hrs}h revision (${s.difficulty})`, important: false });
      }
      if (!dayTopics.length) continue;

      if (!plan[key].subjects[s.id]) plan[key].subjects[s.id] = { name: s.name, tasks: [] };
      dayTopics.forEach(t => {
        plan[key].subjects[s.id].tasks.push({ text: t.text, important: t.important || false });
      });
    }
  });

  const dayBlocks = Object.entries(plan)
    .filter(([, v]) => Object.keys(v.subjects).length)
    .map(([, v]) => {
      const subjBlocks = Object.values(v.subjects).map(sub => {
        const taskRows = sub.tasks.map(t =>
          `<div class="plan-task ${t.important ? 'important' : ''}">
            ${t.important ? '⭐' : '📌'} ${escHtml(t.text)}
          </div>`
        ).join('');
        return `<div class="plan-subject-name">${escHtml(sub.name)}</div>${taskRows}`;
      }).join('');
      return `<div class="plan-day">
        <div class="plan-day-title">${escHtml(v.label)}</div>
        ${subjBlocks}
      </div>`;
    }).join('');

  output.innerHTML = dayBlocks || '<p class="empty-text">Nothing to plan! All topics completed! 🎉</p>';
  if (dayBlocks) showToast('Smart plan generated! 🗓️', 'success');
}

/* ============================================================
   RENDER ALL
   ============================================================ */
function renderAll() {
  renderStats();
  renderStreak();
  renderSubjects();
  renderSubjectProgress();
  renderCountdown();
  renderGoal();
  renderNotes();
  renderTopics();
  renderReadiness();
  renderRecommendations();
}

/* ============================================================
   SUBJECT CRUD
   ============================================================ */
function fillEditForm(id) {
  const s = state.subjects.find(x => x.id === id);
  if (!s) return;
  editingSubjectId = id;
  document.getElementById('subjectName').value       = s.name;
  document.getElementById('subjectDate').value       = s.examDate;
  document.getElementById('subjectPrep').value       = s.prep;
  document.getElementById('subjectDifficulty').value = s.difficulty;
  document.getElementById('subjectId').value         = id;
  document.getElementById('submitBtn').textContent   = '✔ Update Subject';
  document.getElementById('cancelEditBtn').style.display = 'inline-flex';
  document.getElementById('subjectName').focus();
  // Switch to subjects tab and scroll
  switchTab('subjects');
  setTimeout(() => document.getElementById('subjectSection')?.scrollIntoView({ behavior: 'smooth' }), 100);
}

function cancelEdit() {
  editingSubjectId = null;
  document.getElementById('subjectForm').reset();
  document.getElementById('subjectId').value = '';
  document.getElementById('submitBtn').textContent = '+ Add Subject';
  document.getElementById('cancelEditBtn').style.display = 'none';
}

function handleSubjectSubmit(e) {
  e.preventDefault();
  const name = document.getElementById('subjectName').value.trim();
  const date = document.getElementById('subjectDate').value;
  const prep = clamp(parseInt(document.getElementById('subjectPrep').value, 10) || 0, 0, 100);
  const diff = document.getElementById('subjectDifficulty').value;
  const id   = document.getElementById('subjectId').value;
  if (!name || !date) return;

  if (id && editingSubjectId) {
    const idx = state.subjects.findIndex(s => s.id === id);
    if (idx !== -1) {
      state.subjects[idx] = { ...state.subjects[idx], name, examDate: date, prep, difficulty: diff };
    }
    showToast(`"${name}" updated!`, 'success');
  } else {
    // Prevent duplicates by name (case-insensitive)
    const exists = state.subjects.find(s => s.name.toLowerCase() === name.toLowerCase());
    if (exists) { showToast('A subject with this name already exists.', 'warning'); return; }
    state.subjects.push({ id: uid(), name, examDate: date, prep, difficulty: diff, topics: [], syllabus: [], notes: '' });
    showToast(`"${name}" added! 🎉`, 'success');
  }

  Store.save(state);
  renderAll();
  document.getElementById('subjectForm').reset();
  document.getElementById('subjectId').value = '';
  editingSubjectId = null;
  document.getElementById('submitBtn').textContent = '+ Add Subject';
  document.getElementById('cancelEditBtn').style.display = 'none';
}

function confirmDeleteSubject(id) {
  const s = state.subjects.find(x => x.id === id);
  if (!s) return;
  pendingDeleteId = id;
  document.getElementById('deleteSubjectName').textContent = s.name;
  const modal = document.getElementById('deleteModal');
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
}

function closeDeleteModal() {
  pendingDeleteId = null;
  const modal = document.getElementById('deleteModal');
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
}

function executeDelete() {
  if (!pendingDeleteId) return;
  const s = state.subjects.find(x => x.id === pendingDeleteId);
  const name = s?.name || 'Subject';
  state.subjects = state.subjects.filter(x => x.id !== pendingDeleteId);
  Store.save(state);
  closeDeleteModal();
  renderAll();
  showToast(`"${name}" deleted.`, 'info');
}

/* ============================================================
   LEGACY TOPICS CRUD
   ============================================================ */
function addTopic(subjectId, text) {
  if (!text.trim()) return;
  const s = state.subjects.find(x => x.id === subjectId);
  if (!s) return;
  if (!s.topics) s.topics = [];
  s.topics.push({ text: text.trim(), important: false });
  Store.save(state);
  renderTopics();
}

function toggleTopicImportant(subjectId, idx) {
  const s = state.subjects.find(x => x.id === subjectId);
  if (!s || !s.topics[idx]) return;
  s.topics[idx].important = !s.topics[idx].important;
  Store.save(state);
  renderTopics();
}

function deleteTopic(subjectId, idx) {
  const s = state.subjects.find(x => x.id === subjectId);
  if (!s) return;
  s.topics.splice(idx, 1);
  Store.save(state);
  renderTopics();
}

/* ============================================================
   NOTES  (debounced autosave)
   ============================================================ */
const saveNote = debounce((subjectId, text) => {
  const s = state.subjects.find(x => x.id === subjectId);
  if (!s) return;
  s.notes = text;
  Store.save(state);
  // Show saved indicator
  const ind = document.getElementById('autosaveIndicator');
  if (ind) {
    ind.classList.add('visible');
    clearTimeout(ind._t);
    ind._t = setTimeout(() => ind.classList.remove('visible'), 2000);
  }
}, 600);

/* ============================================================
   DAILY GOAL
   ============================================================ */
function openLogModal() {
  document.getElementById('logHoursInput').value = '';
  const modal = document.getElementById('logModal');
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  setTimeout(() => document.getElementById('logHoursInput').focus(), 100);
}
function closeLogModal() {
  const modal = document.getElementById('logModal');
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
}
function confirmLog() {
  const hrs = parseFloat(document.getElementById('logHoursInput').value);
  if (!hrs || hrs <= 0) { showToast('Please enter valid hours.', 'warning'); return; }
  state.dailyGoal.loggedHours = parseFloat((state.dailyGoal.loggedHours + hrs).toFixed(1));
  state.dailyGoal.lastLogDate = todayStr();
  Store.save(state);
  closeLogModal();
  renderGoal();
  const total = state.dailyGoal.loggedHours;
  const target = state.dailyGoal.targetHours;
  if (total >= target) {
    showToast(`Daily goal reached! 🏆 ${total}/${target} hrs`, 'success', 4000);
  } else {
    showToast(`Logged ${hrs}h! Total: ${total}/${target} hrs`, 'success', 2500);
  }
}
function setGoal() {
  const hrs = parseInt(document.getElementById('goalTargetInput').value, 10);
  if (!hrs || hrs < 1 || hrs > 24) { showToast('Please enter a valid goal (1-24 hrs).', 'warning'); return; }
  state.dailyGoal.targetHours = hrs;
  Store.save(state);
  renderGoal();
  showToast(`Daily goal set to ${hrs} hours!`, 'success', 2000);
}

/* ============================================================
   TODAY STUDIED (streak)
   ============================================================ */
function handleTodayStudied(checked) {
  const today = todayStr();
  state.todayStudied = checked;
  state.todayStudiedDate = today;
  if (checked) {
    if (!state.streak.daysCompleted.includes(today))
      state.streak.daysCompleted.push(today);
    // Recalculate consecutive streak ending today
    let streak = 0;
    const td = new Date(); td.setHours(0,0,0,0);
    for (let i = 0; ; i++) {
      const d = new Date(td); d.setDate(td.getDate() - i);
      if (state.streak.daysCompleted.includes(d.toISOString().slice(0, 10))) streak++;
      else break;
    }
    state.streak.count = streak;
    showToast(`🔥 ${streak}-day streak! Keep it up!`, 'success', 3000);
  } else {
    state.streak.daysCompleted = state.streak.daysCompleted.filter(d => d !== today);
    state.streak.count = Math.max(0, state.streak.count - 1);
  }
  Store.save(state);
  renderStats();
  renderStreak();
}

/* ============================================================
   EXPORT STUDY PLAN
   ============================================================ */
function exportPlan() {
  if (!state.subjects.length) { showToast('Add subjects first before exporting.', 'warning'); return; }

  let txt  = '================================================\n';
  txt += '        STUDYFLOW – Study Plan Export\n';
  txt += '================================================\n';
  txt += `Generated : ${new Date().toLocaleString()}\n`;
  txt += `Name      : Bhumika  |  Email: bhumika23826@gmail.com\n\n`;
  txt += '--- SUBJECTS ---\n';

  state.subjects.forEach((s, i) => {
    const d = daysLeft(s.examDate);
    txt += `${i+1}. ${s.name}\n`;
    txt += `   Exam      : ${fmt(s.examDate)} (${d >= 0 ? d + ' days left' : 'OVERDUE'})\n`;
    txt += `   Prep      : ${s.prep}%  |  Difficulty: ${s.difficulty}  |  Priority: ${getPriority(s).toUpperCase()}\n`;

    const syllabus = s.syllabus || [];
    if (syllabus.length) {
      txt += `   Syllabus  :\n`;
      syllabus.forEach(t => {
        const imp = t.important ? ' ⭐' : '';
        const st  = t.status === 'completed' ? '☑' : t.status === 'in-progress' ? '◐' : '☐';
        txt += `      ${st} ${t.text}${imp}\n`;
      });
    }

    const legacyTopics = s.topics || [];
    if (legacyTopics.length) {
      txt += `   Quick Topics:\n`;
      legacyTopics.forEach(t => { txt += `      • ${t.text}${t.important ? ' ⭐' : ''}\n`; });
    }

    if (s.notes) txt += `   Notes      : ${s.notes}\n`;
    txt += '\n';
  });

  const { score } = calcReadinessScore();
  txt += `--- READINESS SCORE : ${score}/100 ---\n`;
  txt += `--- DAILY GOAL      : ${state.dailyGoal.loggedHours}/${state.dailyGoal.targetHours} hrs ---\n`;
  txt += `--- STREAK          : ${state.streak.count} day(s) ---\n\n`;
  txt += 'StudyFlow – Plan Smarter. Study Better.\n';
  txt += 'https://digitalheroesco.com\n';

  const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url; a.download = `study-plan-${todayStr()}.txt`; a.click();
  URL.revokeObjectURL(url);
  showToast('Study plan exported! 📄', 'success', 2500);
}

/* ============================================================
   POMODORO TIMER
   ============================================================ */
const TIMER_CONFIG = {
  pomodoro: { duration: 25 * 60, label: 'Focus Session', colorClass: '' },
  short:    { duration: 5  * 60, label: 'Short Break',   colorClass: 'break' },
  long:     { duration: 15 * 60, label: 'Long Break',     colorClass: 'long-break' }
};

let timerState = {
  mode:        'pomodoro',
  remaining:   25 * 60,
  total:       25 * 60,
  running:     false,
  intervalId:  null
};

function updateTimerDisplay() {
  const mins = Math.floor(timerState.remaining / 60);
  const secs = timerState.remaining % 60;
  const display = document.getElementById('timerDisplay');
  if (display) display.textContent = `${String(mins).padStart(2,'0')}:${String(secs).padStart(2,'0')}`;

  // Update SVG ring
  const ring = document.getElementById('timerRing');
  if (ring) {
    const circumference = 552.9; // 2 * π * 88
    const progress = timerState.remaining / timerState.total;
    ring.style.strokeDashoffset = circumference * (1 - progress);
  }

  // Update page title when running
  if (timerState.running) {
    const mins2 = Math.floor(timerState.remaining / 60);
    const secs2 = timerState.remaining % 60;
    document.title = `${String(mins2).padStart(2,'0')}:${String(secs2).padStart(2,'0')} – StudyFlow`;
  } else {
    document.title = 'StudyFlow – Smart Study Planner';
  }

  // Finished state
  if (timerState.remaining <= 0 && ring) {
    ring.setAttribute('class', 'timer-ring finished');
  }
}

function setTimerMode(mode) {
  if (timerState.running) stopTimer();
  timerState.mode      = mode;
  timerState.remaining = TIMER_CONFIG[mode].duration;
  timerState.total     = TIMER_CONFIG[mode].duration;

  // Update UI
  document.querySelectorAll('.timer-mode-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.mode === mode);
  });
  const label = document.getElementById('timerLabel');
  if (label) label.textContent = TIMER_CONFIG[mode].label;
  const ring = document.getElementById('timerRing');
  if (ring) ring.setAttribute('class', `timer-ring ${TIMER_CONFIG[mode].colorClass}`);
  const startBtn = document.getElementById('timerStart');
  if (startBtn) startBtn.textContent = '▶ Start';

  updateTimerDisplay();
}

function startTimer() {
  if (timerState.running) {
    // Pause
    stopTimer();
    const startBtn = document.getElementById('timerStart');
    if (startBtn) startBtn.textContent = '▶ Resume';
    return;
  }
  if (timerState.remaining <= 0) {
    // Reset and start
    timerState.remaining = timerState.total;
    updateTimerDisplay();
  }
  timerState.running = true;
  const startBtn = document.getElementById('timerStart');
  if (startBtn) startBtn.textContent = '⏸ Pause';

  timerState.intervalId = setInterval(() => {
    timerState.remaining--;
    updateTimerDisplay();
    if (timerState.remaining <= 0) {
      timerComplete();
    }
  }, 1000);
}

function stopTimer() {
  timerState.running = false;
  clearInterval(timerState.intervalId);
  timerState.intervalId = null;
  document.title = 'StudyFlow – Smart Study Planner';
}

function resetTimer() {
  stopTimer();
  timerState.remaining = timerState.total;
  const ring = document.getElementById('timerRing');
  if (ring) ring.setAttribute('class', `timer-ring ${TIMER_CONFIG[timerState.mode].colorClass}`);
  const startBtn = document.getElementById('timerStart');
  if (startBtn) startBtn.textContent = '▶ Start';
  updateTimerDisplay();
}

function timerComplete() {
  stopTimer();
  const startBtn = document.getElementById('timerStart');
  if (startBtn) startBtn.textContent = '▶ Start';

  if (timerState.mode === 'pomodoro') {
    // Count this session
    const today = todayStr();
    if (!state.timer.lastSessionDate || state.timer.lastSessionDate !== today) {
      state.timer.sessions = 0;
      state.timer.totalFocusMinutes = 0;
      state.timer.lastSessionDate = today;
    }
    state.timer.sessions++;
    state.timer.totalFocusMinutes += 25;
    Store.save(state);
    updateTimerStats();
    showToast('🍅 Pomodoro complete! Take a break!', 'success', 5000);
    // Play a simple beep sound via Web Audio if available
    playBeep();
  } else {
    showToast('☕ Break over! Ready to focus?', 'info', 4000);
    playBeep();
  }
}

function updateTimerStats() {
  const today = todayStr();
  const sessions = state.timer.lastSessionDate === today ? state.timer.sessions : 0;
  const minutes  = state.timer.lastSessionDate === today ? state.timer.totalFocusMinutes : 0;
  const scEl = document.getElementById('sessionCount');
  const tfEl = document.getElementById('totalFocusTime');
  if (scEl) scEl.textContent = sessions;
  if (tfEl) tfEl.textContent = minutes > 60 ? `${Math.floor(minutes/60)}h ${minutes%60}m` : `${minutes}m`;
}

function playBeep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = 880;
    osc.type = 'sine';
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.8);
  } catch(e) { /* Audio not available */ }
}

/* ============================================================
   TAB ROUTER (App Workspace)
   ============================================================ */
function switchTab(tabName) {
  // Update desktop navbar tabs
  document.querySelectorAll('.nav-tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tabName);
  });

  // Update panels
  document.querySelectorAll('.tab-panel').forEach(panel => {
    panel.classList.toggle('active', panel.id === `panel-${tabName}`);
  });

  // Persist active tab
  SafeStorage.setItem('studyflow-tab', tabName);
}

/* ============================================================
   THEME (dark only)
   ============================================================ */
function initTheme() {
  // Always dark
  document.documentElement.setAttribute('data-theme', 'dark');
}

/* ============================================================
   SCROLL EFFECT
   ============================================================ */
function initScrollEffect() {
  const topbar = document.querySelector('.topbar');
  if (!topbar) return;
  window.addEventListener('scroll', () => {
    topbar.classList.toggle('scrolled', window.scrollY > 10);
  }, { passive: true });
}

/* ============================================================
   EVENT BINDING
   ============================================================ */
function bindEvents() {
  // Logo trigger dashboard reset
  const logo = document.getElementById('navbar-logo');
  if (logo) {
    logo.addEventListener('click', () => {
      switchTab('dashboard');
    });
  }

  // Desktop navigation tab triggers
  document.querySelectorAll('.nav-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      switchTab(btn.dataset.tab);
    });
  });



  // ── Subject form
  document.getElementById('subjectForm').addEventListener('submit', handleSubjectSubmit);
  document.getElementById('cancelEditBtn').addEventListener('click', cancelEdit);

  // ── Subject list actions (event delegation)
  document.getElementById('subjectList').addEventListener('click', e => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    if (btn.dataset.action === 'edit')          fillEditForm(btn.dataset.id);
    if (btn.dataset.action === 'delete')        confirmDeleteSubject(btn.dataset.id);
    if (btn.dataset.action === 'manage-topics') openSyllabusModal(btn.dataset.id);
  });

  // ── Delete modal
  document.getElementById('deleteConfirm').addEventListener('click', executeDelete);
  document.getElementById('deleteCancel').addEventListener('click', closeDeleteModal);
  document.getElementById('deleteModal').addEventListener('click', e => {
    if (e.target === document.getElementById('deleteModal')) closeDeleteModal();
  });

  // ── Legacy topics panel
  document.getElementById('topicsContainer').addEventListener('click', e => {
    const addBtn = e.target.closest('.btn-add-topic');
    if (addBtn) {
      const input = document.querySelector(`.topic-input[data-id="${addBtn.dataset.id}"]`);
      if (input) { addTopic(addBtn.dataset.id, input.value); input.value = ''; input.focus(); }
      return;
    }
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    if (btn.dataset.action === 'toggle-topic') toggleTopicImportant(btn.dataset.subjectId, parseInt(btn.dataset.idx, 10));
    if (btn.dataset.action === 'delete-topic') deleteTopic(btn.dataset.subjectId, parseInt(btn.dataset.idx, 10));
  });
  document.getElementById('topicsContainer').addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.classList.contains('topic-input')) {
      e.preventDefault();
      addTopic(e.target.dataset.id, e.target.value);
      e.target.value = '';
    }
  });

  // ── Notes autosave
  document.getElementById('notesContainer').addEventListener('input', e => {
    if (e.target.classList.contains('notes-textarea'))
      saveNote(e.target.dataset.id, e.target.value);
  });

  // ── Daily goal
  document.getElementById('logSessionBtn').addEventListener('click', openLogModal);
  document.getElementById('logConfirm').addEventListener('click', confirmLog);
  document.getElementById('logCancel').addEventListener('click', closeLogModal);
  document.getElementById('logClose').addEventListener('click', closeLogModal);
  document.getElementById('logModal').addEventListener('click', e => {
    if (e.target === document.getElementById('logModal')) closeLogModal();
  });
  document.getElementById('logHoursInput').addEventListener('keydown', e => {
    if (e.key === 'Enter') confirmLog();
  });
  document.getElementById('setGoalBtn').addEventListener('click', setGoal);
  document.getElementById('goalTargetInput').addEventListener('keydown', e => {
    if (e.key === 'Enter') setGoal();
  });

  // ── Today studied
  document.getElementById('todayStudied').addEventListener('change', e => {
    handleTodayStudied(e.target.checked);
  });

  // ── Plan + Export
  document.getElementById('generatePlanBtn').addEventListener('click', generatePlan);
  document.getElementById('exportBtn').addEventListener('click', exportPlan);

  // ── Quote refresh
  document.getElementById('quoteRefresh').addEventListener('click', () => renderQuote());

  // ── Syllabus modal open/close/add
  document.getElementById('syllabusClose').addEventListener('click', closeSyllabusModal);
  document.getElementById('syllabusModal').addEventListener('click', e => {
    if (e.target === document.getElementById('syllabusModal')) closeSyllabusModal();
  });
  document.getElementById('syllabusAddBtn').addEventListener('click', syllabusAddTopic);
  document.getElementById('syllabusTopicInput').addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); syllabusAddTopic(); }
  });

  // ── Syllabus modal – inline edit
  document.getElementById('syllabusEditConfirm').addEventListener('click', syllabusConfirmEdit);
  document.getElementById('syllabusEditCancel').addEventListener('click', syllabusCancelEdit);
  document.getElementById('syllabusEditInput').addEventListener('keydown', e => {
    if (e.key === 'Enter')  syllabusConfirmEdit();
    if (e.key === 'Escape') syllabusCancelEdit();
  });

  // ── Syllabus list actions (delegation)
  document.getElementById('syllabusList').addEventListener('click', e => {
    const btn = e.target.closest('[data-syllabus-action]');
    if (!btn) return;
    const idx = parseInt(btn.dataset.syllabusIdx, 10);
    if (btn.dataset.syllabusAction === 'delete')           syllabusDeleteTopic(idx);
    if (btn.dataset.syllabusAction === 'toggle-important') syllabusToggleImportant(idx);
    if (btn.dataset.syllabusAction === 'edit')             syllabusStartEdit(idx);
  });
  document.getElementById('syllabusList').addEventListener('change', e => {
    const sel = e.target.closest('.syllabus-status-select');
    if (!sel) return;
    syllabusSetStatus(parseInt(sel.dataset.syllabusIdx, 10), sel.value);
  });

  // ── Timer
  document.getElementById('timerStart').addEventListener('click', startTimer);
  document.getElementById('timerReset').addEventListener('click', resetTimer);
  document.querySelectorAll('.timer-mode-btn').forEach(btn => {
    btn.addEventListener('click', () => setTimerMode(btn.dataset.mode));
  });

  // ── Escape to close all modals
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      closeLogModal();
      closeSyllabusModal();
      closeDeleteModal();
    }
  });
}

/* ============================================================
   INIT & ERROR BOUNDARY
   ============================================================ */
// Global error boundary for visible toasts
window.addEventListener('error', (event) => {
  console.error('StudyFlow uncaught error:', event.error);
  showToast(`Runtime Error: ${event.message}`, 'error', 6000);
});

function init() {
  console.log('StudyFlow initializing...');
  
  // 1. Core theme
  try {
    initTheme();
  } catch (e) {
    console.error('Failed to init theme:', e);
  }

  // 2. Bind events first so UI interaction works even if data rendering has issues
  try {
    bindEvents();
    console.log('Event listeners bound successfully.');
  } catch (e) {
    console.error('Failed to bind events:', e);
    showToast('Failed to initialize interactions.', 'error');
  }

  // 3. Seed data
  try {
    seedSampleDataIfNeeded();
  } catch (e) {
    console.error('Failed to seed sample data:', e);
  }

  // 4. Render panels and data
  try {
    renderAll();
  } catch (e) {
    console.error('Failed to render dashboard panels:', e);
    showToast('Failed to render some dashboard views.', 'warning');
  }

  // 5. Quote banner
  try {
    renderQuote();
  } catch (e) {
    console.error('Failed to render initial quote:', e);
  }

  // 6. Scroll effects
  try {
    initScrollEffect();
  } catch (e) {
    console.error('Failed to init scroll effects:', e);
  }

  // 7. Timer displays
  try {
    updateTimerDisplay();
    updateTimerStats();
  } catch (e) {
    console.error('Failed to init timer display:', e);
  }

  // 8. Tab restore
  try {
    const savedTab = SafeStorage.getItem('studyflow-tab') || 'dashboard';
    switchTab(savedTab);
  } catch (e) {
    console.error('Failed to restore active tab:', e);
    switchTab('dashboard');
  }

  // 9. Timers/Intervals
  setInterval(() => {
    try {
      renderCountdown();
    } catch (e) {
      console.error('Failed to refresh countdown:', e);
    }
  }, 3_600_000);

  setInterval(() => {
    try {
      renderQuote();
    } catch (e) {
      console.error('Failed to rotate quote:', e);
    }
  }, 60_000);

  console.log('StudyFlow initialization complete.');
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
