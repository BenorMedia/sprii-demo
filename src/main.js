/*
 * Sprii interactive demo: entry point.
 *
 * Usage on a Webflow page: one element with the attribute  data-nc-demo
 * plus this script. Everything else is read from that element's data-* attributes:
 *
 *   data-form-id        HubSpot form ID (empty = no form, results use the full width)
 *   data-portal-id      overrides the default Portal ID (see config.js)
 *   data-region         HubSpot region, default "eu1"
 *   data-form-mode      "legacy" (default, hbspt.forms.create v2 as used on sprii.io) | "new" (new form editor embed)
 *   data-form-title     optional heading above the email step (empty by default)
 *   data-form-text      optional text under the heading
 *   data-cta-label      email-step button text (default "Create my free preview")
 *   data-email-placeholder  email input placeholder
 *   data-email-error-message  message shown when a free/disposable email is used
 *   data-allow-domains  comma-separated domains that are always accepted
 *   data-disposable-domains-url  URL of a plain-text list of blocked domains ("" to disable)
 *   data-form-card-class  extra class(es) added to the form card, e.g. "nc-card_download ncc-box-shadow"
 *                         (lets a class that exists in the Webflow site style the card)
 *   data-bleed          which parts stretch to the full viewport width: "results" (default) | "all" (also the simulator) | "none"
 *   data-scroll-offset  px to keep free at the top when scrolling (fixed navbar)
 *   data-assets         overrides the assets base URL (default: ../assets next to this script)
 */
import simCss from "./sim.css";
import simHtml from "./sim.html";
import resCss from "./results.css";
import { initSim } from "./sim.js";
import { createResults } from "./results.js";
import { bleed } from "./bleed.js";
import { DEFAULTS } from "./config.js";

const SCRIPT = document.currentScript;

function injectOnce(id, css) {
  if (document.getElementById(id)) return;
  const st = document.createElement("style");
  st.id = id; st.textContent = css;
  document.head.appendChild(st);
}

function boot() {
  const mount = document.querySelector("[data-nc-demo]");
  if (!mount || mount.dataset.ncReady) return;
  mount.dataset.ncReady = "1";
  const d = mount.dataset;

  const fromScript = SCRIPT && SCRIPT.src ? SCRIPT.src.replace(/\/dist\/[^/?#]*([?#].*)?$/, "/assets") : "";
  const assets = (d.assets || fromScript).replace(/\/$/, "");
  if (!assets) { console.error("[sprii-demo] could not work out the assets URL; set data-assets."); return; }

  // Fonts must be declared in the document (not inside a shadow root).
  injectOnce("nc-demo-fonts",
    "@font-face{font-family:'Esrebondgrotesque';src:url(" + assets + "/fonts/esrebond-400.woff2) format('woff2');font-weight:400;font-display:swap}" +
    "@font-face{font-family:'Esrebondgrotesque';src:url(" + assets + "/fonts/esrebond-600.woff2) format('woff2');font-weight:600;font-display:swap}");
  injectOnce("nc-demo-results-css", resCss);

  const offset = parseInt(d.scrollOffset, 10) || 0;

  // Simulator: isolated in a shadow root.
  const host = document.createElement("div");
  host.className = "nc-demo-host";
  const root = host.attachShadow({ mode: "open" });
  root.innerHTML = "<style>" + simCss + "</style>" + simHtml;
  if (offset) host.style.setProperty("--nc-scroll-offset", offset + "px");
  mount.appendChild(host);
  const bleedMode = d.bleed === "none" || d.bleed === "all" ? d.bleed : "results";
  if (bleedMode === "all") bleed(host, mount)();

  let sim = null;
  const results = createResults(mount, {
    formId: (d.formId || "").trim(),
    portalId: (d.portalId || DEFAULTS.portalId || "").trim(),
    region: (d.region || DEFAULTS.region).trim(),
    mode: d.formMode === "new" ? "new" : "legacy",
    title: d.formTitle != null ? d.formTitle : DEFAULTS.formTitle,
    text: d.formText != null ? d.formText : DEFAULTS.formText,
    cardClass: (d.formCardClass || "").trim(),
    ctaLabel: d.ctaLabel || DEFAULTS.ctaLabel,
    checks: DEFAULTS.checks,
    brandsImage: DEFAULTS.brandsImage,
    brandsCount: DEFAULTS.brandsCount,
    brandsText: DEFAULTS.brandsText,
    emailPlaceholder: d.emailPlaceholder || DEFAULTS.emailPlaceholder,
    emailError: d.emailErrorMessage || DEFAULTS.emailError,
    allowDomains: d.allowDomains || "",
    disposableUrl: (d.disposableDomainsUrl != null ? d.disposableDomainsUrl : DEFAULTS.disposableUrl).trim(),
    scrollOffset: offset,
    bleed: bleedMode !== "none"
  });

  sim = initSim(host, root, { assets, results });
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
else boot();
