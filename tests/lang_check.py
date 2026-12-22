"""The two fixed-language addresses, .../EN/ and .../CN/.

    python3 tests/pages_server.py 8765 &
    python3 tests/lang_check.py http://localhost:8765/nj-driver-test-review/ /tmp/shots

Needs the pages server (it answers missing addresses with 404.html, as GitHub
Pages does), Playwright for Python and a Chrome install.
"""
import json
import sys

from playwright.sync_api import sync_playwright

from common import sign_in, state

url = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8765/nj-driver-test-review/"
out = sys.argv[2] if len(sys.argv) > 2 else "/tmp/shots"
assert url.endswith("/")
errors, bad, outside = [], [], []


def watch(page):
    page.on("console", lambda m: errors.append(f"{page.url}: {m.text}") if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(f"{page.url}: uncaught: {e}"))
    page.on("response", lambda r: bad.append(f"{r.status} {r.url}") if r.status >= 400 else None)
    page.on("request", lambda r: outside.append(r.url) if not r.url.startswith(url) and not r.url.startswith("data:") else None)


def lang_of(page):
    return page.evaluate("document.documentElement.lang")


def at_top(page):
    """The must-know row at the top of the reading area and its height on screen."""
    return page.evaluate(
        """() => { const line = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--stick')) || 0;
                   for (const r of document.querySelectorAll('#factlist .fact')) {
                     const b = r.getBoundingClientRect();
                     if (b.bottom > line) return { fid: r.dataset.fid, y: Math.round(b.top) };
                   } return null; }"""
    )


def row_y(page, fid):
    return page.evaluate("f => Math.round(document.querySelector('#factlist .fact[data-fid=\"' + f + '\"]').getBoundingClientRect().top)", fid)


