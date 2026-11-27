/*
 * "Step 3 · Your results" band + HubSpot form.
 * Lives in the LIGHT DOM (not inside the simulator's shadow root) so the HubSpot
 * script can find its container and the form keeps the real page URL / cookies.
 */

import { bleed } from "./bleed.js";

const HS_LOAD_TIMEOUT = 9000;

export function createResults(mount, o) {
  const el = document.createElement("section");
  el.className = "nc-res nc-res--solo";
  el.hidden = true;
  el.tabIndex = -1;
  el.setAttribute("aria-label", "Your results");
  el.innerHTML =
    '<div class="nc-res__in">' +
      '<div class="nc-res__main">' +
        '<p class="nc-res__eb">Step 3 · Your results</p>' +
        '<h2 class="nc-res__title">Your show</h2>' +
        '<div class="nc-res__nums" aria-live="polite"></div>' +
        '<div class="nc-res__foot">' +
          '<p class="nc-res__note">Simulated show. Figures are illustrative, not a forecast.</p>' +
          '<button type="button" class="nc-res__again">Run the show again</button>' +
        "</div>" +
      "</div>" +
      '<aside class="nc-res__side" hidden>' +
        '<div class="nc-res__card">' +
          '<h3 class="nc-res__ctitle"></h3>' +
          '<p class="nc-res__ctext"></p>' +
          '<p class="nc-res__loading" role="status">Loading form…</p>' +
          '<div class="nc-res__form"></div>' +
        "</div>" +
      "</aside>" +
    "</div>";
  mount.appendChild(el);

  const fit = o.bleed ? bleed(el, mount) : () => {};
  const q = (s) => el.querySelector(s);
  const side = q(".nc-res__side");
  const formBox = q(".nc-res__form");
  const loading = q(".nc-res__loading");
  q(".nc-res__again").addEventListener("click", () => o.onRestart());
  if (o.scrollOffset) el.style.scrollMarginTop = o.scrollOffset + "px";

  const hasForm = !!(o.formId && o.portalId);
  let loadStarted = false;

  if (hasForm) {
    el.classList.remove("nc-res--solo");
    if (o.cardClass) q(".nc-res__card").className += " " + o.cardClass;
    side.hidden = false;
    q(".nc-res__ctitle").textContent = o.title;
    q(".nc-res__ctext").textContent = o.text;
  }

  /* ---- HubSpot ------------------------------------------------------- */
  function pushLead() {
    (window.dataLayer = window.dataLayer || []).push({ event: "sprii_sim_lead", form_id: o.formId });
  }
  window.addEventListener("message", (e) => {
    const d = e.data;
    if (d && d.type === "hsFormCallback" && d.eventName === "onFormSubmitted") pushLead();
  });

  /* The HubSpot script fills `target` with the form. Show the loading text until it does;
     if nothing appears (blocked script, consent tool, wrong IDs) show a fallback message. */
  function watchForRender(target) {
    const rendered = () => target.childElementCount > 0;
    const mo = new MutationObserver(() => { if (rendered()) { loading.hidden = true; mo.disconnect(); } });
    mo.observe(target, { childList: true, subtree: true });
    setTimeout(() => {
      if (rendered()) return;
      mo.disconnect();
      loading.hidden = false;
      loading.textContent = "The form couldn't be loaded. Please try again later or email hey@sprii.io.";
    }, HS_LOAD_TIMEOUT);
  }
  function loadScript(src, onload) {
    const s = document.createElement("script");
    s.src = src; s.async = true; if (onload) s.onload = onload;
    document.head.appendChild(s);
  }

  /* The HubSpot script is fetched when the visitor goes live, so the form is
     ready by the time the results appear. */
  function prefetch() {
    if (!hasForm || loadStarted) return;
    loadStarted = true;
    if (o.mode === "legacy") {
      // Forms built in HubSpot's legacy editor: hbspt.forms.create()
      const id = "nc-hsform-" + o.formId.replace(/\W/g, "").slice(0, 12);
      formBox.id = id;
      watchForRender(formBox);
      const create = () => window.hbspt.forms.create({ region: o.region, portalId: o.portalId, formId: o.formId, target: "#" + id });
      if (window.hbspt && window.hbspt.forms) create();
      else loadScript("https://js-" + o.region + ".hsforms.net/forms/embed/v2.js", create);
    } else {
      // New HubSpot form editor: the container must exist before the script runs.
      const f = document.createElement("div");
      f.className = "hs-form-frame";
      f.dataset.region = o.region; f.dataset.formId = o.formId; f.dataset.portalId = o.portalId;
      formBox.appendChild(f);
      watchForRender(f);
      loadScript("https://js-" + o.region + ".hsforms.net/forms/embed/" + o.portalId + ".js");
    }
  }

  return {
    el,
    prefetch,
    hide() { el.hidden = true; },
    render(d) {
      q(".nc-res__title").textContent = d.title;
      q(".nc-res__nums").innerHTML = d.stats
        .map(([v, s, c]) => '<div class="nc-res__stat"><p class="nc-res__v' + (c ? " ncc-or" : "") + '">' + v + '</p><p class="nc-res__s">' + s + "</p></div>")
        .join("");
      el.hidden = false;
      fit();
      prefetch(); // safety net if "go live" never fired it
    },
    reveal() {
      if (el.hidden) return;
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      el.focus({ preventScroll: true });
    }
  };
}
