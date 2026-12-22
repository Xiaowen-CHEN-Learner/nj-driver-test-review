"""Names: the start screen, and a separate progress record for each name.

    python3 tests/pages_server.py 8765 &
    python3 tests/users_check.py http://localhost:8765/nj-driver-test-review/ /tmp/shots

Needs Playwright for Python and a Chrome install.
"""
import json
import sys

from playwright.sync_api import sync_playwright

from common import sign_in, state

url = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8765/nj-driver-test-review/"
out = sys.argv[2] if len(sys.argv) > 2 else "/tmp/shots"
errors = []


def watch(page):
    page.on("console", lambda m: errors.append(f"{page.url}: {m.text}") if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(f"{page.url}: uncaught: {e}"))


def names(page):
    """The names offered on the start screen, in the order shown."""
    return page.evaluate("[...document.querySelectorAll('.who-pick-name')].map(e => e.textContent)")


def registry(page):
    return json.loads(page.evaluate("localStorage.getItem('njdt.users')"))


def records(page):
    """Every saved progress record in this browser, by storage key."""
    return page.evaluate("Object.keys(localStorage).filter(k => k.startsWith('njdt.u.')).sort()")


def answer_set(page, wrong=()):
    """Work through the set on screen; the question numbers in `wrong` are answered wrongly."""
    for i in range(10):
        page.wait_for_selector(".opt")
        cur = state(page)["current"]
        q = cur["qs"][cur["i"]]
        right = next(k for k, o in enumerate(q["opts"]) if o["ok"])
        bad = next(k for k, o in enumerate(q["opts"]) if not o["ok"])
        page.keyboard.press(str((bad if i in wrong else right) + 1))
        page.wait_for_selector("#nextbtn")
        page.keyboard.press("Enter")
    page.wait_for_selector(".result")


