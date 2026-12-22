# Jonopod

A turn-based strategy game set in Bangladesh. Start in Old Dhaka in April 2027 with a development fund of Tk 300 crore. Decide how to share street space, restore wetlands and keep goods moving through the monsoon.

![Jonopod’s Bangladesh atlas with Dhaka selected and the first chapter ready to play](guide/game.jpg)

## Play locally

The browser game is ready to run from `docs/`. With Python 3.10 or later, run this command from the project root.

```sh
python3 -m http.server 3000 --bind 127.0.0.1 --directory docs
```

Open [Jonopod](http://127.0.0.1:3000/) for the animated Godot map or [Lite](http://127.0.0.1:3000/?lite) to skip the engine download. Both use the same simulation and saves. The game starts in English. Select **BN** for Bangla.

1. Open **Stories** and decide how rickshaw drivers and shopkeepers should share the street.
2. Choose **Next month**. Select the flag to see the next objective.
3. Start a project. Paid apprenticeships take one month. After the second chapter, try a policy and check its cost in **Reports**.

## The campaign

- Manage Dhaka, Chattogram, Sylhet, Rajshahi and Khulna. Explore all 64 districts and choose a supplier from the other 59.
- Adapt freight routes to six seasons and balance jobs, public trust, culture, connectivity, wellbeing and the environment.
- See the consequences of 15 two-choice stories. Complete eight chapters and continue in free play.

Progress saves in the current browser. To move it to another device or website, use **Settings → Save game → Download save**, then **Import save** at the destination.

## Publish the game

For GitHub Pages, open **Settings → Pages**, choose **Deploy from a branch**, select **main** and **/docs**, then save. The game supports repository subpaths. No build step, API key or application server is required.

For other static hosts, publish the contents of `docs/` with `index.html` at the site root. Serve `.wasm` as `application/wasm` and enable gzip or Brotli when available. Retain the credits and license files.

## Develop and test

The [development guide](guide/Development.md) covers Godot exports, browser checks and the offline build. [Simulation rules](guide/Simulation.md) explain monthly scoring, freight and budgets.

```sh
npm test
python3 tools/build.py
```

Tests require Node.js 22 or later. Packaging uses the Python standard library and produces `dist/Jonopod-Website.zip`, `dist/Jonopod-Lite.html` and SHA-256 checksums.

## Credits

The atlas uses generalized geographic data. The economy, population, characters and events are fictional. See [sources and attribution](guide/Sources.md) and [third-party licenses](docs/licenses/).
