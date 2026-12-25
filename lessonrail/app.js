const STORAGE_KEY = "lessonrail.v1";
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const state = {
  studioName: "My studio",
  selectedDate: todayISO(),
  tab: "today",
  students: [],
  lessons: [],
};

function todayISO() {
  return toISO(new Date());
}

function toISO(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function parseISO(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function uid(prefix) {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

function weekdayOf(iso) {
  return parseISO(iso).getDay();
}

function startOfWeek(iso) {
  const date = parseISO(iso);
  const day = date.getDay();
  date.setDate(date.getDate() - day);
  return date;
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      seedSample();
      save();
      return;
    }
    const data = JSON.parse(raw);
    state.studioName = data.studioName || "My studio";
    state.students = Array.isArray(data.students) ? data.students : [];
    state.lessons = Array.isArray(data.lessons) ? data.lessons : [];
    state.selectedDate = data.selectedDate || todayISO();
  } catch (err) {
    seedSample();
    save();
  }
}

function save() {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      studioName: state.studioName,
      students: state.students,
      lessons: state.lessons,
      selectedDate: state.selectedDate,
    })
  );
}

function seedSample() {
  const today = new Date();
  const todayWd = today.getDay();
  const tomorrowWd = (todayWd + 1) % 7;
  const laterWd = (todayWd + 2) % 7;
  state.studioName = "North Room Piano";
  state.selectedDate = todayISO();
  state.students = [
    { id: "s1", name: "Maya Chen", instrument: "Piano", weekday: todayWd, time: "15:30", duration: 45, makeupOwed: 0, unpaid: false, lastNote: "Hands together on Minuet in G, bars 1–8. Watch the left-hand jump." },
    { id: "s2", name: "Owen Patel", instrument: "Piano", weekday: todayWd, time: "16:30", duration: 30, makeupOwed: 1, unpaid: false, lastNote: "Cancelled last week with notice. Makeup owed. Start with C major scale, both hands." },
    { id: "s3", name: "Lila Brooks", instrument: "Voice", weekday: todayWd, time: "17:15", duration: 45, makeupOwed: 0, unpaid: true, lastNote: "Breath before the chorus of the folk song. December fee still open." },
    { id: "s4", name: "Jonah Ruiz", instrument: "Guitar", weekday: todayWd, time: "18:15", duration: 30, makeupOwed: 0, unpaid: false, lastNote: "G to C change is cleaner. Add D this week, slow tempo." },
    { id: "s5", name: "Ava Nguyen", instrument: "Piano", weekday: tomorrowWd, time: "16:00", duration: 45, makeupOwed: 0, unpaid: false, lastNote: "Pedal on the hymn, lift at the commas." },
    { id: "s6", name: "Sam Ortiz", instrument: "Piano", weekday: laterWd, time: "15:00", duration: 30, makeupOwed: 1, unpaid: true, lastNote: "Missed two weeks ago. Makeup still open. Review last assignment." },
  ];
  state.lessons = [];
  ensureDay(todayISO());
}

function studentById(id) {
  return state.students.find((s) => s.id === id);
}

function lessonsOn(date) {
  ensureDay(date);
  return state.lessons
    .filter((l) => l.date === date)
    .sort((a, b) => a.time.localeCompare(b.time));
}

function ensureDay(date) {
  const wd = weekdayOf(date);
  state.students.forEach((student) => {
    if (student.weekday !== wd) return;
    const exists = state.lessons.some((l) => l.date === date && l.studentId === student.id);
    if (!exists) {
      state.lessons.push({
        id: uid("l"),
        studentId: student.id,
        date,
        time: student.time,
        duration: student.duration,
        status: "scheduled",
        note: "",
      });
    }
  });
}

function formatTime(hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h >= 12 ? "pm" : "am";
  const hour = ((h + 11) % 12) + 1;
  return `${hour}:${String(m).padStart(2, "0")} ${suffix}`;
}

function nowMinutes() {
  const n = new Date();
  return n.getHours() * 60 + n.getMinutes();
}