with sync_playwright() as p:
    browser = p.chromium.launch(channel="chrome", headless=True)
    ctx = browser.new_context(viewport={"width": 1280, "height": 720})
    page = ctx.new_page()
    watch(page)

    # ---------------------------------------------------------------- 1
    # the first visit asks for a name before anything else
    page.goto(url)
    page.wait_for_selector(".gate")
    page.evaluate("document.fonts.ready")
    assert page.evaluate("document.getElementById('gate-title').textContent") == "先输入一个名字"
    assert page.evaluate("document.querySelectorAll('.who-pick').length") == 0
    for sel in ("#tabbar", "#toc", "#who"):
        assert page.evaluate("s => { const r = document.querySelector(s).getBoundingClientRect(); return r.width * r.height; }", sel) == 0, f"{sel} is not shown before a name is given"
    assert page.evaluate("document.querySelector('.topic')") is None, "no study content before a name is given"
    assert page.evaluate("document.activeElement.id") == "who-input", "with a keyboard, the name box is ready to type in"
    page.screenshot(path=f"{out}/users-1-first.png")

    # nothing typed: says so and stays
    page.locator("#who-go").click()
    assert page.evaluate("!document.getElementById('who-error').hidden") and page.evaluate("document.body.classList.contains('is-gate')")
    page.keyboard.press("Enter")
    assert page.evaluate("document.body.classList.contains('is-gate')")
    # spaces only is still nothing
    page.fill("#who-input", "   ")
    page.locator("#who-go").click()
    assert page.evaluate("document.body.classList.contains('is-gate')")
    saved = page.evaluate("localStorage.getItem('njdt.users')")
    assert saved is None or not json.loads(saved)["list"], "no name is made from spaces"

    # keys typed into the name box are text, not shortcuts; Enter starts
    page.fill("#who-input", "")
    page.locator("#who-input").click()
    page.keyboard.type("Ana 1/a")
    assert page.evaluate("document.getElementById('who-input').value") == "Ana 1/a"
    assert page.evaluate("document.getElementById('who-error').hidden"), "the message goes away once typing starts"
    page.fill("#who-input", "Ana")
    page.keyboard.press("Enter")
    page.wait_for_selector(".topic")
    assert page.evaluate("document.getElementById('who-name').textContent") == "正在复习：Ana"
    assert state(page)["done"] == 0
    assert [u["name"] for u in registry(page)["list"]] == ["Ana"]
    page.screenshot(path=f"{out}/users-2-in.png")
    print("1 the first visit asks for a name, refuses an empty one, then opens the app under it: OK")

    # ---------------------------------------------------------------- 2
    # two names, two records
    page.locator("#tab-practice").click()
    page.locator("[data-act=start]").click()
    answer_set(page, wrong=(1, 4))
    ana = state(page)
    assert ana["done"] == 1 and ana["history"][-1]["score"] == 8
    page.locator("#tab-practice").click()
    page.locator("[data-act=start]").click()
    page.wait_for_selector(".opt")
    page.keyboard.press("1")
    page.wait_for_selector("#nextbtn")
    page.keyboard.press("Escape")
    page.wait_for_selector("[data-act=resume]")
    ana = state(page)
    assert ana["current"] and len(ana["current"]["ans"]) == 1, "Ana has a second set under way"

    page.locator("#who-switch").click()
    page.wait_for_selector(".gate")
    assert page.evaluate("document.getElementById('gate-title').textContent") == "谁在复习？"
    assert names(page) == ["Ana"]
    assert page.evaluate("document.activeElement.id") == "gate-title"
    page.fill("#who-input", "Ben")
    page.locator("#who-go").click()
    page.wait_for_selector("[data-act=start]")  # still on the Practice page, but with nothing under way
    ben = state(page)
    assert ben["done"] == 0 and not ben["facts"] and ben["current"] is None and not ben["history"], "a new name starts with nothing"
    assert page.evaluate("document.getElementById('who-name').textContent") == "正在复习：Ben"
    assert page.evaluate("document.querySelector('.overall .num').textContent") == "0"
    page.locator("[data-act=start]").click()
    answer_set(page, wrong=(0, 2, 5, 7))
    ben = state(page)
    assert ben["done"] == 1 and ben["history"][-1]["score"] == 6
    assert len(records(page)) == 2

    # back to Ana: exactly as she left it, Ben's set made no difference
    page.locator("#who-switch").click()
    page.wait_for_selector(".gate")
    assert names(page) == ["Ben", "Ana"], "most recently used first"
    page.screenshot(path=f"{out}/users-3-chooser.png")
    page.locator(".who-pick", has_text="Ana").click()
    page.wait_for_selector("[data-act=resume]")
    assert state(page) == ana, "Ana's record is unchanged by Ben's practice"
    assert page.evaluate("document.getElementById('who-name').textContent") == "正在复习：Ana"
    print("2 two names keep two separate records, and a set under way waits for its owner: OK")

    # ---------------------------------------------------------------- 3
    # the same name typed another way is the same record
    for typed in ("  ana ", "ANA", "Ａｎａ"):
        page.locator("#who-switch").click()
        page.wait_for_selector(".gate")
        page.fill("#who-input", typed)
        page.locator("#who-go").click()
        page.wait_for_selector("[data-act=resume]")
        assert state(page)["history"] == ana["history"], typed
        assert len(registry(page)["list"]) == 2 and len(records(page)) == 2, f"{typed!r} made a new name"
        assert page.evaluate("document.getElementById('who-name').textContent") == "正在复习：Ana"
    print("3 a name typed with other capitals, spaces or full-width letters returns to the same record: OK")

    # ---------------------------------------------------------------- 4
    # a reload carries on; a new tab asks again
    page.reload()
    page.wait_for_selector("[data-act=resume]")
    assert page.evaluate("document.getElementById('who-name').textContent") == "正在复习：Ana"
    tab = ctx.new_page()
    watch(tab)
    tab.goto(url)
    tab.wait_for_selector(".gate")
    assert names(tab) == ["Ana", "Ben"] and tab.evaluate("document.querySelector('.topic')") is None
    assert tab.evaluate("document.querySelector('.who-pick-meta').textContent").startswith("已掌握")
    tab.locator(".who-pick", has_text="Ben").click()
    tab.wait_for_selector(".topic")
    assert state(tab)["history"] == ben["history"]
    # both tabs stay with their own person
    assert page.evaluate("document.getElementById('who-name').textContent") == "正在复习：Ana"
    page.locator("[data-act=resume]").click()
    page.wait_for_selector(".opt")
    page.keyboard.press("ArrowRight")
    page.wait_for_selector(".opt:not(:disabled)")
    page.keyboard.press("2")
    assert len(state(page)["current"]["ans"]) == 2 and state(tab)["current"] is None, "two tabs, two people, no mixing"
    page.keyboard.press("Escape")
    tab.close()
    print("4 a reload carries on under the same name; a new tab asks who it is: OK")

    # ---------------------------------------------------------------- 5
    # clearing progress clears one name only
    ben_raw = page.evaluate("k => localStorage.getItem(k)", "njdt.u." + next(u["id"] for u in registry(page)["list"] if u["name"] == "Ben"))
    page.locator("#tab-facts").click()
    page.wait_for_selector(".topic")
    page.evaluate("document.querySelector('[data-act=about]').click()")
    page.wait_for_selector("#about[open]")
    page.locator("#about-reset").click()
    page.wait_for_selector("#confirm[open]")
    assert "Ana" in page.evaluate("document.getElementById('confirm-text').textContent")
    page.locator("#confirm-yes").click()
    page.wait_for_selector(".toast.is-on")
    assert state(page)["done"] == 0 and not state(page)["history"]
    assert page.evaluate("k => localStorage.getItem(k)", "njdt.u." + next(u["id"] for u in registry(page)["list"] if u["name"] == "Ben")) == ben_raw, "Ben's record untouched"
    print("5 clearing progress affects only the name in use: OK")

    # ---------------------------------------------------------------- 6
    # deleting a name
    page.locator("#who-switch").click()
    page.wait_for_selector(".gate")
    page.locator(".who-row", has_text="Ben").locator(".who-del").click()
    page.wait_for_selector("#confirm[open]")
    assert "Ben" in page.evaluate("document.getElementById('confirm-text').textContent")
    page.locator("#confirm-no").click()
    assert sorted(names(page)) == ["Ana", "Ben"] and len(records(page)) == 2
    page.locator(".who-row", has_text="Ben").locator(".who-del").click()
    page.locator("#confirm-yes").click()
    page.wait_for_selector(".toast.is-on")
    assert names(page) == ["Ana"] and len(records(page)) == 1 and [u["name"] for u in registry(page)["list"]] == ["Ana"]
    print("6 a name can be deleted, after asking, together with its record: OK")

    # ---------------------------------------------------------------- 7
    # a name is shown as text, whatever is typed
    page.fill("#who-input", "<img src=x onerror=alert(1)>")
    assert page.evaluate("document.getElementById('who-input').value.length") <= 24, "the box stops at the length limit"
    page.locator("#who-go").click()
    page.wait_for_selector(".topic")
    shown = page.evaluate("document.getElementById('who-name').textContent")
    assert "<img" in shown and page.evaluate("document.querySelector('#who img, .gate img')") is None
    page.locator("#who-switch").click()
    page.wait_for_selector(".gate")
    assert page.evaluate("document.querySelector('.who-pick img')") is None and any("<img" in n for n in names(page))
    page.locator(".who-row", has_text="<img").locator(".who-del").click()
    page.wait_for_selector("#confirm[open]")
    assert "<img" in page.evaluate("document.getElementById('confirm-text').textContent")
    page.locator("#confirm-yes").click()
    page.wait_for_selector(".toast.is-on")
    assert names(page) == ["Ana"]
    print("7 a name is always shown as plain text: OK")

    # ---------------------------------------------------------------- 8
    # the language addresses share the names; the start screen speaks the address's language
    page.locator(".who-pick", has_text="Ana").click()
    page.wait_for_selector(".topic")
    page.goto(url + "EN/")
    page.wait_for_selector(".topic")  # same tab: still Ana, no question asked
    assert page.evaluate("document.getElementById('who-name').textContent") == "Studying as Ana"
    page.locator("#who-switch").click()
    page.wait_for_selector(".gate")
    assert page.evaluate("document.getElementById('gate-title').textContent") == "Who is studying?"
    page.locator("#langbtn").click()
    page.wait_for_url("**/CN/")
    page.wait_for_selector(".gate")
    assert page.evaluate("document.getElementById('gate-title').textContent") == "谁在复习？" and names(page) == ["Ana"]
    page.locator(".who-pick", has_text="Ana").click()
    page.wait_for_selector(".topic")
    assert page.evaluate("document.documentElement.lang") == "zh-Hans"
    page.screenshot(path=f"{out}/users-4-cn.png")
    print("8 both language addresses share the same names: OK")
    ctx.close()

    # ---------------------------------------------------------------- 9
    # the start screen's language button; and the chosen language goes with a new name
    ctx = browser.new_context(viewport={"width": 1280, "height": 720})
    page = ctx.new_page()
    watch(page)
    page.goto(url)
    page.wait_for_selector(".gate")
    page.locator("#langbtn").click()
    assert page.evaluate("document.getElementById('gate-title').textContent") == "Enter a name to start"
    page.screenshot(path=f"{out}/users-5-first-en.png")
    sign_in(page, "Cy")
    assert page.evaluate("document.documentElement.lang") == "en" and state(page)["lang"] == "en"
    assert page.evaluate("document.getElementById('who-name').textContent") == "Studying as Cy"
    ctx.close()
    print("9 the start screen can be switched to English, and the app then opens in English: OK")

    # ---------------------------------------------------------------- 10
    # progress saved before there were names goes to the first name entered
    ctx = browser.new_context(viewport={"width": 1280, "height": 720})
    page = ctx.new_page()
    watch(page)
    page.goto(url)
    page.wait_for_selector(".gate")
    made = page.evaluate(
        """() => { const E = NJ.engine, s = E.newState();
                   E.start(s, Math.random);
                   for (;;) { const q = s.current.qs[s.current.i]; E.answer(s, q.opts.findIndex(o => o.ok)); if (!E.next(s)) { E.finish(s, Math.random); break; } }
                   localStorage.setItem('njdt.v1', JSON.stringify(s));
                   return { done: s.done, seen: Object.keys(s.facts).length }; }"""
    )
    assert made["done"] == 1 and made["seen"] == 10
    page.reload()
    page.wait_for_selector(".gate")
    assert "已有的进度" in page.evaluate("document.querySelector('.gate-keep').textContent"), "the start screen says what will happen to the existing progress"
    page.screenshot(path=f"{out}/users-6-existing-progress.png")
    sign_in(page, "老用户")
    got = state(page)
    assert got["done"] == 1 and len(got["facts"]) == 10 and got["history"][-1]["score"] == 10, "the existing progress is now under the first name"
    assert page.evaluate("localStorage.getItem('njdt.v1')") is None, "and is no longer lying about unnamed"
    page.locator("#who-switch").click()
    page.wait_for_selector(".gate")
    assert page.evaluate("document.querySelector('.gate-keep')") is None
    sign_in(page, "新来的")
    assert state(page)["done"] == 0 and not state(page)["facts"], "a second name does not get a copy of it"
    ctx.close()
    print("10 progress from before names existed goes to the first name entered, once: OK")

    # ---------------------------------------------------------------- 11
    # a phone
    ctx = browser.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=2)
    page = ctx.new_page()
    watch(page)
    page.goto(url)
    page.wait_for_selector(".gate")
    assert page.evaluate("document.documentElement.scrollWidth - innerWidth") <= 0
    assert page.evaluate("document.activeElement.id") != "who-input", "on a phone the keyboard is not opened unasked"
    page.screenshot(path=f"{out}/users-7-phone-first.png")
    page.locator("#who-input").tap()
    page.keyboard.type("小文")
    page.locator("#who-go").tap()
    page.wait_for_selector(".topic")
    assert page.evaluate("document.getElementById('who-name').textContent") == "正在复习：小文"
    assert page.evaluate("document.documentElement.scrollWidth - innerWidth") <= 0
    page.locator("#who-switch").tap()
    page.wait_for_selector(".gate")
    sign_in(page, "一个相当长的名字用来看看会不会把版面撑破掉")
    assert page.evaluate("document.documentElement.scrollWidth - innerWidth") <= 0, "a long name does not widen the page"
    page.locator("#who-switch").tap()
    page.wait_for_selector(".gate")
    assert page.evaluate("document.documentElement.scrollWidth - innerWidth") <= 0
    page.screenshot(path=f"{out}/users-8-phone-chooser.png")
    ctx.close()
    print("11 phone: OK")

    browser.close()

print("console errors:", errors or "none")
assert not errors
print("names check OK")
