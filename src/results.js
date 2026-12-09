/*
 * "Step 3 · Your results": title, three figures in a row and a two-step lead form.
 *   Step 1: work email only (same pattern as the "See your brand in Sprii" hero form).
 *   Step 2: the HubSpot form, with the email already filled in.
 * Lives in the LIGHT DOM (not inside the simulator's shadow root) so the HubSpot
 * script can find its container and the form keeps the real page URL / cookies.
 */
import { bleed } from "./bleed.js";
import { createEmailPolicy, isValidEmail } from "./email.js";

const HS_LOAD_TIMEOUT = 9000;

export function createResults(mount, o) {
  const el = document.createElement("section");
  el.className = "nc-res nc-res--solo";
  el.hidden = true;
  el.tabIndex = -1;
  el.setAttribute("aria-label", "Your results");
  el.innerHTML =
    '<div class="nc-res__in">' +
      '<p class="nc-res__eb">Step 3 · Your results</p>' +
      '<h2 class="nc-res__title">Your show</h2>' +
      '<div class="nc-res__nums" aria-live="polite"></div>' +
      '<div class="nc-res__cta" hidden>' +
        '<div class="nc-res__head" hidden><h3 class="nc-res__ctitle"></h3><p class="nc-res__ctext"></p></div>' +
        '<div class="nc-res__step1">' +
          '<div class="nc-res__checks nc-wrap ncc-horizontal ncc-align_center"></div>' +
          '<form class="nc-res__row nc-course-form_block ncc-width_100" novalidate></form>' +
          '<p class="nc-res__err" role="alert" hidden></p>' +
          '<div class="nc-res__brands nc-wrap ncc-horizontal ncc-align_center"></div>' +
        "</div>" +
        '<div class="nc-res__step2" hidden>' +
          '<div class="nc-res__card">' +
            '<p class="nc-res__loading" role="status">Loading form…</p>' +
            '<div class="nc-res__form"></div>' +
          "</div>" +
        "</div>" +
      "</div>" +
    "</div>";
  mount.appendChild(el);

  const fit = o.bleed ? bleed(el, mount) : () => {};
  const q = (s) => el.querySelector(s);
  const cta = q(".nc-res__cta"), step1 = q(".nc-res__step1"), step2 = q(".nc-res__step2");
  const formBox = q(".nc-res__form"), loading = q(".nc-res__loading");
  if (o.scrollOffset) el.style.scrollMarginTop = o.scrollOffset + "px";

  /* Step 1 is built with the same classes sprii.io uses (nc-course-form, nc-course-input, nc-button, nc-wrap...),
     so the site's own styles apply unchanged. */
  const CHECK = '<svg width="100%" height="100%" viewBox="0 0 15 12" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4.707 8.293L1.414 5L0 6.414L4.707 11.121L14.414 1.414L13 0L4.707 8.293Z" fill="currentcolor"/></svg>';
  q(".nc-res__checks").innerHTML = o.checks.map((t) =>
    '<div class="nc-wrap ncc-horizontal ncc-align_center ncc-gap_05"><div class="w-embed nc-icon ncc-s ncc-text_orange-200">' + CHECK +
    '</div><div class="nc-text_s ncc-500 ncc-mobile_font-2.8vw ncc-dark-blue-20">' + t + "</div></div>").join("");
  q(".nc-res__row").innerHTML =
    '<div class="nc-course-form"><input class="nc-res__input nc-course-input ncc-2" type="email" name="email" autocomplete="email" inputmode="email" aria-label="Work email">' +
    '<button type="submit" class="nc-res__btn nc-button ncc-couse-form-next ncc-orange_200"><div></div></button></div>';
  const brands = q(".nc-res__brands");
  brands.innerHTML = '<img class="nc-card_download-headshots" alt="" loading="lazy"><div class="nc-text_ms-2 ncc-text_gray-500 ncc-mobile_font-3.1vw"><strong class="ncc-text_white"></strong><span></span></div>';
  brands.querySelector("img").src = o.brandsImage;
  brands.querySelector("strong").textContent = o.brandsCount;
  brands.querySelector("span").textContent = o.brandsText;
  const input = q(".nc-res__input"), errEl = q(".nc-res__err");
  input.placeholder = o.emailPlaceholder;
  q(".nc-res__btn div").textContent = o.ctaLabel;

  const hasForm = !!(o.formId && o.portalId);
  let loadStarted = false;
  let email = "";

  if (hasForm) {
    el.classList.remove("nc-res--solo");
    cta.hidden = false;
    if (o.cardClass) q(".nc-res__card").className += " " + o.cardClass;
    if (o.title || o.text) {
      q(".nc-res__head").hidden = false;
      q(".nc-res__ctitle").textContent = o.title;
      q(".nc-res__ctext").textContent = o.text;
    }
  }

  /* ---- step 1: work email -------------------------------------------- */
  const policy = createEmailPolicy({ allowDomains: o.allowDomains, disposableUrl: o.disposableUrl });
  let busy = false;
  const showErr = (msg) => { errEl.textContent = msg; errEl.hidden = false; input.setAttribute("aria-invalid", "true"); };
  const clearErr = () => { errEl.hidden = true; input.removeAttribute("aria-invalid"); };
  input.addEventListener("input", clearErr);
  q(".nc-res__row").addEventListener("submit", (e) => {
    e.preventDefault();
    if (busy) return;
    const v = input.value.trim();
    if (!isValidEmail(v)) { showErr("Please enter a valid work email."); return; }
    busy = true; el.classList.add("nc-res--busy");
    policy(v).then((ok) => {
      if (!ok) { showErr(o.emailError); return; }
      clearErr();
      goStep2(v);
    }).finally(() => { busy = false; el.classList.remove("nc-res--busy"); });
  });

  function goStep2(v) {
    email = v;
    (window.dataLayer = window.dataLayer || []).push({ event: "sprii_sim_email_step" });
    step1.hidden = true;
    step2.hidden = false;
    prefetch();
    fillEmail();
  }

  /* HubSpot renders asynchronously: wait for its email field, then fill it (same approach as sprii.io). */
  function fillEmail() {
    if (!email) return;
    let tries = 0;
    const t = setInterval(() => {
      const f = formBox.querySelector('input[type="email"]');
      if (f) {
        clearInterval(t);
        f.value = email;
        formBox.classList.add("ncc-email-filled");
        ["input", "change", "blur"].forEach((n) => f.dispatchEvent(new Event(n, { bubbles: true })));
      } else if (++tries > 80) clearInterval(t);
    }, 100);
  }

  /* ---- HubSpot -------------------------------------------------------- */
  window.addEventListener("message", (e) => {
    const d = e.data;
    if (d && d.type === "hsFormCallback" && d.eventName === "onFormSubmitted") {
      (window.dataLayer = window.dataLayer || []).push({ event: "sprii_sim_lead", form_id: o.formId });
    }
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
     ready by the time they reach step 2. */
  function prefetch() {
    if (!hasForm || loadStarted) return;
    loadStarted = true;
    if (o.mode === "legacy") {
      // Forms built in HubSpot's legacy editor: hbspt.forms.create()
      const id = "nc-hsform-" + o.formId.replace(/\W/g, "").slice(0, 12);
      formBox.id = id;
      watchForRender(formBox);
      const create = () => window.hbspt.forms.create({
        region: o.region, portalId: o.portalId, formId: o.formId, target: "#" + id,
        onFormReady: () => fillEmail()
      });
      if (window.hbspt && window.hbspt.forms) create();
      else loadScript("https://js-" + o.region + ".hsforms.net/forms/embed/v2.js", create);
    } else {
      // New HubSpot form editor (iframe: the email can't be pre-filled). Container must exist before the script runs.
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
      // every new show starts again at step 1 (the typed email stays)
      step1.hidden = false; step2.hidden = true; email = ""; clearErr();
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
