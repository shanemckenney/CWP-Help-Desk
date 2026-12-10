import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getDatabase, ref, set, onValue } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";
import { FIREBASE_CONFIG, INSTRUCTOR_PIN, STUDENTS } from "./config.js";
import { TICKETS } from "./data.js";

// --- State ---
let db = null;
let isPreviewMode = !FIREBASE_CONFIG.databaseURL || FIREBASE_CONFIG.databaseURL.includes("YOUR_PROJECT_ID");
let allResponses = {}; // { ticketId: { studentName: { ... } } }
let currentStudent = localStorage.getItem("cwp_student_name") || "";
let activeDay = Math.max(...TICKETS.map((t) => t.day));
let activeTicketId = TICKETS.find((t) => t.day === activeDay)?.id || TICKETS[0].id;
let instructorUnlocked = false;

// --- DOM Refs ---
const studentSelect = document.getElementById("studentSelect");
const previewBanner = document.getElementById("previewBanner");
const dayPills = document.getElementById("dayPills");
const ticketList = document.getElementById("ticketList");
const ticketWorkspace = document.getElementById("ticketWorkspace");
const studentView = document.getElementById("studentView");
const instructorView = document.getElementById("instructorView");
const toggleDashboardBtn = document.getElementById("toggleDashboardBtn");
const backToStudentBtn = document.getElementById("backToStudentBtn");
const filterTicket = document.getElementById("filterTicket");
const filterStudent = document.getElementById("filterStudent");
const dashStats = document.getElementById("dashStats");
const dashResponses = document.getElementById("dashResponses");
const missingSummary = document.getElementById("missingSummary");
const toastEl = document.getElementById("toast");

// --- Helpers ---
function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.remove("hidden");
  setTimeout(() => toastEl.classList.add("hidden"), 2800);
}

function priorityClass(p) {
  return p === "High" ? "badge-high" : p === "Medium" ? "badge-medium" : "badge-low";
}

// --- Storage (Firebase or Local Preview Fallback) ---
function initBackend() {
  if (isPreviewMode) {
    previewBanner.classList.remove("hidden");
    allResponses = JSON.parse(localStorage.getItem("cwp_preview_responses") || "{}");
    renderAll();
    return;
  }
  const app = initializeApp(FIREBASE_CONFIG);
  db = getDatabase(app);
  onValue(ref(db, "responses"), (snapshot) => {
    allResponses = snapshot.val() || {};
    renderAll();
  });
}

async function saveResponse(ticketId, studentName, payload) {
  if (isPreviewMode) {
    if (!allResponses[ticketId]) allResponses[ticketId] = {};
    allResponses[ticketId][studentName] = payload;
    localStorage.setItem("cwp_preview_responses", JSON.stringify(allResponses));
    renderAll();
    return;
  }
  await set(ref(db, `responses/${ticketId}/${studentName}`), payload);
}

// --- Populate Dropdowns ---
function initDropdowns() {
  STUDENTS.forEach((name) => {
    const opt1 = new Option(name, name);
    const opt2 = new Option(name, name);
    studentSelect.add(opt1);
    filterStudent.add(opt2);
  });
  studentSelect.value = currentStudent;

  TICKETS.forEach((t) => {
    filterTicket.add(new Option(`${t.id} — ${t.title}`, t.id));
  });
}

// --- Student UI ---
function renderDays() {
  const days = [...new Set(TICKETS.map((t) => t.day))].sort((a, b) => a - b);
  dayPills.innerHTML = days
    .map(
      (d) =>
        `<button class="pill ${d === activeDay ? "active" : ""}" data-day="${d}">Day ${d}</button>`
    )
    .join("");
  dayPills.querySelectorAll("button").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeDay = Number(btn.dataset.day);
      const first = TICKETS.find((t) => t.day === activeDay);
      if (first) activeTicketId = first.id;
      renderStudentView();
    });
  });
}

