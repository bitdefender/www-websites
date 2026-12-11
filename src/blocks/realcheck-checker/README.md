# RealCheck Checker

The hero of the RealCheck product page (DEX-29094): the visitor pastes a public video link
and gets a free deepfake check. The block shows four screens: the form, the progress, the
result, and a failed screen.

It calls the RealCheck API through a proxy that adds the API credentials, which the browser
must never see. The proxy's address is `ENDPOINT` in `realcheck-checker.js`.
A page can point elsewhere with the section metadata `realcheck-endpoint`.

A visible Cloudflare Turnstile widget sits under the field, as in booking-form
(`renderTurnstile` in `scripts/utils/utils.js`). Analyze waits for its token and sends it in the
`X-Turnstile-Token` header. locale-router checks it on the way to the proxy (the `/napi`
Turnstile gate) and strips it: a missing or refused token comes back as 400/403
`{ ok: false, code: 'TURNSTILE_…' }`, and the block goes back to the form with `error turnstile`.
A token is good for one request, so the widget resets after each submit, and the retry after a
server error waits up to 10 seconds for the next one. Polling sends no token.
`?realcheck-mock` skips the widget.

## Authoring

One block. The first row is the intro, in one cell: the eyebrow (any line before the h1),
the h1, then the description.

Every other row is `key | content`. These rows take content the block can't write itself:

| Key | Content |
|---|---|
| `Note` | The line under the field (supported platforms) |
| `Terms` | The terms line, with its links (they open in a new tab) |
| `App` | The app link for phones, e.g. `Try RealCheck Free` linking to the app's OneLink. `https://#os-dynamic-link` uses the section metadata `ios-link` / `android-link` / `default-link`; without them there is no button |
| `QR` | The QR code picture, shown on desktop |
| `Report` | The blurred report picture, the same for every result |
| `Band blue` | The pattern tiled over the blue band (the form, the progress, verdict 0), shown at 220×220. Upload it at 440×440 |
| `Band red` / `Band orange` / `Band grey` | The pattern for each verdict colour, shown at 320×320 |

The band pictures are PNGs with a transparent background: the band's colour shows through.
A band without its picture is a flat colour.

Any text below can be replaced, for a translation, by a `key | text` row. The English is the
default:

| Key | Default |
|---|---|
| `placeholder` | Paste a public video link |
| `analyze` | Analyze |
| `paste` | Paste from clipboard |
| `error empty` / `error invalid` / `error unsupported` | The link errors under the field |
| `error turnstile` | Please complete the security check. |
| `stage queued` / `downloading` / `analyzing` / `intent` | The caption on the progress screen |
| `step queued` / `downloading` / `analyzing` / `intent` | The four step names |
| `step done` / `step active` / `step waiting` | done / in progress / waiting |
| `verdict 0` / `verdict 1` / `verdict 2` | Likely authentic / Possibly altered / Likely altered |
| `risk high` / `risk medium` / `risk low` / `risk none` | The line under the verdict |
| `report title`, `report text`, `report text mobile` | The app offer over the report |
| `qr open`, `qr hint`, `close` | The QR code's larger view |
| `failed title`, `failed text`, `try again` | The failed screen; `failed text` when there is no better reason |
| `error <code>` | The reason for an API error code, e.g. `error no_speech` |

Section metadata: `signature` (`Trusted. Always.`) is shown at the bottom of the card.

## How it works

- The link is checked first, as the API would: https only (added when missing), no
  user/password, no IP address, at most 2048 characters, and one of TikTok, YouTube,
  Instagram, Facebook or X.
- One check at a time. It polls every `Retry-After` seconds (2 by default) and gives up after
  6 minutes with the failed screen.
- Colours: verdict 0 is blue whatever the risk. Otherwise high is red, medium orange, low or
  benign grey; no risk is grey with no risk line.
- A failed check shows `error <code>` if authored, else the API's message (in English).
  A translated page, one with its own `failed text`, never shows English: a code without its
  `error <code>` row shows `failed text`, and so does `no_speech`, whose default is English.
  A refused platform or link goes back to the form with the link error.
- The video title is shown as text. The thumbnail shows only once it has loaded, since the
  platform's address can expire or refuse our page.
- The pictures join the page with the first result. The page waits for the first image in
  `main` before it shows anything, and it mustn't be the hidden report.

## Trying it without the API

`?realcheck-mock=<scenario>` swaps the API for `realcheck-checker-mock.js`:

- `2-high`, `1-medium`, `1-low`, `0-high`, `2-none`: a verdict and a risk
- `failed-no_speech`, `failed-content_private`, …: a failed check with that code
- `http-422-platform_not_supported`, `http-422-invalid_url`, `http-502-unavailable`: a refused request,
  answered as the proxy does (`{ ok: false, code: 'REALCHECK_…' }`)
- `http-403-turnstile_failed`: the security check refused, answered as locale-router does
- `slow`: never finishes (gives up after 6 minutes)
