
/* =========================================
   OPPORTUNITYGAP - FRONTEND JAVASCRIPT
   ========================================= */

const STORAGE_KEYS = {
  saved: "opportunitygap_saved",
  profile: "opportunitygap_profile",
  custom: "opportunitygap_custom",
  theme: "opportunitygap_theme"
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

function loadStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function saveStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    showToast("Could not save data in this browser.");
  }
}

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function makeDate(daysFromNow) {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  return date.toISOString().slice(0, 10);
}

const defaultOpportunities = [
  {
    id: "demo-1",
    title: "Web Development Internship",
    organisation: "TechNova",
    category: "Internship",
    description: "A beginner-friendly learning opportunity to explore frontend development, build practical projects and learn from experienced developers.",
    deadline: makeDate(12),
    skills: ["HTML", "CSS", "JavaScript"],
    eligibility: "Students interested in web development. Check the organiser's official announcement for current eligibility.",
    location: "Remote",
    type: "Learning opportunity",
    link: "https://example.com",
    added: 1
  },
  {
    id: "demo-2",
    title: "Student Excellence Scholarship",
    organisation: "Future Foundation",
    category: "Scholarship",
    description: "A sample scholarship listing for students pursuing higher education. Review the official criteria before applying.",
    deadline: makeDate(20),
    skills: ["Academic performance", "Application writing"],
    eligibility: "Eligibility and financial criteria depend on the official scholarship announcement.",
    location: "India",
    type: "Financial support",
    link: "https://example.com",
    added: 2
  },
  {
    id: "demo-3",
    title: "Build for Tomorrow Hackathon",
    organisation: "InnovateHub",
    category: "Hackathon",
    description: "A sample hackathon where students can collaborate, explore ideas and develop a prototype for a real-world problem.",
    deadline: makeDate(8),
    skills: ["Problem solving", "Teamwork", "Programming"],
    eligibility: "Students interested in technology and innovation. Confirm participation rules with the organiser.",
    location: "Online",
    type: "Team event",
    link: "https://example.com",
    added: 3
  },
  {
    id: "demo-4",
    title: "Python Programming Challenge",
    organisation: "CodeArena",
    category: "Competition",
    description: "A sample programming challenge to practise logical thinking and problem-solving using Python.",
    deadline: makeDate(5),
    skills: ["Python", "Logic building"],
    eligibility: "Beginner and intermediate learners. Check the official event page for rules.",
    location: "Online",
    type: "Programming contest",
    link: "https://example.com",
    added: 4
  },
  {
    id: "demo-5",
    title: "Campus Innovation Internship",
    organisation: "NextGen Labs",
    category: "Internship",
    description: "Explore technology projects, collaborate with a team and gain exposure to practical software development workflows.",
    deadline: makeDate(28),
    skills: ["Communication", "Programming", "Research"],
    eligibility: "Students interested in technology projects. Verify requirements with the organiser.",
    location: "Hybrid",
    type: "Student internship",
    link: "https://example.com",
    added: 5
  },
  {
    id: "demo-6",
    title: "Creative Ideas Challenge",
    organisation: "Spark Society",
    category: "Competition",
    description: "A sample creative challenge inviting students to present original ideas and explain how they could make a difference.",
    deadline: makeDate(16),
    skills: ["Creativity", "Presentation", "Research"],
    eligibility: "Students who enjoy creative thinking and presenting ideas.",
    location: "Online",
    type: "Idea challenge",
    link: "https://example.com",
    added: 6
  }
];

// These are demonstration records, not verified live opportunities.
let customOpportunities = loadStorage(STORAGE_KEYS.custom, []);
let opportunities = [...defaultOpportunities, ...customOpportunities];

let savedIds = loadStorage(STORAGE_KEYS.saved, []);
let profile = loadStorage(STORAGE_KEYS.profile, {
  name: "",
  course: "",
  year: "",
  skills: "",
  interests: ""
});

let currentCategory = "All";
let currentPage = "dashboard";
let toastTimer;

// ---------- GENERAL HELPERS ----------

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

