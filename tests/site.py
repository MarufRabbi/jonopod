"""Serve the packaged site at a repository subpath and test first play and reload."""

from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import os
import shutil
import tempfile
import threading
import zipfile

from playwright.sync_api import sync_playwright


class Handler(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, ".wasm": "application/wasm"}

    def log_message(self, *args):
        pass


def play(browser, url, touch):
    page = browser.new_page(
        viewport={"width": 390, "height": 844} if touch else {"width": 1366, "height": 768},
        has_touch=touch,
        is_mobile=touch,
        reduced_motion="reduce",
    )
    failures = []
    page.on("pageerror", lambda err: failures.append(str(err)))
    page.on("response", lambda r: failures.append(r.url) if r.status >= 400 else None)
    page.on("requestfailed", lambda r: failures.append(r.url))
    page.set_default_timeout(60000)
    page.goto(url + ("?lite" if touch else ""))
    loaded = ".town" if touch else "#scape.live"
    page.wait_for_selector(loaded)
    assert page.locator(".town").count() == 5
    assert page.locator("html").get_attribute("lang") == "en"
    if os.getenv("SHOTS"):
        page.evaluate("document.fonts.ready")
        page.screenshot(
            path=Path(os.environ["SHOTS"]) / ("phone.jpg" if touch else "game.jpg"), quality=90
        )
    for selector in [
        "nav [data-act=stories]",
        'dialog [data-act="choose:0"]',
        "footer [data-act=turn]",
    ]:
        control = page.locator(selector)
        if touch:
            control.tap()
        else:
            control.click()
    assert "Chapter 2" in page.locator("#task").inner_text()
    page.reload()
    page.wait_for_selector(loaded)
    assert "Chapter 2" in page.locator("#task").inner_text()
    assert not failures, failures
    print("Touch Lite" if touch else "Godot Web", "passed under /jonopod/", flush=True)
    page.close()


with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
    with zipfile.ZipFile("dist/Jonopod-Website.zip") as archive:
        assert archive.testzip() is None
        archive.extractall(Path(tmp) / "jonopod")
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=tmp)) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(
            executable_path=shutil.which("chromium"), args=["--enable-unsafe-swiftshader"]
        )
        try:
            for touch in (False, True):
                play(browser, f"http://127.0.0.1:{server.server_port}/jonopod/", touch)
        finally:
            browser.close()
            server.shutdown()
