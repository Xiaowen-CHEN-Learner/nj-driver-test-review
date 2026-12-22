"""Drives the app the way a laptop user does: a mouse and a keyboard, no touch.

    python3 -m http.server 8765 &        # from the project folder
    python3 tests/laptop_check.py http://localhost:8765/ /tmp/shots

Four window sizes are covered: a full laptop window, a lower and narrower one,
a narrow side pane (still with a mouse), and a phone with touch as the control
case. Mouse clicks are made at screen coordinates, so nothing is scrolled into
place on the test's behalf.

Needs Playwright for Python and a Chrome install.
"""
import json
import sys

from playwright.sync_api import sync_playwright

from common import sign_in, state

url = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8765/"
out = sys.argv[2] if len(sys.argv) > 2 else "/tmp/shots"
errors = []
TOPICS = ["lic", "belt", "ctrl", "speed", "row", "stop", "park", "def", "emg", "alc", "pts", "share", "sign"]


def open_app(browser, width, height, touch=False):
    ctx = browser.new_context(viewport={"width": width, "height": height}, is_mobile=touch, has_touch=touch)
    page = ctx.new_page()
    page.on("console", lambda m: errors.append(f"[{width}] {m.text}") if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(f"[{width}] uncaught: {e}"))
    page.goto(url)
    sign_in(page)
    page.wait_for_selector(".topic")
    page.evaluate("document.fonts.ready")
    return page


def shown(page, sel):
    """Is the element drawn at all (not display:none, has a size)?"""
    return page.evaluate(
        """s => { const e = document.querySelector(s); if (!e) return false;
                  const r = e.getBoundingClientRect(); return getComputedStyle(e).display !== 'none' && r.width > 0 && r.height > 0; }""",
        sel,
    )


def box(page, sel):
    return page.evaluate(
        """s => { const r = document.querySelector(s).getBoundingClientRect();
                  return {x: r.left, y: r.top, w: r.width, h: r.height, r: r.right, b: r.bottom}; }""",
        sel,
    )


def landing(page):
    """Where a jump should put the top of a topic: just below whatever stays at the top."""
    return page.evaluate("parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--stick')) || 0")


def topic_top(page, tid):
    return page.evaluate("id => document.getElementById('t-' + id).getBoundingClientRect().top", tid)


def no_sideways_scroll(page, where):
    over = page.evaluate("document.documentElement.scrollWidth - window.innerWidth")
    assert over <= 0, f"{where}: the page is {over}px wider than the window"


def mouse_click(page, sel):
    """Click the middle of an element as it is on screen right now. Fails if it
    is off screen or something else is on top of it."""
    hit = page.evaluate(
        """s => { const e = document.querySelector(s); const r = e.getBoundingClientRect();
                  const x = r.left + r.width / 2, y = r.top + r.height / 2;
                  const top = document.elementFromPoint(x, y);
                  return {x, y, ok: !!top && (top === e || e.contains(top)), inside: x > 0 && y > 0 && x < innerWidth && y < innerHeight}; }""",
        sel,
    )
    assert hit["inside"], f"{sel} is off screen"
    assert hit["ok"], f"{sel} is covered by something else"
    page.mouse.click(hit["x"], hit["y"])


def focus_keeps_page(page, sel, what):
    """A control that is already on screen must not move the page when it takes
    focus (as it does when reached with Tab)."""
    y0 = page.evaluate("Math.round(scrollY)")
    page.evaluate("s => document.querySelector(s).focus()", sel)
    page.wait_for_timeout(50)
    y1 = page.evaluate("Math.round(scrollY)")
    assert page.evaluate("s => document.activeElement === document.querySelector(s)", sel), f"{what} did not take focus"
    assert y1 == y0, f"{what}: taking focus moved the page by {y1 - y0}px"


def settle(page, expr):
    """Wait until a number read from the page stops changing (a glide has finished)."""
    last = None
    for _ in range(40):
        now = page.evaluate(expr)
        if now == last:
            return now
        last = now
        page.wait_for_timeout(60)
    return last


