import shutil
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

with sync_playwright() as pl:
    b = pl.chromium.launch(executable_path=shutil.which("chromium"))
    p = b.new_page(viewport={"width": 1440, "height": 900})
    bad = []
    p.on("pageerror", lambda e: bad.append(str(e)))
    p.on("console", lambda e: bad.append(e.text) if e.type == "error" else None)

    def route(r):
        if r.request.resource_type == "document" and r.request.url == "http://localhost:3102/":
            r.fulfill(body=Path(sys.argv[1]).read_bytes(), content_type="text/html;charset=utf-8")
        else:
            bad.append(r.request.url[:130])
            r.abort()

    p.route("**/*", route)
    p.goto("http://localhost:3102/")
    p.wait_for_selector(".town")
    p.wait_for_timeout(300)
    assert p.locator(".town").count() == 5
    assert p.locator(".place").first.evaluate(
        'el=>getComputedStyle(el).backgroundImage.startsWith("url(")'
    )
    p.click("nav [data-act=stories]")
    p.click('dialog [data-act="choose:1"]')
    p.click("footer [data-act=turn]")
    assert p.evaluate('JSON.parse(localStorage["jp-auto"]).chapter') == 1
    print("Standalone assets and first chapter. Unexpected requests and errors", bad)
    assert not bad
    b.close()
