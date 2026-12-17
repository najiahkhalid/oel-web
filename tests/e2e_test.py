"""End-to-end checks for Twofold (Playwright, Chromium).

Setup:  pip install playwright && playwright install chromium
Run:    python -m http.server 8765   (from the repo root, in another terminal)
        python tests/e2e_test.py /tmp/twofold-shots
"""
import sys, json, os
from playwright.sync_api import sync_playwright

URL = "http://localhost:8765/"
shots = sys.argv[1]
os.makedirs(shots, exist_ok=True)
results = []

def check(name, cond, detail=""):
    results.append((name, bool(cond), detail))

with sync_playwright() as p:
    browser = p.chromium.launch()
    ctx = browser.new_context(viewport={"width": 1280, "height": 860}, device_scale_factor=2)
    page = ctx.new_page()
    errors = []
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(str(e)))

    page.goto(URL)
    page.wait_for_selector(".task")
    t = lambda s: page.locator(s).inner_text().strip()

    # --- Calm defaults
    check("starts in calm", page.evaluate("document.documentElement.dataset.mode") == "calm")
    check("2 seed tasks", page.locator(".task").count() == 2)
    check("calm hides level stat", not page.locator(".stat-level").is_visible())
    check("calm shows today stat", page.locator(".stat-progress").is_visible())
    check("calm hides difficulty", not page.locator(".difficulty").is_visible())
    check("calm hides xp chips", not page.locator(".task-meta").first.is_visible())
    check("calm hides edit buttons", not page.locator(".task-btn.edit").first.is_visible())

    page.fill("#taskInput", "Read chapter 4 of the networking book")
    page.press("#taskInput", "Enter")
    page.fill("#taskInput", "Buy groceries")
    page.press("#taskInput", "Enter")
    page.locator(".task-check").nth(1).check()
    page.wait_for_timeout(500)
    check("calm today shows 1/4", t("#todayValue") == "1/4", t("#todayValue"))
    check("calm bar = today ratio", page.get_attribute("#xpBar", "aria-valuenow") == "25", page.get_attribute("#xpBar", "aria-valuenow"))
    check("calm stays silent (no toast)", "is-visible" not in (page.get_attribute("#toast", "class") or ""))
    page.screenshot(path=f"{shots}/calm-desktop.png")

    # --- Switch to Quest
    page.click("#modeToggle")
    page.wait_for_timeout(1000)
    check("quest mode on", page.evaluate("document.documentElement.dataset.mode") == "quest")
    check("quest tagline swaps", t(".tagline") == "Same quests, now with loot.", t(".tagline"))
    check("quest placeholder", "quest" in page.get_attribute("#taskInput", "placeholder"))
    check("toggle aria-checked", page.get_attribute("#modeToggle", "aria-checked") == "true")
    check("quest shows difficulty", page.locator(".difficulty").is_visible())
    check("quest shows badges", page.locator(".badges").is_visible())
    check("xp carried over (25)", t("#xpValue") == "25", t("#xpValue"))

    # Add a hard quest and complete it
    page.locator(".diff-option.diff-hard").click()
    page.fill("#taskInput", "Finish the Lab 14 report")
    page.press("#taskInput", "Enter")
    first = page.locator(".task").first
    check("hard chip shows +50", first.locator(".task-meta").inner_text().strip() == "+50 XP")
    first.locator(".task-check").check()
    page.wait_for_timeout(120)
    check("completion pulse visible", "just-completed" in (page.locator(".task").first.get_attribute("class") or ""))
    check("hard gives 50 -> 75", t("#xpValue") == "75", t("#xpValue"))
    page.wait_for_timeout(200)
    page.screenshot(path=f"{shots}/quest-reward.png")

    # Uncheck reverses exactly
    page.locator(".task").first.locator(".task-check").uncheck()
    check("uncheck takes back 50 -> 25", t("#xpValue") == "25", t("#xpValue"))
    page.locator(".task").first.locator(".task-check").check()

    # Cycle difficulty on an open task
    open_task = page.locator(".task:not(.is-done)").first
    before = open_task.locator(".task-meta").inner_text().strip()
    open_task.locator(".task-meta").click()
    after = page.locator(".task:not(.is-done)").first.locator(".task-meta").inner_text().strip()
    check("chip cycles difficulty", before != after, f"{before} -> {after}")

    # Clear done keeps XP
    xp_before_clear = t("#xpValue")
    page.click("#clearDone")
    page.wait_for_timeout(200)
    check("clear done keeps XP", t("#xpValue") == xp_before_clear, f"{xp_before_clear} -> {t('#xpValue')}")
    check("clear done removes tasks", page.locator(".task.is-done").count() == 0)

    # Complete everything -> perfect day bonus + level up
    xp0 = int(t("#xpValue"))
    while page.locator(".task:not(.is-done) .task-check").count():
        page.locator(".task:not(.is-done) .task-check").first.click()
        page.wait_for_timeout(150)
    page.wait_for_timeout(300)
    state = page.evaluate("JSON.parse(localStorage.getItem('twofold.tasks.v1'))")
    check("perfect day recorded", state["perfectDays"] == 1 and state["streak"] == 1, json.dumps({k: state[k] for k in ("perfectDays", "streak", "bonusXp")}))
    check("bonus 40 applied", state["bonusXp"] == 40)
    check("level >= 2", int(t("#levelValue")) >= 2, t("#levelValue"))
    check("badges earned", page.locator(".badge.is-earned").count() >= 2, str(page.locator(".badge.is-earned").count()))
    page.screenshot(path=f"{shots}/quest-perfect-day.png")

    # Fresh quest board for a nicer screenshot
    page.wait_for_timeout(6000)  # let the toast queue drain
    for text, diff in [("Review pull request from Najiah", "normal"), ("Deploy to GitHub Pages", "hard"), ("Water the plants", "easy")]:
        page.locator(f".diff-option.diff-{diff}").click()
        page.fill("#taskInput", text)
        page.press("#taskInput", "Enter")
    page.wait_for_timeout(600)
    page.screenshot(path=f"{shots}/quest-desktop.png")

    # --- Persistence across reload in quest
    page.reload()
    page.wait_for_selector(".task")
    check("mode persists", page.evaluate("document.documentElement.dataset.mode") == "quest")
    check("theme-color set on boot", page.get_attribute('meta[name="theme-color"]', "content") == "#0b0a1a")

    # --- Streak decay
    page.evaluate("""() => { const s = JSON.parse(localStorage.getItem('twofold.tasks.v1'));
        s.streak = 5; s.lastPerfectDate = '2026-01-01'; localStorage.setItem('twofold.tasks.v1', JSON.stringify(s)); }""")
    page.reload(); page.wait_for_selector(".task")
    check("stale streak resets to 0", t("#streakValue").startswith("0"), t("#streakValue"))

    # --- Legacy save migration (no earnedXp / difficulty)
    page.evaluate("""() => localStorage.setItem('twofold.tasks.v1', JSON.stringify({tasks:[{id:'a',text:'old',done:false}], completedTotal:3, bonusXp:0, streak:0, perfectDays:0}))""")
    page.reload(); page.wait_for_selector(".task")
    check("legacy XP migrates (75)", t("#xpValue") == "75", t("#xpValue"))
    check("legacy task gets normal difficulty", page.locator(".task-meta").first.inner_text().strip() == "+25 XP")

    # --- Edit flow
    page.locator(".task-btn.edit").first.click()
    page.fill(".task-edit", "old, renamed")
    page.press(".task-edit", "Enter")
    check("inline edit saves", page.locator(".task-text").first.inner_text().strip() == "old, renamed")

    # --- Mobile screenshots
    m = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=3, has_touch=True, is_mobile=True)
    mp = m.new_page()
    mp.on("pageerror", lambda e: errors.append(str(e)))
    mp.goto(URL); mp.wait_for_selector(".task")
    for text in ["Call the bank", "Submit OEL zip on LMS"]:
        mp.fill("#taskInput", text); mp.press("#taskInput", "Enter")
    mp.locator(".task-check").nth(2).check()
    mp.wait_for_timeout(500)
    check("mobile calm delete visible", float(mp.locator(".task-btn.delete").first.evaluate("e => getComputedStyle(e).opacity")) > 0.3)
    check("no horizontal overflow (calm)", mp.evaluate("document.documentElement.scrollWidth <= innerWidth"))
    mp.screenshot(path=f"{shots}/calm-mobile.png")
    mp.click("#modeToggle"); mp.wait_for_timeout(1200)
    check("no horizontal overflow (quest)", mp.evaluate("document.documentElement.scrollWidth <= innerWidth"))
    mp.wait_for_timeout(2500)
    mp.screenshot(path=f"{shots}/quest-mobile.png")

    check("zero console errors", not errors, "; ".join(errors))
    browser.close()

for name, ok, detail in results:
    print(("PASS " if ok else "FAIL ") + name + (f"  [{detail}]" if detail and not ok else ""))
print(f"\n{sum(ok for _, ok, _ in results)}/{len(results)} passed")