with sync_playwright() as p:
    browser = p.chromium.launch(channel="chrome", headless=True)

    # ------------------------------------------------------------------
    # 1. a full laptop window
    # ------------------------------------------------------------------
    page = open_app(browser, 1280, 720)
    assert shown(page, "#toc"), "wide: the topic list is in the side column"
    assert not shown(page, ".chipbar"), "wide: no sideways topic row"
    side, content = box(page, "#side"), box(page, "#main")
    assert side["r"] <= content["x"], "wide: side column sits left of the content"
    assert box(page, "#tabbar")["b"] < 300, "wide: the two pages are at the top of the side column, not a bar at the bottom"
    assert side["b"] <= 720 and page.evaluate("document.getElementById('side').scrollHeight <= document.getElementById('side').clientHeight"), \
        "wide: all thirteen topics fit in the side column without scrolling it"
    assert page.evaluate("document.querySelectorAll('.toc-item').length") == 13
    no_sideways_scroll(page, "wide facts")
    page.screenshot(path=f"{out}/laptop-01-facts.png")

    # every topic is one click away and lands exactly below the search bar
    want = landing(page)
    for tid in TOPICS:
        mouse_click(page, f'.toc-item[data-topic="{tid}"]')
        top = topic_top(page, tid)
        assert abs(top - want) <= 2, f"wide: {tid} landed at {top}, expected {want}"
        assert page.evaluate("id => document.querySelector('.toc-item[data-topic=\"' + id + '\"]').getAttribute('aria-current')", tid) == "true"
        assert page.evaluate("id => document.querySelector('#t-' + id + ' .guide').classList.contains('is-target')", tid), "the landing place is ringed"
    page.screenshot(path=f"{out}/laptop-02-jumped.png")

    # search and filters stay in reach while the list scrolls
    sb = box(page, "#search")
    assert 0 <= sb["y"] < 80, f"wide: search stays at the top while scrolling (at {sb['y']})"

    # the marker follows the reading position when scrolling with the wheel
    mouse_click(page, '.toc-item[data-topic="lic"]')
    page.mouse.move(800, 400)
    for _ in range(60):
        page.mouse.wheel(0, 400)
        page.wait_for_timeout(15)
        if page.evaluate("document.querySelector('.toc-item[aria-current]')?.dataset.topic") == "ctrl":
            break
    assert page.evaluate("document.querySelector('.toc-item[aria-current]')?.dataset.topic") == "ctrl", "wide: the marker follows scrolling"

    # the controls that stay on screen can be reached with the keyboard without the page moving under you
    for sel, what in (("#langbtn", "language button"), ("#search", "search box"), (".seg", "filter button"), ("#mask", "answer switch"),
                      ('.toc-item[data-topic="lic"]', "topic list entry"), ("#tab-practice", "page link")):
        focus_keeps_page(page, sel, "wide: " + what)
    # and a row that is tucked under the search bar comes out from under it when focused
    page.evaluate("document.querySelector('#t-ctrl button.fact-main').scrollIntoView(); scrollBy(0, 30)")
    page.evaluate("document.querySelector('#t-ctrl button.fact-main').focus()")
    page.wait_for_timeout(50)
    assert box(page, "#t-ctrl button.fact-main")["y"] >= box(page, ".tools")["b"] - 1, "a focused row is not hidden under the search bar"

    # keyboard: / goes to search, and the page stays where it is
    page.evaluate("document.activeElement.blur()")
    y_before = page.evaluate("Math.round(scrollY)")
    page.keyboard.press("/")
    assert page.evaluate("document.activeElement.id") == "search", "/ focuses search"
    assert page.evaluate("Math.round(scrollY)") == y_before, "/ does not move the page when search is already on screen"
    page.keyboard.type("hydrant")
    page.wait_for_timeout(250)
    n = page.evaluate("document.querySelectorAll('#factlist .fact').length")
    assert 0 < n < 20, f"search narrowed the list to {n}"
    assert page.evaluate("document.getElementById('search').value") == "hydrant", "the / itself is not typed into the box"
    page.fill("#search", "")
    page.wait_for_timeout(250)
    assert page.evaluate("document.querySelectorAll('#factlist .fact').length") == 342

    # a topic hidden by the filter: choosing it brings everything back and goes there
    mouse_click(page, "[data-act=filter][data-f=weak]")
    assert page.evaluate("document.querySelectorAll('#factlist .topic').length") == 0
    mouse_click(page, '.toc-item[data-topic="park"]')
    assert abs(topic_top(page, "park") - want) <= 2

    # rows respond to the mouse and open on a click
    row = "#t-park button.fact-main"
    b = box(page, row)
    page.mouse.move(b["x"] + 200, b["y"] + b["h"] / 2)
    page.wait_for_timeout(50)
    assert page.evaluate("s => getComputedStyle(document.querySelector(s)).backgroundColor", row) != "rgba(0, 0, 0, 0)", "rows show a hover state"
    assert shown(page, row + " .fact-caret"), "rows carry a mark that they open"
    mouse_click(page, row)
    assert page.evaluate("s => document.querySelector(s).getAttribute('aria-expanded')", row) == "true"
    page.screenshot(path=f"{out}/laptop-03-row-open.png")

    # Practice from the side column: two columns, start button on screen
    mouse_click(page, "#tab-practice")
    page.wait_for_selector("[data-act=start]")
    cols = page.evaluate("[...document.querySelectorAll('.pcol')].map(c => Math.round(c.getBoundingClientRect().left))")
    assert len(cols) == 2 and cols[0] < cols[1], f"wide practice: two columns {cols}"
    assert box(page, "[data-act=start]")["b"] < 720, "wide practice: the start button needs no scrolling"
    no_sideways_scroll(page, "wide practice")
    page.screenshot(path=f"{out}/laptop-04-practice.png")

    # choosing a topic while on Practice opens Must know at that topic
    mouse_click(page, '.toc-item[data-topic="alc"]')
    page.wait_for_selector("#t-alc")
    page.wait_for_timeout(100)
    assert abs(topic_top(page, "alc") - want) <= 2, f"from Practice: landed at {topic_top(page, 'alc')}"
    assert page.evaluate("location.hash") == "#facts"

    # a set, by keyboard
    mouse_click(page, "#tab-practice")
    page.wait_for_selector("[data-act=start]")
    mouse_click(page, "[data-act=start]")
    page.wait_for_selector(".opt")
    assert not shown(page, "#side"), "in a question the side column steps aside"
    q, s = box(page, ".quiz-q"), box(page, ".quiz-side")
    assert q["r"] <= s["x"], "wide question: explanation sits beside the choices"
    assert shown(page, ".keys-kbd"), "wide question: the keys are listed"
    assert box(page, ".opt:last-of-type")["b"] < 720, "wide question: all choices on screen"
    page.screenshot(path=f"{out}/laptop-05-question.png")

    page.keyboard.press("2")
    st = state(page)["current"]
    assert len(st["ans"]) == 1 and st["ans"][0]["pick"] == 1, "2 picks the second choice"
    fb = box(page, "#fb")
    assert fb["y"] >= 0 and fb["b"] <= 720 and box(page, "#nextbtn")["b"] <= 720, "explanation and Next are on screen without scrolling"
    assert shown(page, "#nextbtn kbd"), "the Next button shows its key"
    page.screenshot(path=f"{out}/laptop-06-answered.png")
    page.keyboard.press("3")
    assert len(state(page)["current"]["ans"]) == 1, "a second key does not change the answer"
    page.keyboard.press("Enter")
    assert state(page)["current"]["i"] == 1, "Enter goes to the next question, once"

    page.keyboard.press("b")
    st = state(page)["current"]
    assert len(st["ans"]) == 2 and st["ans"][1]["pick"] == 1, "B picks the second choice"
    page.keyboard.press("ArrowRight")
    assert state(page)["current"]["i"] == 2, "the right arrow goes on"

    page.keyboard.press("9")
    page.keyboard.press("Enter")
    page.keyboard.press("ArrowRight")
    st = state(page)["current"]
    assert len(st["ans"]) == 2 and st["i"] == 2, "keys that mean nothing here do nothing"

    # answered with the mouse, then Enter: one step, not two
    mouse_click(page, ".opt")
    page.wait_for_selector("#nextbtn")
    page.keyboard.press("Enter")
    assert state(page)["current"]["i"] == 3, "Enter after a mouse click advances exactly one question"
    # Enter with nothing focused
    page.keyboard.press("1")
    page.evaluate("document.activeElement.blur()")
    page.keyboard.press("Enter")
    assert state(page)["current"]["i"] == 4

    # Esc leaves the set for later; it is still there
    page.keyboard.press("Escape")
    page.wait_for_selector("[data-act=resume]")
    assert state(page)["current"] is not None and shown(page, "#side")
    mouse_click(page, "[data-act=resume]")
    page.wait_for_selector(".opt")

    # the rest of the set
    for i in range(4, 10):
        page.keyboard.press("1")
        page.wait_for_selector("#nextbtn")
        page.keyboard.press("Enter")
    page.wait_for_selector(".result")
    assert state(page)["done"] == 1 and state(page)["current"] is None
    sc, nx = box(page, ".result-score"), box(page, ".result-next")
    assert sc["r"] <= nx["x"], "wide results: next set sits beside the score"
    assert box(page, ".result [data-act=start]")["b"] < 720, "wide results: the next set starts without scrolling"
    # Enter does not rush past the results
    page.keyboard.press("Enter")
    page.wait_for_timeout(100)
    assert page.evaluate("!!document.querySelector('.result')") and state(page)["current"] is None, "Enter on the results page starts nothing"
    no_sideways_scroll(page, "wide results")
    page.screenshot(path=f"{out}/laptop-07-result.png")

    # a dialog keeps the keyboard to itself
    mouse_click(page, "#tab-facts")
    page.wait_for_selector(".topic")
    page.evaluate("document.querySelector('[data-act=about]').click()")
    page.wait_for_selector("#about[open]")
    page.keyboard.press("/")
    assert page.evaluate("document.activeElement.id") != "search"
    page.keyboard.press("Escape")
    page.wait_for_timeout(100)
    assert page.evaluate("!document.getElementById('about').open")

    # English names are longer: still no sideways scrolling
    mouse_click(page, "#langbtn")
    page.wait_for_timeout(100)
    no_sideways_scroll(page, "wide facts, English")
    page.screenshot(path=f"{out}/laptop-08-english.png")
    page.context.close()
    print("1 full laptop window: OK")

    # ------------------------------------------------------------------
    # 2. a lower, narrower laptop window
    # ------------------------------------------------------------------
    page = open_app(browser, 1000, 620)
    assert shown(page, "#toc") and not shown(page, ".chipbar")
    assert page.evaluate("document.getElementById('side').scrollHeight <= document.getElementById('side').clientHeight"), \
        "low window: the side column still shows all thirteen topics"
    want = landing(page)
    for tid in ("sign", "lic", "pts"):
        mouse_click(page, f'.toc-item[data-topic="{tid}"]')
        assert abs(topic_top(page, tid) - want) <= 2, f"low window: {tid} landed at {topic_top(page, tid)}, expected {want}"
    no_sideways_scroll(page, "low window")
    page.screenshot(path=f"{out}/laptop-10-low-window.png")
    page.context.close()
    print("2 lower, narrower window: OK")

    # ------------------------------------------------------------------
    # 3. a narrow side pane, still with a mouse
    # ------------------------------------------------------------------
    page = open_app(browser, 760, 700)
    assert shown(page, ".chipbar") and not shown(page, "#toc")
    assert shown(page, "#chips-next") and not shown(page, "#chips-prev"), "pane: an arrow shows there is more to the right"
    page.screenshot(path=f"{out}/laptop-20-pane.png")
    want = landing(page)

    def chip_zone():
        """The part of the row not covered by an arrow."""
        r = box(page, "#chips")
        left = r["x"] + (64 if shown(page, "#chips-prev") else 0)
        right = r["r"] - (64 if shown(page, "#chips-next") else 0)
        return left, right

    def reach(tid):
        """Bring a topic button into the open using only the arrows. Returns the clicks it took."""
        sel = f'.chip[data-topic="{tid}"]'
        for clicks in range(12):
            c = box(page, sel)
            left, right = chip_zone()
            mid = c["x"] + c["w"] / 2
            if left < mid < right:
                return clicks
            mouse_click(page, "#chips-next" if mid >= right else "#chips-prev")
            settle(page, "document.getElementById('chips').scrollLeft")
        raise AssertionError(f"pane: could not reach {tid} with the arrows")

    # all thirteen topics with the mouse alone, in an order that goes both ways
    most = 0
    for tid in ["sign", "lic", "def", "pts", "belt", "share", "ctrl", "alc", "speed", "emg", "row", "park", "stop"]:
        most = max(most, reach(tid))
        mouse_click(page, f'.chip[data-topic="{tid}"]')
        top = topic_top(page, tid)
        assert abs(top - want) <= 2, f"pane: {tid} landed at {top}, expected {want}"
        assert page.evaluate("id => document.querySelector('.chip[data-topic=\"' + id + '\"]').getAttribute('aria-current')", tid) == "true"
    print(f"   every topic reached with the arrows; at most {most} arrow clicks before the topic's own button")
    page.screenshot(path=f"{out}/laptop-21-pane-jumped.png")

    # at the far end the right arrow goes away and the left one is there
    reach("sign")
    for _ in range(6):
        if not shown(page, "#chips-next"):
            break
        mouse_click(page, "#chips-next")
        settle(page, "document.getElementById('chips').scrollLeft")
    assert not shown(page, "#chips-next") and shown(page, "#chips-prev")

    # the row follows the reading position: the marked button stays in sight
    mouse_click(page, '.chip[data-topic="sign"]')
    page.evaluate("window.scrollTo(0, 0)")
    page.mouse.move(380, 400)
    seen = set()
    for _ in range(400):
        page.mouse.wheel(0, 500)
        page.wait_for_timeout(10)
        cur = page.evaluate("document.querySelector('.chip[aria-current]')?.dataset.topic")
        if cur and cur not in seen:
            seen.add(cur)
            c = box(page, f'.chip[data-topic="{cur}"]')
            r = box(page, "#chips")
            assert c["x"] >= r["x"] - 1 and c["r"] <= r["r"] + 1, f"pane: the marked button for {cur} is out of sight"
        if cur == "sign":
            break
    assert seen == set(TOPICS), f"pane: scrolling passed through {len(seen)} of 13 topics"

    # a topic button taking focus does not move the page
    settle(page, "Math.round(scrollY)")  # let the last turn of the wheel finish first
    focus_keeps_page(page, ".chip[aria-current]", "pane: topic button")

    # keyboard: a focused topic button and Enter
    page.locator('.chip[data-topic="row"]').focus()
    page.keyboard.press("Enter")
    assert abs(topic_top(page, "row") - want) <= 2
    assert page.evaluate("document.activeElement.id") == "h-row", "after a jump, Tab carries on from the topic"

    # a question at this width: keys listed, Next carries its key
    mouse_click(page, "#tab-practice")
    page.wait_for_selector("[data-act=start]")
    mouse_click(page, "[data-act=start]")
    page.wait_for_selector(".opt")
    assert shown(page, ".keys-kbd") and not shown(page, ".keys-wait")
    page.keyboard.press("a")
    page.wait_for_selector("#nextbtn")
    assert shown(page, "#nextbtn kbd")
    page.keyboard.press("Enter")
    assert state(page)["current"]["i"] == 1
    no_sideways_scroll(page, "pane question")
    page.context.close()
    print("3 narrow side pane with a mouse: OK")

    # ------------------------------------------------------------------
    # 4. control: a phone, touch only. Nothing mouse-specific appears.
    # ------------------------------------------------------------------
    page = open_app(browser, 390, 844, touch=True)
    assert shown(page, ".chipbar") and not shown(page, "#toc")
    for sel in ("#chips-next", "#chips-prev", ".fact-caret", ".search-key"):
        assert not shown(page, sel), f"phone: {sel} should not be drawn"
    assert box(page, "#tabbar")["b"] == 844, "phone: the two pages stay in a bar at the bottom"
    want = landing(page)
    page.evaluate("document.getElementById('chips').scrollLeft = 1e6")
    page.wait_for_timeout(100)
    page.locator('.chip[data-topic="sign"]').tap()
    assert abs(topic_top(page, "sign") - want) <= 2, f"phone: landed at {topic_top(page, 'sign')}"
    page.screenshot(path=f"{out}/laptop-30-phone.png")
    page.locator("#tab-practice").tap()
    page.wait_for_selector("[data-act=start]")
    page.locator("[data-act=start]").tap()
    page.wait_for_selector(".opt")
    assert not shown(page, ".keys"), "phone: no key list"
    page.locator(".opt").first.tap()
    page.wait_for_selector("#nextbtn")
    assert not shown(page, "#nextbtn kbd"), "phone: no key on the Next button"
    no_sideways_scroll(page, "phone question")
    page.context.close()
    print("4 phone with touch (control): OK")

    browser.close()

if errors:
    print("CONSOLE ERRORS:")
    for e in errors:
        print("  ", e)
    sys.exit(1)
print("laptop check OK")
