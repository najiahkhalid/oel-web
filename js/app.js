/* Twofold — dual-mode task list
   Plain JavaScript, no dependencies. All state persists in localStorage. */
(() => {
  "use strict";

  const STORAGE_KEY = "twofold.tasks.v1";
  const MODE_KEY = "twofold.mode.v1";
  const XP_PER_TASK = 25;
  const XP_PER_LEVEL = 100;
  const DAILY_BONUS = 40;

  const BADGES = [
    { id: "first", icon: "🌱", label: "First step", test: (s) => s.completedTotal >= 1 },
    { id: "five", icon: "⚡", label: "Momentum ×5", test: (s) => s.completedTotal >= 5 },
    { id: "ten", icon: "🔥", label: "Unstoppable ×10", test: (s) => s.completedTotal >= 10 },
    { id: "day", icon: "🏆", label: "Perfect day", test: (s) => s.perfectDays >= 1 },
    { id: "streak", icon: "🗓️", label: "3-day streak", test: (s) => s.streak >= 3 },
  ];

  const state = {
    tasks: [],
    filter: "all",
    completedTotal: 0, // number of task completions (drives XP)
    bonusXp: 0,        // extra XP from perfect days
    streak: 0,
    lastPerfectDate: null,
    perfectDays: 0,
  };

  /* ---------- DOM refs ---------- */
  const $ = (sel) => document.querySelector(sel);
  const html = document.documentElement;
  const modeToggle = $("#modeToggle");
  const form = $("#taskForm");
  const input = $("#taskInput");
  const list = $("#taskList");
  const emptyState = $("#emptyState");
  const emptyTitle = $("#emptyTitle");
  const emptyText = $("#emptyText");
  const filters = Array.from(document.querySelectorAll(".filter"));
  const clearDoneBtn = $("#clearDone");
  const resetBtn = $("#resetBtn");
  const toastEl = $("#toast");
  const levelValue = $("#levelValue");
  const xpValue = $("#xpValue");
  const streakValue = $("#streakValue");
  const todayValue = $("#todayValue");
  const xpBar = $("#xpBar");
  const xpFill = $("#xpFill");
  const badgesEl = $("#badges");
  const hudHint = $("#hudHint");
  const confettiCanvas = $("#confetti");

  /* ---------- Helpers ---------- */
  const todayKey = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };

  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : `t-${Date.now()}-${Math.random().toString(36).slice(2)}`);

  const escapeHtml = (s) =>
    s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

  /* ---------- Persistence ---------- */
  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        state.tasks = Array.isArray(saved.tasks) ? saved.tasks.filter((t) => t && typeof t.text === "string") : [];
        state.completedTotal = Number(saved.completedTotal) || 0;
        state.bonusXp = Number(saved.bonusXp) || 0;
        state.streak = Number(saved.streak) || 0;
        state.lastPerfectDate = saved.lastPerfectDate || null;
        state.perfectDays = Number(saved.perfectDays) || 0;
      }
      const savedMode = localStorage.getItem(MODE_KEY);
      if (savedMode === "quest" || savedMode === "calm") {
        html.dataset.mode = savedMode;
      }
    } catch {
      /* Corrupt storage — start fresh rather than crash. */
    }
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        tasks: state.tasks,
        completedTotal: state.completedTotal,
        bonusXp: state.bonusXp,
        streak: state.streak,
        lastPerfectDate: state.lastPerfectDate,
        perfectDays: state.perfectDays,
      }));
    } catch {
      /* Storage full or blocked — app still works for this session. */
    }
  }

  /* ---------- Derived progress ---------- */
  function computeProgress() {
    const total = state.tasks.length;
    const done = state.tasks.filter((t) => t.done).length;
    const xp = state.completedTotal * XP_PER_TASK + state.bonusXp;
    const level = Math.floor(xp / XP_PER_LEVEL) + 1;
    const levelXp = xp % XP_PER_LEVEL;
    const allDoneToday = total > 0 && done === total;
    const summary = {
      total, done, xp, level, levelXp,
      completedTotal: state.completedTotal,
      streak: state.streak,
      perfectDays: state.perfectDays,
      allDoneToday,
    };
    return summary;
  }

  /* ---------- Render ---------- */
  function render() {
    const prog = computeProgress();

    // HUD
    levelValue.textContent = prog.level;
    xpValue.textContent = prog.xp;
    streakValue.innerHTML = `${prog.streak}<span class="unit">d</span>`;
    todayValue.textContent = `${prog.done}/${prog.total}`;
    xpFill.style.width = `${prog.levelXp}%`;
    xpBar.setAttribute("aria-valuenow", String(prog.levelXp));

    const earnedCount = BADGES.filter((b) => b.test(prog)).length;
    if (html.dataset.mode === "quest") {
      hudHint.textContent = prog.allDoneToday
        ? "Perfect day! Every quest cleared. Come back tomorrow to keep the streak alive."
        : prog.total === 0
          ? "Add a quest to begin. Each one grants 25 XP."
          : `${prog.total - prog.done} quest${prog.total - prog.done === 1 ? "" : "s"} left today · ${XP_PER_LEVEL - prog.levelXp} XP to level ${prog.level + 1}.`;
    }

    badgesEl.innerHTML = BADGES.map((b) => {
      const earned = b.test(prog);
      return `<span class="badge ${earned ? "is-earned" : ""}" title="${earned ? "Earned" : "Locked"}">
        <span class="badge-icon" aria-hidden="true">${b.icon}</span>${escapeHtml(b.label)}
      </span>`;
    }).join("");

    // Counts
    $("#countAll").textContent = prog.total;
    $("#countActive").textContent = prog.total - prog.done;
    $("#countDone").textContent = prog.done;
    clearDoneBtn.disabled = prog.done === 0;

    // Filters
    for (const f of filters) {
      const active = f.dataset.filter === state.filter;
      f.classList.toggle("is-active", active);
      f.setAttribute("aria-selected", String(active));
    }

    // List
    const visible = state.tasks.filter((t) => {
      if (state.filter === "active") return !t.done;
      if (state.filter === "done") return t.done;
      return true;
    });

    list.innerHTML = visible.map((t) => {
      const id = escapeHtml(t.id);
      return `<li class="task ${t.done ? "is-done" : ""}" data-id="${id}">
        <input class="task-check" type="checkbox" ${t.done ? "checked" : ""} aria-label="Mark '${escapeHtml(t.text)}' as ${t.done ? "not done" : "done"}" />
        <span class="task-text">${escapeHtml(t.text)}</span>
        <span class="task-meta" title="Reward on completion">+${XP_PER_TASK} XP</span>
        <div class="task-actions">
          <button class="task-btn edit" type="button" aria-label="Edit task" title="Edit">✎</button>
          <button class="task-btn delete" type="button" aria-label="Delete task" title="Delete">✕</button>
        </div>
      </li>`;
    }).join("");

    // Empty state
    if (visible.length === 0) {
      emptyState.hidden = false;
      if (prog.total === 0) {
        emptyTitle.textContent = html.dataset.mode === "quest" ? "Your quest log is empty." : "Nothing here yet.";
        emptyText.textContent = html.dataset.mode === "quest"
          ? "Add your first quest above — every epic starts with one small step."
          : "Add your first task above — one small thing is enough.";
      } else if (state.filter === "active") {
        emptyTitle.textContent = "All caught up.";
        emptyText.textContent = "No active tasks left. Enjoy the quiet.";
      } else {
        emptyTitle.textContent = "Nothing completed yet.";
        emptyText.textContent = "Tick off a task and it will show up here.";
      }
    } else {
      emptyState.hidden = true;
    }

    save();
  }

  /* ---------- Toast ---------- */
  let toastTimer = null;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 2200);
  }

  /* ---------- Confetti (quest mode only, respects reduced motion) ---------- */
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  function burstConfetti(count = 28) {
    if (html.dataset.mode !== "quest" || reducedMotion.matches) return;
    const ctx = confettiCanvas.getContext("2d");
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const w = window.innerWidth;
    const h = window.innerHeight;
    confettiCanvas.width = w * dpr;
    confettiCanvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const colors = ["#ff4fd8", "#7c5cff", "#35e0c8", "#ffd166", "#ff6b81"];
    const originX = w / 2;
    const originY = h * 0.32;
    const parts = Array.from({ length: count }, () => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 4 + Math.random() * 7;
      return {
        x: originX, y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3,
        size: 4 + Math.random() * 6,
        color: colors[(Math.random() * colors.length) | 0],
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.3,
        life: 1,
      };
    });

    let raf = null;
    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      let alive = false;
      for (const p of parts) {
        if (p.life <= 0) continue;
        alive = true;
        p.vy += 0.22;
        p.vx *= 0.985;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        p.life -= 0.016;
        ctx.save();
        ctx.globalAlpha = clamp(p.life, 0, 1);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        ctx.restore();
      }
      if (alive) raf = requestAnimationFrame(tick);
      else { ctx.clearRect(0, 0, w, h); raf = null; }
    };
    if (!raf) raf = requestAnimationFrame(tick);
  }

  /* ---------- Actions ---------- */
  function addTask(text) {
    const clean = text.trim().slice(0, 120);
    if (!clean) return;
    const task = { id: uid(), text: clean, done: false, created: Date.now() };
    state.tasks.unshift(task);
    if (state.filter === "done") state.filter = "all";
    render();
    const li = list.querySelector(`[data-id="${CSS.escape(task.id)}"]`);
    if (li) li.classList.add("is-new");
    input.value = "";
    input.focus();
  }

  function toggleTask(id, checkboxEl, liEl) {
    const task = state.tasks.find((t) => t.id === id);
    if (!task) return;
    task.done = !task.done;

    if (task.done) {
      state.completedTotal += 1;
      if (html.dataset.mode === "quest") {
        liEl?.classList.add("just-completed");
        burstConfetti();
      }
    } else {
      state.completedTotal = Math.max(0, state.completedTotal - 1);
    }

    // Perfect-day + streak bookkeeping (only when the whole list is checked)
    const total = state.tasks.length;
    const done = state.tasks.filter((t) => t.done).length;
    const today = todayKey();
    if (total > 0 && done === total) {
      if (state.lastPerfectDate !== today) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yKey = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, "0")}-${String(yesterday.getDate()).padStart(2, "0")}`;
        state.streak = state.lastPerfectDate === yKey ? state.streak + 1 : 1;
        state.lastPerfectDate = today;
        state.perfectDays += 1;
        state.bonusXp += DAILY_BONUS;
        if (html.dataset.mode === "quest") {
          burstConfetti(60);
          toast(`🏆 Perfect day! +${DAILY_BONUS} bonus XP · Streak ${state.streak}d`);
        }
      }
    }

    render();
    if (task.done && html.dataset.mode === "quest") {
      toast(`+${XP_PER_TASK} XP`);
    }
  }

  function deleteTask(id) {
    const task = state.tasks.find((t) => t.id === id);
    if (!task) return;
    if (task.done) state.completedTotal = Math.max(0, state.completedTotal - 1);
    state.tasks = state.tasks.filter((t) => t.id !== id);
    render();
  }

  function editTask(id) {
    const task = state.tasks.find((t) => t.id === id);
    if (!task) return;
    const li = list.querySelector(`[data-id="${CSS.escape(id)}"]`);
    if (!li) return;
    const textEl = li.querySelector(".task-text");
    const original = task.text;
    const editor = document.createElement("input");
    editor.type = "text";
    editor.className = "task-edit";
    editor.value = original;
    editor.maxLength = 120;
    editor.setAttribute("aria-label", "Edit task text");
    Object.assign(editor.style, {
      flex: "1", minWidth: "0", padding: "6px 10px", borderRadius: "9px",
      border: "1px solid var(--accent)", background: "var(--surface)", color: "var(--text)",
      font: "inherit", fontSize: ".95rem", outline: "none",
    });
    textEl.replaceWith(editor);
    editor.focus();
    editor.select();

    let finished = false;
    const commit = (keep) => {
      if (finished) return;
      finished = true;
      const next = editor.value.trim().slice(0, 120);
      if (keep && next) task.text = next;
      render();
      if (keep && next && next !== original) toast("Task updated");
    };
    editor.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { e.preventDefault(); commit(true); }
      else if (e.key === "Escape") { e.preventDefault(); commit(false); }
    });
    editor.addEventListener("blur", () => commit(true));
  }

  /* ---------- Mode ---------- */
  function setMode(mode, announce = false) {
    const next = mode === "quest" ? "quest" : "calm";
    html.dataset.mode = next;
    modeToggle.setAttribute("aria-checked", String(next === "quest"));
    document.querySelector('meta[name="theme-color"]').setAttribute("content", next === "quest" ? "#0b0a1a" : "#f7f7f5");
    try { localStorage.setItem(MODE_KEY, next); } catch { /* ignore */ }
    render();
    if (announce) {
      toast(next === "quest" ? "Quest mode — turn tasks into XP." : "Calm mode — keep it simple.");
    }
  }

  /* ---------- Events ---------- */
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    addTask(input.value);
  });

  modeToggle.addEventListener("click", () => {
    setMode(html.dataset.mode === "quest" ? "calm" : "quest", true);
  });

  filters.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.filter = btn.dataset.filter;
      render();
    });
  });

  clearDoneBtn.addEventListener("click", () => {
    const doneCount = state.tasks.filter((t) => t.done).length;
    if (doneCount === 0) return;
    state.tasks = state.tasks.filter((t) => !t.done);
    state.completedTotal = Math.max(0, state.completedTotal - doneCount);
    render();
    toast(`${doneCount} completed task${doneCount === 1 ? "" : "s"} cleared`);
  });

  resetBtn.addEventListener("click", () => {
    if (state.tasks.length === 0 && state.completedTotal === 0) return;
    if (!window.confirm("Reset all tasks, XP, badges and streaks? This cannot be undone.")) return;
    state.tasks = [];
    state.completedTotal = 0;
    state.bonusXp = 0;
    state.streak = 0;
    state.lastPerfectDate = null;
    state.perfectDays = 0;
    state.filter = "all";
    render();
    toast("Progress reset");
  });

  list.addEventListener("change", (e) => {
    const check = e.target.closest(".task-check");
    if (!check) return;
    const li = check.closest(".task");
    const id = li.dataset.id;
    toggleTask(id, check, li);
    // Re-render replaces the row; keep keyboard focus on the same task's checkbox.
    const fresh = list.querySelector(`[data-id="${CSS.escape(id)}"] .task-check`);
    if (fresh) fresh.focus({ preventScroll: true });
  });

  list.addEventListener("click", (e) => {
    const btn = e.target.closest(".task-btn");
    if (!btn) return;
    const li = btn.closest(".task");
    if (btn.classList.contains("delete")) deleteTask(li.dataset.id);
    else if (btn.classList.contains("edit")) editTask(li.dataset.id);
  });

  list.addEventListener("dblclick", (e) => {
    const text = e.target.closest(".task-text");
    if (!text) return;
    editTask(text.closest(".task").dataset.id);
  });

  // Keyboard shortcut: Ctrl/Cmd + K jumps to the new-task input.
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      input.focus();
      input.select();
    }
  });

  /* ---------- Boot ---------- */
  load();
  modeToggle.setAttribute("aria-checked", String(html.dataset.mode === "quest"));
  render();

  // Seed a couple of friendly example tasks on very first visit.
  if (state.tasks.length === 0 && state.completedTotal === 0) {
    state.tasks = [
      { id: uid(), text: "Try switching between Calm and Quest mode", done: false, created: Date.now() },
      { id: uid(), text: "Add your first task", done: false, created: Date.now() - 1 },
    ];
    render();
  }
})();