function formatDate(dateString) {
  if (!dateString) return "Not specified";

  const date = new Date(dateString + "T00:00:00");
  if (Number.isNaN(date.getTime())) return "Not specified";

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

function daysRemaining(dateString) {
  if (!dateString) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const deadline = new Date(dateString + "T00:00:00");
  if (Number.isNaN(deadline.getTime())) return null;

  return Math.ceil((deadline - today) / 86400000);
}

function deadlineLabel(dateString) {
  const days = daysRemaining(dateString);

  if (days === null) return "Deadline not specified";
  if (days < 0) return "Deadline passed";
  if (days === 0) return "Closes today";
  if (days === 1) return "1 day left";

  return `${days} days left`;
}

function getCategoryClass(category) {
  return String(category).toLowerCase();
}

function getOpportunity(id) {
  return opportunities.find(item => item.id === id);
}

function isValidExternalLink(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

// ---------- NAVIGATION ----------

function navigate(page) {
  const validPages = ["dashboard", "explore", "saved", "profile"];
  if (!validPages.includes(page)) return;

  currentPage = page;

  $$(".page").forEach(section => section.classList.remove("active"));
  $(`#${page}Page`).classList.add("active");

  $$(".nav-link[data-page]").forEach(button => {
    button.classList.toggle("active", button.dataset.page === page);
  });

  const names = {
    dashboard: "Dashboard",
    explore: "Explore",
    saved: "Saved",
    profile: "My Profile"
  };

  $("#pageBreadcrumb").textContent = names[page];
  $("#sidebar").classList.remove("mobile-open");

  if (page === "explore") renderExplore();
  if (page === "saved") renderSaved();

  window.scrollTo({ top: 0, behavior: "smooth" });
}

$$(".nav-link[data-page]").forEach(button => {
  button.addEventListener("click", () => navigate(button.dataset.page));
});

$$("[data-go]").forEach(button => {
  button.addEventListener("click", () => navigate(button.dataset.go));
});

$("#mobileMenu").addEventListener("click", () => {
  $("#sidebar").classList.toggle("mobile-open");
});

$("#topProfileButton").addEventListener("click", () => navigate("profile"));

// Close the mobile sidebar if the user clicks outside it.
document.addEventListener("click", event => {
  const sidebar = $("#sidebar");
  const menuButton = $("#mobileMenu");

  if (
    window.innerWidth <= 760 &&
    sidebar.classList.contains("mobile-open") &&
    !sidebar.contains(event.target) &&
    !menuButton.contains(event.target)
  ) {
    sidebar.classList.remove("mobile-open");
  }
});

// ---------- THEME ----------

function applyTheme(theme) {
  document.body.classList.toggle("light-theme", theme === "light");

  const icon = theme === "light" ? "☀" : "☾";
  $("#topThemeToggle").textContent = icon;
  $("#sidebarThemeIcon").textContent = icon;

  saveStorage(STORAGE_KEYS.theme, theme);
}

function toggleTheme() {
  const nextTheme = document.body.classList.contains("light-theme")
    ? "dark"
    : "light";

  applyTheme(nextTheme);
}

$("#topThemeToggle").addEventListener("click", toggleTheme);
$("#sidebarThemeToggle").addEventListener("click", toggleTheme);

applyTheme(loadStorage(STORAGE_KEYS.theme, "dark"));

// ---------- OPPORTUNITY CARDS ----------

function createOpportunityCard(item) {
  const saved = savedIds.includes(item.id);
  const days = daysRemaining(item.deadline);
  const deadlineText = days === null
    ? "Not specified"
    : days < 0
      ? "Closed"
      : deadlineLabel(item.deadline);

  const skillsText = Array.isArray(item.skills)
    ? item.skills.join(", ")
    : "";

  return `
    <article class="opportunity-card">
      <div class="card-top">
        <span class="category-tag ${getCategoryClass(item.category)}">
          ${escapeHTML(item.category)}
        </span>
        <button
          class="save-button ${saved ? "saved" : ""}"
          data-save="${escapeHTML(item.id)}"
          aria-label="${saved ? "Remove from saved" : "Save opportunity"}"
          title="${saved ? "Remove from saved" : "Save opportunity"}"
        >${saved ? "♥" : "♡"}</button>
      </div>

      <div class="org-line">
        <span class="org-avatar">${escapeHTML((item.organisation || "O").charAt(0).toUpperCase())}</span>
        <span>${escapeHTML(item.organisation)}</span>
      </div>

      <h3>${escapeHTML(item.title)}</h3>
      <p class="card-description">${escapeHTML(item.description)}</p>

      <div class="card-meta">
        <span>◷ <strong>${escapeHTML(deadlineText)}</strong></span>
        <span>⌖ ${escapeHTML(item.location || "Not specified")}</span>
      </div>

      <div class="card-actions">
        <button class="view-button" data-view="${escapeHTML(item.id)}">View details →</button>
        <button data-save="${escapeHTML(item.id)}">${saved ? "Saved ♥" : "Save ♡"}</button>
      </div>
    </article>
  `;
}

function attachCardEvents(container) {
  container.querySelectorAll("[data-save]").forEach(button => {
    button.addEventListener("click", () => toggleSaved(button.dataset.save));
  });

  container.querySelectorAll("[data-view]").forEach(button => {
    button.addEventListener("click", () => openDetails(button.dataset.view));
  });
}

function renderFeatured() {
  const featured = [...opportunities]
    .filter(item => {
      const days = daysRemaining(item.deadline);
      return days === null || days >= 0;
    })
    .sort((a, b) => {
      const da = daysRemaining(a.deadline);
      const db = daysRemaining(b.deadline);
      return (da ?? 9999) - (db ?? 9999);
    })
    .slice(0, 3);

  $("#featuredGrid").innerHTML = featured.length
    ? featured.map(createOpportunityCard).join("")
    : `<div class="empty-state"><h3>No featured opportunities yet</h3></div>`;

  attachCardEvents($("#featuredGrid"));
}

function renderStats() {
  const upcoming = opportunities.filter(item => {
    const days = daysRemaining(item.deadline);
    return days !== null && days >= 0 && days <= 7;
  });

  $("#totalStat").textContent = opportunities.length;
  $("#savedStat").textContent = savedIds.length;
  $("#closingStat").textContent = upcoming.length;
  $("#savedCount").textContent = savedIds.length;
}

function renderExplore() {
  const searchTerm = $("#searchInput").value.trim().toLowerCase();
  const sortValue = $("#sortSelect").value;

  let filtered = opportunities.filter(item => {
    const matchesCategory =
      currentCategory === "All" || item.category === currentCategory;

    const searchable = [
      item.title,
      item.organisation,
      item.category,
      item.description,
      item.location,
      item.eligibility,
      ...(item.skills || [])
    ].join(" ").toLowerCase();

    return matchesCategory && searchable.includes(searchTerm);
  });

  if (sortValue === "deadline") {
    filtered.sort((a, b) => {
      const da = daysRemaining(a.deadline);
      const db = daysRemaining(b.deadline);
      return (da ?? 9999) - (db ?? 9999);
    });
  } else if (sortValue === "recent") {
    filtered.sort((a, b) => (b.added || 0) - (a.added || 0));
  } else if (sortValue === "az") {
    filtered.sort((a, b) => a.title.localeCompare(b.title));
  }

  $("#resultsCount").textContent =
    `${filtered.length} ${filtered.length === 1 ? "opportunity" : "opportunities"}`;

  $("#exploreGrid").innerHTML = filtered.map(createOpportunityCard).join("");
  $("#exploreEmpty").classList.toggle("hidden", filtered.length !== 0);

  attachCardEvents($("#exploreGrid"));
}

function renderSaved() {
  const savedItems = opportunities.filter(item => savedIds.includes(item.id));

  $("#savedGrid").innerHTML = savedItems.map(createOpportunityCard).join("");
  $("#savedEmpty").classList.toggle("hidden", savedItems.length !== 0);

  attachCardEvents($("#savedGrid"));
}

function toggleSaved(id) {
  if (!getOpportunity(id)) return;

  if (savedIds.includes(id)) {
    savedIds = savedIds.filter(savedId => savedId !== id);
    showToast("Removed from saved opportunities.");
  } else {
    savedIds.push(id);
    showToast("Opportunity saved successfully!");
  }

  saveStorage(STORAGE_KEYS.saved, savedIds);
  refreshUI();
}

function refreshUI() {
  renderStats();
  renderFeatured();

  if (currentPage === "explore") renderExplore();
  if (currentPage === "saved") renderSaved();
}

$("#searchInput").addEventListener("input", renderExplore);
$("#sortSelect").addEventListener("change", renderExplore);

$("#categoryFilters").addEventListener("click", event => {
  const button = event.target.closest("[data-category]");
  if (!button) return;

  currentCategory = button.dataset.category;

  $$(".filter-chip").forEach(chip => {
    chip.classList.toggle("active", chip === button);
  });

  renderExplore();
});

$("#clearFilters").addEventListener("click", () => {
  $("#searchInput").value = "";
  currentCategory = "All";
  $("#sortSelect").value = "deadline";

  $$(".filter-chip").forEach(chip => {
    chip.classList.toggle("active", chip.dataset.category === "All");
  });

  renderExplore();
});

// ---------- OPPORTUNITY DETAILS ----------

function openDetails(id) {
  const item = getOpportunity(id);
  if (!item) return;

  const skills = Array.isArray(item.skills) ? item.skills : [];
  const safeLink = isValidExternalLink(item.link) ? item.link : "";

  $("#modalContent").innerHTML = `
    <div class="eyebrow">OPPORTUNITY DETAILS</div>
    <span class="category-tag ${getCategoryClass(item.category)}">${escapeHTML(item.category)}</span>
    <h2 id="modalTitle">${escapeHTML(item.title)}</h2>

    <div class="detail-org">
      <span class="org-avatar">${escapeHTML((item.organisation || "O").charAt(0).toUpperCase())}</span>
      ${escapeHTML(item.organisation)}
    </div>

    <p class="detail-description">${escapeHTML(item.description)}</p>

    <div class="detail-info">
      <div><small>APPLICATION DEADLINE</small><strong>${escapeHTML(formatDate(item.deadline))}</strong></div>
      <div><small>TIME REMAINING</small><strong>${escapeHTML(deadlineLabel(item.deadline))}</strong></div>
      <div><small>LOCATION</small><strong>${escapeHTML(item.location || "Not specified")}</strong></div>
      <div><small>OPPORTUNITY TYPE</small><strong>${escapeHTML(item.type || item.category)}</strong></div>
    </div>

    <div>
      <small class="muted-text">SKILLS / AREAS</small>
      <div class="detail-skills">
        ${skills.length
          ? skills.map(skill => `<span class="skill-tag">${escapeHTML(skill)}</span>`).join("")
          : `<span class="muted-text">Not specified</span>`}
      </div>
    </div>

    <p class="detail-description"><strong>Eligibility:</strong> ${escapeHTML(item.eligibility || "Check the organiser's official announcement.")}</p>

    <div class="detail-actions">
      ${safeLink
        ? `<a href="${escapeHTML(safeLink)}" target="_blank" rel="noopener noreferrer">Visit application page ↗</a>`
        : `<button type="button" disabled>No application link added</button>`}
      <button type="button" id="modalSaveButton">${savedIds.includes(id) ? "Remove saved ♥" : "Save opportunity ♡"}</button>
    </div>
    <p class="field-hint" style="margin-top:15px">Always verify eligibility, deadlines and application details on the organiser's official website.</p>
  `;

  $("#modalSaveButton").addEventListener("click", () => {
    toggleSaved(id);
    openDetails(id);
  });

  $("#detailsModal").classList.remove("hidden");
}

function closeModals() {
  $("#detailsModal").classList.add("hidden");
  $("#addModal").classList.add("hidden");
}

$$("[data-close-modal]").forEach(button => {
  button.addEventListener("click", closeModals);
});

["detailsModal", "addModal"].forEach(id => {
  $(`#${id}`).addEventListener("click", event => {
    if (event.target.id === id) closeModals();
  });
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeModals();
});

// ---------- ADD OPPORTUNITY ----------

$("#openAddModal").addEventListener("click", () => {
  $("#addModal").classList.remove("hidden");
});

$("#addOpportunityForm").addEventListener("submit", event => {
  event.preventDefault();

  const title = $("#addTitle").value.trim();
  const organisation = $("#addOrg").value.trim();
  const category = $("#addCategory").value;
  const deadline = $("#addDeadline").value;
  const description = $("#addDescription").value.trim();
  const link = $("#addLink").value.trim();

  if (!title || !organisation || !deadline || !description) {
    showToast("Please fill in all required fields.");
    return;
  }

  if (link && !isValidExternalLink(link)) {
    showToast("Please enter a valid HTTP or HTTPS link.");
    return;
  }

  const newOpportunity = {
    id: `custom-${Date.now()}`,
    title,
    organisation,
    category,
    deadline,
    description,
    skills: [],
    eligibility: "Please check the organiser's announcement for eligibility.",
    location: "Not specified",
    type: "Custom opportunity",
    link,
    added: Date.now()
  };

  customOpportunities.push(newOpportunity);
  opportunities.push(newOpportunity);

  saveStorage(STORAGE_KEYS.custom, customOpportunities);

  $("#addOpportunityForm").reset();
  closeModals();
  refreshUI();
  showToast("Your opportunity has been added!");
});

// ---------- STUDENT PROFILE ----------

function renderProfile() {
  $("#profileName").value = profile.name || "";
  $("#profileCourse").value = profile.course || "";
  $("#profileYear").value = profile.year || "";
  $("#profileSkills").value = profile.skills || "";
  $("#profileInterests").value = profile.interests || "";

  const name = profile.name.trim() || "Student Name";
  const initial = name === "Student Name" ? "S" : name.charAt(0).toUpperCase();

  $("#profileNameDisplay").textContent = name;
  $("#profileCourseDisplay").textContent =
    [profile.course, profile.year].filter(Boolean).join(" • ") || "Your course / year";

  $("#profileAvatar").textContent = initial;
  $("#topProfileButton").textContent = initial;
}

$("#profileForm").addEventListener("submit", event => {
  event.preventDefault();

  profile = {
    name: $("#profileName").value.trim(),
    course: $("#profileCourse").value.trim(),
    year: $("#profileYear").value,
    skills: $("#profileSkills").value.trim(),
    interests: $("#profileInterests").value.trim()
  };

  saveStorage(STORAGE_KEYS.profile, profile);
  renderProfile();

  $("#profileFeedback").textContent = "Profile saved successfully!";
  showToast("Your profile has been saved.");

  setTimeout(() => {
    $("#profileFeedback").textContent = "";
  }, 3000);
});

// ---------- INITIALISE APP ----------

function initialiseApp() {
  renderProfile();
  refreshUI();
  renderExplore();
}

initialiseApp();
