# Development

## Project layout

| Path | Purpose |
| --- | --- |
| [docs](../docs/) | Static website and editable browser modules, styles and assets |
| [game](../game/) | Godot project, atlas renderer and Web export preset |
| [tests](../tests/) | Simulation, browser, touch layout and offline checks |
| [tools/build.py](../tools/build.py) | Website ZIP, standalone Lite page and checksums |

The web interface handles input, dialogs, labels, audio and local saves. [engine.js](../docs/engine.js) owns the deterministic monthly simulation. [atlas.js](../docs/atlas.js) handles selection, pan and zoom and passes geometry, artwork and camera state to [atlas.gd](../game/atlas.gd). The map uses Canvas until the engine renders its first frame. Lite keeps the Canvas renderer.

## Work on the game

Serve the site with `npm start` or the Python command in the [README](../README.md). The site uses relative paths. Changes to browser modules take effect on reload. No npm packages are required.

To change the renderer, open `game/project.godot` with Godot 4.7.2 Standard and install matching Web export templates. The editor previews the atlas. Use the Web export to play with menus and simulation controls.

```sh
godot --headless --path game --export-release Web ../docs/godot.html
```

The preset uses single-threaded WebAssembly and the Compatibility renderer. Keep the custom `docs/index.html` as the start page. The generated Godot HTML wrapper and PNG are unnecessary for distribution. The packaged ZIP uses an explicit list of game files in `tools/build.py`. Update that list when adding game assets.

## Run checks

Run the logic suite and build from the repository root.

```sh
npm test
python3 tools/build.py
```

For browser tests, install Python Playwright in a virtual environment. The scripts use Chromium on PATH or the browser installed by Playwright.

```sh
python3 -m pip install playwright
python3 -m playwright install chromium
python3 tests/site.py
python3 tests/portable.py dist/Jonopod-Lite.html
```

The site test serves the extracted ZIP at a project subpath and checks both renderers, the opening decision and saved progress. The portable test rejects every network request after the initial HTML.

For the extended suite, start the local server on port 3000 in another terminal. These scripts use disposable browser profiles.

```sh
python3 tests/browser.py
python3 tests/browser.py 'http://127.0.0.1:3000/?lite'
python3 tests/layout.py
python3 tests/explore.py
```

The exploration suite follows both choices across all 15 stories, tests every district profile and checks the transition to free play. Touch emulation does not cover all physical devices. Check low-memory phones and Safari before a broad launch.
