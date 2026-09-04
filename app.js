/*
  BML Growth Connect — static functional prototype
  -------------------------------------------------
  Visible terminology follows the rename direction:
  - BML Growth Connect
  - Professional Coaching
  - Flash Mentoring
  - Growth Program (yearly, HR-assigned)
  - Development Partner (shared role label)
  - Sessions / Confirmed

  This demo intentionally keeps all business data in the browser.
  Replace localStorage / IndexedDB calls with your API + database for production.
*/

const STORAGE_KEY = "bml-growth-connect-state-v3";
const DB_NAME = "bml-growth-connect-media";
const DB_STORE = "media";
const VIDEO_KEY = "coaching-intro-video";

const DEFAULT_STATE = {
  programVisibility: {
    flash: false,
    coaching: true,
    growth: true,
  },
  showCoachTopics: false,
  topics: [],
  coaches: [
    {
      id: "coach-001",
      name: "DHAWS",
      title: "ICF Coach",
      department: "People Development",
      intro:
        "A focused coaching space for professional development, performance conversations and practical next steps. Sessions are confidential within the programme guidelines.",
      photo: "",
      topicIds: [],
      availability: [
        { date: "2026-09-08", time: "10:00" },
        { date: "2026-09-10", time: "14:00" },
        { date: "2026-09-13", time: "11:30" },
      ],
      active: true,
    },
    {
      id: "coach-002",
      name: "Coach 02",
      title: "ICF Coach",
      department: "People Development",
      intro:
        "Structured one-to-one coaching designed to help employees reflect, build clarity and turn development goals into practical actions.",
      photo: "",
      topicIds: [],
      availability: [
        { date: "2026-09-09", time: "09:30" },
        { date: "2026-09-12", time: "13:00" },
        { date: "2026-09-15", time: "15:30" },
      ],
      active: true,
    },
    {
      id: "coach-003",
      name: "Coach 03",
      title: "ICF Coach",
      department: "People Development",
      intro:
        "A supportive development conversation focused on what matters now, where you want to go next and the actions that can help you get there.",
      photo: "",
      topicIds: [],
      availability: [
        { date: "2026-09-11", time: "10:30" },
        { date: "2026-09-14", time: "14:30" },
        { date: "2026-09-16", time: "09:00" },
      ],
      active: true,
    },
  ],
  sessions: [
    {
      id: "session-001",
      type: "Professional Coaching",
      staff: "Demo User",
      employeeId: "DEMO",
      coachId: "coach-001",
      date: "2026-09-10",
      time: "09:30",
      venue: "Teams",
      status: "confirmed",
      notes: "",
      createdAt: "2026-09-01T09:30:00",
      reschedule: {
        requested: false,
        reason: "",
        requestedAt: null,
      },
    },
  ],
  growthPrograms: [
    {
      id: "growth-2026",
      year: 2026,
      name: "Growth Program 2026",
      status: "Active",
      startDate: "2026-01-01",
      endDate: "2026-12-31",
    },
  ],
  growthAssignments: [
    {
      id: "assignment-001",
      programId: "growth-2026",
      staff: "Demo User",
      employeeId: "DEMO",
      coachId: "coach-001",
      assignedAt: "2026-01-10",
      status: "Active",
    },
  ],
  growthSessions: [
    {
      id: "growth-session-001",
      assignmentId: "assignment-001",
      number: 1,
      date: "2026-08-12",
      time: "10:00",
      venue: "Teams",
      status: "completed",
      completedAt: "2026-08-12T11:00:00",
    },
    {
      id: "growth-session-002",
      assignmentId: "assignment-001",
      number: 2,
      date: "2026-09-12",
      time: "10:00",
      venue: "Teams",
      status: "scheduled",
      completedAt: null,
    },
  ],
  videoMeta: null,
  audit: [
    {
      id: "audit-001",
      at: "2026-09-01T09:30:00",
      actor: "HR Admin",
      action: "Session confirmed",
      detail: "Professional Coaching session for Demo User with DHAWS.",
    },
    {
      id: "audit-002",
      at: "2026-08-12T11:00:00",
      actor: "DHAWS",
      action: "Growth session completed",
      detail: "Session 1 completed and Session 2 scheduled.",
    },
  ],
};

