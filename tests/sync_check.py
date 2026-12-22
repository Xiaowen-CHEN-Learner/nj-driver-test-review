"""Progress kept with a Claude account: the same name has the same progress on
every device.

    python3 tests/pages_server.py 8765 &
    python3 tests/sync_check.py http://localhost:8765/nj-driver-test-review/ /tmp/shots

Each device is a browser of its own; all of them run "inside Claude" by way
of tests/claude_stand_in.py and share its store.

Needs Playwright for Python and a Chrome install.
"""
import json
import sys
import time

from playwright.sync_api import sync_playwright

from claude_stand_in import Store, attach, republish
from common import sign_in, state

url = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8765/nj-driver-test-review/"
out = sys.argv[2] if len(sys.argv) > 2 else "/tmp/shots"
errors = []

XAVIER = "u_Xavier0000000000000001"
OTHER = "u_Someone000000000000002"


def watch(page):
    page.on("console", lambda m: errors.append(f"{page.url}: {m.text}") if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(f"{page.url}: uncaught: {e}"))


def pack(page):
    """The synced part of whoever is studying in this tab, as the app packs it."""
    return page.evaluate("NJ.merge.pack(JSON.parse(localStorage.getItem('njdt.u.' + sessionStorage.getItem('njdt.who'))))")


def meta(page):
    return state(page).get("_sync")


def status(page):
    """What the name plate says about saving: sync, busy, late, stop, none, wait - or None if it says nothing."""
    return page.evaluate("(() => { const e = document.getElementById('who-sync'); return !e || e.hidden ? null : e.className.replace('who-sync is-', ''); })()")


def wait_status(page, want, timeout=9000):
    # (the name plate is not on screen while a question is, on a wide window; it is kept up to date all the same)
    page.wait_for_selector(f"#who-sync.is-{want}:not([hidden])", timeout=timeout, state="attached")


def names(page):
    return page.evaluate("[...document.querySelectorAll('.who-pick-name')].map(e => e.textContent)")


def toast(page):
    return page.evaluate("(() => { const e = document.getElementById('toast'); return e.classList.contains('is-on') ? e.textContent : ''; })()")


def answer(page, count=1, right=True):
    """Answer the next questions of the set on screen and go on after each."""
    for _ in range(count):
        page.wait_for_selector(".opt:not([disabled])")
        cur = state(page)["current"]
        q = cur["qs"][cur["i"]]
        pick = next(k for k, o in enumerate(q["opts"]) if bool(o["ok"]) == right)
        page.keyboard.press(str(pick + 1))
        page.wait_for_selector("#nextbtn")
        page.keyboard.press("Enter")
        page.wait_for_function("() => !document.getElementById('nextbtn')")


def start_set(page):
    page.locator("#tab-practice").click()
    page.locator("[data-act=start]").click()
    page.wait_for_selector(".opt")


def to_question(page):
    """Get to the question of the set in progress, from wherever this tab is."""
    if page.evaluate("!!document.querySelector('.quiz')"):
        return
    page.evaluate("location.hash = '#practice'")
    page.wait_for_selector("[data-act=resume]")
    page.locator("[data-act=resume]").click()
    page.wait_for_selector(".opt")


def seen(page):
    """How often each fact has been answered, in this tab's record."""
    return {f: r["seen"] for f, r in state(page)["facts"].items() if r["seen"]}


def settle(store, seconds=3.6):
    """Wait past the pause before a save; returns how many saves happened meanwhile."""
    before = len(store.saves)
    time.sleep(seconds)
    return len(store.saves) - before