function renderTicketList() {
  const dayTickets = TICKETS.filter((t) => t.day === activeDay);
  ticketList.innerHTML = dayTickets
    .map((t) => {
      const done = currentStudent && allResponses[t.id]?.[currentStudent];
      return `
        <div class="ticket-item ${t.id === activeTicketId ? "active" : ""}" data-id="${t.id}">
          <div class="ticket-meta">
            <span><strong>${t.id}</strong></span>
            <span>
              <span class="badge ${priorityClass(t.priority)}">${t.priority}</span>
              ${done ? `<span class="badge badge-done">Submitted</span>` : ""}
            </span>
          </div>
          <div class="ticket-title">${escapeHtml(t.title)}</div>
          <div style="font-size:0.78rem; color:var(--muted); margin-top:0.25rem;">${escapeHtml(t.objective)}</div>
        </div>`;
    })
    .join("");

  ticketList.querySelectorAll(".ticket-item").forEach((el) => {
    el.addEventListener("click", () => {
      activeTicketId = el.dataset.id;
      renderStudentView();
    });
  });
}

function renderWorkspace() {
  const t = TICKETS.find((x) => x.id === activeTicketId);
  if (!t) return;

  const existing = currentStudent ? allResponses[t.id]?.[currentStudent] : null;
  const key = t.instructorKey;

  ticketWorkspace.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:0.5rem;">
      <div>
        <div style="font-size:0.82rem; color:var(--muted);">${t.id} &bull; ${escapeHtml(t.objective)}</div>
        <h2 style="margin:0.2rem 0 0.4rem;">${escapeHtml(t.title)}</h2>
      </div>
      <span class="badge ${priorityClass(t.priority)}">${t.priority} Priority</span>
    </div>

    <div style="font-size:0.86rem; color:var(--muted); margin-bottom:0.85rem;">
      <strong>Requester:</strong> ${escapeHtml(t.requester)} (${escapeHtml(t.department)})
    </div>

    <p style="margin-top:0;">${escapeHtml(t.description)}</p>

    ${t.clues ? `<div class="clue-box">${escapeHtml(t.clues)}</div>` : ""}

    <hr style="border:0; border-top:1px solid var(--border); margin:1.25rem 0;" />

    <form id="ticketForm">
      <div class="field">
        <label for="resolutionStatus">Resolution Action</label>
        <select id="resolutionStatus">
          <option value="Resolved (Tier 1)" ${existing?.resolutionStatus === "Resolved (Tier 1)" ? "selected" : ""}>Resolved (Tier 1)</option>
          <option value="Escalated to Tier 2" ${existing?.resolutionStatus === "Escalated to Tier 2" ? "selected" : ""}>Escalated to Tier 2</option>
        </select>
      </div>

      <div class="field">
        <label for="internalNotes">Internal Technical Notes</label>
        <small>What is the root cause, and which Windows tools, consoles, or CLI commands will you use?</small>
        <textarea id="internalNotes" required placeholder="e.g., Open diskmgmt.msc, initialize Disk 1 as GPT...">${escapeHtml(existing?.internalNotes || "")}</textarea>
      </div>

      <div class="field">
        <label for="customerReply">Customer-Facing Reply (Customer 1st)</label>
        <small>Explain the issue and next steps clearly without heavy jargon.</small>
        <textarea id="customerReply" required placeholder="Hi ${escapeHtml(t.requester.split(" ")[0])}, ...">${escapeHtml(existing?.customerReply || "")}</textarea>
      </div>

      <button type="submit" class="btn-primary">
        ${existing ? "Update Response" : "Submit Ticket & Reveal Instructor Key"}
      </button>
    </form>

    <div id="instructorKeyBox" class="key-box ${existing ? "" : "hidden"}">
      <h3>Instructor Key — ${t.id}</h3>
      <p><strong>Root Cause:</strong> ${escapeHtml(key.rootCause)}</p>
      <strong>Expected Technical Steps:</strong>
      <ul>${key.technicalSteps.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}</ul>
      <p style="margin-bottom:0;"><strong>Model Customer Reply:</strong><br/><em>${escapeHtml(key.modelCustomerReply)}</em></p>
    </div>
  `;

  document.getElementById("ticketForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!currentStudent) {
      alert("Please select your name from the dropdown at the top right first.");
      studentSelect.focus();
      return;
    }
    const payload = {
      student: currentStudent,
      ticketId: t.id,
      resolutionStatus: document.getElementById("resolutionStatus").value,
      internalNotes: document.getElementById("internalNotes").value.trim(),
      customerReply: document.getElementById("customerReply").value.trim(),
      submittedAt: new Date().toISOString()
    };
    await saveResponse(t.id, currentStudent, payload);
    showToast("Ticket submitted! Instructor Key unlocked.");
  });
}

function renderStudentView() {
  renderDays();
  renderTicketList();
  renderWorkspace();
}

// --- Instructor Dashboard ---
function renderDashboard() {
  if (!instructorUnlocked) return;

  dashStats.innerHTML = TICKETS.map((t) => {
    const count = Object.keys(allResponses[t.id] || {}).length;
    return `
      <div class="stat-card">
        <div style="font-size:0.8rem; color:var(--muted);">${t.id} &bull; Day ${t.day}</div>
        <div class="stat-num">${count} / ${STUDENTS.length}</div>
        <div style="font-size:0.82rem; color:var(--muted); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHtml(t.title)}</div>
      </div>`;
  }).join("");

  const tFilter = filterTicket.value;
  const sFilter = filterStudent.value;

  // Show who hasn't submitted when filtering a single ticket
  if (tFilter !== "ALL") {
    const submitted = new Set(Object.keys(allResponses[tFilter] || {}));
    const missing = STUDENTS.filter((s) => !submitted.has(s));
    missingSummary.textContent = missing.length
      ? `Not yet submitted (${missing.length}): ${missing.join(", ")}`
      : "All 30 students submitted!";
  } else {
    missingSummary.textContent = "";
  }

  const rows = [];
  TICKETS.forEach((t) => {
    if (tFilter !== "ALL" && t.id !== tFilter) return;
    const map = allResponses[t.id] || {};
    Object.entries(map).forEach(([student, data]) => {
      if (sFilter !== "ALL" && student !== sFilter) return;
      rows.push({ ticket: t, student, data });
    });
  });

  rows.sort((a, b) => (b.data.submittedAt || "").localeCompare(a.data.submittedAt || ""));

  if (!rows.length) {
    dashResponses.innerHTML = `<div class="card" style="color:var(--muted);">No submissions match this filter yet.</div>`;
    return;
  }

  dashResponses.innerHTML = rows
    .map(({ ticket, student, data }) => {
      const timeStr = data.submittedAt ? new Date(data.submittedAt).toLocaleString() : "";
      return `
        <div class="response-card">
          <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:0.5rem;">
            <div>
              <strong>${escapeHtml(student)}</strong>
              <span style="color:var(--muted); font-size:0.86rem;"> &bull; ${ticket.id}: ${escapeHtml(ticket.title)}</span>
            </div>
            <div style="font-size:0.8rem; color:var(--muted);">
              <span class="badge badge-accent">${escapeHtml(data.resolutionStatus)}</span>
              <span style="margin-left:0.5rem;">${escapeHtml(timeStr)}</span>
            </div>
          </div>
          <div class="response-grid">
            <div class="response-col"><strong>Internal Technical Notes</strong>\n${escapeHtml(data.internalNotes)}</div>
            <div class="response-col"><strong>Customer-Facing Reply</strong>\n${escapeHtml(data.customerReply)}</div>
          </div>
        </div>`;
    })
    .join("");
}

function renderAll() {
  renderStudentView();
  renderDashboard();
}

// --- Events ---
studentSelect.addEventListener("change", () => {
  currentStudent = studentSelect.value;
  localStorage.setItem("cwp_student_name", currentStudent);
  renderStudentView();
});

toggleDashboardBtn.addEventListener("click", () => {
  if (!instructorUnlocked) {
    const entered = prompt("Enter Instructor PIN:");
    if (entered !== INSTRUCTOR_PIN) {
      if (entered !== null) alert("Incorrect PIN.");
      return;
    }
    instructorUnlocked = true;
  }
  studentView.classList.add("hidden");
  instructorView.classList.remove("hidden");
  renderDashboard();
});

backToStudentBtn.addEventListener("click", () => {
  instructorView.classList.add("hidden");
  studentView.classList.remove("hidden");
});

filterTicket.addEventListener("change", renderDashboard);
filterStudent.addEventListener("change", renderDashboard);

// --- Boot ---
initDropdowns();
initBackend();
