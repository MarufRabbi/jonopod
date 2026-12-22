"""Play two complete campaigns in Chromium using only visible UI controls.

Run against /?lite for speed. The only read of storage is to check outcomes.
No direct calls to simulation code, save edits or state injection.
"""

import os
import re
import shutil
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:3000/?lite"
screens = os.getenv("SHOTS")


def snap(name):
    if screens:
        page.screenshot(path=str(Path(screens) / (name + ".png")))


def state():
    return page.evaluate('JSON.parse(localStorage.getItem("jp-auto"))')


def el(a):
    return page.locator(
        ("dialog " if page.locator("dialog").is_visible() else "")
        + '[data-act="'
        + a
        + '"]:visible'
    ).first


def click(*actions):
    for a in actions:
        try:
            if touch:
                el(a).tap()
            else:
                el(a).click()
        except Exception:
            snap("error")
            print("Failed at", a, page.locator("body").inner_text()[-900:], flush=True)
            raise


def english():
    text = page.locator("body").inner_text()
    assert not re.search(r"[\u0980-\u09FF]|undefined|NaN|\[object Object\]", text), text
    assert page.locator("html").get_attribute("lang") == "en"


def check_width():
    bad = page.evaluate(
        """()=>[...document.querySelectorAll('header,footer,.sheet,.mini,.dialog-top,dialog .content, .results, .accent')].filter(e=>e.clientWidth && e.scrollWidth>e.clientWidth+2).map(e=>[e.className,e.scrollWidth,e.clientWidth])"""
    )
    assert not bad, (page.viewport_size, bad)


def search(q):
    page.locator("#query").fill(q)


def campaign(branch, months):
    chapters = []
    decisions = set()
    followups = set()
    click("info")
    english()
    click("close", "policy")
    assert el("law:1").is_disabled()
    click("close")
    for n in range(months):
        if n % 2 == 0:
            click("stories")
            english()
            check_width()
            assert el("choose:" + str(branch)).is_enabled()
            click("choose:" + str(branch))
            decisions.add(state()["log"][0]["id"])
        if n == 2:
            click("trade", "suppliers")
            search("Nawabganj")
            click("supply:44")
            before = state()
            assert before["partner"] is None
            click("sign")
            assert state()["partner"] == 44 and state()["money"] == before["money"] - 12
        if n in [5, 12, 22]:
            k = {5: 2, 12: 1, 22: 0}[n]
            click("policy", "law:" + str(k), "close")
            assert k in state()["laws"]
        v = state()
        for k in [2, 1, 0, 3, 4, 5]:
            for i in range(5):
                if (
                    v["money"] <= 100
                    or k in v["towns"][i]["built"]
                    or any(t["i"] == i for t in v["works"])
                ):
                    continue
                click("build", "tab:" + str(i))
                if n == 0:
                    english()
                    check_width()
                click("buy:" + str(k))
                v = state()
                assert any(t["k"] == k and t["i"] == i for t in v["works"])
        ch = state()["chapter"]
        if ch < 8:
            click("flag")
            english()
            check_width()
            assert str(ch + 1) + " / 8" in page.locator(".goal").inner_text()
            if ch == 5:
                assert "/ 300" in page.locator(".goal").inner_text()
            if n == 0:
                assert el("turn").is_visible()
            if not el("turn").is_visible():
                click("close")
        click("turn")
        v = state()
        assert v["turn"] == n + 1
        followups.update(x["id"] for x in v["log"] if x["type"] == "after" and x["b"] == branch)
        if v["chapter"] != ch:
            chapters.append((v["chapter"], v["turn"]))
            if v["chapter"] == 8:
                assert "Continue in free play" in page.locator("dialog").inner_text()
                english()
                check_width()
                snap("win" + str(branch))
                click("close")
                assert "Free play" in page.locator("#task").inner_text()
        if n == 2 and touch:
            # Previously the campaign flag covered the X on shorter phones.
            click("search")
            search("Chittagong")
            click("visit:8", "next")
            assert page.locator("h1").inner_text() == "Sylhet"
            check_width()
            snap("mobile-detail")
            click("collapse", "map")
        if n == 9:
            page.reload()
            page.wait_for_selector(".town")
            assert state() == v
        if (n + 1) % 10 == 0:
            print(
                "Run",
                branch + 1,
                "month",
                n + 1,
                "chapter",
                v["chapter"],
                "projects",
                sum(len(t["built"]) for t in v["towns"]),
                flush=True,
            )
    assert [x for x, n in chapters] == list(range(1, 9)), chapters
    assert decisions == followups == set(range(15))
    if months >= 60:
        assert all(len(t["built"]) == 6 for t in v["towns"])
    print(
        "Campaign",
        branch + 1,
        "chapters and completion months",
        chapters,
        "stories",
        len(decisions),
        "follow-ups",
        len(followups),
        flush=True,
    )
    click("policy", "law:0", "law:1", "law:2", "close")
    assert not state()["laws"]
    click("reports")
    english()
    check_width()
    click("close")


