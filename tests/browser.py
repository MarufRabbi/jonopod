"""Run against a local instance or the standalone file with Playwright and Chromium."""

import os
import shutil
import sys
import tempfile
from pathlib import Path

from playwright.sync_api import sync_playwright

url = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:3000/"
with sync_playwright() as pl, tempfile.TemporaryDirectory() as tmp:
    browser = pl.chromium.launch(
        executable_path=shutil.which("chromium"),
        headless=True,
        args=["--enable-unsafe-swiftshader"],
    )

    def play(mobile=False):
        err = []
        w, h = (390, 844) if mobile else (1366, 768)
        page = browser.new_page(
            viewport={"width": w, "height": h},
            has_touch=mobile,
            is_mobile=mobile,
            device_scale_factor=1.5 if mobile else 1,
        )
        page.set_default_timeout(12000)
        page.on("pageerror", lambda e: err.append(str(e)))
        page.on("console", lambda msg: err.append(msg.text[:300]) if msg.type == "error" else None)
        page.goto(url)
        page.wait_for_selector(".town")
        if url.startswith("http") and "lite" not in url:
            page.wait_for_selector("#scape.live", timeout=30000)

        def click(a):
            selector = (
                ("dialog " if page.locator("dialog").is_visible() else "")
                + '[data-act="'
                + a
                + '"]:visible'
            )
            x = page.locator(selector).first
            if mobile:
                x.tap()
            else:
                x.click()

        def shot(tag):
            if os.getenv("SHOTS"):
                page.wait_for_timeout(280)
                page.screenshot(
                    path=os.environ["SHOTS"] + "/" + tag + ("m" if mobile else "d") + ".png"
                )

        def state():
            return page.evaluate('JSON.parse(localStorage.getItem("jp-auto"))')

        assert page.locator("html").get_attribute("lang") == "en"
        shot("start")
        click("lang")
        assert page.locator("html").get_attribute("lang") == "bn"
        click("lang")
        assert page.locator("html").get_attribute("lang") == "en"
        page.locator('.town[data-id="61"]').tap() if mobile else page.locator(
            '.town[data-id="61"]'
        ).click()
        assert page.locator("h1").inner_text() == "Sylhet"
        shot("sylhet")
        click("profile")
        click("close")
        if mobile:
            click("collapse")
        click("stories")
        shot("event")
        click("choose:0")
        assert state()["decisions"] == 1 and state()["money"] == 276
        click("build")
        shot("build")
        click("buy:0")
        assert state()["works"][0]["k"] == 0
        click("turn")
        click("turn")
        v = state()
        assert v["chapter"] == 2 and v["turn"] == 2 and v["towns"][0]["built"] == [0]
        click("policy")
        click("law:0")
        click("close")
        assert state()["laws"] == [0]
        click("trade")
        click("send:4")
        click("showroutes")
        assert state()["routes"][0] == 4
        shot("routes")
        click("trade")
        click("suppliers")
        page.fill("#query", "Faridpur")
        click("supply:14")
        click("sign")
        assert state()["partner"] == 14
        click("reports")
        click("close")
        click("search")
        page.fill("#query", "Tangail")
        click("visit:62")
        assert page.locator("h1").inner_text() == "Tangail"
        click("partner")
        click("sign")
        assert state()["partner"] == 62
        click("map")
        click("plus")
        click("minus")
        click("focus")
        for n in range(7):
            if mobile:
                click("layers")
            click("layer:" + str(n))
        click("gear")
        click("save")
        click("savegame")
        saved = state()
        click("turn")
        click("gear")
        click("save")
        click("load")
        assert state() == saved
        click("gear")
        click("save")
        with page.expect_download() as dl:
            click("download")
        path = Path(tmp) / "test.json"
        dl.value.save_as(path)
        click("close")
        click("turn")
        click("gear")
        click("save")
        page.set_input_files("#upload", path)
        page.wait_for_selector("dialog", state="hidden")
        assert state() == saved
        page.reload()
        page.wait_for_selector(".town")
        assert state() == saved
        click("gear")
        click("motion")
        click("size")
        click("close")
        for width, height in (
            [(320, 640), (375, 667), (430, 932), (844, 390)]
            if mobile
            else [(1440, 900), (1024, 768), (1280, 720), (1920, 1080)]
        ):
            page.set_viewport_size(dict(width=width, height=height))
            page.wait_for_timeout(150)
            overflow = page.evaluate(
                "()=>[...document.querySelectorAll('header,footer,.mini,.sheet')].filter(e=>e.scrollWidth>e.clientWidth+2).map(e=>[e.className,e.scrollWidth,e.clientWidth])"
            )
            assert not overflow, (width, overflow)
        click("gear")
        click("reset")
        click("restart")
        assert state()["turn"] == 0
        print("Touch" if mobile else "Desktop", "OK", err, flush=True)
        page.close()
        assert not err, err

    play()
    play(True)
    browser.close()