with sync_playwright() as p:
    browser = p.chromium.launch(channel="chrome", headless=True)
    store = Store()

    def device(name, uid=XAVIER, viewport=None, **options):
        store.device(name, uid, **options)
        ctx = browser.new_context(viewport=viewport or {"width": 1280, "height": 720})
        attach(ctx, store, name)
        page = ctx.new_page()
        watch(page)
        return ctx, page

    # ---------------------------------------------------------------- 1
    # outside Claude nothing is said about an account, and nothing is sent anywhere
    ctx0 = browser.new_context(viewport={"width": 1280, "height": 720})
    plain = ctx0.new_page()
    watch(plain)
    plain.goto(url)
    plain.wait_for_selector(".gate")
    assert "只保存在这台设备的这个浏览器里" in plain.evaluate("document.getElementById('gate-note').textContent")
    assert plain.evaluate("document.getElementById('gate-sync').hidden")
    sign_in(plain, "Xavier")
    assert status(plain) is None, "no word about an account outside Claude"
    assert plain.evaluate("NJ.sync.mode()") == "off"
    start_set(plain)
    answer(plain, 2)
    assert state(plain).get("_sync") is None, "nothing about an account is stored with the progress"
    plain.evaluate("document.querySelector('[data-act=pause]').click()")
    plain.locator("[data-act=about]").click()
    assert "只保存在这台设备的这个浏览器里" in plain.evaluate("document.getElementById('about-body').textContent")
    assert store.attempts == [] and store.saves == []
    ctx0.close()
    print("1 outside Claude: progress stays in the browser, as before: OK")

    # ---------------------------------------------------------------- 2
    # inside Claude the first device saves what is done under a name
    ctxA, A = device("A")
    A.goto(url)
    A.wait_for_selector(".gate")
    A.wait_for_function("() => document.getElementById('gate-note').textContent.includes('Claude')")
    assert A.evaluate("NJ.sync.mode()") == "on"
    A.wait_for_function("() => document.getElementById('gate-sync').hidden")
    assert names(A) == [], "nothing is saved with this account yet"
    A.screenshot(path=f"{out}/sync-1-gate-empty.png")
    key = A.evaluate("NJ.merge.key('Xavier')")

    sign_in(A, "Xavier")
    wait_status(A, "sync")
    assert settle(store) == 0 and store.attempts == [], "opening a name saves nothing: there is nothing to save yet"
    assert A.evaluate("document.getElementById('who-sync').textContent") == "已保存到账号"

    start_set(A)
    answer(A, 3)
    assert status(A) == "busy", "a change waiting to be saved is shown as such"
    wait_status(A, "sync")
    doc = store.get(XAVIER, key)
    assert doc and doc["v"] == 1 and doc["name"] == "Xavier" and doc["epoch"] == 0 and not doc.get("gone")
    assert doc["state"] == pack(A), "what is saved is exactly this device's progress"
    assert len(json.loads(doc["state"])["current"]["ans"]) == 3
    assert 1 <= len(store.saves_by("A")) <= 3, f"three quick answers make few saves, not one each time something is drawn ({len(store.saves_by('A'))})"
    assert all(path == f"data/users/{XAVIER}/{key}" for _, path, _ in store.saves), "everything goes to this person's own place, under the name's key"
    m = meta(A)
    assert m and m["uid"] == XAVIER and m["rid"] == doc["rid"] and m["vv"] == doc["vv"], "the device remembers which saved copy it matches"
    # what is saved holds no wording of questions, only which were drawn
    assert "qs" in json.loads(doc["state"])["current"] and "zh" not in json.dumps(json.loads(doc["state"])["current"]["qs"])
    A.screenshot(path=f"{out}/sync-2-saved.png")

    # a reload carries on and saves nothing new
    A.reload()
    A.wait_for_selector("[data-act=resume]")
    wait_status(A, "sync")
    assert settle(store) == 0, "nothing changed, nothing saved"
    A.locator("[data-act=resume]").click()
    A.wait_for_selector(".opt")
    print(f"2 the first device saves what is done under a name ({len(store.saves_by('A'))} saves for a started set and three answers): OK")

    # ---------------------------------------------------------------- 3
    # a second device finds the name and carries on where the first left off
    ctxB, B = device("B", viewport={"width": 390, "height": 780})
    B.goto(url)
    B.wait_for_selector(".who-pick")
    assert names(B) == ["Xavier"], "the name saved with the account is offered"
    assert B.evaluate("localStorage.getItem('njdt.users')") in (None, '{"v":1,"list":[],"lang":null}'), "though it has never been used in this browser"
    B.screenshot(path=f"{out}/sync-3-gate-other-device.png")
    B.locator(".who-pick").click()
    B.wait_for_selector("body:not(.is-gate) #main > *")
    assert pack(B) == pack(A) == store.get(XAVIER, key)["state"], "the second device opens with the first one's progress"
    wait_status(B, "sync")
    assert settle(store) == 0 and not store.saves_by("B"), "taking up saved progress is not a change to save"

    B.locator("#tab-practice").click()
    B.wait_for_selector("[data-act=resume]")
    assert "已答 3 题" in B.evaluate("document.querySelector('.panel.next').textContent")
    B.locator("[data-act=resume]").click()
    assert B.evaluate("document.querySelector('.quiz-count').textContent") == "4 / 10"
    answer(B, 2)
    wait_status(B, "sync")
    # the first device, still open on its question, follows along by itself
    A.wait_for_function("() => document.querySelector('.quiz-count') && document.querySelector('.quiz-count').textContent === '6 / 10'")
    assert toast(A) == "已更新为其他设备上的最新进度"
    assert pack(A) == pack(B) == store.get(XAVIER, key)["state"]
    assert status(A) == "sync"
    assert settle(store) == 0, "and the two do not keep saving at each other"
    A.screenshot(path=f"{out}/sync-4-follows.png")
    print("3 a second device opens the name with the same progress; the first follows live: OK")

    # ---------------------------------------------------------------- 4
    # typing the name, in another spelling, is the same name
    ctxC, C = device("C")
    C.goto(url)
    C.wait_for_selector(".who-pick")
    C.fill("#who-input", "  xavier ")
    C.keyboard.press("Enter")
    C.wait_for_selector("body:not(.is-gate) #main > *")
    assert pack(C) == pack(A)
    assert C.evaluate("document.getElementById('who-name').textContent") == "正在复习：Xavier", "the name keeps the spelling it was saved under"
    assert settle(store, 3.0) == 0
    print("4 the name typed in another spelling is the same name: OK")

    # ---------------------------------------------------------------- 5
    # finishing the set on one device closes it on the others
    answer(B, 5)
    B.wait_for_selector(".result")
    wait_status(B, "sync")
    A.wait_for_selector("[data-act=start]")
    assert A.evaluate("document.querySelector('.quiz')") is None, "the question that was on screen belongs to a set that is over"
    assert state(A)["done"] == 1 and state(A)["current"] is None and len(state(A)["history"]) == 1
    assert pack(A) == pack(B) == pack(C) == store.get(XAVIER, key)["state"]
    assert B.evaluate("!!document.querySelector('.result')"), "the device that finished keeps its results page"
    assert settle(store, 3.0) == 0
    print("5 a set finished on one device is finished on all: OK")

    def converged(pages, timeout=20.0):
        """Wait until these tabs and the saved copy all hold the same progress; returns it."""
        end = time.time() + timeout
        while True:
            doc = store.get(XAVIER, key)
            packs = [pack(pg) for pg in pages]
            if doc and not doc.get("gone") and all(x == doc["state"] for x in packs):
                return doc
            assert time.time() < end, "the devices did not come to the same progress: " + ", ".join(str(len(x)) for x in packs) + f" vs saved {len(doc['state']) if doc and 'state' in doc else doc}"
            time.sleep(0.15)

    # ---------------------------------------------------------------- 6
    # study on two devices that cannot hear of each other, then they can: nothing is lost
    store.devices["A"]["online"] = False
    mark, tried_before = len(store.saves), len(store.attempts)
    start_set(A)
    answer(A, 1, right=False)
    answer(A, 1)
    wait_status(A, "late")
    assert A.evaluate("document.getElementById('who-sync').textContent") == "暂未连接"
    a_seen, a_set = seen(A), state(A)["current"]["id"]
    a_missed = state(A)["current"]["ans"][0]["fid"]
    assert not any(d == "A" for d, _, _ in store.saves[mark:]) and any(d == "A" for d, _ in store.attempts[tried_before:]), "its saves were tried and did not get through"

    B.locator("[data-act=start]").click()
    B.wait_for_selector(".opt")
    answer(B, 3)
    wait_status(B, "sync")
    b_seen, b_set = seen(B), state(B)["current"]["id"]
    assert a_set != b_set, "each device drew a set of its own"

    store.devices["A"]["online"] = True
    doc = converged([A, B, C])
    merged = json.loads(doc["state"])
    got = {f: r["seen"] for f, r in merged["facts"].items() if r["seen"]}
    for f, n in list(a_seen.items()) + list(b_seen.items()):
        assert got.get(f, 0) >= n, f"an answer to {f} was lost"
    assert merged["done"] == 2 and [e["total"] for e in merged["history"]] == [10, 2], "the set left on the first device is filed as a short set"
    assert merged["history"][1]["id"] == a_set and merged["history"][1]["partial"]
    assert merged["current"]["id"] == b_set and len(merged["current"]["ans"]) == 3, "the set used last carries on"
    assert merged["facts"][a_missed]["box"] == 0 and merged["facts"][a_missed]["due"] <= merged["done"] + 1, "what was missed in the short set is due straight away"
    A.wait_for_selector("[data-act=resume]")
    assert A.evaluate("document.querySelector('.quiz')") is None and "已答 3 题" in A.evaluate("document.querySelector('.panel.next').textContent")
    assert B.evaluate("document.querySelector('.quiz-count').textContent") == "4 / 10", "the device whose set carries on stays on its question"
    wait_status(A, "sync")
    assert settle(store) == 0, "once together, they stop saving"
    A.screenshot(path=f"{out}/sync-5-merged.png")
    print("6 two devices that studied apart come together without losing an answer: OK")

    # ---------------------------------------------------------------- 7
    # two tabs of one browser are two pages like any others
    A2 = ctxA.new_page()
    watch(A2)
    A2.goto(url + "#practice")
    A2.wait_for_selector(".who-pick")
    assert names(A2) == ["Xavier"]
    A2.locator(".who-pick").click()
    A2.wait_for_selector("[data-act=resume]")
    A2.locator("[data-act=resume]").click()
    answer(A2, 1)
    A.wait_for_function("() => document.querySelector('.panel.next') && document.querySelector('.panel.next').textContent.includes('已答 4 题')")
    A.locator("[data-act=resume]").click()
    answer(A, 1)
    A2.wait_for_function("() => document.querySelector('.quiz-count') && document.querySelector('.quiz-count').textContent === '6 / 10'")
    B.wait_for_function("() => document.querySelector('.quiz-count') && document.querySelector('.quiz-count').textContent === '6 / 10'")
    doc = converged([A, B, C])
    assert len(json.loads(doc["state"])["current"]["ans"]) == 5, "neither tab's answer displaced the other's"
    A2.close()
    print("7 two tabs in one browser keep each other up to date: OK")

    # ---------------------------------------------------------------- 8
    # clearing a name's progress clears it everywhere, also on a device that was away
    store.devices["C"]["online"] = False
    C.locator("#tab-practice").click()
    C.locator("[data-act=resume]").click()
    answer(C, 1)  # a change the others never hear of
    stale = pack(C)

    B.keyboard.press("Escape")
    B.locator("[data-act=about]").click()
    assert "保存在你的 Claude 账号里" in B.evaluate("document.getElementById('about-body').textContent")
    B.locator("#about-reset").click()
    assert "所有设备上都会清除" in B.evaluate("document.getElementById('confirm-text').textContent")
    B.screenshot(path=f"{out}/sync-6-clear-confirm.png")
    B.locator("#confirm-yes").click()
    B.wait_for_function("() => !document.querySelector('dialog[open]')")
    empty = B.evaluate("NJ.merge.pack(NJ.engine.newState())")
    assert pack(B) == empty
    doc = converged([A, B])
    assert doc["state"] == empty and doc["epoch"] > 0, "the cleared record is what is saved now"
    A.wait_for_selector("[data-act=start]")
    assert state(A)["done"] == 0 and not state(A)["facts"] and A.evaluate("document.querySelector('.quiz')") is None

    store.devices["C"]["online"] = True
    converged([A, B, C])
    assert pack(C) == empty != stale, "the device that was away takes the cleared record; what it did before the clearing does not come back"
    C.wait_for_selector("[data-act=start]")
    assert settle(store) == 0
    print("8 clearing a name's progress clears it on every device: OK")

    # ---------------------------------------------------------------- 9
    # deleting a name deletes it everywhere; the name can be used again afterwards
    start_set(A)
    answer(A, 2)
    converged([A, B, C])
    before = store.get(XAVIER, key)

    C.locator("#who-switch").click()
    C.wait_for_selector(".who-del")
    C.locator(".who-del").click()
    assert "所有设备上都会删除" in C.evaluate("document.getElementById('confirm-text').textContent")
    C.locator("#confirm-yes").click()
    C.wait_for_function("() => !document.querySelector('.who-pick')")
    assert toast(C) == "已删除「Xavier」"
    tomb = store.get(XAVIER, key)
    assert tomb["gone"] is True and tomb["epoch"] > before["epoch"] and "state" not in tomb, "what is saved now only says the name is gone"
    for pg in (A, B):
        pg.wait_for_selector(".gate")
        assert toast(pg) == "「Xavier」已在另一台设备上删除"
        assert names(pg) == []
        assert pg.evaluate("Object.keys(localStorage).filter(k => k.startsWith('njdt.u.')).length") == 0, "its progress is gone from this browser too"
        assert json.loads(pg.evaluate("localStorage.getItem('njdt.users')"))["list"] == []
    A.screenshot(path=f"{out}/sync-7-deleted-elsewhere.png")

    sign_in(A, "Xavier")
    assert pack(A) == empty, "the name starts from nothing"
    assert settle(store, 3.0) == 0, "and nothing is saved until something is done"
    start_set(A)
    answer(A, 1)
    wait_status(A, "sync")
    again = store.get(XAVIER, key)
    assert not again.get("gone") and again["epoch"] > tomb["epoch"] and again["state"] == pack(A)
    for pg in (B, C):
        pg.wait_for_selector(".who-pick")
        assert names(pg) == ["Xavier"]
    print("9 deleting a name deletes it on every device, and it can be started afresh: OK")

    # ---------------------------------------------------------------- 10
    # another person's account is another place: same name, separate progress
    ctxD, D = device("D", uid=OTHER)
    D.goto(url)
    D.wait_for_selector(".gate")
    D.wait_for_function("() => NJ.sync.settled()")
    assert names(D) == [], "someone else's names are not offered"
    sign_in(D, "Xavier")
    assert pack(D) == empty
    start_set(D)
    answer(D, 4)
    wait_status(D, "sync")
    assert store.get(OTHER, key)["state"] == pack(D)
    assert store.get(XAVIER, key) == again, "the first person's progress is untouched"
    ctxD.close()
    print("10 a different Claude account has its own names and progress: OK")

    # ---------------------------------------------------------------- 11
    # progress that so far lived only in a browser joins the account's when that browser first syncs
    ctxP = browser.new_context(viewport={"width": 1280, "height": 720})
    P = ctxP.new_page()
    watch(P)
    P.goto(url)
    sign_in(P, "xavier")
    start_set(P)
    answer(P, 10)
    P.wait_for_selector(".result")
    local_only = P.evaluate("JSON.stringify(Object.fromEntries(Object.keys(localStorage).filter(k => k.startsWith('njdt.')).map(k => [k, localStorage.getItem(k)])))")
    p_seen = seen(P)
    ctxP.close()

    ctxE, E = device("E")
    ctxE.add_init_script("(() => { if (localStorage.getItem('njdt.users')) return; const o = " + local_only + "; for (const k in o) localStorage.setItem(k, o[k]); })()")
    E.goto(url)
    E.wait_for_selector(".who-pick")
    assert names(E) == ["xavier"], "the browser's own name is offered once, under the browser's spelling"
    E.locator(".who-pick").click()
    E.wait_for_selector("body:not(.is-gate) #main > *")
    doc = converged([A, E])
    joined = json.loads(doc["state"])
    got = {f: r["seen"] for f, r in joined["facts"].items() if r["seen"]}
    for f, n in list(p_seen.items()) + list(seen(A).items()):
        assert got.get(f, 0) >= n
    assert joined["done"] == 1 and joined["history"][0]["total"] == 10 and len(joined["current"]["ans"]) == 1, "the browser's finished set and the account's set in progress are both there"
    assert doc["name"] == "Xavier", "the saved name keeps its first spelling"
    assert settle(store) == 0
    print("11 progress that lived only in a browser is joined to the account's, not replaced by it: OK")

    # ---------------------------------------------------------------- 12
    # the store cannot be reached: study goes on from the copy kept on the device, and nothing is saved blind
    kept = {key: json.dumps(store.get(XAVIER, key), ensure_ascii=False)}
    ctxF, F = device("F", online=False, cached=kept)
    F.clock.install()
    F.goto(url)
    F.wait_for_selector(".who-pick")
    assert names(F) == ["Xavier"], "the copy kept from an earlier visit is shown meanwhile"
    assert F.evaluate("document.getElementById('gate-sync').textContent") == "正在查找保存在你 Claude 账号里的进度…"
    F.clock.fast_forward(11000)
    F.wait_for_function("() => document.getElementById('gate-sync').textContent.startsWith('暂时连不上')")
    F.screenshot(path=f"{out}/sync-8-cannot-reach.png")
    F.locator(".who-pick").click()
    F.wait_for_function("() => document.getElementById('gate-sync').textContent === '正在载入已保存的进度…'")
    F.clock.fast_forward(3000)
    F.wait_for_selector("body:not(.is-gate) #main > *")
    assert pack(F) == doc["state"], "it opens with the kept copy"
    assert status(F) == "late"
    F.locator("#tab-practice").click()
    F.locator("[data-act=resume]").click()
    answer(F, 1)
    F.clock.fast_forward(8000)
    assert status(F) == "late" and not any(d == "F" for d, _ in store.attempts), "nothing is saved before the store has answered"
    to_question(A)
    answer(A, 1, right=False)
    wait_status(A, "sync")
    store.devices["F"]["online"] = True
    doc = converged([A, E, F])
    assert len(json.loads(doc["state"])["current"]["ans"]) >= 2
    wait_status(F, "sync")
    print("12 while the store cannot be reached study goes on, and what was done is brought in afterwards: OK")

    # ---------------------------------------------------------------- 13
    # someone who may read but not save: study goes on in the browser, with no stream of refused saves
    ctxG, G = device("G", refuse="invalid_argument")
    G.goto(url + "#practice")
    G.wait_for_selector(".who-pick")
    G.locator(".who-pick").click()
    G.wait_for_selector("[data-act=resume]")
    assert pack(G) == doc["state"]
    G.locator("[data-act=resume]").click()
    answer(G, 1)
    wait_status(G, "stop")
    assert G.evaluate("document.getElementById('who-sync').textContent") == "无法保存到账号"
    time.sleep(6)
    assert len([1 for d, _ in store.attempts if d == "G"]) == 1, "a refused save is not tried over and over"
    assert pack(G) != store.get(XAVIER, key)["state"] and store.get(XAVIER, key) == doc, "its answer is kept in the browser; the saved copy is as it was"
    ctxG.close()
    print("13 where saving is refused, study carries on in the browser: OK")

    # ---------------------------------------------------------------- 14
    # a save that fails for a while is tried again, later each time, until it gets through
    ctxH, H = device("H", fail_next=["unavailable", "resource_exhausted"])
    H.clock.install()
    H.goto(url + "#practice")
    H.wait_for_selector(".who-pick")
    H.locator(".who-pick").click()
    H.wait_for_selector("[data-act=resume]")
    H.locator("[data-act=resume]").click()
    answer(H, 1)
    H.clock.fast_forward(3000)
    wait_status(H, "late")
    tried = lambda: len([1 for d, _ in store.attempts if d == "H"])
    assert tried() == 1
    H.clock.fast_forward(6000)
    H.wait_for_function("() => true")
    time.sleep(0.3)
    assert tried() == 2 and status(H) == "late"
    H.clock.fast_forward(90000)
    wait_status(H, "sync")
    assert tried() == 3
    doc = converged([A, E, F, H])
    ctxH.close()
    print("14 a save that cannot get through is tried again until it does: OK")

    # ---------------------------------------------------------------- 15
    # documents this app did not write: nothing in them is run, shown as markup, or written over
    BAD = "u_Hostile000000000000003"
    dialogs = []
    ctxI, I = device("I", uid=BAD)
    I.on("dialog", lambda d: (dialogs.append(d.message), d.dismiss()))
    sound = doc["state"]
    k = lambda name: A.evaluate("n => NJ.merge.key(NJ.merge.clean(n))", name)
    markup = "<svg onload=alert(1)>"
    ok_doc = lambda name, **over: dict({"v": 1, "name": name, "epoch": 0, "vv": {"w1": 1}, "rid": "r0001", "at": 5, "state": sound}, **over)
    store.put(BAD, k(markup), ok_doc(markup))
    hostile = json.loads(sound)
    hostile["done"] = '<img src=x onerror=alert(2)>'
    hostile["scope"] = '"><script>alert(3)</script>'
    hostile["history"][0]["n"] = '<b onmouseover=alert(4)>x</b>'
    hostile["history"][0]["score"] = "<i>9</i>"
    hostile["current"]["n"] = "<script>alert(5)</script>"
    hostile["current"]["qs"][0]["role"] = 'x"><img src=x onerror=alert(6)>'
    fid = next(f for f, r in hostile["facts"].items() if r["seen"])
    hostile["facts"][fid]["lw"] = "<img src=x onerror=alert(7)>"
    hostile["facts"]["<img src=x onerror=alert(8)>"] = hostile["facts"][fid]
    store.put(BAD, k("Mallory"), ok_doc("Mallory", state=json.dumps(hostile)))
    store.put(BAD, k("Future"), ok_doc("Future", v=2))
    store.put(BAD, k("Elsewhere"), ok_doc("Not Elsewhere"))
    store.put(BAD, k("Broken"), ok_doc("Broken", state="{not json"))
    store.put(BAD, "junk", "just a string")
    store.put(BAD, k("Vv"), ok_doc("Vv", vv={"<x>": 1}))
    untouched = json.dumps(store.docs["data/users/" + BAD], sort_keys=True)

    I.goto(url)
    I.wait_for_selector(".who-pick")
    assert sorted(names(I)) == sorted([markup, "Mallory"]), f"only documents that hold up are offered: {names(I)}"
    assert I.evaluate("document.querySelector('.who-list svg, .who-list img, .who-list script, .who-list b')") is None, "a name is shown as text"
    I.screenshot(path=f"{out}/sync-9-hostile-names.png")
    # a record with markup where numbers and words belong opens as the sound part of itself
    I.locator(".who-pick", has_text="Mallory").click()
    I.wait_for_selector("body:not(.is-gate) #main > *")
    got = state(I)
    assert isinstance(got["done"], int) and got["scope"] == "all" and all(isinstance(e["n"], int) and isinstance(e["score"], int) for e in got["history"])
    assert got["current"] is None, "a set whose questions do not hold up is not shown"
    assert "<img" not in json.dumps(got) and "<script" not in json.dumps(got) and "<b " not in json.dumps(got)
    I.locator("#tab-practice").click()
    I.wait_for_selector("[data-act=start]")
    assert I.evaluate("document.querySelector('#main img, #main script, #main b[onmouseover]')") is None
    # a name whose saved document cannot be used: it is neither opened from it nor written over
    for name in ("Future", "Broken"):
        I.locator("#who-switch").click()
        I.wait_for_selector(".gate")
        sign_in(I, name)
        wait_status(I, "stop")
        start_set(I)
        answer(I, 1)
        time.sleep(3.2)
        assert status(I) == "stop"
        I.keyboard.press("Escape")
    assert not [1 for d, p_ in store.attempts if d == "I" and not p_.endswith(k("Mallory"))], "documents that cannot be read are left alone"
    now = store.docs["data/users/" + BAD]
    assert all(json.dumps(now[x], sort_keys=True) == json.dumps(json.loads(untouched)[x], sort_keys=True) for x in now if x != k("Mallory"))
    assert dialogs == [], f"nothing from a saved document was run: {dialogs}"
    ctxI.close()
    print("15 documents the app did not write are shown as text, read with care, or left alone: OK")

    # ---------------------------------------------------------------- 16
    # the language is each device's own
    E.locator("#langbtn").click()
    E.wait_for_function("() => document.documentElement.lang === 'en'")
    to_question(E)
    answer(E, 1)
    doc = converged([A, E, F])
    assert A.evaluate("document.documentElement.lang") == "zh-Hans" and E.evaluate("document.documentElement.lang") == "en"
    assert '"lang"' not in doc["state"] and '"mask"' not in doc["state"] and '"review"' not in doc["state"] and '"plan"' not in doc["state"]
    assert E.evaluate("document.getElementById('who-sync').textContent") == "Saved to your account"
    E.screenshot(path=f"{out}/sync-10-english.png")
    print("16 language stays with the device: OK")

    # ---------------------------------------------------------------- 17
    # inside Claude but with no storage on this visit, or signed out: the browser only, and it says so
    for label, opts in (("no storage", {"caps": False}), ("signed out", {"uid": None}), ("storage withdrawn", {"listen_error": "revoked"})):
        ctxN, N = device("N-" + label, **opts)
        N.goto(url)
        N.wait_for_selector(".gate")
        N.wait_for_function("() => NJ.sync.mode() === 'none'")
        assert names(N) == []
        assert "只保存在这台设备的这个浏览器里" in N.evaluate("document.getElementById('gate-note').textContent"), label
        sign_in(N, "Xavier")
        assert status(N) == "none" and N.evaluate("document.getElementById('who-sync').textContent") == "仅保存在本机", label
        start_set(N)
        answer(N, 1)
        time.sleep(3.0)
        assert not [1 for d, _ in store.attempts if d == "N-" + label], label
        ctxN.close()
    print("17 with no account storage on a visit, progress stays in the browser and the page says so: OK")

    # ---------------------------------------------------------------- 18
    # progress arriving from elsewhere does not take a field away from whoever is typing in it
    # ...the name box, while the saved names arrive
    ctxK, K = device("K", slow=1200)
    K.goto(url)
    K.wait_for_selector("#who-input")
    K.locator("#who-input").click()
    K.keyboard.type("Xa")
    K.evaluate("document.getElementById('who-input').__mine = true")
    K.wait_for_selector(".who-pick")
    assert K.evaluate("(() => { const e = document.getElementById('who-input'); return [e.value, document.activeElement === e, e.__mine === true]; })()") == ["Xa", True, True]
    K.keyboard.type("vier")
    K.keyboard.press("Enter")
    K.wait_for_selector("body:not(.is-gate) #main > *")
    assert pack(K) == doc["state"]

    # ...the search box on Must know
    K.wait_for_selector("#search")
    K.locator("#search").click()
    K.keyboard.type("停车")
    K.wait_for_function("() => document.querySelectorAll('#factlist .fact').length > 0 && document.querySelectorAll('#factlist .fact').length < 60")
    K.evaluate("document.getElementById('search').__mine = true")
    K.mouse.wheel(0, 300)
    time.sleep(0.2)
    y = K.evaluate("window.scrollY")
    rows = K.evaluate("document.querySelectorAll('#factlist .fact').length")
    to_question(E)
    answer(E, 1)
    doc = converged([A, E, F, K])
    assert K.evaluate("(() => { const e = document.getElementById('search'); return [e.value, document.activeElement === e, e.__mine === true]; })()") == ["停车", True, True]
    assert abs(K.evaluate("window.scrollY") - y) <= 2 and K.evaluate("document.querySelectorAll('#factlist .fact').length") == rows
    assert toast(K) == "已更新为其他设备上的最新进度"

    # ...the topic chooser on Practice, on a device with no set on screen
    K.locator("#tab-practice").click()
    K.wait_for_selector("[data-act=resume]")
    to_question(E)
    left = 10 - len(state(E)["current"]["ans"])
    answer(E, left)
    E.wait_for_selector(".result")
    doc = converged([A, E, F, K])
    K.wait_for_selector("#scope")
    K.focus("#scope")
    K.evaluate("document.getElementById('scope').__mine = true")
    E.locator("[data-act=start]").click()
    E.wait_for_selector(".opt")
    answer(E, 1)
    wait_status(E, "sync")
    K.wait_for_function("() => { const s = localStorage.getItem('njdt.u.' + sessionStorage.getItem('njdt.who')); return !!JSON.parse(s).current; }")
    assert K.evaluate("(() => { const e = document.getElementById('scope'); return !!e && document.activeElement === e && e.__mine === true; })()"), "the chooser in use is left alone"
    K.locator("#apptitle").click()
    K.evaluate("document.activeElement.blur()")
    K.wait_for_selector("[data-act=resume]")
    assert K.evaluate("document.getElementById('scope')") is None, "and the page catches up once it is let go of"
    doc = converged([A, E, F, K])
    print("18 a field in use is left alone when progress arrives from elsewhere: OK")

    # ---------------------------------------------------------------- 19
    # the name plate, on a wide and on a narrow window
    K.locator("#tab-facts").click()
    K.wait_for_selector(".topic")
    wait_status(K, "sync")
    K.screenshot(path=f"{out}/sync-11-plate-wide.png")
    r = K.evaluate("(() => { const p = document.getElementById('who').getBoundingClientRect(), s = document.getElementById('who-sync').getBoundingClientRect(), b = document.getElementById('who-switch').getBoundingClientRect(); return { inside: s.top >= p.top && s.bottom <= p.bottom && s.right <= b.left, h: Math.round(p.height) }; })()")
    assert r["inside"], "the line about saving sits inside the plate, beside the button"
    B.wait_for_selector(".who-pick")
    B.locator(".who-pick").click()
    B.wait_for_selector("body:not(.is-gate) #main > *")
    B.evaluate("location.hash = '#facts'")
    B.wait_for_selector(".topic")
    wait_status(B, "sync")
    B.screenshot(path=f"{out}/sync-12-plate-phone.png")
    assert B.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth"), "nothing sticks out sideways on a phone"
    print("19 the name plate says where saving stands: OK")

    # ---------------------------------------------------------------- 20
    # without a connection: a delete is refused rather than half done; a clearing is carried out once the connection is back
    doc = converged([A, E, K])
    store.devices["K"]["online"] = False
    K.locator("#who-switch").click()
    K.wait_for_selector(".who-del")
    K.locator(".who-del").click()
    K.locator("#confirm-yes").click()
    K.wait_for_function("() => document.getElementById('toast').classList.contains('is-on')")
    assert toast(K) == "现在删不了保存在账号里的进度，请稍后再试。"
    assert names(K) == ["Xavier"] and store.get(XAVIER, key) == doc, "the name is still there, here and in the account"
    assert K.evaluate("Object.keys(localStorage).filter(k => k.startsWith('njdt.u.')).length") == 1

    K.locator(".who-pick").click()
    K.wait_for_selector("body:not(.is-gate) #main > *")
    K.locator("[data-act=about]").first.click()
    K.locator("#about-reset").click()
    K.locator("#confirm-yes").click()
    K.wait_for_function("() => !document.querySelector('dialog[open]')")
    assert pack(K) == empty and store.get(XAVIER, key) == doc, "cleared here; the account has not heard yet"
    wait_status(K, "late")
    store.devices["K"]["online"] = True
    doc = converged([A, E, K], timeout=40)
    assert doc["state"] == empty and doc["epoch"] > 0, "once the connection is back the clearing reaches the account and the other devices"
    print("20 without a connection a delete is refused whole, and a clearing waits for the connection: OK")

    # ---------------------------------------------------------------- 21
    # a new version of the page is published while it is open: the reload keeps the place and what was typed
    ctxL, L = device("L")
    L.goto(url)
    L.wait_for_selector(".who-pick")
    L.locator("#who-input").click()
    L.keyboard.type("Xav")
    republish(L)
    L.wait_for_selector(".who-pick")
    L.wait_for_function("() => document.getElementById('who-input').value === 'Xav'")
    L.keyboard.press("Tab")
    L.fill("#who-input", "Xavier")
    L.keyboard.press("Enter")
    L.wait_for_selector(".topic")
    L.locator("#search").click()
    L.keyboard.type("停车")
    L.locator(".seg[data-f=core]").click()
    L.wait_for_function("() => document.querySelectorAll('#factlist .fact').length > 3")
    L.mouse.wheel(0, 500)
    time.sleep(0.3)
    was = L.evaluate("(() => { const line = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--stick')) || 0; for (const r of document.querySelectorAll('#factlist .fact')) { const b = r.getBoundingClientRect(); if (b.bottom > line) return [r.getAttribute('data-fid'), Math.round(b.top), document.querySelectorAll('#factlist .fact').length]; } })()")
    republish(L)
    L.wait_for_selector(".topic")
    L.wait_for_function("() => document.getElementById('search').value === '停车' && document.querySelector('.seg[data-f=core]').classList.contains('is-on')")
    L.wait_for_function("() => window.scrollY > 100")
    now = L.evaluate("(() => { const line = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--stick')) || 0; for (const r of document.querySelectorAll('#factlist .fact')) { const b = r.getBoundingClientRect(); if (b.bottom > line) return [r.getAttribute('data-fid'), Math.round(b.top), document.querySelectorAll('#factlist .fact').length]; } })()")
    assert now[0] == was[0] and abs(now[1] - was[1]) <= 3 and now[2] == was[2], f"the same row at the same height, the same list: {was} -> {now}"
    assert L.evaluate("document.getElementById('who-name').textContent") == "正在复习：Xavier"
    # on a question
    start_set(L)
    answer(L, 1)
    assert L.evaluate("document.querySelector('.quiz-count').textContent") == "2 / 10"
    republish(L)
    L.wait_for_selector(".opt")
    assert L.evaluate("document.querySelector('.quiz-count').textContent") == "2 / 10", "back on the question it was on"
    ctxL.close()
    print("21 a new version arriving while the page is open keeps the place and what was typed: OK")

    total = len(store.saves)

    browser.close()

if errors:
    print("\nCONSOLE ERRORS:\n  " + "\n  ".join(errors[:20]))
    sys.exit(1)
print("console errors: none")
print(f"saves in all: {total}")
print("sync check OK")
