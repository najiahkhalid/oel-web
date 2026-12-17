/* Twofold — dual-mode task list
   Plain JavaScript, no dependencies. All state persists in localStorage. */
(() => {
  "use strict";

  const STORAGE_KEY = "twofold.tasks.v1";
  const MODE_KEY = "twofold.mode.v1";
  const XP_PER_LEVEL = 100;
  const DAILY_BONUS = 40;

  // Quest difficulty sets the XP a task is worth. Calm mode never shows it;
  // tasks added there are simply "normal".
  const DIFFICULTY = {
    easy: { label: "Easy", xp: 10 },
    normal: { label: "Normal", xp: 25 },
    hard: { label: "Hard", xp: 50 },
  };
  const DIFF_ORDER = ["easy", "normal", "hard"];

  const BADGES = [
    { id: "first", icon: "🌱", label: "First step", test: (s) => s.completedTotal >= 1 },
    { id: "five", icon: "⚡", label: "Momentum ×5", test: (s) => s.completedTotal >= 5 },
    { id: "ten", icon: "🔥", label: "Unstoppable ×10", test: (s) => s.completedTotal >= 10 },
    { id: "hard", icon: "💎", label: "Boss slayer", test: (s) => s.hardTotal >= 3 },
    { id: "day", icon: "🏆", label: "Perfect day", test: (s) => s.perfectDays >= 1 },
    { id: "streak", icon: "🗓️", label: "3-day streak", test: (s) => s.streak >= 3 },
  ];

  const state = {
    tasks: [],
    filter: "all",
    completedTotal: 0, // lifetime completions (drives badges)
    hardTotal: 0,      // lifetime "hard" completions
    earnedXp: 0,       // XP banked from completed tasks (kept when tasks are cleared)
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
  const diffInputs = Array.from(document.querySelectorAll('input[name="difficulty"]'));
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
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const tagline = $(".tagline");

  /* ---------- Helpers ---------- */
  const dateKey = (d) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const todayKey = () => dateKey(new Date());
  const yesterdayKey = () => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return dateKey(d);
  };

  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : `t-${Date.now()}-${Math.random().toString(36).slice(2)}`);

  const escapeHtml = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

  const isQuest = () => html.dataset.mode === "quest";
  const taskXp = (t) => (DIFFICULTY[t.difficulty] || DIFFICULTY.normal).xp;
  const findLi = (id) => list.querySelector(`[data-id="${CSS.escape(id)}"]`);

  /* ---------- Persistence ---------- */
  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        state.tasks = Array.isArray(saved.tasks)
          ? saved.tasks
            .filter((t) => t && typeof t.text === "string")
            .map((t) => ({ ...t, difficulty: DIFFICULTY[t.difficulty] ? t.difficulty : "normal" }))
          : [];
        state.completedTotal = Number(saved.completedTotal) || 0;
        state.hardTotal = Number(saved.hardTotal) || 0;
        // Older saves had no earnedXp: every completion was worth 25 XP.
        state.earnedXp = saved.earnedXp != null ? Number(saved.earnedXp) || 0 : state.completedTotal * 25;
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
    // A streak only survives if the last perfect day was today or yesterday.
    if (state.lastPerfectDate !== todayKey() && state.lastPerfectDate !== yesterdayKey()) {
      state.streak = 0;
    }
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        tasks: state.tasks,
        completedTotal: state.completedTotal,
        hardTotal: state.hardTotal,
        earnedXp: state.earnedXp,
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
    const xp = Math.max(0, state.earnedXp + state.bonusXp);
    const level = Math.floor(xp / XP_PER_LEVEL) + 1;
    const levelXp = xp % XP_PER_LEVEL;
    return {
      total, done, xp, level, levelXp,
      completedTotal: state.completedTotal,
      hardTotal: state.hardTotal,
      streak: state.streak,
      perfectDays: state.perfectDays,
      allDoneToday: total > 0 && done === total,
    };
  }

  const earnedBadges = (prog) => BADGES.filter((b) => b.test(prog)).map((b) => b.id);

  /* ---------- Render ---------- */
  function render() {
    const prog = computeProgress();
    const quest = isQuest();

    // HUD. Calm shows only today's progress; Quest shows the whole game layer.
    levelValue.textContent = prog.level;
    xpValue.textContent = prog.xp;
    streakValue.innerHTML = `${prog.streak}<span class="unit">d</span>`;
    todayValue.textContent = `${prog.done}/${prog.total}`;
    const barValue = quest ? prog.levelXp : prog.total ? Math.round((prog.done / prog.total) * 100) : 0;
    xpFill.style.width = `${barValue}%`;
    xpBar.setAttribute("aria-valuenow", String(barValue));
    xpBar.setAttribute("aria-label", quest ? "Experience to next level" : "Tasks completed today");

    if (quest) {
      const left = prog.total - prog.done;
      hudHint.textContent = prog.allDoneToday
        ? "Perfect day! Every quest cleared. Come back tomorrow to keep the streak alive."
        : prog.total === 0
          ? "Add a quest to begin. Pick a difficulty: harder quests grant more XP."
          : `${left} quest${left === 1 ? "" : "s"} left today · ${XP_PER_LEVEL - prog.levelXp} XP to level ${prog.level + 1}.`;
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
      const diff = DIFFICULTY[t.difficulty] || DIFFICULTY.normal;
      return `<li class="task ${t.done ? "is-done" : ""}" data-id="${id}">
        <input class="task-check" type="checkbox" ${t.done ? "checked" : ""} aria-label="Mark '${escapeHtml(t.text)}' as ${t.done ? "not done" : "done"}" />
        <span class="task-text">${escapeHtml(t.text)}</span>
        <button class="task-meta diff-${escapeHtml(t.difficulty)}" type="button" ${t.done ? "disabled" : ""}
          title="${diff.label} quest${t.done ? "" : " · click to change difficulty"}"
          aria-label="${diff.label} difficulty, ${diff.xp} XP${t.done ? "" : ". Change difficulty"}">+${diff.xp} XP</button>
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
        emptyTitle.textContent = quest ? "Your quest log is empty." : "Nothing here yet.";
        emptyText.textContent = quest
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

  /* ---------- Toast (queued so rewards never overwrite each other) ---------- */
  const toastQueue = [];
  let toastBusy = false;
  function toast(msg) {
    toastQueue.push(msg);
    if (!toastBusy) nextToast();
  }
  function nextToast() {
    const msg = toastQueue.shift();
    if (!msg) { toastBusy = false; return; }
    toastBusy = true;
    toastEl.textContent = msg;
    toastEl.classList.add("is-visible");
    // Shorter dwell when more messages are waiting.
    const dwell = toastQueue.length ? 1300 : 2000;
    setTimeout(() => {
      toastEl.classList.remove("is-visible");
      setTimeout(nextToast, 280);
    }, dwell);
  }

  /* ---------- Confetti (quest mode only, respects reduced motion) ---------- */
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let confettiParts = [];
  let confettiRaf = null;
  function burstConfetti(count = 28, origin) {
    if (!isQuest() || reducedMotion.matches) return;
    const ctx = confettiCanvas.getContext("2d");
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (confettiCanvas.width !== w * dpr || confettiCanvas.height !== h * dpr) {
      confettiCanvas.width = w * dpr;
      confettiCanvas.height = h * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const colors = ["#ff4fd8", "#7c5cff", "#35e0c8", "#ffd166", "#ff6b81"];
    const originX = origin ? origin.x : w / 2;
    const originY = origin ? origin.y : h * 0.32;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 4 + Math.random() * 7;
      confettiParts.push({
        x: originX, y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3,
        size: 4 + Math.random() * 6,
        color: colors[(Math.random() * colors.length) | 0],
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.3,
        life: 1,
      });
    }

    // One shared animation loop, so overlapping bursts don't fight over the canvas.
    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      confettiParts = confettiParts.filter((p) => p.life > 0);
      for (const p of confettiParts) {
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
      confettiRaf = confettiParts.length ? requestAnimationFrame(tick) : null;
    };
    if (!confettiRaf) confettiRaf = requestAnimationFrame(tick);
  }

  /* ---------- Actions ---------- */
  function selectedDifficulty() {
    if (!isQuest()) return "normal";
    const picked = diffInputs.find((r) => r.checked);
    return picked && DIFFICULTY[picked.value] ? picked.value : "normal";
  }

  function addTask(text) {
    const clean = text.trim().slice(0, 120);
    if (!clean) return;
    const task = { id: uid(), text: clean, done: false, difficulty: selectedDifficulty(), created: Date.now() };
    state.tasks.unshift(task);
    if (state.filter === "done") state.filter = "all";
    render();
    findLi(task.id)?.classList.add("is-new");
    input.value = "";
    input.focus();
  }

  function toggleTask(id) {
    const task = state.tasks.find((t) => t.id === id);
    if (!task) return;
    const before = computeProgress();
    const badgesBefore = earnedBadges(before);
    const messages = [];
    let celebrate = 0;

    task.done = !task.done;
    const xp = taskXp(task);

    if (task.done) {
      state.completedTotal += 1;
      if (task.difficulty === "hard") state.hardTotal += 1;
      state.earnedXp += xp;
      messages.push(`+${xp} XP`);
      celebrate = 28;
    } else {
      // Unticking takes back exactly what ticking gave.
      state.completedTotal = Math.max(0, state.completedTotal - 1);
      if (task.difficulty === "hard") state.hardTotal = Math.max(0, state.hardTotal - 1);
      state.earnedXp = Math.max(0, state.earnedXp - xp);
    }

    // Perfect-day + streak bookkeeping (only when the whole list is checked)
    const total = state.tasks.length;
    const done = state.tasks.filter((t) => t.done).length;
    const today = todayKey();
    if (total > 0 && done === total && state.lastPerfectDate !== today) {
      state.streak = state.lastPerfectDate === yesterdayKey() ? state.streak + 1 : 1;
      state.lastPerfectDate = today;
      state.perfectDays += 1;
      state.bonusXp += DAILY_BONUS;
      messages.push(`🏆 Perfect day! +${DAILY_BONUS} bonus XP · Streak ${state.streak}d`);
      celebrate = 60;
    }

    const after = computeProgress();
    if (after.level > before.level) {
      messages.push(`⭐ Level up! You reached level ${after.level}`);
      celebrate = 90;
    }
    for (const b of BADGES) {
      if (!badgesBefore.includes(b.id) && b.test(after)) messages.push(`${b.icon} Badge unlocked: ${b.label}`);
    }

    render();

    // Rewards are tracked in both modes, but only Quest makes noise about them.
    if (isQuest() && task.done) {
      const li = findLi(id);
      li?.classList.add("just-completed");
      const r = li?.getBoundingClientRect();
      burstConfetti(celebrate, celebrate >= 60 || !r ? null : { x: r.left + 24, y: r.top + r.height / 2 });
      messages.forEach(toast);
    }
  }

  function cycleDifficulty(id) {
    const task = state.tasks.find((t) => t.id === id);
    if (!task || task.done || !isQuest()) return;
    const next = DIFF_ORDER[(DIFF_ORDER.indexOf(task.difficulty) + 1) % DIFF_ORDER.length];
    task.difficulty = next;
    render();
    findLi(id)?.querySelector(".task-meta")?.focus({ preventScroll: true });
  }

  function deleteTask(id) {
    // XP from a finished task is already banked, so deleting it keeps the reward.
    state.tasks = state.tasks.filter((t) => t.id !== id);
    render();
  }

  function editTask(id) {
    const task = state.tasks.find((t) => t.id === id);
    if (!task) return;
    const li = findLi(id);
    if (!li) return;
    const textEl = li.querySelector(".task-text");
    const original = task.text;
    const editor = document.createElement("input");
    editor.type = "text";
    editor.className = "task-edit";
    editor.value = original;
    editor.maxLength = 120;
    editor.setAttribute("aria-label", "Edit task text");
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
  function applyMode(mode) {
    const next = mode === "quest" ? "quest" : "calm";
    html.dataset.mode = next;
    modeToggle.setAttribute("aria-checked", String(next === "quest"));
    syncModeChrome();
    try { localStorage.setItem(MODE_KEY, next); } catch { /* ignore */ }
    render();
  }

  // Small copy and colour details that change with the mode.
  function syncModeChrome() {
    const quest = isQuest();
    themeMeta.setAttribute("content", quest ? "#0b0a1a" : "#f7f7f5");
    tagline.textContent = quest ? tagline.dataset.vibrant : tagline.dataset.calm;
    input.placeholder = quest ? "Add a quest and press Enter…" : "Add a task and press Enter…";
  }

  // Switching modes "paints" the new world outward from the toggle, using the
  // View Transitions API where supported. Older browsers just cross-fade via CSS.
  function switchMode() {
    const next = isQuest() ? "calm" : "quest";
    const announce = () =>
      toast(next === "quest" ? "Quest mode — turn tasks into XP." : "Calm mode — keep it simple.");

    if (!document.startViewTransition || reducedMotion.matches) {
      applyMode(next);
      announce();
      return;
    }
    const r = modeToggle.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    html.style.setProperty("--vt-x", `${x}px`);
    html.style.setProperty("--vt-y", `${y}px`);
    html.style.setProperty("--vt-r", `${radius}px`);
    html.classList.add("is-switching");
    const transition = document.startViewTransition(() => applyMode(next));
    transition.finished.finally(() => {
      html.classList.remove("is-switching");
      announce();
    });
  }

  /* ---------- Events ---------- */
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    addTask(input.value);
  });

  modeToggle.addEventListener("click", switchMode);

  filters.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.filter = btn.dataset.filter;
      render();
    });
  });

  clearDoneBtn.addEventListener("click", () => {
    const doneCount = state.tasks.filter((t) => t.done).length;
    if (doneCount === 0) return;
    // Clearing tidies the list; earned XP and badges are kept.
    state.tasks = state.tasks.filter((t) => !t.done);
    render();
    toast(`${doneCount} completed task${doneCount === 1 ? "" : "s"} cleared`);
  });

  resetBtn.addEventListener("click", () => {
    if (state.tasks.length === 0 && state.earnedXp === 0 && state.bonusXp === 0) return;
    if (!window.confirm("Reset all tasks, XP, badges and streaks? This cannot be undone.")) return;
    Object.assign(state, {
      tasks: [], filter: "all", completedTotal: 0, hardTotal: 0, earnedXp: 0,
      bonusXp: 0, streak: 0, lastPerfectDate: null, perfectDays: 0,
    });
    render();
    toast("Progress reset");
  });

  list.addEventListener("change", (e) => {
    const check = e.target.closest(".task-check");
    if (!check) return;
    const id = check.closest(".task").dataset.id;
    toggleTask(id);
    // Re-render replaces the row; keep keyboard focus on the same task's checkbox.
    findLi(id)?.querySelector(".task-check")?.focus({ preventScroll: true });
  });

  list.addEventListener("click", (e) => {
    const btn = e.target.closest(".task-btn, .task-meta");
    if (!btn) return;
    const id = btn.closest(".task").dataset.id;
    if (btn.classList.contains("task-meta")) cycleDifficulty(id);
    else if (btn.classList.contains("delete")) deleteTask(id);
    else if (btn.classList.contains("edit")) editTask(id);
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
  modeToggle.setAttribute("aria-checked", String(isQuest()));
  syncModeChrome();

  // Seed a couple of friendly example tasks on very first visit.
  if (state.tasks.length === 0 && state.completedTotal === 0 && state.earnedXp === 0) {
    state.tasks = [
      { id: uid(), text: "Try switching between Calm and Quest mode", done: false, difficulty: "easy", created: Date.now() },
      { id: uid(), text: "Add your first task", done: false, difficulty: "normal", created: Date.now() - 1 },
    ];
  }
  list.classList.add("is-booting");
  render();
  setTimeout(() => list.classList.remove("is-booting"), 400);
})();