function timeMinutes(hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

function statusChip(status) {
  if (status === "done") return `<span class="chip chip-done">Done</span>`;
  if (status === "cancelled") return `<span class="chip chip-cancel">Cancelled</span>`;
  if (status === "noshow") return `<span class="chip chip-noshow">No-show</span>`;
  return `<span class="chip">Scheduled</span>`;
}

function renderHeader() {
  document.getElementById("studio-title").textContent = state.studioName;
  const date = parseISO(state.selectedDate);
  document.getElementById("studio-line").textContent =
    `${DAYS[date.getDay()]} ${date.toLocaleDateString(undefined, { month: "short", day: "numeric" })} · last notes, makeups, unpaid`;
}

function renderTabs() {
  document.querySelectorAll(".tab").forEach((tab) => {
    tab.classList.toggle("is-on", tab.dataset.tab === state.tab);
  });
  document.getElementById("view-today").classList.toggle("hidden", state.tab !== "today");
  document.getElementById("view-roster").classList.toggle("hidden", state.tab !== "roster");
}

function renderWeek() {
  const start = startOfWeek(state.selectedDate);
  const strip = document.getElementById("week-strip");
  strip.innerHTML = "";
  for (let i = 0; i < 7; i += 1) {
    const date = new Date(start);
    date.setDate(start.getDate() + i);
    const iso = toISO(date);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "day-pill" + (iso === state.selectedDate ? " is-on" : "");
    btn.innerHTML = `<span class="dow">${DAYS[date.getDay()]}</span><span class="dom">${date.getDate()}</span>`;
    btn.addEventListener("click", () => {
      state.selectedDate = iso;
      save();
      render();
    });
    strip.appendChild(btn);
  }
}

function renderStats() {
  const lessons = lessonsOn(state.selectedDate);
  const makeups = state.students.filter((s) => s.makeupOwed > 0).length;
  const unpaid = state.students.filter((s) => s.unpaid).length;
  const open = lessons.filter((l) => l.status === "scheduled").length;
  document.getElementById("stats").innerHTML = `
    <div class="stat"><b>${lessons.length}</b><span>On the rail</span></div>
    <div class="stat"><b>${open}</b><span>Still open</span></div>
    <div class="stat"><b>${makeups}</b><span>Makeups owed</span></div>
    <div class="stat"><b>${unpaid}</b><span>Unpaid</span></div>
  `;
}

function renderRail() {
  const rail = document.getElementById("lesson-rail");
  const lessons = lessonsOn(state.selectedDate);
  if (!lessons.length) {
    rail.innerHTML = `<div class="empty">No lessons on this day. Add a student with this weekday, or add a one-off lesson.</div>`;
    return;
  }
  const isToday = state.selectedDate === todayISO();
  const now = nowMinutes();
  rail.innerHTML = "";
  lessons.forEach((lesson) => {
    const student = studentById(lesson.studentId);
    if (!student) return;
    const start = timeMinutes(lesson.time);
    const end = start + Number(lesson.duration || 30);
    const isNow = isToday && now >= start && now < end && lesson.status === "scheduled";
    const card = document.createElement("article");
    card.className = "lesson-card" + (isNow ? " is-now" : "");
    card.innerHTML = `
      <div class="lesson-head">
        <div>
          <div class="time">${formatTime(lesson.time)} · ${lesson.duration} min</div>
          <strong>${escapeHtml(student.name)}</strong>
          <div class="studio-line">${escapeHtml(student.instrument)}</div>
        </div>
        <div class="chips">
          ${statusChip(lesson.status)}
          ${student.makeupOwed ? `<span class="chip chip-makeup">Makeup ${student.makeupOwed}</span>` : ""}
          ${student.unpaid ? `<span class="chip chip-unpaid">Unpaid</span>` : ""}
        </div>
      </div>
      <p class="last-note">${escapeHtml(lesson.note || student.lastNote || "No last-lesson note yet.")}</p>
      <div class="card-actions">
        <button class="btn btn-primary btn-small" data-open="${lesson.id}" type="button">Open lesson</button>
        <button class="btn btn-ghost btn-small" data-done="${lesson.id}" type="button">Mark done</button>
      </div>
    `;
    rail.appendChild(card);
  });
  rail.querySelectorAll("[data-open]").forEach((btn) => {
    btn.addEventListener("click", () => openLesson(btn.dataset.open));
  });
  rail.querySelectorAll("[data-done]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const lesson = state.lessons.find((l) => l.id === btn.dataset.done);
      if (!lesson) return;
      lesson.status = "done";
      save();
      render();
    });
  });
}