with sync_playwright() as p:
    browser = p.chromium.launch(channel="chrome", headless=True)
    ctx = browser.new_context(viewport={"width": 1280, "height": 720})
    page = ctx.new_page()
    watch(page)

    # ---------------------------------------------------------------- 1
    # each address opens in its language, with its words in place before any script runs
    raw = ctx.request.get(url + "EN/").text()
    assert '<h1 id="apptitle">NJ driver test review</h1>' in raw and '<html lang="en"' in raw
    raw = ctx.request.get(url + "CN/").text()
    assert '<h1 id="apptitle">新泽西驾照笔试复习</h1>' in raw and '<html lang="zh-Hans"' in raw

    page.goto(url + "EN/")
    page.wait_for_selector(".gate")
    assert lang_of(page) == "en" and page.evaluate("document.getElementById('gate-title').textContent") == "Enter a name to start"
    sign_in(page)
    page.wait_for_selector(".topic")
    page.evaluate("document.fonts.ready")
    assert lang_of(page) == "en" and page.title() == "NJ driver test review"
    assert page.evaluate("document.querySelector('#t-lic h2').textContent") == "Licenses & GDL"
    assert page.evaluate("document.getElementById('langbtn').textContent") == "中文"
    assert state(page)["lang"] == "en"
    assert page.evaluate("NJ.facts.length") == 342
    assert page.evaluate("getComputedStyle(document.getElementById('side')).position") == "sticky", "stylesheet applied"
    assert page.evaluate("[...document.fonts].some(f => f.status === 'loaded')"), "typeface loaded"
    assert page.evaluate("document.querySelector('.skip').href").endswith("/EN/#main"), "the skip link stays on this page"
    page.screenshot(path=f"{out}/lang-1-en.png")

    page.goto(url + "CN/")
    page.wait_for_selector(".topic")
    assert lang_of(page) == "zh-Hans" and page.title() == "新泽西驾照笔试复习"
    assert page.evaluate("document.querySelector('#t-lic h2').textContent") == "驾照与 GDL"
    assert page.evaluate("document.getElementById('langbtn').textContent") == "EN"
    assert state(page)["lang"] == "zh"
    page.screenshot(path=f"{out}/lang-2-cn.png")
    print("1 each address opens in its own language: OK")

    # ---------------------------------------------------------------- 2
    # the language button moves between the two addresses and keeps your place
    page.locator('.toc-item[data-topic="park"]').click()
    page.mouse.move(800, 400)
    page.mouse.wheel(0, 620)
    page.wait_for_timeout(200)
    before = at_top(page)
    assert before, "a row is at the top of the reading area"
    page.locator("#langbtn").click()
    page.wait_for_url("**/EN/")
    page.wait_for_selector(".topic")
    page.wait_for_load_state("load")
    page.evaluate("document.fonts.ready")
    page.wait_for_timeout(150)
    assert lang_of(page) == "en"
    after_y = row_y(page, before["fid"])
    assert abs(after_y - before["y"]) <= 3, f"place kept across addresses: row {before['fid']} was at {before['y']}, now {after_y}"
    assert page.evaluate("document.querySelector('.toc-item[aria-current]').dataset.topic") == "park"
    page.screenshot(path=f"{out}/lang-3-switched.png")

    # filter and search come along too
    page.locator("[data-act=filter][data-f=core]").click()
    page.keyboard.press("/")
    page.keyboard.type("hydrant")
    page.wait_for_timeout(250)
    shown_en = page.evaluate("[...document.querySelectorAll('#factlist .fact')].map(r => r.dataset.fid)")
    assert 0 < len(shown_en) < 10
    page.locator("#langbtn").click()
    page.wait_for_url("**/CN/")
    page.wait_for_selector("#factlist")
    assert page.evaluate("document.getElementById('search').value") == "hydrant"
    assert page.evaluate("document.querySelector('.seg.is-on').dataset.f") == "core"
    assert page.evaluate("[...document.querySelectorAll('#factlist .fact')].map(r => r.dataset.fid)") == shown_en
    page.locator("[data-act=clear-filter], [data-act=filter][data-f=all]").first.click()
    page.fill("#search", "")
    page.wait_for_timeout(250)
    print("2 the language button moves between the addresses, keeping place, filter and search: OK")

    # ---------------------------------------------------------------- 3
    # progress is one record, whichever address you use
    page.goto(url + "EN/#practice")
    page.wait_for_selector("[data-act=start]")
    assert page.evaluate("document.querySelector('.tab[aria-current]').id") == "tab-practice"
    page.locator("[data-act=start]").click()
    for _ in range(3):
        page.wait_for_selector(".opt")
        page.keyboard.press("1")
        page.wait_for_selector("#nextbtn")
        page.keyboard.press("Enter")
    page.keyboard.press("Escape")
    page.wait_for_selector("[data-act=resume]")
    page.locator("#langbtn").click()
    page.wait_for_url("**/CN/#practice")
    page.wait_for_selector("[data-act=resume]")
    cur = state(page)["current"]
    assert cur and len(cur["ans"]) == 3 and lang_of(page) == "zh-Hans", "the set in progress is there in the other language"
    page.locator("[data-act=resume]").click()
    for _ in range(7):
        page.wait_for_selector(".opt")
        page.keyboard.press("1")
        page.wait_for_selector("#nextbtn")
        page.keyboard.press("Enter")
    page.wait_for_selector(".result")
    # from the results, the other language shows the same results
    page.locator("#langbtn").click()
    page.wait_for_url("**/EN/#practice")
    page.wait_for_selector(".result")
    assert page.evaluate("document.querySelector('.page-title').textContent").startswith("Results for set 1")
    assert state(page)["done"] == 1
    page.screenshot(path=f"{out}/lang-4-results-en.png")
    print("3 progress and a set in progress are shared by both addresses: OK")

    # ---------------------------------------------------------------- 4
    # the plain address still works as before: the button changes language in place
    page.goto(url)
    page.wait_for_selector(".topic")
    assert lang_of(page) == "en", "the plain address opens in the language used last"
    page.locator('.toc-item[data-topic="alc"]').click()
    page.mouse.move(800, 400)
    page.mouse.wheel(0, 500)
    page.wait_for_timeout(200)
    before = at_top(page)
    page.locator("#langbtn").click()
    page.wait_for_timeout(150)
    assert page.url == url and lang_of(page) == "zh-Hans", "plain address: language changes without leaving it"
    assert abs(row_y(page, before["fid"]) - before["y"]) <= 3, "plain address: place kept when the language changes"
    print("4 the plain address changes language in place and keeps your place: OK")

    # ---------------------------------------------------------------- 5
    # addresses typed another way
    assert not bad, bad
    not_there = [url + "no-such-page"]  # the only requests allowed to fail from here to the end of this part
    for typed, lands in (("en", "EN/"), ("cn", "CN/"), ("En/", "EN/"), ("zh", "CN/"), ("cn#practice", "CN/#practice"), ("EN", "EN/"), ("CN", "CN/")):
        if typed not in ("EN", "CN"):  # those two only lack the closing slash, which the server adds
            not_there.append(url + typed.split("#")[0])
        page.goto(url + typed)
        page.wait_for_url(url + lands)
        page.wait_for_selector("#main > *")
        want = "en" if lands.startswith("EN") else "zh-Hans"
        assert lang_of(page) == want, (typed, lang_of(page))
    page.goto(url + "EN/index.html")
    page.wait_for_selector(".topic")
    assert lang_of(page) == "en"
    resp = page.goto(url + "no-such-page")
    assert resp.status == 404 and "Page not found" in page.content()
    assert page.locator("#go-en").count() == 1 and page.locator("#go-cn").count() == 1
    page.screenshot(path=f"{out}/lang-5-not-found.png")
    surprise = [b for b in bad if b.split(" ", 1)[1] not in not_there]
    assert not surprise, surprise
    bad.clear()
    print("5 lower-case and similar spellings are sent on; an unknown address says so: OK")

    # ---------------------------------------------------------------- 6
    # a phone, touch only
    phone = browser.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=2)
    pp = phone.new_page()
    watch(pp)
    pp.goto(url + "CN/")
    pp.wait_for_selector(".gate")
    assert pp.evaluate("document.getElementById('gate-title').textContent") == "先输入一个名字"
    sign_in(pp, "手机")
    pp.wait_for_selector(".topic")
    assert lang_of(pp) == "zh-Hans" and pp.evaluate("getComputedStyle(document.querySelector('.chipbar')).display") != "none"
    pp.locator("#langbtn").tap()
    pp.wait_for_url("**/EN/")
    pp.wait_for_selector(".topic")
    assert lang_of(pp) == "en"
    assert pp.evaluate("document.documentElement.scrollWidth - innerWidth") <= 0
    pp.screenshot(path=f"{out}/lang-6-phone-en.png")
    phone.close()
    print("6 phone: OK")

    # ---------------------------------------------------------------- 7
    # offline: both addresses come from the saved copy
    page.goto(url + "EN/")
    page.wait_for_selector(".topic")
    scope = page.evaluate("""async () => { const r = await navigator.serviceWorker.register('../sw.js'); await navigator.serviceWorker.ready; return r.scope; }""")
    assert scope == url, scope
    page.wait_for_function("navigator.serviceWorker.controller !== null", timeout=15000)
    ctx.set_offline(True)
    for path, want in (("EN/", "en"), ("CN/", "zh-Hans"), ("EN/index.html", "en"), ("CN/#practice", "zh-Hans")):
        page.goto(url + path)
        page.wait_for_selector("#main > *")
        assert lang_of(page) == want and page.evaluate("NJ.facts.length") == 342, path
        assert page.evaluate("getComputedStyle(document.body).backgroundColor") == "rgb(228, 229, 224)", "styled offline"
    page.goto(url + "CN/")
    page.wait_for_selector(".topic")
    page.locator("#langbtn").click()
    page.wait_for_url("**/EN/")
    page.wait_for_selector(".topic")
    page.screenshot(path=f"{out}/lang-7-offline-en.png")
    ctx.set_offline(False)
    print("7 offline: both addresses load and switch from the saved copy: OK")

    browser.close()

real = [e for e in errors if "ERR_INTERNET_DISCONNECTED" not in e and "404" not in e]
print("requests outside the site:", outside or "none")
print("failed requests:", bad or "none")
print("console errors:", real or "none")
assert not outside and not bad and not real
print("language address check OK")