const ui = {
  role: "staff",
  view: "overview",
  sessionFilter: "all",
  toastTimer: null,
  currentVideoUrl: null,
};

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    const saved = JSON.parse(raw);
    return {
      ...structuredClone(DEFAULT_STATE),
      ...saved,
      programVisibility: {
        ...DEFAULT_STATE.programVisibility,
        ...(saved.programVisibility || {}),
      },
      coaches: Array.isArray(saved.coaches) ? saved.coaches : structuredClone(DEFAULT_STATE.coaches),
      sessions: Array.isArray(saved.sessions) ? saved.sessions : structuredClone(DEFAULT_STATE.sessions),
      growthPrograms: Array.isArray(saved.growthPrograms)
        ? saved.growthPrograms
        : structuredClone(DEFAULT_STATE.growthPrograms),
      growthAssignments: Array.isArray(saved.growthAssignments)
        ? saved.growthAssignments
        : structuredClone(DEFAULT_STATE.growthAssignments),
      growthSessions: Array.isArray(saved.growthSessions)
        ? saved.growthSessions
        : structuredClone(DEFAULT_STATE.growthSessions),
      topics: Array.isArray(saved.topics) ? saved.topics : [],
      audit: Array.isArray(saved.audit) ? saved.audit : [],
    };
  } catch (error) {
    console.warn("Could not load saved prototype data.", error);
    return structuredClone(DEFAULT_STATE);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function uid(prefix = "id") {
  if (crypto?.randomUUID) return `${prefix}-${crypto.randomUUID()}`;
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function initials(name = "") {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "?";
}

function slugStatus(value = "") {
  return String(value).trim().toLowerCase().replaceAll("_", "-").replaceAll(" ", "-");
}

function displayStatus(status = "") {
  const normalized = slugStatus(status);
  const map = {
    requested: "Awaiting Response",
    "awaiting-response": "Awaiting Response",
    accepted: "Confirmed",
    confirmed: "Confirmed",
    completed: "Completed",
    cancelled: "Cancelled",
    declined: "Declined",
    "reschedule-requested": "Reschedule Requested",
    scheduled: "Scheduled",
    active: "Active",
    hidden: "Hidden",
    "in-progress": "In Progress",
    "action-required": "Action Required",
  };
  return map[normalized] || String(status);
}

function formatDate(dateString) {
  if (!dateString) return "—";
  const date = new Date(`${dateString}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateString;
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatShortDate(dateString) {
  if (!dateString) return "—";
  const date = new Date(`${dateString}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateString;
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

function formatTime(timeString) {
  if (!timeString) return "—";
  const [hourRaw, minuteRaw = "00"] = String(timeString).split(":");
  const hour = Number(hourRaw);
  const minute = Number(minuteRaw);
  if (Number.isNaN(hour) || Number.isNaN(minute)) return timeString;
  const period = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 || 12;
  return `${displayHour}:${String(minute).padStart(2, "0")} ${period}`;
}

function formatDateTime(iso) {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function coachById(id) {
  return state.coaches.find((coach) => coach.id === id);
}

function programById(id) {
  return state.growthPrograms.find((program) => program.id === id);
}

function assignmentById(id) {
  return state.growthAssignments.find((assignment) => assignment.id === id);
}

function activeCoaches() {
  return state.coaches.filter((coach) => coach.active !== false);
}

function nextAvailability(coach) {
  const slots = [...(coach.availability || [])].sort((a, b) =>
    `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`)
  );
  return slots[0] || null;
}

function avatarMarkup(coach, className = "coach-avatar") {
  const photo = coach?.photo
    ? `<img src="${escapeHtml(coach.photo)}" alt="${escapeHtml(coach.name)}" />`
    : escapeHtml(initials(coach?.name || "Coach"));
  return `<div class="${className}">${photo}</div>`;
}

function addAudit(actor, action, detail) {
  state.audit.unshift({
    id: uid("audit"),
    at: new Date().toISOString(),
    actor,
    action,
    detail,
  });
  state.audit = state.audit.slice(0, 250);
}

function getRoleConfig() {
  if (ui.role === "staff") {
    const nav = [
      { id: "overview", label: "Overview", icon: "⌂" },
      ...(state.programVisibility.coaching
        ? [{ id: "coaching", label: "Professional Coaching", icon: "◇" }]
        : []),
      ...(state.programVisibility.flash
        ? [{ id: "flash", label: "Flash Mentoring", icon: "⚡" }]
        : []),
      ...(state.programVisibility.growth
        ? [{ id: "growth", label: "Growth Program", icon: "↗" }]
        : []),
      { id: "sessions", label: "My Sessions", icon: "◷" },
    ];
    return {
      section: "STAFF",
      nav,
      topEyebrow: "Staff",
      topTitle: "Growth Connect",
      userName: "Demo User",
      userSub: "DEMO",
      userInitials: "DU",
    };
  }

  if (ui.role === "partner") {
    return {
      section: "DEVELOPMENT PARTNER",
      nav: [
        { id: "overview", label: "Overview", icon: "⌂" },
        { id: "sessions", label: "My Sessions", icon: "◷" },
        { id: "reschedules", label: "Reschedule Requests", icon: "↻" },
        ...(state.programVisibility.growth
          ? [{ id: "growth", label: "Growth Program", icon: "↗" }]
          : []),
      ],
      topEyebrow: "Development Partner",
      topTitle: "Coach Workspace",
      userName: coachById("coach-001")?.name || "Coach",
      userSub: "ICF COACH",
      userInitials: initials(coachById("coach-001")?.name || "Coach"),
    };
  }

  return {
    section: "HR ADMIN",
    nav: [
      { id: "overview", label: "Overview", icon: "⌂" },
      { id: "programs", label: "Programme Management", icon: "▦" },
      { id: "coaches", label: "Coaches", icon: "◎" },
      { id: "growth", label: "Growth Program", icon: "↗" },
      { id: "sessions", label: "Session Management", icon: "◷" },
      { id: "topics", label: "Topics & Expertise", icon: "#" },
      { id: "video", label: "Video & Content", icon: "▶" },
      { id: "audit", label: "Audit & Activity Log", icon: "≡" },
    ],
    topEyebrow: "HR Admin",
    topTitle: "Administration",
    userName: "HR Admin",
    userSub: "PEOPLE & CULTURE",
    userInitials: "HR",
  };
}

function ensureValidView() {
  const config = getRoleConfig();
  if (!config.nav.some((item) => item.id === ui.view)) {
    ui.view = config.nav[0]?.id || "overview";
  }
}

function renderApp() {
  ensureValidView();
  const config = getRoleConfig();
  const app = document.getElementById("app");

  app.innerHTML = `
    <div class="app-shell">
      <aside class="sidebar">
        <div class="brand">
          <div class="brand-mark">B</div>
          <div class="brand-text">
            <div class="brand-name">BML Growth Connect</div>
            <div class="brand-subtitle">People & Culture</div>
          </div>
        </div>

        <div class="sidebar-section-label">${escapeHtml(config.section)}</div>
        <nav class="side-nav">
          ${config.nav
            .map(
              (item) => `
              <button class="nav-item ${ui.view === item.id ? "active" : ""}"
                      type="button"
                      data-action="navigate"
                      data-view="${item.id}">
                <span class="nav-icon">${item.icon}</span>
                <span>${escapeHtml(item.label)}</span>
              </button>`
            )
            .join("")}
        </nav>

        <div class="sidebar-spacer"></div>
        <div class="sidebar-note">
          Access is role-based. Programme visibility, coach profiles, annual Growth Program assignments and activity are managed by HR.
        </div>
      </aside>

      <div class="main-column">
        <header class="topbar">
          <div class="topbar-title-wrap">
            <div class="topbar-eyebrow">${escapeHtml(config.topEyebrow)}</div>
            <div class="topbar-title">${escapeHtml(config.topTitle)}</div>
          </div>

          <div class="topbar-actions">
            <div class="role-switcher" aria-label="Demo role switcher">
              <button class="role-btn ${ui.role === "staff" ? "active" : ""}" data-action="switch-role" data-role="staff">Staff</button>
              <button class="role-btn ${ui.role === "partner" ? "active" : ""}" data-action="switch-role" data-role="partner">Development Partner</button>
              <button class="role-btn ${ui.role === "hr" ? "active" : ""}" data-action="switch-role" data-role="hr">HR Admin</button>
            </div>

            <div class="user-chip">
              <div class="user-avatar">${escapeHtml(config.userInitials)}</div>
              <div class="user-meta">
                <div class="user-name">${escapeHtml(config.userName)}</div>
                <div class="user-sub">${escapeHtml(config.userSub)}</div>
              </div>
            </div>
          </div>
        </header>

        <main id="pageRoot">${renderCurrentPage()}</main>
      </div>
    </div>
    <div class="toast-stack" id="toastStack"></div>
  `;

  hydrateVideoPlayers();
}

function renderCurrentPage() {
  if (ui.role === "staff") return renderStaffPage();
  if (ui.role === "partner") return renderPartnerPage();
  return renderHrPage();
}

function renderStaffPage() {
  if (ui.view === "coaching") return renderCoachingPage();
  if (ui.view === "flash") return renderFlashMentoringPage();
  if (ui.view === "growth") return renderStaffGrowthPage();
  if (ui.view === "sessions") return renderStaffSessionsPage();
  return renderStaffOverview();
}

function renderStaffOverview() {
  const enabledCards = [];
  if (state.programVisibility.coaching) {
    enabledCards.push(`
      <div class="card program-summary">
        <div>
          <div class="program-badge">Professional Coaching</div>
          <h3>One-to-one coaching, without the clutter.</h3>
          <p>Watch the short guide, compare available coaches and choose a session. You can leave the session details blank if you prefer.</p>
          <div class="program-meta">
            <span class="meta-pill">HR-managed coaches</span>
            <span class="meta-pill">Optional request notes</span>
            <span class="meta-pill">Reschedule workflow</span>
          </div>
        </div>
        <button class="btn btn-primary" data-action="navigate" data-view="coaching">View coaches →</button>
      </div>`);
  }

  if (state.programVisibility.growth) {
    const assignment = state.growthAssignments.find(
      (item) => item.employeeId === "DEMO" && item.status === "Active"
    );
    const coach = assignment ? coachById(assignment.coachId) : null;
    enabledCards.push(`
      <div class="card program-summary">
        <div>
          <div class="program-badge">Growth Program</div>
          <h3>${assignment ? "Your yearly Growth Program is active." : "Yearly Growth Program"}</h3>
          <p>${
            assignment
              ? `HR has assigned you to ${escapeHtml(coach?.name || "a coach")}. After each meeting, your coach must schedule the next session before completing the meeting.`
              : "Growth Program participation is assigned by HR each year. Staff do not self-select a coach for this programme."
          }</p>
        </div>
        <button class="btn btn-secondary" data-action="navigate" data-view="growth">Open Growth Program →</button>
      </div>`);
  }

  return `
    <div class="page">
      <div class="page-header compact">
        <div>
          <div class="page-eyebrow">MY DEVELOPMENT</div>
          <h1 class="page-title small">Development programmes</h1>
          <p class="page-subtitle">Choose an enabled programme or review the sessions already arranged for you.</p>
        </div>
      </div>

      <div class="content-grid">
        ${enabledCards.join("") || renderEmptyState("No programmes are currently enabled", "HR can enable programmes from Programme Management.")}
      </div>

      <section class="section">
        <div class="section-head">
          <div>
            <h2 class="section-title">My sessions</h2>
            <p class="section-copy">A simple view of your current session schedule.</p>
          </div>
          <button class="btn btn-secondary btn-sm" data-action="navigate" data-view="sessions">View all</button>
        </div>
        ${renderStaffSessionTable(getStaffSessionRows().slice(0, 4))}
      </section>
    </div>`;
}

function renderCoachingPage() {
  const coaches = activeCoaches();
  return `
    <div class="page">
      <div class="page-header compact">
        <div>
          <div class="page-eyebrow">PROFESSIONAL COACHING</div>
          <h1 class="page-title small">Choose a coach and book a session</h1>
          <p class="page-subtitle">No categories are required. HR can optionally enable Topics & Expertise if the organisation wants to use them later.</p>
        </div>
      </div>

      ${renderCoachingIntro()}

      <section class="section">
        <div class="section-head">
          <div>
            <h2 class="section-title">Available coaches</h2>
            <p class="section-copy">Three profiles per row on desktop. Open a profile for the full introduction and booking options.</p>
          </div>
        </div>

        ${
          coaches.length
            ? `<div class="coach-grid">${coaches.map(renderCoachCard).join("")}</div>`
            : renderEmptyState("No coaches available", "HR can add and publish coaches from the Coaches administration page.")
        }
      </section>
    </div>`;
}

function renderCoachingIntro() {
  return `
    <div class="card coaching-intro">
      <div class="coaching-copy">
        <div class="program-badge">How professional coaching works</div>
        <h2>Know what to expect before you book.</h2>
        <p>Watch the short coaching guide, choose a coach based on the profile and available time, then request your session. Writing a reason or focus area is completely optional.</p>
        <div class="mini-points">
          <span class="mini-point">1. Watch the guide</span>
          <span class="mini-point">2. Choose a coach</span>
          <span class="mini-point">3. Select a time</span>
          <span class="mini-point">4. Notes are optional</span>
        </div>
      </div>
      <div class="video-panel" id="staffVideoPanel">
        <div class="video-placeholder" id="staffVideoPlaceholder">
          <div class="play-orbit">▶</div>
          <strong>Coaching introduction video</strong>
          <span>HR can upload or replace this video from Video & Content.</span>
        </div>
        <video class="video-shell hidden" id="coachingVideoPlayer" controls playsinline></video>
      </div>
    </div>`;
}

function renderCoachCard(coach) {
  const next = nextAvailability(coach);
  return `
    <article class="card coach-card">
      <div class="coach-top">
        ${avatarMarkup(coach)}
        <div>
          <h3 class="coach-name">${escapeHtml(coach.name)}</h3>
          <div class="coach-role">${escapeHtml(coach.title || "Coach")}${coach.department ? ` · ${escapeHtml(coach.department)}` : ""}</div>
        </div>
      </div>

      <div class="coach-detail-line">
        <span class="detail-icon">◷</span>
        <div>
          <strong>Next available</strong><br />
          <span class="text-muted">${next ? `${formatDate(next.date)} · ${formatTime(next.time)}` : "No open time listed"}</span>
        </div>
      </div>

      <div class="availability-box">
        <div class="availability-label">Availability</div>
        <div class="availability-value">${coach.availability?.length || 0} open time${coach.availability?.length === 1 ? "" : "s"}</div>
      </div>

      <div class="coach-card-actions">
        <button class="btn btn-secondary btn-sm" data-action="view-coach" data-coach-id="${coach.id}">More details</button>
        <button class="btn btn-primary btn-sm" data-action="book-coach" data-coach-id="${coach.id}" ${!next ? "disabled" : ""}>Book session</button>
      </div>
    </article>`;
}

function renderFlashMentoringPage() {
  return `
    <div class="page">
      <div class="page-header">
        <div>
          <div class="page-eyebrow">FLASH MENTORING</div>
          <h1 class="page-title">Flash Mentoring</h1>
          <p class="page-subtitle">Short, focused mentoring conversations. This programme is separate from Professional Coaching and the yearly Growth Program.</p>
        </div>
      </div>
      ${renderEmptyState("Flash Mentoring directory is ready for HR-managed profiles", "Add the Flash Mentor directory as a separate data source when you connect the backend. No hard-coded mentor categories are required.")}
    </div>`;
}

function renderStaffGrowthPage() {
  const assignment = state.growthAssignments.find(
    (item) => item.employeeId === "DEMO" && item.status === "Active"
  );

  if (!assignment) {
    return `
      <div class="page">
        <div class="page-header">
          <div>
            <div class="page-eyebrow">GROWTH PROGRAM</div>
            <h1 class="page-title">Yearly Growth Program</h1>
            <p class="page-subtitle">Growth Program participation and coach assignments are managed by HR each year.</p>
          </div>
        </div>
        ${renderEmptyState("You are not currently assigned", "If you are selected for the yearly Growth Program, your assigned coach and session journey will appear here automatically.")}
      </div>`;
  }

  const program = programById(assignment.programId);
  const coach = coachById(assignment.coachId);
  const sessions = state.growthSessions
    .filter((session) => session.assignmentId === assignment.id)
    .sort((a, b) => a.number - b.number);
  const next = sessions.find((session) => session.status === "scheduled");

  return `
    <div class="page">
      <div class="page-header">
        <div>
          <div class="page-eyebrow">GROWTH PROGRAM</div>
          <h1 class="page-title">${escapeHtml(program?.name || "Growth Program")}</h1>
          <p class="page-subtitle">A yearly HR-assigned coaching journey. You stay with your assigned coach unless HR changes the assignment.</p>
        </div>
        <span class="status active">Active</span>
      </div>

      <div class="card program-summary">
        <div>
          <h3>Your yearly coach assignment</h3>
          <p>After every completed Growth Program meeting, your coach is required to schedule the next session before the meeting can be closed.</p>
          <div class="program-meta">
            <span class="meta-pill">Year: ${escapeHtml(program?.year || "—")}</span>
            <span class="meta-pill">Sessions: ${sessions.length}</span>
            <span class="meta-pill">${next ? `Next: ${formatDate(next.date)}` : "Next session: Action required"}</span>
          </div>
        </div>
        <div class="assigned-coach-card">
          ${avatarMarkup(coach)}
          <div>
            <div class="coach-name">${escapeHtml(coach?.name || "Assigned coach")}</div>
            <div class="coach-role">${escapeHtml(coach?.title || "Coach")}</div>
          </div>
        </div>
      </div>

      <section class="section">
        <div class="info-banner">
          <div>ℹ</div>
          <div>
            <strong>Continuous scheduling is built into the Growth Program.</strong>
            <p>When a coach completes a meeting, the system immediately requires the next date and time. Staff do not need to create a fresh booking request after every meeting.</p>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="section-head">
          <div>
            <h2 class="section-title">Session journey</h2>
            <p class="section-copy">Completed and upcoming meetings for this programme year.</p>
          </div>
        </div>
        <div class="card timeline">
          ${sessions.map(renderGrowthTimelineRow).join("")}
        </div>
      </section>
    </div>`;
}

function renderGrowthTimelineRow(session) {
  return `
    <div class="timeline-row">
      <div class="timeline-dot ${slugStatus(session.status)}">${session.status === "completed" ? "✓" : session.number}</div>
      <div>
        <div class="timeline-title">Session ${session.number}</div>
        <div class="timeline-sub">${formatDate(session.date)} · ${formatTime(session.time)} · ${escapeHtml(session.venue)}</div>
      </div>
      <span class="status ${slugStatus(session.status)}">${displayStatus(session.status)}</span>
    </div>`;
}

function getStaffSessionRows() {
  const regular = state.sessions
    .filter((session) => session.employeeId === "DEMO")
    .map((session) => ({
      id: session.id,
      source: "regular",
      coachId: session.coachId,
      date: session.date,
      time: session.time,
      venue: session.venue,
      status: session.status,
      reschedule: session.reschedule,
    }));

  const assignmentIds = state.growthAssignments
    .filter((assignment) => assignment.employeeId === "DEMO" && assignment.status === "Active")
    .map((assignment) => assignment.id);

  const growth = state.growthSessions
    .filter((session) => assignmentIds.includes(session.assignmentId))
    .map((session) => {
      const assignment = assignmentById(session.assignmentId);
      return {
        id: session.id,
        source: "growth",
        coachId: assignment?.coachId,
        date: session.date,
        time: session.time,
        venue: session.venue,
        status: session.status,
        reschedule: null,
      };
    });

  return [...regular, ...growth].sort((a, b) => `${b.date}T${b.time}`.localeCompare(`${a.date}T${a.time}`));
}

function renderStaffSessionsPage() {
  let rows = getStaffSessionRows();
  if (ui.sessionFilter === "upcoming") {
    rows = rows.filter((row) => ["confirmed", "requested", "reschedule-requested", "scheduled"].includes(slugStatus(row.status)));
  } else if (ui.sessionFilter === "completed") {
    rows = rows.filter((row) => slugStatus(row.status) === "completed");
  }

  return `
    <div class="page">
      <div class="page-header compact">
        <div>
          <div class="page-eyebrow">MY SESSIONS</div>
          <h1 class="page-title small">Session schedule</h1>
          <p class="page-subtitle">The booking view is intentionally simple: coach, date, time, venue and status.</p>
        </div>
      </div>

      <div class="card table-card">
        <div class="table-toolbar">
          <div>
            <div class="table-toolbar-title">My sessions</div>
            <div class="table-toolbar-copy">Request a reschedule directly from a confirmed Professional Coaching session.</div>
          </div>
          <div class="table-actions">
            <button class="btn btn-sm ${ui.sessionFilter === "all" ? "btn-dark" : "btn-secondary"}" data-action="session-filter" data-filter="all">All</button>
            <button class="btn btn-sm ${ui.sessionFilter === "upcoming" ? "btn-dark" : "btn-secondary"}" data-action="session-filter" data-filter="upcoming">Upcoming</button>
            <button class="btn btn-sm ${ui.sessionFilter === "completed" ? "btn-dark" : "btn-secondary"}" data-action="session-filter" data-filter="completed">Completed</button>
          </div>
        </div>
        ${renderStaffSessionTable(rows)}
      </div>
    </div>`;
}

function renderStaffSessionTable(rows) {
  if (!rows.length) {
    return `<div style="padding:16px">${renderEmptyState("No sessions found", "Sessions matching this view will appear here.")}</div>`;
  }

  return `
    <div class="table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th>Your Coach</th>
            <th>Date</th>
            <th>Time</th>
            <th>Venue</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          ${rows
            .map((row) => {
              const coach = coachById(row.coachId);
              const canRequest = row.source === "regular" && slugStatus(row.status) === "confirmed";
              const requested = row.source === "regular" && row.reschedule?.requested;
              return `
                <tr>
                  <td class="cell-strong">${escapeHtml(coach?.name || "—")}</td>
                  <td>${formatShortDate(row.date)}</td>
                  <td>${formatTime(row.time)}</td>
                  <td>${escapeHtml(row.venue || "—")}</td>
                  <td>
                    <div class="status-stack">
                      <span class="status ${slugStatus(row.status)}">${displayStatus(row.status)}</span>
                      ${
                        canRequest
                          ? `<button class="inline-action" data-action="request-reschedule" data-session-id="${row.id}">Request reschedule</button>`
                          : requested
                            ? `<span class="cell-muted" style="font-size:9px">Waiting for coach to choose a new time</span>`
                            : ""
                      }
                    </div>
                  </td>
                </tr>`;
            })
            .join("")}
        </tbody>
      </table>
    </div>`;
}

function renderPartnerPage() {
  if (ui.view === "sessions") return renderPartnerSessionsPage();
  if (ui.view === "reschedules") return renderPartnerReschedulesPage();
  if (ui.view === "growth") return renderPartnerGrowthPage();
  return renderPartnerOverview();
}

function partnerCoachId() {
  return "coach-001";
}

function renderPartnerOverview() {
  const coachId = partnerCoachId();
  const regular = state.sessions.filter((session) => session.coachId === coachId);
  const reschedules = regular.filter((session) => session.reschedule?.requested);
  const assignments = state.growthAssignments.filter(
    (assignment) => assignment.coachId === coachId && assignment.status === "Active"
  );
  const nextGrowth = state.growthSessions.filter(
    (session) => assignments.some((assignment) => assignment.id === session.assignmentId) && session.status === "scheduled"
  );

  return `
    <div class="page">
      <div class="page-header">
        <div>
          <div class="page-eyebrow">COACH WORKSPACE</div>
          <h1 class="page-title">Today’s development work</h1>
          <p class="page-subtitle">Manage one-to-one coaching requests, staff reschedule requests and yearly Growth Program meetings.</p>
        </div>
      </div>

      ${
        reschedules.length
          ? `<div class="info-banner warning">
              <div>↻</div>
              <div>
                <strong>${reschedules.length} reschedule request${reschedules.length === 1 ? "" : "s"} waiting.</strong>
                <p>Staff cannot pick a replacement time themselves. Open the request and choose the new date and time as the coach.</p>
              </div>
              <button class="btn btn-secondary btn-sm" data-action="navigate" data-view="reschedules" style="margin-left:auto">Review</button>
            </div>`
          : ""
      }

      <section class="section">
        <div class="content-grid equal">
          <div class="card program-summary">
            <div>
              <div class="program-badge">Professional Coaching</div>
              <h3>${regular.length} coaching session${regular.length === 1 ? "" : "s"}</h3>
              <p>Staff may submit a session without writing any notes. Their booking reason is optional.</p>
            </div>
            <button class="btn btn-secondary btn-sm" data-action="navigate" data-view="sessions">Open sessions</button>
          </div>

          <div class="card program-summary">
            <div>
              <div class="program-badge">Growth Program</div>
              <h3>${assignments.length} assigned staff member${assignments.length === 1 ? "" : "s"}</h3>
              <p>${nextGrowth.length} scheduled Growth Program meeting${nextGrowth.length === 1 ? "" : "s"}. Completing one requires booking the next.</p>
            </div>
            <button class="btn btn-secondary btn-sm" data-action="navigate" data-view="growth">Open Growth Program</button>
          </div>
        </div>
      </section>
    </div>`;
}

function renderPartnerSessionsPage() {
  const coachId = partnerCoachId();
  const rows = state.sessions
    .filter((session) => session.coachId === coachId)
    .sort((a, b) => `${b.date}T${b.time}`.localeCompare(`${a.date}T${a.time}`));

  return `
    <div class="page">
      <div class="page-header compact">
        <div>
          <div class="page-eyebrow">MY SESSIONS</div>
          <h1 class="page-title small">Professional Coaching sessions</h1>
          <p class="page-subtitle">Session notes from staff are optional and may be blank.</p>
        </div>
      </div>
      <div class="card table-card">
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Staff</th>
                <th>Date</th>
                <th>Time</th>
                <th>Venue</th>
                <th>Request details</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              ${
                rows.length
                  ? rows
                      .map(
                        (session) => `
                        <tr>
                          <td class="cell-strong">${escapeHtml(session.staff)}</td>
                          <td>${formatShortDate(session.date)}</td>
                          <td>${formatTime(session.time)}</td>
                          <td>${escapeHtml(session.venue)}</td>
                          <td class="cell-muted">${session.notes ? escapeHtml(session.notes) : "No details provided"}</td>
                          <td><span class="status ${slugStatus(session.status)}">${displayStatus(session.status)}</span></td>
                          <td>
                            ${slugStatus(session.status) === "requested"
                              ? `<div style="display:flex;gap:6px"><button class="btn btn-primary btn-sm" data-action="confirm-session" data-session-id="${session.id}">Confirm</button><button class="btn btn-secondary btn-sm" data-action="decline-session" data-session-id="${session.id}">Decline</button></div>`
                              : `<span class="cell-muted">—</span>`}
                          </td>
                        </tr>`
                      )
                      .join("")
                  : `<tr><td colspan="7">No sessions.</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>`;
}

function renderPartnerReschedulesPage() {
  const coachId = partnerCoachId();
  const rows = state.sessions.filter(
    (session) => session.coachId === coachId && session.reschedule?.requested
  );

  return `
    <div class="page">
      <div class="page-header compact">
        <div>
          <div class="page-eyebrow">RESCHEDULE REQUESTS</div>
          <h1 class="page-title small">You choose the replacement time</h1>
          <p class="page-subtitle">When staff request a reschedule, the coach can change only the session date and time. Staff, coach, programme and venue stay locked.</p>
        </div>
      </div>

      <div class="info-banner">
        <div>🔒</div>
        <div>
          <strong>Controlled rescheduling</strong>
          <p>The new time is selected by the coach. Other booking details are read-only in the reschedule screen.</p>
        </div>
      </div>

      <section class="section">
        <div class="card table-card">
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Staff</th>
                  <th>Current Date</th>
                  <th>Current Time</th>
                  <th>Venue</th>
                  <th>Staff Reason</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                ${
                  rows.length
                    ? rows
                        .map(
                          (session) => `
                          <tr>
                            <td class="cell-strong">${escapeHtml(session.staff)}</td>
                            <td>${formatShortDate(session.date)}</td>
                            <td>${formatTime(session.time)}</td>
                            <td>${escapeHtml(session.venue)}</td>
                            <td class="cell-muted">${session.reschedule?.reason ? escapeHtml(session.reschedule.reason) : "No reason provided"}</td>
                            <td><button class="btn btn-primary btn-sm" data-action="coach-reschedule" data-session-id="${session.id}">Choose new time</button></td>
                          </tr>`
                        )
                        .join("")
                    : `<tr><td colspan="6"><div style="padding:14px 0">No reschedule requests are waiting.</div></td></tr>`
                }
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>`;
}

function renderPartnerGrowthPage() {
  const coachId = partnerCoachId();
  const assignments = state.growthAssignments.filter(
    (assignment) => assignment.coachId === coachId && assignment.status === "Active"
  );

  const rows = assignments.flatMap((assignment) => {
    const program = programById(assignment.programId);
    const sessions = state.growthSessions
      .filter((session) => session.assignmentId === assignment.id)
      .sort((a, b) => a.number - b.number);
    const next = sessions.find((session) => session.status === "scheduled");
    return [{ assignment, program, sessions, next }];
  });

  return `
    <div class="page">
      <div class="page-header">
        <div>
          <div class="page-eyebrow">GROWTH PROGRAM</div>
          <h1 class="page-title">Yearly assigned staff</h1>
          <p class="page-subtitle">These assignments are created by HR. After every meeting, completing the session forces the coach to book the next one.</p>
        </div>
      </div>

      <div class="info-banner warning">
        <div>!</div>
        <div>
          <strong>Next-session booking is compulsory.</strong>
          <p>The “Complete meeting” action does not close the session immediately. It opens the next-session scheduler and only completes after a new date and time are saved.</p>
        </div>
      </div>

      <section class="section">
        <div class="card table-card">
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Staff</th>
                  <th>Programme Year</th>
                  <th>Sessions</th>
                  <th>Next Meeting</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                ${
                  rows.length
                    ? rows
                        .map(({ assignment, program, sessions, next }) => `
                          <tr>
                            <td class="cell-strong">${escapeHtml(assignment.staff)}</td>
                            <td>${escapeHtml(program?.year || "—")}</td>
                            <td>${sessions.length}</td>
                            <td>${next ? `${formatShortDate(next.date)} · ${formatTime(next.time)}` : "No next meeting"}</td>
                            <td><span class="status ${next ? "scheduled" : "action-required"}">${next ? "Scheduled" : "Action Required"}</span></td>
                            <td>
                              ${
                                next
                                  ? `<button class="btn btn-primary btn-sm" data-action="complete-growth" data-session-id="${next.id}">Complete meeting</button>`
                                  : `<span class="cell-muted">HR review required</span>`
                              }
                            </td>
                          </tr>`)
                        .join("")
                    : `<tr><td colspan="6">No active Growth Program assignments.</td></tr>`
                }
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>`;
}

function renderHrPage() {
  if (ui.view === "programs") return renderHrProgramsPage();
  if (ui.view === "coaches") return renderHrCoachesPage();
  if (ui.view === "growth") return renderHrGrowthPage();
  if (ui.view === "sessions") return renderHrSessionsPage();
  if (ui.view === "topics") return renderHrTopicsPage();
  if (ui.view === "video") return renderHrVideoPage();
  if (ui.view === "audit") return renderHrAuditPage();
  return renderHrOverview();
}

function renderHrOverview() {
  const activePrograms = Object.values(state.programVisibility).filter(Boolean).length;
  const pendingReschedules = state.sessions.filter((session) => session.reschedule?.requested).length;
  const growthActionRequired = getGrowthActionRequired().length;

  return `
    <div class="page">
      <div class="page-header">
        <div>
          <div class="page-eyebrow">ADMINISTRATION</div>
          <h1 class="page-title">BML Growth Connect</h1>
          <p class="page-subtitle">Manage programme visibility, coaches, annual Growth Program assignments, coaching content and governance from one place.</p>
        </div>
      </div>

      <div class="dashboard-grid">
        ${renderMetric("Enabled programmes", activePrograms, "Flash Mentoring, Professional Coaching, Growth Program")}
        ${renderMetric("Active coaches", activeCoaches().length, "Maintained by HR")}
        ${renderMetric("Reschedule requests", pendingReschedules, "Coach action required")}
        ${renderMetric("Growth action required", growthActionRequired.length, "Completed journey without a next meeting")}
      </div>

      <section class="section">
        <div class="content-grid equal">
          <div class="card admin-row">
            <div class="admin-row-main">
              <div class="admin-row-title">Coaching introduction video</div>
              <div class="admin-row-copy">${state.videoMeta ? `Uploaded: ${escapeHtml(state.videoMeta.name)}` : "No video uploaded yet."}</div>
            </div>
            <button class="btn btn-secondary btn-sm" data-action="navigate" data-view="video">Manage</button>
          </div>
          <div class="card admin-row">
            <div class="admin-row-main">
              <div class="admin-row-title">Coach Topics & Expertise</div>
              <div class="admin-row-copy">${state.showCoachTopics ? "Enabled on coach profiles." : "Disabled — coach profiles stay clean and category-free."}</div>
            </div>
            <button class="btn btn-secondary btn-sm" data-action="navigate" data-view="topics">Manage</button>
          </div>
        </div>
      </section>
    </div>`;
}

function renderMetric(label, value, note) {
  return `
    <div class="card metric-card">
      <div class="metric-label">${escapeHtml(label)}</div>
      <div class="metric-value">${escapeHtml(value)}</div>
      <div class="metric-note">${escapeHtml(note)}</div>
    </div>`;
}

function renderHrProgramsPage() {
  const programmes = [
    {
      key: "flash",
      name: "Flash Mentoring",
      copy: "Short, focused mentoring conversations. Keep this separate from Professional Coaching.",
    },
    {
      key: "coaching",
      name: "Professional Coaching",
      copy: "Coach profiles, intro video, session requests and coach-controlled rescheduling.",
    },
    {
      key: "growth",
      name: "Growth Program",
      copy: "Yearly HR-assigned staff-to-coach development journey with compulsory next-session scheduling.",
    },
  ];

  return `
    <div class="page">
      <div class="page-header compact">
        <div>
          <div class="page-eyebrow">PROGRAMME MANAGEMENT</div>
          <h1 class="page-title small">Programme Visibility</h1>
          <p class="page-subtitle">HR controls which development programmes are visible to staff. These switches do not delete existing data.</p>
        </div>
      </div>

      <div class="card admin-list">
        ${programmes
          .map(
            (programme) => `
            <div class="admin-row">
              <div class="admin-row-main">
                <div class="admin-row-title">${programme.name}</div>
                <div class="admin-row-copy">${programme.copy}</div>
              </div>
              <label class="toggle" title="Toggle ${programme.name}">
                <input type="checkbox" data-action="toggle-program" data-program="${programme.key}" ${state.programVisibility[programme.key] ? "checked" : ""} />
                <span class="toggle-track"></span>
              </label>
            </div>`
          )
          .join("")}
      </div>
    </div>`;
}

function renderHrCoachesPage() {
  return `
    <div class="page">
      <div class="page-header">
        <div>
          <div class="page-eyebrow">COACHES</div>
          <h1 class="page-title">Coach directory</h1>
          <p class="page-subtitle">HR maintains coach profiles, photos, introductions and availability. Categories are not required.</p>
        </div>
        <button class="btn btn-primary" data-action="add-coach">+ Add coach</button>
      </div>

      <div class="info-banner">
        <div>ℹ</div>
        <div>
          <strong>Categories are optional.</strong>
          <p>${state.showCoachTopics ? "Topics & Expertise are currently enabled." : "Topics & Expertise are currently disabled, so coach cards remain simple: name, details and availability."}</p>
        </div>
      </div>

      <section class="section">
        ${
          state.coaches.length
            ? `<div class="coach-admin-grid">${state.coaches.map(renderCoachAdminCard).join("")}</div>`
            : renderEmptyState("No coaches have been added", "Use Add coach to create the first HR-managed profile.")
        }
      </section>
    </div>`;
}

function renderCoachAdminCard(coach) {
  const next = nextAvailability(coach);
  return `
    <div class="card coach-admin-card">
      <div class="coach-top">
        ${avatarMarkup(coach)}
        <div>
          <div class="coach-name">${escapeHtml(coach.name)}</div>
          <div class="coach-role">${escapeHtml(coach.title || "Coach")}</div>
        </div>
      </div>
      <div class="coach-detail-line">
        <span class="detail-icon">◷</span>
        <div>${next ? `${formatDate(next.date)} · ${formatTime(next.time)}` : "No availability added"}</div>
      </div>
      <div class="coach-admin-actions">
        <span class="status ${coach.active !== false ? "active" : "hidden"}" style="margin-right:auto">${coach.active !== false ? "Active" : "Hidden"}</span>
        <button class="btn btn-secondary btn-sm" data-action="edit-coach" data-coach-id="${coach.id}">Edit</button>
        <button class="btn btn-danger btn-sm" data-action="delete-coach" data-coach-id="${coach.id}">Delete</button>
      </div>
    </div>`;
}

function renderHrGrowthPage() {
  const programmes = [...state.growthPrograms].sort((a, b) => b.year - a.year);
  const assignments = [...state.growthAssignments].sort((a, b) => b.assignedAt.localeCompare(a.assignedAt));
  const actionRequired = getGrowthActionRequired();

  return `
    <div class="page">
      <div class="page-header">
        <div>
          <div class="page-eyebrow">GROWTH PROGRAM</div>
          <h1 class="page-title">Yearly programme management</h1>
          <p class="page-subtitle">Create one Growth Program for each year, assign selected staff to coaches and monitor whether every completed meeting has a next session.</p>
        </div>
        <div class="header-actions">
          <button class="btn btn-secondary" data-action="create-growth-year">+ Create year</button>
          <button class="btn btn-primary" data-action="assign-growth">+ Assign staff</button>
        </div>
      </div>

      ${
        actionRequired.length
          ? `<div class="info-banner danger">
              <div>!</div>
              <div>
                <strong>${actionRequired.length} Growth Program assignment${actionRequired.length === 1 ? "" : "s"} require attention.</strong>
                <p>A completed session has no future scheduled session. HR should follow up with the coach.</p>
              </div>
            </div>`
          : `<div class="info-banner">
              <div>✓</div>
              <div>
                <strong>Growth Program scheduling is continuous.</strong>
                <p>Every active assignment currently has either no completed sessions yet or a next session scheduled.</p>
              </div>
            </div>`
      }

      <section class="section">
        <div class="section-head">
          <div>
            <h2 class="section-title">Programme years</h2>
            <p class="section-copy">No batches. The Growth Program is managed year by year.</p>
          </div>
        </div>
        <div class="content-grid equal">
          ${
            programmes.length
              ? programmes.map(renderGrowthYearCard).join("")
              : renderEmptyState("No programme year created", "Create the first yearly Growth Program.")
          }
        </div>
      </section>

      <section class="section">
        <div class="section-head">
          <div>
            <h2 class="section-title">Staff assignments</h2>
            <p class="section-copy">HR assigns each selected employee to one coach for the programme year.</p>
          </div>
        </div>
        <div class="card table-card">
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Staff</th>
                  <th>Employee ID</th>
                  <th>Year</th>
                  <th>Assigned Coach</th>
                  <th>Sessions</th>
                  <th>Next Session</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                ${
                  assignments.length
                    ? assignments
                        .map((assignment) => {
                          const program = programById(assignment.programId);
                          const coach = coachById(assignment.coachId);
                          const sessions = state.growthSessions.filter((session) => session.assignmentId === assignment.id);
                          const next = sessions.find((session) => session.status === "scheduled");
                          const needsAction = assignment.status === "Active" && sessions.some((s) => s.status === "completed") && !next;
                          return `
                            <tr>
                              <td class="cell-strong">${escapeHtml(assignment.staff)}</td>
                              <td>${escapeHtml(assignment.employeeId)}</td>
                              <td>${escapeHtml(program?.year || "—")}</td>
                              <td>${escapeHtml(coach?.name || "—")}</td>
                              <td>${sessions.length}</td>
                              <td>${next ? `${formatShortDate(next.date)} · ${formatTime(next.time)}` : "—"}</td>
                              <td><span class="status ${needsAction ? "action-required" : slugStatus(assignment.status)}">${needsAction ? "Action Required" : escapeHtml(assignment.status)}</span></td>
                            </tr>`;
                        })
                        .join("")
                    : `<tr><td colspan="7">No Growth Program assignments.</td></tr>`
                }
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>`;
}

function renderGrowthYearCard(program) {
  const assignments = state.growthAssignments.filter((assignment) => assignment.programId === program.id);
  const sessionCount = state.growthSessions.filter((session) => assignments.some((assignment) => assignment.id === session.assignmentId)).length;
  const scheduledCount = state.growthSessions.filter(
    (session) => assignments.some((assignment) => assignment.id === session.assignmentId) && session.status === "scheduled"
  ).length;
  return `
    <div class="card year-card">
      <div class="year-card-head">
        <div>
          <div class="year-big">${escapeHtml(program.year)}</div>
          <div class="year-card-copy">${escapeHtml(program.name)}</div>
        </div>
        <span class="status active">${escapeHtml(program.status)}</span>
      </div>
      <div class="progress-strip">
        <div class="progress-stat"><strong>${assignments.length}</strong><span>Assigned staff</span></div>
        <div class="progress-stat"><strong>${sessionCount}</strong><span>Total sessions</span></div>
        <div class="progress-stat"><strong>${scheduledCount}</strong><span>Upcoming</span></div>
      </div>
    </div>`;
}

function getGrowthActionRequired() {
  return state.growthAssignments.filter((assignment) => {
    if (assignment.status !== "Active") return false;
    const sessions = state.growthSessions.filter((session) => session.assignmentId === assignment.id);
    const hasCompleted = sessions.some((session) => session.status === "completed");
    const hasNext = sessions.some((session) => session.status === "scheduled");
    return hasCompleted && !hasNext;
  });
}

function renderHrSessionsPage() {
  const rows = [...state.sessions].sort((a, b) => `${b.date}T${b.time}`.localeCompare(`${a.date}T${a.time}`));
  return `
    <div class="page">
      <div class="page-header compact">
        <div>
          <div class="page-eyebrow">SESSION MANAGEMENT</div>
          <h1 class="page-title small">All one-to-one sessions</h1>
          <p class="page-subtitle">HR can oversee session status without exposing unnecessary request details in the staff booking table.</p>
        </div>
        <button class="btn btn-secondary" data-action="export-sessions">Export CSV</button>
      </div>
      <div class="card table-card">
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Staff</th><th>Coach</th><th>Programme</th><th>Date</th><th>Time</th><th>Venue</th><th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${
                rows.length
                  ? rows
                      .map((session) => `
                        <tr>
                          <td class="cell-strong">${escapeHtml(session.staff)}</td>
                          <td>${escapeHtml(coachById(session.coachId)?.name || "—")}</td>
                          <td>${escapeHtml(session.type)}</td>
                          <td>${formatShortDate(session.date)}</td>
                          <td>${formatTime(session.time)}</td>
                          <td>${escapeHtml(session.venue)}</td>
                          <td><span class="status ${slugStatus(session.status)}">${displayStatus(session.status)}</span></td>
                        </tr>`)
                      .join("")
                  : `<tr><td colspan="7">No sessions.</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>`;
}

function renderHrTopicsPage() {
  return `
    <div class="page">
      <div class="page-header compact">
        <div>
          <div class="page-eyebrow">TOPICS & EXPERTISE</div>
          <h1 class="page-title small">Optional coach taxonomy</h1>
          <p class="page-subtitle">No categories are required by default. HR decides whether Topics & Expertise should appear on coach profiles.</p>
        </div>
      </div>

      <div class="card admin-row">
        <div class="admin-row-main">
          <div class="admin-row-title">Show Topics & Expertise on coach profiles</div>
          <div class="admin-row-copy">When disabled, staff see only coach name, role/details, availability, introduction and booking.</div>
        </div>
        <label class="toggle">
          <input type="checkbox" data-action="toggle-coach-topics" ${state.showCoachTopics ? "checked" : ""} />
          <span class="toggle-track"></span>
        </label>
      </div>

      <section class="section ${state.showCoachTopics ? "" : "hidden"}" id="topicManagerSection">
        <div class="card topic-manager">
          <div class="section-head">
            <div>
              <h2 class="section-title">Topic directory</h2>
              <p class="section-copy">Starts empty. Add only the topics HR actually wants to maintain.</p>
            </div>
          </div>
          <form class="topic-entry" data-form="add-topic">
            <input class="input" name="topic" maxlength="60" placeholder="e.g. People Leadership" required />
            <button class="btn btn-primary" type="submit">Add topic</button>
          </form>
          <div class="topic-list">
            ${
              state.topics.length
                ? state.topics
                    .map((topic) => `
                      <span class="topic-chip">
                        ${escapeHtml(topic.name)}
                        <button class="topic-remove" type="button" data-action="delete-topic" data-topic-id="${topic.id}" aria-label="Remove ${escapeHtml(topic.name)}">×</button>
                      </span>`)
                    .join("")
                : `<span class="text-muted" style="font-size:10px">No topics have been added.</span>`
            }
          </div>
        </div>
      </section>
    </div>`;
}

function renderHrVideoPage() {
  return `
    <div class="page">
      <div class="page-header compact">
        <div>
          <div class="page-eyebrow">VIDEO & CONTENT</div>
          <h1 class="page-title small">Professional Coaching introduction</h1>
          <p class="page-subtitle">Upload the “how coaching works” video shown to staff above the coach directory.</p>
        </div>
      </div>

      <div class="content-grid two">
        <div class="card form-card">
          <form data-form="video-upload">
            <div class="file-drop">
              <input type="file" name="video" accept="video/mp4,video/webm,video/ogg,video/*" required />
              <div>
                <div class="play-orbit" style="width:46px;height:46px;box-shadow:none;background:#fff0f1">↑</div>
                <strong>Choose coaching introduction video</strong>
                <span>MP4 or WebM recommended. In this static prototype the video is stored locally in the browser using IndexedDB.</span>
              </div>
            </div>
            <div class="mt-16" style="display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap">
              <div class="text-muted" style="font-size:10px" id="selectedVideoName">${state.videoMeta ? `Current: ${escapeHtml(state.videoMeta.name)}` : "No video uploaded"}</div>
              <div style="display:flex;gap:8px">
                ${state.videoMeta ? `<button class="btn btn-danger" type="button" data-action="remove-video">Remove video</button>` : ""}
                <button class="btn btn-primary" type="submit">Upload video</button>
              </div>
            </div>
          </form>
        </div>

        <div class="card" style="overflow:hidden;min-height:320px">
          <div class="video-panel" style="min-height:320px" id="adminVideoPanel">
            <div class="video-placeholder" id="adminVideoPlaceholder">
              <div class="play-orbit">▶</div>
              <strong>Staff preview</strong>
              <span>The uploaded video will appear here and on the Professional Coaching page.</span>
            </div>
            <video class="video-shell hidden" id="adminVideoPlayer" controls playsinline></video>
          </div>
        </div>
      </div>
    </div>`;
}

function renderHrAuditPage() {
  return `
    <div class="page">
      <div class="page-header compact">
        <div>
          <div class="page-eyebrow">GOVERNANCE & CONTROLS</div>
          <h1 class="page-title small">Audit & Activity Log</h1>
          <p class="page-subtitle">Key actions from staff, coaches and HR are captured for administrative oversight.</p>
        </div>
      </div>
      <div class="card table-card">
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>Date & Time</th><th>Actor</th><th>Action</th><th>Details</th></tr>
            </thead>
            <tbody>
              ${
                state.audit.length
                  ? state.audit
                      .map((item) => `
                        <tr>
                          <td>${formatDateTime(item.at)}</td>
                          <td class="cell-strong">${escapeHtml(item.actor)}</td>
                          <td>${escapeHtml(item.action)}</td>
                          <td class="cell-muted">${escapeHtml(item.detail)}</td>
                        </tr>`)
                      .join("")
                  : `<tr><td colspan="4">No activity recorded.</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>`;
}

function renderEmptyState(title, copy) {
  return `
    <div class="empty-state">
      <div>
        <div class="empty-icon">◇</div>
        <h3>${escapeHtml(title)}</h3>
        <p>${escapeHtml(copy)}</p>
      </div>
    </div>`;
}

/* --------------------------- Modals --------------------------- */

function openModal(content, { locked = false, wide = false } = {}) {
  closeModal(true);
  const backdrop = document.createElement("div");
  backdrop.className = "modal-backdrop";
  backdrop.dataset.modalBackdrop = "true";
  backdrop.dataset.locked = locked ? "true" : "false";
  backdrop.innerHTML = `<div class="modal ${wide ? "wide" : ""}" role="dialog" aria-modal="true">${content}</div>`;
  document.body.appendChild(backdrop);
  document.body.style.overflow = "hidden";
  const focusable = backdrop.querySelector("input:not([type='hidden']), select, textarea, button");
  focusable?.focus();
}

function closeModal(force = false) {
  const backdrop = document.querySelector("[data-modal-backdrop='true']");
  if (!backdrop) return;
  if (!force && backdrop.dataset.locked === "true") return;
  backdrop.remove();
  document.body.style.overflow = "";
}

function coachProfileModal(coach) {
  const next = nextAvailability(coach);
  const topicNames = (coach.topicIds || [])
    .map((id) => state.topics.find((topic) => topic.id === id)?.name)
    .filter(Boolean);

  openModal(`
    <div class="modal-header">
      <div>
        <div class="page-eyebrow">COACH PROFILE</div>
        <h2>${escapeHtml(coach.name)}</h2>
        <p>${escapeHtml(coach.title || "Coach")}${coach.department ? ` · ${escapeHtml(coach.department)}` : ""}</p>
      </div>
      <button class="modal-close" data-action="close-modal" aria-label="Close">×</button>
    </div>
    <div class="modal-body">
      <div class="profile-modal-head">
        ${avatarMarkup(coach)}
        <div>
          <div class="coach-name">${escapeHtml(coach.name)}</div>
          <div class="coach-role">${escapeHtml(coach.title || "Coach")}</div>
        </div>
      </div>

      <div class="profile-intro">${escapeHtml(coach.intro || "No introduction has been added yet.")}</div>

      ${
        state.showCoachTopics && topicNames.length
          ? `<div class="mt-16"><div class="availability-label">Topics & Expertise</div><div class="tag-row mt-8">${topicNames.map((name) => `<span class="tag">${escapeHtml(name)}</span>`).join("")}</div></div>`
          : ""
      }

      <div class="mt-20">
        <div class="availability-label">Available times</div>
        <div class="slot-list">
          ${
            coach.availability?.length
              ? coach.availability
                  .map((slot) => `
                    <div class="slot-option">
                      <div>
                        <strong>${formatDate(slot.date)}</strong>
                        <span> · ${formatTime(slot.time)}</span>
                      </div>
                      <button class="btn btn-primary btn-sm" data-action="book-coach" data-coach-id="${coach.id}" data-slot="${slot.date}|${slot.time}">Book</button>
                    </div>`)
                  .join("")
              : `<div class="cell-muted" style="font-size:10px">No availability listed.</div>`
          }
        </div>
      </div>
    </div>
    <div class="modal-footer">
      <button class="btn btn-secondary" data-action="close-modal">Close</button>
      <button class="btn btn-primary" data-action="book-coach" data-coach-id="${coach.id}" ${next ? "" : "disabled"}>Book session</button>
    </div>
  `);
}

function bookingModal(coach, preferredSlot = "") {
  const slots = coach.availability || [];
  if (!slots.length) {
    toast("No availability", "This coach does not currently have an open time.");
    return;
  }
  const preferred = preferredSlot || `${slots[0].date}|${slots[0].time}`;

  openModal(`
    <div class="modal-header">
      <div>
        <div class="page-eyebrow">REQUEST SESSION</div>
        <h2>Book with ${escapeHtml(coach.name)}</h2>
        <p>Select an available time. You do not need to write a reason or any other details.</p>
      </div>
      <button class="modal-close" data-action="close-modal" aria-label="Close">×</button>
    </div>
    <form data-form="book-session">
      <div class="modal-body">
        <input type="hidden" name="coachId" value="${coach.id}" />
        <div class="form-grid one">
          <div class="field">
            <label>Available time</label>
            <select class="select" name="slot" required>
              ${slots
                .map((slot) => {
                  const value = `${slot.date}|${slot.time}`;
                  return `<option value="${value}" ${value === preferred ? "selected" : ""}>${formatDate(slot.date)} · ${formatTime(slot.time)}</option>`;
                })
                .join("")}
            </select>
          </div>
          <div class="field">
            <label>Venue</label>
            <select class="select" name="venue">
              <option value="Teams">Microsoft Teams</option>
              <option value="Meeting Room">Meeting Room</option>
              <option value="In person">In person</option>
            </select>
          </div>
          <div class="field">
            <label>What would you like to discuss? <span class="optional">Optional</span></label>
            <textarea class="textarea" name="notes" placeholder="You can leave this completely blank."></textarea>
            <div class="field-help">No explanation is required to request a Professional Coaching session.</div>
          </div>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" type="button" data-action="close-modal">Cancel</button>
        <button class="btn btn-primary" type="submit">Request session</button>
      </div>
    </form>
  `);
}

function requestRescheduleModal(session) {
  const coach = coachById(session.coachId);
  openModal(`
    <div class="modal-header">
      <div>
        <div class="page-eyebrow">REQUEST RESCHEDULE</div>
        <h2>Ask ${escapeHtml(coach?.name || "your coach")} to choose a new time</h2>
        <p>Your coach will choose the replacement date and time. You can add a reason, but it is optional.</p>
      </div>
      <button class="modal-close" data-action="close-modal" aria-label="Close">×</button>
    </div>
    <form data-form="request-reschedule">
      <div class="modal-body">
        <input type="hidden" name="sessionId" value="${session.id}" />
        <div class="locked-grid">
          <div class="locked-item"><span>Coach</span><strong>${escapeHtml(coach?.name || "—")}</strong></div>
          <div class="locked-item"><span>Current session</span><strong>${formatDate(session.date)} · ${formatTime(session.time)}</strong></div>
        </div>
        <div class="field">
          <label>Reason <span class="optional">Optional</span></label>
          <textarea class="textarea" name="reason" placeholder="Leave blank if you prefer."></textarea>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" type="button" data-action="close-modal">Cancel</button>
        <button class="btn btn-primary" type="submit">Send reschedule request</button>
      </div>
    </form>
  `);
}

function coachRescheduleModal(session) {
  const coach = coachById(session.coachId);
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const suggestedDate = toInputDate(tomorrow);
  openModal(`
    <div class="modal-header">
      <div>
        <div class="page-eyebrow">COACH RESCHEDULE</div>
        <h2>Choose a new date and time</h2>
        <p>Only the date and time are editable. All other session details remain locked.</p>
      </div>
      <button class="modal-close" data-action="close-modal" aria-label="Close">×</button>
    </div>
    <form data-form="coach-reschedule">
      <div class="modal-body">
        <input type="hidden" name="sessionId" value="${session.id}" />
        <div class="locked-grid">
          <div class="locked-item"><span>Staff</span><strong>${escapeHtml(session.staff)}</strong></div>
          <div class="locked-item"><span>Coach</span><strong>${escapeHtml(coach?.name || "—")}</strong></div>
          <div class="locked-item"><span>Programme</span><strong>${escapeHtml(session.type)}</strong></div>
          <div class="locked-item"><span>Venue</span><strong>${escapeHtml(session.venue)}</strong></div>
        </div>
        <div class="info-banner mb-0">
          <div>🔒</div>
          <div><strong>Locked fields</strong><p>Staff, coach, programme and venue cannot be changed during this reschedule action.</p></div>
        </div>
        <div class="form-grid mt-16">
          <div class="field">
            <label>New date</label>
            <input class="input" type="date" name="date" min="${suggestedDate}" value="${suggestedDate}" required />
          </div>
          <div class="field">
            <label>New time</label>
            <input class="input" type="time" name="time" value="10:00" required />
          </div>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" type="button" data-action="close-modal">Cancel</button>
        <button class="btn btn-primary" type="submit">Confirm new time</button>
      </div>
    </form>
  `);
}

function growthNextSessionModal(session) {
  const assignment = assignmentById(session.assignmentId);
  const coach = coachById(assignment?.coachId);
  const suggestions = getNextWeekdaySuggestions(session.date, 5);
  const defaultDate = suggestions[0]?.value || toInputDate(new Date());
  const timeOptions = ["09:00", "10:00", "11:00", "13:00", "14:00", "15:00"];

  openModal(
    `
    <div class="modal-header">
      <div>
        <div class="page-eyebrow">GROWTH PROGRAM · SESSION ${session.number}</div>
        <h2>Book the next session to complete this meeting</h2>
        <p>This step is compulsory. The current meeting is not marked completed until the next session has a date and time.</p>
      </div>
    </div>
    <form data-form="complete-growth-and-schedule">
      <div class="modal-body">
        <input type="hidden" name="sessionId" value="${session.id}" />
        <input type="hidden" name="nextDate" value="${defaultDate}" id="growthNextDate" />
        <input type="hidden" name="nextTime" value="10:00" id="growthNextTime" />

        <div class="info-banner warning">
          <div>!</div>
          <div>
            <strong>Continuous appointment flow</strong>
            <p>Like an ongoing therapy/coaching appointment journey, the next meeting is arranged before this one is closed.</p>
          </div>
        </div>

        <div class="locked-grid mt-16">
          <div class="locked-item"><span>Staff</span><strong>${escapeHtml(assignment?.staff || "—")}</strong></div>
          <div class="locked-item"><span>Coach</span><strong>${escapeHtml(coach?.name || "—")}</strong></div>
          <div class="locked-item"><span>Completed meeting</span><strong>Session ${session.number} · ${formatDate(session.date)}</strong></div>
          <div class="locked-item"><span>Next meeting</span><strong>Session ${session.number + 1}</strong></div>
        </div>

        <div class="scheduler mt-16">
          <div class="scheduler-step">
            <div class="scheduler-step-head"><span class="step-number">1</span><strong>Choose the next date</strong></div>
            <div class="date-suggestions">
              ${suggestions
                .map((item, index) => `
                  <button class="date-chip ${index === 0 ? "active" : ""}" type="button" data-action="select-growth-date" data-date="${item.value}">
                    <span>${item.weekday}</span>
                    <strong>${item.day}</strong>
                    <span>${item.month}</span>
                  </button>`)
                .join("")}
            </div>
            <div class="field mt-12">
              <label>Or choose another date</label>
              <input class="input" type="date" id="growthCustomDate" min="${defaultDate}" value="${defaultDate}" data-action="growth-custom-date" />
            </div>
          </div>

          <div class="scheduler-step">
            <div class="scheduler-step-head"><span class="step-number">2</span><strong>Choose a time</strong></div>
            <div class="time-chips">
              ${timeOptions
                .map((time) => `<button class="time-chip ${time === "10:00" ? "active" : ""}" type="button" data-action="select-growth-time" data-time="${time}">${formatTime(time)}</button>`)
                .join("")}
            </div>
          </div>

          <div class="scheduler-step">
            <div class="scheduler-step-head"><span class="step-number">3</span><strong>Confirm venue</strong></div>
            <div class="field">
              <select class="select" name="venue" required>
                <option value="${escapeHtml(session.venue)}">${escapeHtml(session.venue)}</option>
                ${session.venue !== "Teams" ? `<option value="Teams">Microsoft Teams</option>` : ""}
                ${session.venue !== "Meeting Room" ? `<option value="Meeting Room">Meeting Room</option>` : ""}
                ${session.venue !== "In person" ? `<option value="In person">In person</option>` : ""}
              </select>
            </div>
          </div>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-primary" type="submit">Schedule next session & complete meeting</button>
      </div>
    </form>
  `,
    { locked: true, wide: true }
  );
}

function coachFormModal(coach = null) {
  const existing = coach || {
    id: "",
    name: "",
    title: "ICF Coach",
    department: "",
    intro: "",
    active: true,
    availability: [],
    topicIds: [],
  };
  const availabilityText = (existing.availability || [])
    .map((slot) => `${slot.date} | ${slot.time}`)
    .join("\n");

  openModal(`
    <div class="modal-header">
      <div>
        <div class="page-eyebrow">${coach ? "EDIT COACH" : "ADD COACH"}</div>
        <h2>${coach ? "Update coach profile" : "Create coach profile"}</h2>
        <p>HR controls the profile, photo, introduction and available session times.</p>
      </div>
      <button class="modal-close" data-action="close-modal" aria-label="Close">×</button>
    </div>
    <form data-form="coach-profile">
      <div class="modal-body">
        <input type="hidden" name="coachId" value="${escapeHtml(existing.id)}" />
        <div class="form-grid">
          <div class="field">
            <label>Name</label>
            <input class="input" name="name" value="${escapeHtml(existing.name)}" required />
          </div>
          <div class="field">
            <label>Role / qualification</label>
            <input class="input" name="title" value="${escapeHtml(existing.title || "")}" placeholder="e.g. ICF Coach" required />
          </div>
          <div class="field">
            <label>Department <span class="optional">Optional</span></label>
            <input class="input" name="department" value="${escapeHtml(existing.department || "")}" />
          </div>
          <div class="field">
            <label>Photo <span class="optional">Optional</span></label>
            <input class="input" type="file" name="photo" accept="image/*" />
            <div class="field-help">If no photo is uploaded, the profile shows initials.</div>
          </div>
          <div class="field full">
            <label>Introduction</label>
            <textarea class="textarea" name="intro" required>${escapeHtml(existing.intro || "")}</textarea>
          </div>
          <div class="field full">
            <label>Availability</label>
            <textarea class="textarea" name="availability" placeholder="2026-09-20 | 10:00\n2026-09-22 | 14:30">${escapeHtml(availabilityText)}</textarea>
            <div class="field-help">Enter one open time per line using YYYY-MM-DD | HH:MM.</div>
          </div>
          ${
            state.showCoachTopics
              ? `<div class="field full">
                  <label>Topics & Expertise <span class="optional">Optional</span></label>
                  <div class="tag-row">
                    ${
                      state.topics.length
                        ? state.topics
                            .map((topic) => `
                              <label class="tag" style="cursor:pointer">
                                <input type="checkbox" name="topicIds" value="${topic.id}" ${(existing.topicIds || []).includes(topic.id) ? "checked" : ""} />
                                ${escapeHtml(topic.name)}
                              </label>`)
                            .join("")
                        : `<span class="text-muted" style="font-size:10px">No topics have been created.</span>`
                    }
                  </div>
                </div>`
              : ""
          }
          <div class="field full">
            <label style="display:flex;align-items:center;gap:8px">
              <input type="checkbox" name="active" ${existing.active !== false ? "checked" : ""} />
              Show this coach to staff
            </label>
          </div>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" type="button" data-action="close-modal">Cancel</button>
        <button class="btn btn-primary" type="submit">${coach ? "Save changes" : "Add coach"}</button>
      </div>
    </form>
  `, { wide: true });
}

function createGrowthYearModal() {
  const currentMax = Math.max(new Date().getFullYear(), ...state.growthPrograms.map((p) => Number(p.year) || 0));
  const suggested = currentMax + 1;
  openModal(`
    <div class="modal-header">
      <div>
        <div class="page-eyebrow">GROWTH PROGRAM</div>
        <h2>Create yearly programme</h2>
        <p>Create one Growth Program record for the programme year.</p>
      </div>
      <button class="modal-close" data-action="close-modal" aria-label="Close">×</button>
    </div>
    <form data-form="growth-year">
      <div class="modal-body">
        <div class="field">
          <label>Programme year</label>
          <input class="input" type="number" name="year" min="2020" max="2100" value="${suggested}" required />
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" type="button" data-action="close-modal">Cancel</button>
        <button class="btn btn-primary" type="submit">Create Growth Program</button>
      </div>
    </form>
  `);
}

function assignGrowthModal() {
  if (!state.growthPrograms.length || !activeCoaches().length) {
    toast("Cannot assign yet", "Create a programme year and add at least one active coach first.");
    return;
  }
  openModal(`
    <div class="modal-header">
      <div>
        <div class="page-eyebrow">GROWTH PROGRAM</div>
        <h2>Assign staff to coach</h2>
        <p>This assignment remains active for the selected programme year unless HR changes it.</p>
      </div>
      <button class="modal-close" data-action="close-modal" aria-label="Close">×</button>
    </div>
    <form data-form="growth-assignment">
      <div class="modal-body">
        <div class="form-grid">
          <div class="field">
            <label>Staff name</label>
            <input class="input" name="staff" required />
          </div>
          <div class="field">
            <label>Employee ID</label>
            <input class="input" name="employeeId" required />
          </div>
          <div class="field">
            <label>Programme year</label>
            <select class="select" name="programId" required>
              ${[...state.growthPrograms]
                .sort((a, b) => b.year - a.year)
                .map((program) => `<option value="${program.id}">${escapeHtml(program.name)}</option>`)
                .join("")}
            </select>
          </div>
          <div class="field">
            <label>Assigned coach</label>
            <select class="select" name="coachId" required>
              ${activeCoaches().map((coach) => `<option value="${coach.id}">${escapeHtml(coach.name)} · ${escapeHtml(coach.title)}</option>`).join("")}
            </select>
          </div>
        </div>
        <div class="info-banner mt-16">
          <div>ℹ</div>
          <div><strong>No self-selection</strong><p>The employee does not choose the coach. This assignment is controlled by HR.</p></div>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" type="button" data-action="close-modal">Cancel</button>
        <button class="btn btn-primary" type="submit">Assign staff</button>
      </div>
    </form>
  `);
}

/* --------------------------- Events --------------------------- */

document.addEventListener("click", (event) => {
  const target = event.target.closest("[data-action]");

  if (!target) {
    if (event.target.matches("[data-modal-backdrop='true']")) {
      closeModal(false);
    }
    return;
  }

  const action = target.dataset.action;

  if (action === "navigate") {
    ui.view = target.dataset.view;
    renderApp();
    return;
  }

  if (action === "switch-role") {
    ui.role = target.dataset.role;
    ui.view = "overview";
    renderApp();
    return;
  }

  if (action === "close-modal") {
    closeModal(false);
    return;
  }

  if (action === "view-coach") {
    const coach = coachById(target.dataset.coachId);
    if (coach) coachProfileModal(coach);
    return;
  }

  if (action === "book-coach") {
    const coach = coachById(target.dataset.coachId);
    if (coach) bookingModal(coach, target.dataset.slot || "");
    return;
  }

  if (action === "session-filter") {
    ui.sessionFilter = target.dataset.filter;
    renderApp();
    return;
  }

  if (action === "confirm-session") {
    const session = state.sessions.find((item) => item.id === target.dataset.sessionId);
    if (!session) return;
    session.status = "confirmed";
    addAudit(coachById(session.coachId)?.name || "Coach", "Session confirmed", `${session.staff} · ${formatDate(session.date)} at ${formatTime(session.time)}.`);
    saveState();
    renderApp();
    toast("Session confirmed", "The staff member will now see this as Confirmed.");
    return;
  }

  if (action === "decline-session") {
    const session = state.sessions.find((item) => item.id === target.dataset.sessionId);
    if (!session) return;
    session.status = "declined";
    const coach = coachById(session.coachId);
    if (coach && !(coach.availability || []).some((slot) => slot.date === session.date && slot.time === session.time)) {
      coach.availability = [...(coach.availability || []), { date: session.date, time: session.time }]
        .sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`));
    }
    addAudit(coach?.name || "Coach", "Session declined", `${session.staff} · ${formatDate(session.date)} at ${formatTime(session.time)}.`);
    saveState();
    renderApp();
    toast("Session declined", "The original time has been returned to the coach's availability.");
    return;
  }

  if (action === "request-reschedule") {
    const session = state.sessions.find((item) => item.id === target.dataset.sessionId);
    if (session) requestRescheduleModal(session);
    return;
  }

  if (action === "coach-reschedule") {
    const session = state.sessions.find((item) => item.id === target.dataset.sessionId);
    if (session) coachRescheduleModal(session);
    return;
  }

  if (action === "complete-growth") {
    const session = state.growthSessions.find((item) => item.id === target.dataset.sessionId);
    if (session) growthNextSessionModal(session);
    return;
  }

  if (action === "select-growth-date") {
    document.querySelectorAll("[data-action='select-growth-date']").forEach((chip) => chip.classList.remove("active"));
    target.classList.add("active");
    const hidden = document.getElementById("growthNextDate");
    const custom = document.getElementById("growthCustomDate");
    if (hidden) hidden.value = target.dataset.date;
    if (custom) custom.value = target.dataset.date;
    return;
  }

  if (action === "select-growth-time") {
    document.querySelectorAll("[data-action='select-growth-time']").forEach((chip) => chip.classList.remove("active"));
    target.classList.add("active");
    const hidden = document.getElementById("growthNextTime");
    if (hidden) hidden.value = target.dataset.time;
    return;
  }

  if (action === "add-coach") {
    coachFormModal();
    return;
  }

  if (action === "edit-coach") {
    const coach = coachById(target.dataset.coachId);
    if (coach) coachFormModal(coach);
    return;
  }

  if (action === "delete-coach") {
    const coach = coachById(target.dataset.coachId);
    if (!coach) return;
    const inUse = state.sessions.some((session) => session.coachId === coach.id) || state.growthAssignments.some((assignment) => assignment.coachId === coach.id);
    if (inUse) {
      toast("Coach is in use", "Hide the coach instead of deleting because existing sessions or Growth Program assignments are linked to this profile.");
      return;
    }
    if (confirm(`Delete ${coach.name}?`)) {
      state.coaches = state.coaches.filter((item) => item.id !== coach.id);
      addAudit("HR Admin", "Coach deleted", coach.name);
      saveState();
      renderApp();
      toast("Coach deleted", "The profile has been removed.");
    }
    return;
  }

  if (action === "delete-topic") {
    const topicId = target.dataset.topicId;
    state.topics = state.topics.filter((topic) => topic.id !== topicId);
    state.coaches.forEach((coach) => {
      coach.topicIds = (coach.topicIds || []).filter((id) => id !== topicId);
    });
    addAudit("HR Admin", "Topic removed", "A Topics & Expertise item was removed.");
    saveState();
    renderApp();
    return;
  }

  if (action === "create-growth-year") {
    createGrowthYearModal();
    return;
  }

  if (action === "assign-growth") {
    assignGrowthModal();
    return;
  }

  if (action === "remove-video") {
    removeVideo();
    return;
  }

  if (action === "export-sessions") {
    exportSessionsCsv();
  }
});