function renderRoster() {
  const q = (document.getElementById("roster-search").value || "").trim().toLowerCase();
  const list = document.getElementById("roster-list");
  const students = state.students
    .filter((s) => !q || `${s.name} ${s.instrument}`.toLowerCase().includes(q))
    .sort((a, b) => a.name.localeCompare(b.name));
  if (!students.length) {
    list.innerHTML = `<div class="empty">No students match. Add a student to start the rail.</div>`;
    return;
  }
  list.innerHTML = "";
  students.forEach((student) => {
    const card = document.createElement("article");
    card.className = "student-card";
    card.innerHTML = `
      <div class="student-head">
        <div>
          <strong>${escapeHtml(student.name)}</strong>
          <div class="studio-line">${escapeHtml(student.instrument)} · ${DAYS[student.weekday]} ${formatTime(student.time)} · ${student.duration} min</div>
        </div>
        <div class="chips">
          ${student.makeupOwed ? `<span class="chip chip-makeup">Makeup ${student.makeupOwed}</span>` : ""}
          ${student.unpaid ? `<span class="chip chip-unpaid">Unpaid</span>` : ""}
        </div>
      </div>
      <p class="last-note">${escapeHtml(student.lastNote || "No last-lesson note yet.")}</p>
      <div class="card-actions">
        <button class="btn btn-ghost btn-small" data-edit="${student.id}" type="button">Edit student</button>
      </div>
    `;
    list.appendChild(card);
  });
  list.querySelectorAll("[data-edit]").forEach((btn) => {
    btn.addEventListener("click", () => openStudent(btn.dataset.edit));
  });
}