def explore():
    click("search")
    for text, match in [
        ("Cox's Bazar", 11),
        ("coxs-bazar", 11),
        ("Jessore", 21),
        ("Comilla", 10),
        ("Bogra", 5),
        ("Chittagong", 8),
        ("Barisal", 3),
    ]:
        search(text)
        assert el("visit:" + str(match)).is_visible(), text
    search("missing place")
    assert page.locator("#empty").is_visible()
    search("")
    values = page.locator("[data-q] span").all_inner_texts()
    assert len(values) == 64
    click("close")
    for name in values:
        click("search")
        search(name)
        page.locator(".results button:visible").filter(has_text=name).first.click()
        assert page.locator("h1").inner_text() == name
        click("profile")
        english()
        check_width()
        text = page.locator("dialog").inner_text()
        assert name in text and "River" in text and "Culture" in text and "Local produce" in text
        click("close")
    print("Visited all 64 districts", flush=True)
    click("search")
    search("Panchagarh")
    click("visit:49", "next", "prev")
    assert page.locator("h1").inner_text() == "Panchagarh"
    click("map")
    for i in range(5):
        click("trade", "tab:" + str(i))
        current = state()["routes"][i]
        for dest in [j for j in range(5) if j not in (i, current)] + [current]:
            before = state()
            click("send:" + str(dest))
            assert state()["routes"][i] == dest and state()["money"] == before["money"] - 8
            assert el("send:" + str(dest)).is_disabled()
            english()
        click("close")
    print("20 trade routes tested", flush=True)
    while state()["money"] < 800:
        click("turn")
    click("trade", "suppliers")
    assert el("supply:44").is_disabled()
    nodes = page.locator("[data-q]").evaluate_all("els=>els.map(e=>e.dataset.act)")
    assert len(nodes) == 59
    click("close")
    for act in nodes:
        if act == "supply:44":
            continue
        click("trade", "suppliers", act)
        before = state()
        english()
        check_width()
        click("sign")
        assert (
            state()["partner"] == int(act.split(":")[1])
            and state()["money"] == before["money"] - 12
        )
    print("Signed all 59 partners", flush=True)
    click("gear", "save", "savegame")
    saved = state()
    click("gear", "reset", "restart")
    assert state()["money"] == 300
    click("gear", "save", "load")
    assert state() == saved
    click("gear", "save")
    page.set_input_files(
        "#upload", {"name": "bad.json", "mimeType": "application/json", "buffer": b'{"version":7}'}
    )
    page.wait_for_selector("#note.show")
    assert state() == saved and "Invalid save" in page.locator("#note").inner_text()
    click("gear", "reset", "restart", "stories", "choose:1", "faster", "faster")
    assert el("faster").inner_text() == "3×"
    page.wait_for_function(
        '()=>document.querySelector("[data-act=play]").title==="Play"', timeout=7000
    )
    assert state()["turn"] == 1
    click("play", "play", "gear", "sound", "sound", "close")
    click("plus")
    cam = lambda: page.evaluate("JSON.parse(window.atlasCamera)")
    before = cam()
    page.mouse.move(350, 300)
    page.mouse.down()
    page.mouse.move(420, 270, steps=8)
    page.mouse.up()
    assert cam()["x"] > before["x"]
    page.mouse.wheel(0, -350)
    page.wait_for_timeout(200)
    assert cam()["z"] > before["z"]
    click("focus")
    page.keyboard.press("+")
    assert cam()["z"] >= before["z"] - 0.001
    page.keyboard.press("-")
    page.keyboard.press("Escape")
    print("Restart, checkpoint, invalid import, autoplay, sound and map input passed", flush=True)


with sync_playwright() as pl:
    browser = pl.chromium.launch(
        executable_path=shutil.which("chromium"), args=["--enable-unsafe-swiftshader"]
    )
    for branch in [int(x) for x in os.getenv("RUNS", "0,1").split(",")]:
        touch = branch == 1
        errors = []
        page = browser.new_page(
            viewport=dict(width=375, height=740) if touch else dict(width=1280, height=760),
            is_mobile=touch,
            has_touch=touch,
        )
        page.on("pageerror", lambda err: errors.append(str(err)))
        page.on(
            "console", lambda msg: errors.append(msg.text[:160]) if msg.type == "error" else None
        )
        page.set_default_timeout(5000)
        page.goto(URL)
        page.wait_for_selector(".town")
        english()
        campaign(branch, 32 if touch else 60)
        if not touch:
            explore()
        page.close()
        assert not errors, errors
        print("PASS", branch + 1, flush=True)
    browser.close()