document.addEventListener("change", (event) => {
  const target = event.target;
  const action = target.dataset.action;

  if (action === "toggle-program") {
    const key = target.dataset.program;
    state.programVisibility[key] = target.checked;
    addAudit("HR Admin", "Programme visibility changed", `${key}: ${target.checked ? "Enabled" : "Hidden"}`);
    saveState();
    renderApp();
    toast("Programme visibility updated", "Staff navigation has been refreshed.");
    return;
  }

  if (action === "toggle-coach-topics") {
    state.showCoachTopics = target.checked;
    addAudit("HR Admin", "Coach taxonomy changed", target.checked ? "Topics & Expertise enabled" : "Topics & Expertise disabled");
    saveState();
    renderApp();
    toast("Coach profile setting updated", target.checked ? "Topics & Expertise can now be maintained." : "Coach profiles will no longer show categories or topics.");
    return;
  }

  if (action === "growth-custom-date") {
    const hidden = document.getElementById("growthNextDate");
    if (hidden) hidden.value = target.value;
    document.querySelectorAll("[data-action='select-growth-date']").forEach((chip) => chip.classList.toggle("active", chip.dataset.date === target.value));
    return;
  }

  if (target.matches("form[data-form='video-upload'] input[type='file']")) {
    const file = target.files?.[0];
    const label = document.getElementById("selectedVideoName");
    if (label && file) label.textContent = `Selected: ${file.name}`;
  }
});

