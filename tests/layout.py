"""Stress English layouts, including names and a late-autumn calendar at large text."""

import os
import shutil
import sys

from playwright.sync_api import sync_playwright

url = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:3000/?lite"
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=shutil.which("chromium"))
    p = b.new_page(viewport=dict(width=375, height=740), is_mobile=True, has_touch=True)
    p.set_default_timeout(5000)
    errs = []
    p.on("pageerror", lambda e: errs.append(str(e)))

    def act(*items):
        for item in items:
            loc = p.locator(
                ("dialog " if p.locator("dialog").is_visible() else "")
                + '[data-act="'
                + item
                + '"]:visible'
            ).first
            loc.tap()

    def analysis(key):
        issues = p.evaluate(
            """()=>[...document.querySelectorAll('header, footer, .sheet, .mini, .dialog-top, .content, .tabs, .accent, .results, .actions, .heading, article, .line')].filter(e=>e.clientWidth && e.scrollWidth>e.clientWidth+2).map(e=>[e.className||e.tagName,e.scrollWidth,e.clientWidth])"""
        )
        if issues:
            print(key, issues, flush=True)
            errs.append((key, issues))

    def size(w, h):
        p.set_viewport_size(dict(width=w, height=h))
        p.wait_for_timeout(120)

    def snap(name):
        if os.getenv("SHOTS"):
            p.screenshot(path=os.environ["SHOTS"] + "/" + name + ".png")

    p.goto(url)
    p.wait_for_selector(".town")
    act("stories", "choose:0", "build", "buy:0", "turn", "turn", "turn")
    act("search")
    p.fill("#query", "Chittagong")
    act("visit:8", "next", "collapse")
    act("gear", "size", "close", "turn", "turn", "turn", "turn", "search")
    p.fill("#query", "Chapainawabganj")
    act("visit:44")
    for w, h in [
        (375, 740),
        (320, 568),
        (375, 667),
        (390, 844),
        (430, 932),
        (540, 720),
        (568, 320),
        (600, 800),
        (667, 375),
        (812, 375),
        (844, 390),
        (850, 900),
        (851, 600),
        (950, 700),
        (991, 760),
        (1024, 768),
        (1131, 790),
        (1200, 800),
        (1280, 720),
        (1366, 768),
        (1440, 900),
        (1920, 1080),
    ]:
        size(w, h)
        if w <= 850:
            if p.locator("#card.expanded").count():
                act("collapse")
            analysis((w, h, "collapsed"))
            if w in (320, 568, 667):
                snap(str(w) + "-fold")
            act("expand")
        analysis((w, h, "expanded"))
        if w in (320, 568, 991, 1131):
            snap(str(w) + "-sheet")
        if w <= 850:
            act("collapse")
    size(320, 568)
    for item in [
        "gear",
        "info",
        "flag",
        "ledger",
        "build",
        "trade",
        "policy",
        "reports",
        "stories",
        "search",
    ]:
        act(item)
        analysis(item)
        snap("tiny-" + item)
        act("close")
    act("trade", "suppliers")
    analysis("suppliers")
    p.fill("#query", "Chapainawabganj")
    act("supply:44")
    analysis("contract")
    snap("tiny-contract")
    act("sign", "search")
    p.fill("#query", "Chapainawabganj")
    act("visit:44", "profile")
    analysis("profile")
    act("close", "collapse")
    b.close()
    assert not errs, errs
    print("22 viewport sizes and 13 dialogs passed", flush=True)
