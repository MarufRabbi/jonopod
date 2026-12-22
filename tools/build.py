"""Package the GitHub Pages site and the single-file Canvas game. Python 3.10+."""

import base64
import hashlib
import html
import json
import re
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "docs"
DIST = ROOT / "dist"

MODULES = ("atlas", "data", "engine", "icons", "main", "places", "stories")
STYLES = ("ui.css", "responsive.css")
ENGINE = (
    "godot.js",
    "godot.pck",
    "godot.wasm",
    "godot.audio.position.worklet.js",
    "godot.audio.worklet.js",
)
ASSETS = (
    ".nojekyll",
    "index.html",
    "credits.html",
    "atlas.json",
    "art/map.webp",
    "art/places.webp",
    "art/districts.webp",
    "art/icon.svg",
    "fonts/dmsans.woff2",
    "fonts/fraunces.woff2",
    "fonts/notosansbengali.woff2",
    "fonts/notoserifbengali.woff2",
    "licenses/dmsans.txt",
    "licenses/fraunces.txt",
    "licenses/notosansbengali.txt",
    "licenses/notoserifbengali.txt",
    "licenses/Godot.txt",
    "licenses/Godot-copyright.txt",
    "licenses/Mapzen-attribution.md",
)
FILES = {*ENGINE, *ASSETS, *STYLES, *(f"{name}.js" for name in MODULES)}


def read(name):
    return (SITE / name).read_text(encoding="utf-8")


def uri(data, mime):
    return f"data:{mime};base64," + base64.b64encode(data).decode("ascii")


def embed(name):
    if name not in FILES:
        raise ValueError(f"Unknown asset {name}")
    mime = {".woff2": "font/woff2", ".webp": "image/webp", ".svg": "image/svg+xml"}
    return uri((SITE / name).read_bytes(), mime[Path(name).suffix])


def credits():
    body = read("credits.html").split("<h1>", 1)[1].split("</html>", 1)[0]
    body = "<h3>" + re.sub(r"(/?)h[12]>", r"\1h3>", body)

    def license_text(match):
        name, title = match.groups()
        return f"<details><summary>{title}</summary><pre>{html.escape(read(name))}</pre></details>"

    return re.sub(r'<a href="(licenses/[^"]+)">([^<]+)</a>', license_text, body)


def inline_json(value):
    return json.dumps(value, ensure_ascii=False, separators=(",", ":")).replace("<", r"\u003c")


def offline_page():
    # Data URL modules have no base path. Resolve their local imports by name.
    modules = {}
    for module in MODULES:
        code = re.sub(r"""(\bfrom\s+['"])\./""", r"\1jp-", read(f"{module}.js"))
        modules[f"jp-{module}.js"] = uri(code.encode("utf-8"), "text/javascript")
    style = "\n".join(read(name) for name in STYLES)

    def asset(match):
        name = match.group(1)
        return "var(--sprite)" if name == "art/places.webp" else "url(" + embed(name) + ")"

    style = re.sub(r"""url\(['"]?([^'")]+)['"]?\)""", asset, style)
    config = {
        "atlas": json.loads(read("atlas.json")),
        "terrain": embed("art/map.webp"),
        "sprite": embed("art/places.webp"),
        "credits": credits(),
    }
    page = re.sub(r'<link rel="(?:stylesheet|preload)"[^>]*>', "", read("index.html"))
    page = page.replace("art/icon.svg", embed("art/icon.svg"))
    page = page.replace("</head>", f"<style>{style}</style></head>")
    entry = '<script type="module" src="main.js"></script>'
    if page.count(entry) != 1:
        raise ValueError("Expected one module entry in index.html")
    return page.replace(
        entry,
        "<script>window.jonopodOffline=" + inline_json(config) + ";"
        'document.body.style.setProperty("--sprite","url("+window.jonopodOffline.sprite+")");</script>'
        '<script type="importmap">' + inline_json({"imports": modules}) + "</script>"
        '<script type="module">import "jp-main.js"</script>',
    )


def main():
    for name in FILES:
        path = SITE / name
        if not path.is_file() or path.is_symlink() or not path.resolve().is_relative_to(SITE):
            raise ValueError(f"Missing or unsafe site file {name}")
    DIST.mkdir(exist_ok=True)
    offline = DIST / "Jonopod-Lite.html"
    offline.write_text(offline_page(), encoding="utf-8")
    site = DIST / "Jonopod-Website.zip"
    with zipfile.ZipFile(site, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=6) as out:
        for name in sorted(FILES):
            out.write(SITE / name, name)
    hashes = "".join(
        f"{hashlib.sha256(p.read_bytes()).hexdigest()}  {p.name}\n" for p in (offline, site)
    )
    (DIST / "SHA256SUMS.txt").write_text(hashes, encoding="ascii")
    print(hashes, end="")


if __name__ == "__main__":
    main()