document.addEventListener("submit", async (event) => {
  const form = event.target.closest("form[data-form]");
  if (!form) return;
  event.preventDefault();
  const formType = form.dataset.form;
  const data = new FormData(form);

  if (formType === "book-session") {
    const coach = coachById(data.get("coachId"));
    const [date, time] = String(data.get("slot") || "").split("|");
    if (!coach || !date || !time) return;
    const session = {
      id: uid("session"),
      type: "Professional Coaching",
      staff: "Demo User",
      employeeId: "DEMO",
      coachId: coach.id,
      date,
      time,
      venue: String(data.get("venue") || "Teams"),
      status: "requested",
      notes: String(data.get("notes") || "").trim(),
      createdAt: new Date().toISOString(),
      reschedule: { requested: false, reason: "", requestedAt: null },
    };
    state.sessions.push(session);
    coach.availability = (coach.availability || []).filter((slot) => !(slot.date === date && slot.time === time));
    addAudit("Demo User", "Session requested", `Professional Coaching with ${coach.name} on ${formatDate(date)} at ${formatTime(time)}.`);
    saveState();
    closeModal(true);
    ui.view = "sessions";
    renderApp();
    toast("Session requested", `Your request with ${coach.name} has been sent. Details were optional.`);
    return;
  }

  if (formType === "request-reschedule") {
    const session = state.sessions.find((item) => item.id === data.get("sessionId"));
    if (!session) return;
    session.reschedule = {
      requested: true,
      reason: String(data.get("reason") || "").trim(),
      requestedAt: new Date().toISOString(),
    };
    session.status = "reschedule-requested";
    addAudit("Demo User", "Reschedule requested", `Session with ${coachById(session.coachId)?.name || "coach"}.`);
    saveState();
    closeModal(true);
    renderApp();
    toast("Reschedule request sent", "Your coach will choose the new date and time.");
    return;
  }

  if (formType === "coach-reschedule") {
    const session = state.sessions.find((item) => item.id === data.get("sessionId"));
    if (!session) return;
    const oldDate = session.date;
    const oldTime = session.time;
    session.date = String(data.get("date"));
    session.time = String(data.get("time"));
    session.status = "confirmed";
    session.reschedule = { requested: false, reason: "", requestedAt: null };
    addAudit(coachById(session.coachId)?.name || "Coach", "Session rescheduled", `${session.staff}: ${formatDate(oldDate)} ${formatTime(oldTime)} → ${formatDate(session.date)} ${formatTime(session.time)}.`);
    saveState();
    closeModal(true);
    renderApp();
    toast("New time confirmed", "Only the date and time were changed. Other booking details stayed locked.");
    return;
  }

  if (formType === "complete-growth-and-schedule") {
    const session = state.growthSessions.find((item) => item.id === data.get("sessionId"));
    if (!session) return;
    const nextDate = String(data.get("nextDate") || "");
    const nextTime = String(data.get("nextTime") || "");
    const venue = String(data.get("venue") || session.venue || "Teams");
    if (!nextDate || !nextTime) {
      toast("Next session required", "Choose the next date and time before completing the meeting.");
      return;
    }
    session.status = "completed";
    session.completedAt = new Date().toISOString();
    const nextSession = {
      id: uid("growth-session"),
      assignmentId: session.assignmentId,
      number: session.number + 1,
      date: nextDate,
      time: nextTime,
      venue,
      status: "scheduled",
      completedAt: null,
    };
    state.growthSessions.push(nextSession);
    const assignment = assignmentById(session.assignmentId);
    const coach = coachById(assignment?.coachId);
    addAudit(coach?.name || "Coach", "Growth session completed", `Session ${session.number} completed for ${assignment?.staff || "staff"}; Session ${nextSession.number} scheduled for ${formatDate(nextDate)} at ${formatTime(nextTime)}.`);
    saveState();
    closeModal(true);
    renderApp();
    toast("Meeting completed", `Session ${nextSession.number} is now booked for ${formatDate(nextDate)} at ${formatTime(nextTime)}.`);
    return;
  }

  if (formType === "coach-profile") {
    const id = String(data.get("coachId") || "");
    const existing = id ? coachById(id) : null;
    let photo = existing?.photo || "";
    const photoFile = data.get("photo");
    if (photoFile instanceof File && photoFile.size > 0) {
      photo = await fileToDataUrl(photoFile);
    }
    const topicIds = state.showCoachTopics ? data.getAll("topicIds").map(String) : [];
    const availability = parseAvailability(String(data.get("availability") || ""));
    const payload = {
      id: existing?.id || uid("coach"),
      name: String(data.get("name") || "").trim(),
      title: String(data.get("title") || "").trim(),
      department: String(data.get("department") || "").trim(),
      intro: String(data.get("intro") || "").trim(),
      photo,
      topicIds,
      availability,
      active: data.get("active") === "on",
    };
    if (existing) {
      Object.assign(existing, payload);
      addAudit("HR Admin", "Coach updated", payload.name);
    } else {
      state.coaches.push(payload);
      addAudit("HR Admin", "Coach added", payload.name);
    }
    saveState();
    closeModal(true);
    renderApp();
    toast(existing ? "Coach updated" : "Coach added", "The staff coach directory has been refreshed.");
    return;
  }

  if (formType === "add-topic") {
    const name = String(data.get("topic") || "").trim();
    if (!name) return;
    const duplicate = state.topics.some((topic) => topic.name.toLowerCase() === name.toLowerCase());
    if (duplicate) {
      toast("Topic already exists", "Use a different topic name.");
      return;
    }
    state.topics.push({ id: uid("topic"), name });
    addAudit("HR Admin", "Topic added", name);
    saveState();
    renderApp();
    toast("Topic added", "It can now be assigned to coach profiles if needed.");
    return;
  }

  if (formType === "growth-year") {
    const year = Number(data.get("year"));
    if (state.growthPrograms.some((program) => Number(program.year) === year)) {
      toast("Programme year exists", `Growth Program ${year} has already been created.`);
      return;
    }
    state.growthPrograms.push({
      id: `growth-${year}`,
      year,
      name: `Growth Program ${year}`,
      status: "Active",
      startDate: `${year}-01-01`,
      endDate: `${year}-12-31`,
    });
    addAudit("HR Admin", "Growth Program created", `Growth Program ${year}`);
    saveState();
    closeModal(true);
    renderApp();
    toast("Year created", `Growth Program ${year} is ready for staff assignments.`);
    return;
  }

  if (formType === "growth-assignment") {
    const programId = String(data.get("programId"));
    const employeeId = String(data.get("employeeId") || "").trim();
    if (state.growthAssignments.some((assignment) => assignment.programId === programId && assignment.employeeId.toLowerCase() === employeeId.toLowerCase() && assignment.status === "Active")) {
      toast("Already assigned", "This employee already has an active assignment for that programme year.");
      return;
    }
    const assignment = {
      id: uid("assignment"),
      programId,
      staff: String(data.get("staff") || "").trim(),
      employeeId,
      coachId: String(data.get("coachId")),
      assignedAt: toInputDate(new Date()),
      status: "Active",
    };
    state.growthAssignments.push(assignment);
    addAudit("HR Admin", "Growth Program assignment created", `${assignment.staff} assigned to ${coachById(assignment.coachId)?.name || "coach"} for ${programById(programId)?.year || "programme year"}.`);
    saveState();
    closeModal(true);
    renderApp();
    toast("Staff assigned", "The yearly coach assignment is now active.");
    return;
  }

  if (formType === "video-upload") {
    const file = data.get("video");
    if (!(file instanceof File) || !file.size) return;
    try {
      await putMedia(VIDEO_KEY, file);
      state.videoMeta = {
        name: file.name,
        type: file.type,
        size: file.size,
        updatedAt: new Date().toISOString(),
      };
      addAudit("HR Admin", "Coaching video uploaded", file.name);
      saveState();
      renderApp();
      toast("Video uploaded", "Staff will now see this video on the Professional Coaching page.");
    } catch (error) {
      console.error(error);
      toast("Video upload failed", "The browser could not store this file locally.");
    }
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  closeModal(false);
});

/* --------------------------- Helpers --------------------------- */

function parseAvailability(text) {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const parts = line.split("|").map((part) => part.trim());
      return { date: parts[0] || "", time: parts[1] || "" };
    })
    .filter((slot) => /^\d{4}-\d{2}-\d{2}$/.test(slot.date) && /^\d{2}:\d{2}$/.test(slot.time))
    .sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`));
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function toInputDate(date) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getNextWeekdaySuggestions(afterDate, count = 5) {
  const result = [];
  const cursor = new Date(`${afterDate}T12:00:00`);
  cursor.setDate(cursor.getDate() + 1);
  while (result.length < count) {
    const day = cursor.getDay();
    if (day !== 0 && day !== 6) {
      result.push({
        value: toInputDate(cursor),
        weekday: new Intl.DateTimeFormat("en-GB", { weekday: "short" }).format(cursor),
        day: cursor.getDate(),
        month: new Intl.DateTimeFormat("en-GB", { month: "short" }).format(cursor),
      });
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return result;
}

function toast(title, message) {
  const stack = document.getElementById("toastStack");
  if (!stack) return;
  const element = document.createElement("div");
  element.className = "toast";
  element.innerHTML = `
    <div class="toast-mark">✓</div>
    <div><strong>${escapeHtml(title)}</strong><p>${escapeHtml(message)}</p></div>
  `;
  stack.appendChild(element);
  setTimeout(() => element.remove(), 4200);
}

function exportSessionsCsv() {
  const headers = ["Staff", "Coach", "Programme", "Date", "Time", "Venue", "Status"];
  const rows = state.sessions.map((session) => [
    session.staff,
    coachById(session.coachId)?.name || "",
    session.type,
    session.date,
    session.time,
    session.venue,
    displayStatus(session.status),
  ]);
  const csv = [headers, ...rows]
    .map((row) => row.map((cell) => `"${String(cell ?? "").replaceAll('"', '""')}"`).join(","))
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `bml-growth-connect-sessions-${toInputDate(new Date())}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  addAudit("HR Admin", "Sessions exported", "Session Management exported to CSV.");
  saveState();
}

/* --------------------------- IndexedDB video --------------------------- */

function openMediaDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(DB_STORE)) db.createObjectStore(DB_STORE);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function putMedia(key, blob) {
  const db = await openMediaDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(DB_STORE, "readwrite");
    tx.objectStore(DB_STORE).put(blob, key);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      const error = tx.error;
      db.close();
      reject(error);
    };
  });
}

async function getMedia(key) {
  const db = await openMediaDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(DB_STORE, "readonly");
    const request = tx.objectStore(DB_STORE).get(key);
    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => reject(request.error);
    tx.oncomplete = () => db.close();
  });
}

async function deleteMedia(key) {
  const db = await openMediaDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(DB_STORE, "readwrite");
    tx.objectStore(DB_STORE).delete(key);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      const error = tx.error;
      db.close();
      reject(error);
    };
  });
}

async function hydrateVideoPlayers() {
  const players = [
    { player: document.getElementById("coachingVideoPlayer"), placeholder: document.getElementById("staffVideoPlaceholder") },
    { player: document.getElementById("adminVideoPlayer"), placeholder: document.getElementById("adminVideoPlaceholder") },
  ].filter((item) => item.player);

  if (!players.length) return;

  try {
    const blob = await getMedia(VIDEO_KEY);
    if (!blob) return;
    if (ui.currentVideoUrl) URL.revokeObjectURL(ui.currentVideoUrl);
    ui.currentVideoUrl = URL.createObjectURL(blob);
    players.forEach(({ player, placeholder }) => {
      player.src = ui.currentVideoUrl;
      player.classList.remove("hidden");
      placeholder?.classList.add("hidden");
    });
  } catch (error) {
    console.warn("Could not load local video.", error);
  }
}

async function removeVideo() {
  try {
    await deleteMedia(VIDEO_KEY);
    if (ui.currentVideoUrl) {
      URL.revokeObjectURL(ui.currentVideoUrl);
      ui.currentVideoUrl = null;
    }
    state.videoMeta = null;
    addAudit("HR Admin", "Coaching video removed", "Professional Coaching introduction video removed.");
    saveState();
    renderApp();
    toast("Video removed", "Staff will see the video placeholder until a new file is uploaded.");
  } catch (error) {
    console.error(error);
    toast("Could not remove video", "Please try again.");
  }
}

renderApp();
