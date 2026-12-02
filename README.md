# Sacramento Masjid Prayer Times & Athan

Pick your northern Sacramento-area masjid once, then see its live prayer times, Iqamah countdown
and automatic Athan on a phone, tablet or TV.

**Open it:** https://sacmusevents.github.io/sacramento-masjids/

- The first visit asks which masjid to show. The choice is remembered on that device.
- A small **Change masjid** link at the top switches to another one. It is hidden in full screen.
- A link can open a masjid directly: `https://sacmusevents.github.io/sacramento-masjids/?masjid=<ID>`.

Everything else (times, Athan, reminders, full screen, Zikr screen, settings) is the
[Masjidal / AthanPlus Athan display](https://github.com/sacmusevents/masjidal-athanplus-display),
which this page loads. Fixes made there reach this page automatically. See that project's README
for how the Athan works and how to set up a TV or tablet.

## The masjid list

[`masjids.json`](masjids.json) is the lookup table: one entry per masjid.

```json
{ "id": "<Masjidal ID>", "name": "<Masjid name>", "city": "<City>", "zip": "<5-digit zip>", "address": "<Street address>" }
```

| Field | Required | Meaning |
|---|---|---|
| `id` | yes | The masjid's Masjidal ID: the `masjid_id=…` part of its AthanPlus / Masjidal timetable link |
| `name` | yes | Shown in the dropdown and in the top bar |
| `city` | no | The dropdown is grouped by city |
| `zip` | no | 5 digits; for a future zip-code search |
| `address` | no | Shown under the dropdown |
| `tz` | no | Defaults to `America/Los_Angeles` |

**To add a masjid:** find its timetable on its website (usually an AthanPlus / Masjidal widget),
copy the `masjid_id` value from the widget's link, add an entry, and check it:

```bash
node scripts/check-masjids.js
```

The same check runs on GitHub on every change to the list and every Monday, and fails if an ID
stops returning prayer times. Masjids that don't publish their times on Masjidal can't be listed:
times always come from the masjid's own schedule and are never calculated.

## A masjid that isn't listed

Choose **Another masjid…** at the end of the list and enter its Masjidal ID (the `masjid_id=` part of its AthanPlus or Masjidal link), with an optional name. The ID is checked with Masjidal before it's used; the device's time zone is used, and the choice is remembered on that device like a list choice.

When an entered ID checks out, the page sends one event to its visit counter (once per masjid per device) so popular masjids can be added to the list. Only the ID is sent, scrambled (not plain text, not encryption: the key is public). Decode the counter's `e-…` event names with `node scripts/decode-entry.js e-…`.

## How it works

`index.html` is the display's outer frame: it sets `window.ATHAN_SHELL = true` and loads the
display's `app.html` (same site, `sacmusevents.github.io`) in a full-size frame with the chosen
masjid. The display then hands full screen, the address bar and the tab title to this page, and
its scheduled refreshes reload only the frame, so full screen stays on.

Both pages are on the same site, so the display's settings (volume, bells, Zikr screen and so on)
are shared between this page and the display opened directly, in the same browser.

No API keys or secrets are used anywhere: Masjidal's schedule endpoint is public.

## Visit counter

Visits are counted with an invisible [Stats4U](https://www.stats4u.net) counter (#5246210308,
design `980`: a 1×1 transparent pixel with no link, so visitors see nothing). It is one `async`
`<script>` at the end of `index.html`; if it is blocked or offline the page works the same.

- **See the numbers:** https://www.stats4u.net/live/5246210308
- The display's own counter sits only in its outer page, so visits here are not counted twice.

## Files

| File | Purpose |
|---|---|
| `index.html` | Outer frame, top bar and masjid chooser |
| `picker.js` / `picker.css` | Chooser logic and styles |
| `masjids.json` | The masjid lookup table |
| `scripts/check-masjids.js` | Validates the list and checks each ID against Masjidal |
| `.github/workflows/check-masjids.yml` | Runs the check on changes and weekly |

License: MIT.
