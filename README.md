# Sprii interactive demo

Self-contained live-shopping simulator ("The simulator" + "Step 3 · Your results" with a two-step lead form: work email, then the HubSpot form), built to be embedded in Webflow.

## How it works

- `dist/sprii-demo.min.js` is the only file Webflow loads (CSS, markup and logic are bundled inside). Videos, images and fonts are loaded from `assets/` next to it, so the same jsDelivr version path serves everything.
- The simulator renders inside a **shadow root**, so the Webflow site's CSS can't affect it (and it can't affect the site). The results band and the HubSpot form render in the normal page.
- One demo per page.

## Webflow setup

See `embeds/webflow-embed.html`. In short: a Div Block with `data-nc-demo` and `data-form-id`, plus an Embed with the script tag.

| Attribute | Required | Meaning |
|---|---|---|
| `data-nc-demo` | yes | Marks the element where the demo mounts |
| `data-form-id` | for the form | HubSpot Form ID. Empty = no form, results use the full width |
| `data-portal-id` | no | Overrides the default Portal ID in `src/config.js` |
| `data-region` | no | HubSpot region, default `eu1` |
| `data-form-mode` | no | `legacy` (default, `hbspt.forms.create` v2, same as sprii.io) or `new` (new form editor embed) |
| `data-form-title` / `data-form-text` | no | Optional heading and text above the email step (empty by default) |
| `data-cta-label` | no | Email-step button text (default `Create my free preview`) |
| `data-email-placeholder` | no | Email input placeholder (default `Your work email`) |
| `data-email-error-message` | no | Message shown when a free/disposable email is used |
| `data-allow-domains` | no | Comma-separated domains that are always accepted |
| `data-disposable-domains-url` | no | URL of a plain-text list of blocked domains (default: the list sprii.io already uses; `""` disables it) |
| `data-form-card-class` | no | Extra class(es) for the HubSpot form card (step 2), e.g. `nc-card_download ncc-box-shadow`. Classes defined in the Webflow site then style the card |
| `data-bleed` | no | Which parts stretch to the full viewport width even inside a Webflow container: `results` (default), `all` (also the simulator) or `none` |
| `data-scroll-offset` | no | Pixels to keep free at the top when scrolling (fixed navbar height) |
| `data-assets` | no | Overrides the assets base URL |

Notes
- Step 1 also shows the three checks above the email field and the headshots image + "235 brands…" text below, built with the same Webflow classes as sprii.io (`nc-wrap`, `nc-icon`, `nc-text_s`, `nc-course-form`, `nc-course-input`, `nc-button`, `nc-card_download-headshots`…), so the site styles apply unchanged. Copy and image URL live in `src/config.js`.
- Results flow: title + three figures in a row, then step 1 (work email, same rules as the sprii.io hero form: no free or disposable providers) and step 2 (the HubSpot form with the email pre-filled). Pre-fill only works in `legacy` mode (the new-editor embed is an iframe).
- The HubSpot form styles (inputs, button, consent, 2-column rows) are built in (`src/results.css`, scoped to the card, valid for any form ID). No extra CSS embed is needed.
- Full-bleed needs ancestors without `overflow: hidden` (it would clip the stretched band).
- Don't place the demo inside an element that has a CSS `transform`, `filter` or Webflow scroll animation: it would break the full-screen tour overlay (`position: fixed`).
- Analytics: events are pushed to `window.dataLayer` as `sprii_sim_*` (including `sprii_sim_lead` when the HubSpot form is submitted).

## Development

```
npm install
npm run build      # -> dist/sprii-demo.min.js
npm run serve      # http://127.0.0.1:8766/test/index.html (hostile-CSS test page)
```

`dist/` is committed on purpose (jsDelivr serves it from GitHub).

## Releasing a change

1. `npm run build`, commit.
2. Tag a new version (`git tag v1.0.1 && git push --tags`).
3. In Webflow, change the version in the script URL (`@1.0.1`). Never use `@latest` or a branch: jsDelivr caches them.

## Structure

```
src/        main.js (entry), sim.js (simulator), sim.css, sim.html, results.js/.css, config.js, avatars.js
assets/     video/ (7 mp4), img/ (webp), fonts/ (woff2)
dist/       built bundle
embeds/     snippet to paste in Webflow
test/       local test pages
tools/      build + dev server
```