function escapeHtml(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function openDrawer(title, sub, html, onSubmit) {
  document.getElementById("drawer-title").textContent = title;
  document.getElementById("drawer-sub").textContent = sub;
  const form = document.getElementById("drawer-form");
  form.innerHTML = html;
  form.onsubmit = (event) => {
    event.preventDefault();
    onSubmit(new FormData(form));
    closeDrawer();
    save();
    render();
  };
  document.getElementById("drawer-backdrop").classList.add("is-open");
}

function closeDrawer() {
  document.getElementById("drawer-backdrop").classList.remove("is-open");
}

function openLesson(id) {
  const lesson = state.lessons.find((l) => l.id === id);
  const student = lesson && studentById(lesson.studentId);
  if (!lesson || !student) return;
  openDrawer(
    student.name,
    `${formatTime(lesson.time)} · ${student.instrument}`,
    `
      <p class="last-note"><strong>Last time:</strong> ${escapeHtml(student.lastNote || "No note yet.")}</p>
      <label>Status
        <select name="status">
          <option value="scheduled" ${lesson.status === "scheduled" ? "selected" : ""}>Scheduled</option>
          <option value="done" ${lesson.status === "done" ? "selected" : ""}>Done</option>
          <option value="cancelled" ${lesson.status === "cancelled" ? "selected" : ""}>Cancelled</option>
          <option value="noshow" ${lesson.status === "noshow" ? "selected" : ""}>No-show</option>
        </select>
      </label>
      <label>This lesson’s note
        <textarea name="note" rows="4" placeholder="What to start with next time">${escapeHtml(lesson.note)}</textarea>
      </label>
      <label class="check"><input type="checkbox" name="makeupUsed" /> Used a makeup credit</label>
      <label class="check"><input type="checkbox" name="addMakeup" /> Add a makeup owed</label>
      <label class="check"><input type="checkbox" name="unpaid" ${student.unpaid ? "checked" : ""} /> Unpaid</label>
      <div class="card-actions">
        <button class="btn btn-primary" type="submit">Save lesson</button>
        <button class="btn btn-ghost" type="button" id="close-drawer">Close</button>
      </div>
    `,
    (data) => {
      const prev = lesson.status;
      lesson.status = String(data.get("status"));
      lesson.note = String(data.get("note") || "").trim();
      if (lesson.note) student.lastNote = lesson.note;
      student.unpaid = data.get("unpaid") === "on";
      if (data.get("makeupUsed") === "on" && student.makeupOwed > 0) student.makeupOwed -= 1;
      if (data.get("addMakeup") === "on") student.makeupOwed += 1;
      if (lesson.status === "cancelled" && prev !== "cancelled" && data.get("addMakeup") !== "on") {
        student.makeupOwed += 1;
      }
    }
  );
  document.getElementById("close-drawer").addEventListener("click", closeDrawer);
}

function openStudent(id) {
  const student = id ? studentById(id) : null;
  openDrawer(
    student ? "Edit student" : "Add student",
    "Weekly slot feeds the rail.",
    `
      <label>Name <input name="name" required value="${escapeHtml(student ? student.name : "")}" /></label>
      <label>Instrument <input name="instrument" required value="${escapeHtml(student ? student.instrument : "Piano")}" /></label>
      <div class="form-row">
        <label>Weekday
          <select name="weekday">
            ${DAYS.map((d, i) => `<option value="${i}" ${student && student.weekday === i ? "selected" : ""}>${d}</option>`).join("")}
          </select>
        </label>
        <label>Time <input name="time" type="time" required value="${student ? student.time : "16:00"}" /></label>
      </div>
      <label>Minutes <input name="duration" type="number" min="15" step="15" value="${student ? student.duration : 30}" /></label>
      <label>Last-lesson note <textarea name="lastNote" rows="3">${escapeHtml(student ? student.lastNote : "")}</textarea></label>
      <label class="check"><input type="checkbox" name="unpaid" ${student && student.unpaid ? "checked" : ""} /> Unpaid</label>
      <label>Makeups owed <input name="makeupOwed" type="number" min="0" value="${student ? student.makeupOwed : 0}" /></label>
      <div class="card-actions">
        <button class="btn btn-primary" type="submit">Save student</button>
        ${student ? `<button class="btn btn-danger" type="button" id="delete-student">Remove</button>` : ""}
        <button class="btn btn-ghost" type="button" id="close-drawer">Close</button>
      </div>
    `,
    (data) => {
      const payload = {
        name: String(data.get("name") || "").trim(),
        instrument: String(data.get("instrument") || "").trim(),
        weekday: Number(data.get("weekday")),
        time: String(data.get("time")),
        duration: Number(data.get("duration") || 30),
        lastNote: String(data.get("lastNote") || "").trim(),
        unpaid: data.get("unpaid") === "on",
        makeupOwed: Number(data.get("makeupOwed") || 0),
      };
      if (student) Object.assign(student, payload);
      else state.students.push({ id: uid("s"), ...payload });
    }
  );
  document.getElementById("close-drawer").addEventListener("click", closeDrawer);
  const del = document.getElementById("delete-student");
  if (del && student) {
    del.addEventListener("click", () => {
      state.students = state.students.filter((s) => s.id !== student.id);
      state.lessons = state.lessons.filter((l) => l.studentId !== student.id);
      closeDrawer();
      save();
      render();
    });
  }
}

function openAddLesson() {
  if (!state.students.length) {
    openStudent(null);
    return;
  }
  openDrawer(
    "Add a lesson",
    "One-off slot on the selected day.",
    `
      <label>Student
        <select name="studentId">
          ${state.students.map((s) => `<option value="${s.id}">${escapeHtml(s.name)}</option>`).join("")}
        </select>
      </label>
      <div class="form-row">
        <label>Time <input name="time" type="time" required value="16:00" /></label>
        <label>Minutes <input name="duration" type="number" min="15" step="15" value="30" /></label>
      </div>
      <div class="card-actions">
        <button class="btn btn-primary" type="submit">Add to rail</button>
        <button class="btn btn-ghost" type="button" id="close-drawer">Close</button>
      </div>
    `,
    (data) => {
      state.lessons.push({
        id: uid("l"),
        studentId: String(data.get("studentId")),
        date: state.selectedDate,
        time: String(data.get("time")),
        duration: Number(data.get("duration") || 30),
        status: "scheduled",
        note: "",
      });
    }
  );
  document.getElementById("close-drawer").addEventListener("click", closeDrawer);
}

function render() {
  renderHeader();
  renderTabs();
  renderWeek();
  renderStats();
  renderRail();
  renderRoster();
}

document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    state.tab = tab.dataset.tab;
    render();
  });
});

document.getElementById("roster-search").addEventListener("input", renderRoster);
document.getElementById("add-student").addEventListener("click", () => openStudent(null));
document.getElementById("add-lesson").addEventListener("click", openAddLesson);
document.getElementById("rename-studio").addEventListener("click", () => {
  const name = prompt("Studio name", state.studioName);
  if (name && name.trim()) {
    state.studioName = name.trim();
    save();
    render();
  }
});
document.getElementById("load-sample").addEventListener("click", () => {
  if (confirm("Replace this board with the sample studio?")) {
    seedSample();
    save();
    render();
  }
});
document.getElementById("drawer-backdrop").addEventListener("click", (event) => {
  if (event.target.id === "drawer-backdrop") closeDrawer();
});

load();
render();
