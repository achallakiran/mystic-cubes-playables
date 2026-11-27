# Mystic Cubes — YouTube Playables build

A zen 3D cube word-search. Turn the cube (drag it, or use the ring dot and tilt arc), find hidden words along straight and slanted lines that can wrap across edges, and reveal an old saying word by word. Unlocked sayings are saved as cards you can replay.

This is the [YouTube Playables](https://developers.google.com/youtube/gaming/playables/reference/getting_started) version of [mystic-cubes](https://github.com/achallakiran/mystic-cubes).

## Playables integration

| Requirement | Where |
| --- | --- |
| SDK `https://www.youtube.com/game_api/v1` loaded before any game code | `index.html` `<head>` |
| `firstFrameReady()` after the first loading frame, `gameReady()` once the save is loaded and the menu is interactive | `js/game.js` boot |
| Cloud save via `loadData()` / `saveData()`. Saving starts only after a successful load. Writes are serialised. localStorage is used only outside YouTube | `js/playables.js`, `js/game.js` |
| Audio follows `isAudioEnabled()` / `onAudioEnabledChange()`. No in-game mute button | `js/audio.js`, `js/game.js` |
| `onPause` stops the render loop, music, timers and input and saves. `onResume` restarts them. No Page Visibility API | `js/game.js`, `js/audio.js` |
| `sendScore()` = number of completed cards (matches the save) | `js/game.js` |
| `health.logError()` on uncaught errors | `js/playables.js` |
| Responsive: the stage scales to any aspect ratio, centred with letterbox or pillarbox, and state is kept on resize | `js/game.js` `fit()` |
| Esc closes dialogs without `preventDefault`. No external links or network calls. Relative paths only | — |

Older saves (`v: 1`) load unchanged. The old `sound` flag is ignored.

## Run locally

Plain HTML/JS, no build step. Serve the folder, e.g. `python3 -m http.server`, and open `http://localhost:8000`. Outside YouTube the SDK is a no-op, so the game falls back to localStorage.

`node tests/test.js` checks the generator.

Before you submit, validate with the [Playables test suite](https://developers.google.com/youtube/gaming/playables/test_suite) and upload a zip of this folder (with `index.html` at the root).
