# Notes for coding agents

- **No build step, ES5.** `picker.js` is a plain script, like the display it wraps.
- **The shell contract.** This site depends on the display
  (`sacmusevents/masjidal-athanplus-display`): an outer page that sets `window.ATHAN_SHELL = true`
  before loading `../masjidal-athanplus-display/app.html` in an iframe receives full screen, the
  address bar (`history.replaceState`) and the tab title from the display. Both must stay on the
  same origin (`sacmusevents.github.io`). Don't rename `app.html` or `ATHAN_SHELL` in the display
  without updating this repo.
- **`window.ATHAN_PICKER = true`** (set with `ATHAN_SHELL` in `index.html`) tells the display that
  this page chooses the masjid: the display keeps the masjid params in its URL across reloads, and
  hides its "from this link" banner and its own masjid form. Needs display v1.0.0 + the
  `PICKER` change (cache v31 or later).
- **Params.** `picker.js` sets `masjid`, `tz` and `name` for the display (no `title`: the top bar already names the masjid, so the display shows no heading); any other query
  params (e.g. `?now=2026-11-30T05:40` for testing) pass through unchanged.
- **Times are never calculated.** Every masjid must publish its times on Masjidal; the list holds
  only IDs and labels.
- **No secrets.** The Masjidal endpoint is public; never add API keys to front-end code. If an
  authenticated API is ever needed, use GitHub Actions and GitHub Secrets to publish data.
- **Cache busting.** Bump `?v=N` on `picker.css` and `picker.js` in `index.html` together when
  either changes.
- **Check the list** with `node scripts/check-masjids.js` before committing `masjids.json`.
- **Local testing:** serve the parent folder that holds both repos side by side, e.g.
  `python3 -m http.server 8766` in `~/Documents/Github-sacmusevents`, then open
  `http://localhost:8766/sacramento-masjids/`.
- **Visit counter.** One invisible Stats4U `<script>` (`data-id="5246210308"`, `data-style="980"`,
  `async`) at the end of `index.html`. Keep it last and never let the page depend on it. Results:
  `https://www.stats4u.net/live/5246210308`.
- **Entered-by-ID usage note.** `note()` in `picker.js` sends `s4u.event('e-' + encode(id))` once per ID per device after the Masjidal check. Only the ID, never the typed name. `encode` = XOR with the public `KEY` + lowercase base32 (the counter only keeps `[a-z0-9_-]` names); `scripts/decode-entry.js` must stay its exact inverse.
