"""Drives the app in headless Chrome at phone size and saves screenshots.

    python3 -m http.server 8765 &        # from the project folder
    python3 tests/browser_check.py http://localhost:8765/ /tmp/shots

Needs Playwright for Python and a Chrome install.
"""
import json
import sys

from playwright.sync_api import sync_playwright

from common import sign_in, state

url = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8765/"
out = sys.argv[2] if len(sys.argv) > 2 else "/tmp/shots"
errors = []


def shot(page, name, full=False):
    page.screenshot(path=f"{out}/{name}.png", full_page=full)


with sync_playwright() as p:
    browser = p.chromium.launch(channel="chrome", headless=True)
    ctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    page = ctx.new_page()
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(str(e)))

    page.goto(url)
    page.wait_for_selector(".gate")
    page.evaluate("document.fonts.ready")
    shot(page, "00-start")
    sign_in(page)
    page.wait_for_selector(".topic")
    shot(page, "01-facts-top")

    # every sign drawing used by a fact exists
    missing = page.evaluate("NJ.facts.filter(f => f.sign && !NJ.sign(f.sign)).map(f => f.id)")
    assert not missing, f"facts with no drawing: {missing}"

    # a topic button takes you to its topic, just under the row, and is marked
    page.locator('.chip[data-topic="belt"]').tap()
    top = page.evaluate("document.getElementById('t-belt').getBoundingClientRect().top")
    pad = page.evaluate("parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--stick'))")
    assert abs(top - pad) <= 2, (top, pad)
    assert page.evaluate("document.querySelector('.chip[aria-current]').dataset.topic") == "belt"
    shot(page, "01b-topic-button")
    page.evaluate("window.scrollTo(0, 0)")

    page.locator("#t-park").scroll_into_view_if_needed()
    page.evaluate("document.getElementById('t-park').scrollIntoView()")
    shot(page, "02-facts-park")
    page.locator("#t-park .fact-main").first.click()
    shot(page, "03-fact-open")
    page.locator("#mask").check()
    page.evaluate("document.getElementById('t-park').scrollIntoView()")
    shot(page, "04-facts-masked")
    page.locator("#mask").uncheck()
    page.evaluate("document.getElementById('t-sign').scrollIntoView()")
    shot(page, "05-facts-signs")
    page.evaluate("document.querySelector('#t-sign .panel:nth-of-type(n+5)').scrollIntoView()")
    shot(page, "06-facts-signs2")
    page.fill("#search", "消防")
    page.wait_for_timeout(250)
    page.evaluate("window.scrollTo(0,0)")
    shot(page, "07-search")
    page.fill("#search", "")
    page.wait_for_timeout(250)

    page.click("#tab-practice")
    page.wait_for_selector(".overall")
    shot(page, "10-practice-home", full=True)

    seen_kinds = {}
    for set_no in range(1, 5):
        page.click("[data-act=start]")
        page.wait_for_selector(".quiz")
        for i in range(10):
            cur = state(page)["current"]
            q = cur["qs"][cur["i"]]
            kind = q["kind"] + ("-pics" if any(o.get("sign") for o in q["opts"]) else "") + ("-sign" if q.get("sign") else "")
            first = kind not in seen_kinds
            if first:
                seen_kinds[kind] = True
                shot(page, f"20-q-{kind}")
            right = next(k for k, o in enumerate(q["opts"]) if o["ok"])
            wrong = next(k for k, o in enumerate(q["opts"]) if not o["ok"])
            # miss a few in every set so the next one has something to re-test
            pick = wrong if i in (1, 4, 7) else right
            page.locator(".opt").nth(pick).click()
            page.wait_for_selector("#nextbtn")
            if first or (set_no == 1 and i in (0, 1)):
                shot(page, f"21-fb-{kind}-{'bad' if pick == wrong else 'ok'}", full=True)
            page.click("#nextbtn")
        page.wait_for_selector(".score-sign")
        st = state(page)
        assert st["done"] == set_no and st["history"][-1]["score"] == 7, st["history"][-1]
        if set_no == 1:
            shot(page, "30-result", full=True)
            # all three misses are planned for the next set as re-tests
            missed = {x["fid"] for x in st["history"][-1]["items"] if not x["ok"]}
            redo = {x["fid"] for x in st["plan"]["items"] if x["role"] == "redo"}
            assert missed <= redo, (missed, redo)
            # from the results, the Practice link leads back to the Practice page
            page.click("#tab-practice")
            page.wait_for_selector(".overall")

    page.click("[data-act=to-facts]")
    page.wait_for_selector(".topic")
    page.click("#tab-practice")
    page.wait_for_selector(".overall")
    shot(page, "40-practice-after", full=True)
    page.click("[data-act=weak-all]")
    page.wait_for_selector(".topic")
    shot(page, "41-facts-weak")

    # English
    page.click("#langbtn")
    page.evaluate("window.scrollTo(0,0)")
    shot(page, "50-facts-en")
    page.click("[data-act=filter][data-f=all]")
    page.click("#tab-practice")
    page.wait_for_selector(".overall")
    shot(page, "51-practice-en", full=True)
    page.click("[data-act=start]")
    page.wait_for_selector(".quiz")
    shot(page, "52-quiz-en")
    page.locator(".opt").first.click()
    shot(page, "53-quiz-en-fb", full=True)
    # leave mid-set, then come back to it
    page.click("[data-act=pause]")
    page.wait_for_selector("[data-act=resume]")
    shot(page, "54-resume-en")
    page.reload()
    page.wait_for_selector("[data-act=resume]")
    page.click("[data-act=resume]")
    page.wait_for_selector("#nextbtn")

    # end the unfinished set early: asks first, then files it as a short set
    page.click("[data-act=pause]")
    before = state(page)["done"]
    page.click("[data-act=drop]")
    page.wait_for_selector("#confirm[open]")
    shot(page, "55-confirm-en")
    page.click("#confirm-no")
    assert state(page)["current"] is not None
    page.click("[data-act=drop]")
    page.click("#confirm-yes")
    page.wait_for_selector("[data-act=start]")
    st = state(page)
    assert st["current"] is None and st["done"] == before + 1 and st["history"][-1]["partial"], st["history"][-1]

    # about sheet, and clearing all progress from it
    page.click("[data-act=about]")
    page.wait_for_selector("#about[open]")
    shot(page, "60-about-en")
    page.click("#about-reset")
    page.wait_for_selector("#confirm[open]")
    page.click("#confirm-yes")
    page.wait_for_selector(".toast.is-on")
    st = state(page)
    assert st["done"] == 0 and not st["facts"] and st["lang"] == "en", "reset keeps only the language"

    # a wide screen
    page.set_viewport_size({"width": 1180, "height": 820})
    page.click("#tab-facts")
    page.wait_for_selector(".topic")
    shot(page, "70-desktop-facts")

    print("question forms seen:", ", ".join(sorted(seen_kinds)))
    browser.close()

if errors:
    print("CONSOLE ERRORS:")
    for e in errors:
        print("  ", e)
    sys.exit(1)
print("browser check OK")
