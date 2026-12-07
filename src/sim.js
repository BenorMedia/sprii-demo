import { AVATARS } from "./avatars.js";

/*
 * Sprii live-shopping simulator.
 * Runs inside a shadow root (ROOT) so the site CSS can never leak in or out.
 *   HOST: the element holding the shadow root   ROOT: the shadow root
 *   cfg:  { assets, results: { el, render, reveal, hide } }
 */
export function initSim(HOST, ROOT, cfg) {
/* ===== Content config: swap this object to change vertical ===== */
const SIM = {
  brand: "Ecooking",
  brandShort: "ECOOKING",
  tagline: "Get ready for an evening of glow tips, exclusive show offers and a few surprises.",
  preQuestion: "What’s your go-to glow product?",
  currency: "EUR",
  /* PLACEHOLDER prices and product names: confirm before launch */
  products: [
    { id: "oil",   name: "Glimmer Oil", keyword: "OIL", price: 35, img: "thumb_oil",   video: "oil",   tone: "#E3A35B" },
    { id: "vita",  name: "Vitamin A Serum", keyword: "VITA", price: 30, img: "thumb_vita", video: "vita", tone: "#E1DFD1" },
    { id: "lip",   name: "Lip Gloss",   keyword: "GLOSS",   price: 20, img: "thumb_lip",   video: "lip",   tone: "#FF6624" }
  ],
  channels: [
    { id: "fb",  name: "Facebook",     short: "FB",  share: 0.45, color: "var(--ch-fb)" },
    { id: "ig",  name: "Instagram",    short: "IG",  share: 0.35, color: "var(--ch-ig)" },
    { id: "web", name: "Your website", short: "Web", share: 0.20, color: "var(--ch-web)" }
  ],
  peakViewers: 2400,
  askAbout: "oil",
  askAt: 6.4, /* seconds into the intro clip when the host picks up the oil */
  askLines: ["Where can I buy the glimmer oil?", "What’s the gold bottle?", "Link to the oil please!", "How much is the glimmer oil?"],
  question: { who: "Mia", ch: "ig", text: "Can you show how it looks on the skin?", answer: "Of course! A few drops, blend it in, and watch it shimmer." },
  offer: { pct: 15, label: "15% off for 10 minutes", tile: "15% off", head: "Everything in the show", sub: "Next 10 minutes only!" },
  names: ["Sofie","Emma","Ida","Freja","Anna","Laura","Clara","Alma","Nora","Liv","Ella","Maja","Oskar","Lukas","Amira","Sara","Hanna","Jonas","Elin","Astrid","Malte","Noah"],
  comments: ["Hi from Aarhus!","Love the packaging","Watching from Malmö","That colour is gorgeous","Can I use it on my face?","How long does one bottle last?","The glow!","Do you ship to Norway?","First time watching, hi!","Is it vegan?","My sister swears by this brand","Love that red","Hello from Bergen","Can you show the lip gloss again?","Perfect for a night out"],
  buyLines: ["Just ordered!","Ordered two","In my cart","Bought it!","Gift for my mum, done"]
};
const ICON = {
  fb: '<svg class="vt-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="currentColor"/><path class="cut" d="M13.4 19.5v-6h2l.3-2.4h-2.3V9.6c0-.7.2-1.2 1.2-1.2h1.2V6.3c-.2 0-1-.1-1.8-.1-1.8 0-3 1.1-3 3.1v1.8H9v2.4h2v6z"/></svg>',
  ig: '<svg class="vt-ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="1" width="22" height="22" rx="6.5" fill="currentColor"/><g class="cut-s" fill="none" stroke-width="1.8"><rect x="6" y="6" width="12" height="12" rx="3.8"/><circle cx="12" cy="12" r="2.8"/></g></svg>',
  web: '<svg class="vt-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="currentColor"/><g class="cut-s" fill="none" stroke-width="1.4"><circle cx="12" cy="12" r="6.5"/><path d="M5.5 12h13M12 5.5c2 2 2.8 4.2 2.8 6.5S14 16.5 12 18.5M12 5.5C10 7.5 9.2 9.7 9.2 12s.8 4.5 2.8 6.5"/></g></svg>'
};
const PHICON = {
  fb: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#1877F2"/><path d="M13.4 19.5v-6h2l.3-2.4h-2.3V9.6c0-.7.2-1.2 1.2-1.2h1.2V6.3c-.2 0-1-.1-1.8-.1-1.8 0-3 1.1-3 3.1v1.8H9v2.4h2v6z" fill="#fff"/></svg>',
  ig: '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="phig" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#FEDA75"/><stop offset=".35" stop-color="#FA7E1E"/><stop offset=".6" stop-color="#D62976"/><stop offset=".85" stop-color="#962FBF"/><stop offset="1" stop-color="#4F5BD5"/></linearGradient></defs><rect x="1" y="1" width="22" height="22" rx="6.5" fill="url(#phig)"/><rect x="6" y="6" width="12" height="12" rx="3.8" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="12" cy="12" r="2.8" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="16.3" cy="7.7" r="1" fill="#fff"/></svg>',
  web: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#fff"/><g fill="none" stroke="#192B3D" stroke-width="1.4"><circle cx="12" cy="12" r="6.5"/><path d="M5.5 12h13M12 5.5c2 2 2.8 4.2 2.8 6.5S14 16.5 12 18.5M12 5.5C10 7.5 9.2 9.7 9.2 12s.8 4.5 2.8 6.5"/></g></svg>'
};
/* Assets are served next to the script (jsDelivr). cfg.assets has no trailing slash. */
const A = cfg.assets;
const MEDIA = { preshow: A + "/video/preshow.mp4", wave: A + "/video/wave.mp4", idle: A + "/video/idle.mp4", oil: A + "/video/oil.mp4", demo: A + "/video/demo.mp4", vita: A + "/video/vita.mp4", lip: A + "/video/lip.mp4" };
const IMG = { thumb_oil: A + "/img/thumb-oil.webp", thumb_vita: A + "/img/thumb-vita.webp", thumb_lip: A + "/img/thumb-lip.webp", end_bg: A + "/img/end-bg.webp", host_cut: A + "/img/host.webp" };

/* ===== Helpers ===== */
const $ = (s) => ROOT.querySelector(s);
const fmtN = (n) => Math.round(n).toLocaleString("en-GB");
const fmtM = (n) => new Intl.NumberFormat("en-GB", { style: "currency", currency: SIM.currency, maximumFractionDigits: 0 }).format(n);
const rand = (a) => a[Math.floor(Math.random() * a.length)];
const prod = (id) => SIM.products.find((p) => p.id === id);
const chan = (id) => SIM.channels.find((c) => c.id === id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const bottle = (tone) => `<svg viewBox="0 0 20 34" aria-hidden="true"><rect x="6" y="0" width="8" height="7" rx="2" fill="#192B3D"/><rect x="2" y="6" width="16" height="27" rx="5" fill="${tone}" stroke="#192B3D" stroke-width="1.4"/><rect x="5" y="15" width="10" height="7" rx="1.5" fill="#fff" opacity=".8"/></svg>`;
const thumb = (p) => `<div class="thumb"><img src="${IMG[p.img]}" alt=""></div>`;
function playV(name, onEnd) {
  const v = $("#liveVid");
  if (v.dataset.cur === name && !onEnd) return;
  v.dataset.cur = name; v.loop = !onEnd; v.onended = onEnd || null;
  v.src = MEDIA[name]; v.currentTime = 0;
  const p = v.play(); if (p) p.catch(() => {});
}
function nextProduct(id) {
  const i = SIM.products.findIndex((p) => p.id === id);
  return SIM.products[(i + 1) % SIM.products.length].id;
}
function nextUnpinned(id) {
  const i = SIM.products.findIndex((p) => p.id === id);
  for (let k = 1; k < SIM.products.length; k++) {
    const p = SIM.products[(i + k) % SIM.products.length];
    if (!S.pinnedAll.includes(p.id)) return p.id;
  }
  return null;
}
/* The host never leaves a product until it has been pinned: an unpinned product's clip loops.
   Once it is pinned she moves on to the next unpinned product; when all are pinned she stays on the last one shown. */
function playProduct(id) {
  if (S.phase !== "live") return;
  S.onScreen = id;
  const first = SIM.products[0].id;
  const holdFirst = TOUR.on && id === first && !(S.answered && S.offerUsed);
  playV(prod(id).video, () => {
    if (holdFirst || !S.pinnedAll.includes(id)) return playProduct(id);
    playProduct(nextUnpinned(id) || id);
  });
  renderProducts(); nextCue();
}
/* Preload the remaining videos only once the simulator is close to the viewport (not on page load). */
let warmed = false;
function warmMedia() {
  if (warmed) return; warmed = true;
  ["wave", "idle", "oil", "demo", "vita", "lip"].forEach((k, n) => setTimeout(() => {
    const w = document.createElement("video"); w.muted = true; w.preload = "auto"; w.src = MEDIA[k]; w.style.display = "none"; ROOT.appendChild(w);
  }, 300 * n));
}

/* Analytics: pushes to dataLayer for GTM. */
window.dataLayer = window.dataLayer || [];
function track(event, props) { window.dataLayer.push(Object.assign({ event: "sprii_sim_" + event }, props || {})); }

/* ===== State ===== */
let S, tickId;
function freshState() {
  return { step: 1, phase: "setup", on: { fb: false, ig: false, web: false }, view: "fb",
    v: { fb: 0, ig: 0, web: 0 }, peak: 0, comments: 0, orders: 0, revenue: 0,
    pinned: null, onScreen: null, pinnedAll: [], answered: false, offer: false, liveSec: 0, showSec: 0,
    timers: [] };
}
function later(fn, ms) { S.timers.push(setTimeout(fn, ms)); }

/* ===== Steps + coach ===== */
function setStep(n) {
  S.step = n;
  ROOT.querySelectorAll("#steps li").forEach((li) => {
    const k = +li.dataset.step;
    li.className = k < n ? "done" : k === n ? "current" : "";
  });
  track("step", { step: n });
}
let coachAction = null;
function coach(html, btnLabel, action, pulse) {
  $("#coachText").innerHTML = html;
  const b = $("#coachBtn");
  if (btnLabel) { b.hidden = false; b.textContent = btnLabel; b.disabled = false; b.classList.toggle("pulse", !!pulse); coachAction = action; }
  else { b.hidden = true; coachAction = null; }
  LAST = [html, btnLabel, action]; if (TOUR.on) tourCue(html, btnLabel, action);
}
$("#coachBtn").addEventListener("click", () => { if (coachAction) coachAction(); });
function tick(task) {
  const li = ROOT.querySelector(`#checklist li[data-task="${task}"]`);
  if (li) li.classList.add("done");
}

/* ===== Panels ===== */
function showPanel(id) { ["pSetup","pLive","pResults"].forEach((p) => $("#" + p).hidden = p !== id); }
function showScreen(id) { ["phPre","phLive","phEnd"].forEach((p) => $("#" + p).hidden = p !== id); }

function startEndRotation() {
  const box = $("#endProd"), end = $("#phEnd");
  box.innerHTML = `<div class="ep-head"><b>Missed something?</b><span>Comment the buy code to order</span></div>` +
    SIM.products.map((p) => `<div class="ep-card"><div class="ep-img"><img src="${IMG[p.img]}" alt=""></div><div class="ep-info"><span class="ep-brand">${esc(SIM.brand)}</span><b class="ep-name">${esc(p.name)}</b><span class="ep-price">${fmtM(p.price)}</span></div><div class="ep-code"><small>Comment</small><span>BUY ${esc(p.keyword)}</span></div></div>`).join("");
  end.classList.remove("show-prod");
  const iv = setInterval(() => { if (S.phase === "setup") { clearInterval(iv); end.classList.remove("show-prod"); return; } end.classList.toggle("show-prod"); }, 5000);
  S.timers.push(iv);
}

function renderSetup() {
  $("#preTitle").textContent = SIM.brandShort;
  $("#chanChips").innerHTML = SIM.channels.map((c) =>
    `<button class="chip" data-ch="${c.id}" aria-pressed="${S.on[c.id]}">${ICON[c.id]}${c.name === "Your website" ? "Website" : c.name}</button>`).join("");
  $("#rundown").innerHTML = SIM.products.map((p) =>
    `<li class="prod">${thumb(p)}<div class="grow"><p class="prod-name">${p.name}</p><p class="prod-price">${fmtM(p.price)}</p></div></li>`).join("");
  $("#chanChips").querySelectorAll(".chip").forEach((el) => el.addEventListener("click", () => {
    const id = el.dataset.ch;
    if (S.phase !== "setup") return;
    S.on[id] = !S.on[id];
    $("#chanChips").classList.remove("need");
    el.setAttribute("aria-pressed", S.on[id]);
    track("channels_changed", { channels: Object.keys(S.on).filter((k) => S.on[k]).join(",") });
    renderTabs(); updateGoLive();
  }));
  renderTabs(); updateGoLive();
}
function anyChannel() { return Object.values(S.on).some(Boolean); }
function updateGoLive() {
  if (S.phase !== "setup") return;
  const ok = anyChannel();
  const cb = $("#coachBtn"); if (cb && cb.textContent === "Go live") cb.disabled = !ok;
  if (typeof TOUR !== "undefined" && TOUR.cur && TOUR.cur.key === "golive") { const tb = $("#tourBtn"); tb.disabled = !ok; }
  $("#chanHint").textContent = ok ? `Streaming to ${Object.values(S.on).filter(Boolean).length} of 3 channels. One stream goes out to all of them.` : "Pick at least one channel to go live.";
}

function renderTabs() {
  let enabled = SIM.channels.filter((c) => S.on[c.id]);
  if (!enabled.length) enabled = SIM.channels;
  if (!S.on[S.view]) S.view = enabled[0].id;
  $("#viewTabs").innerHTML = enabled.map((c) =>
    `<button role="tab" data-v="${c.id}" aria-selected="${c.id === S.view}">${ICON[c.id]}${c.name === "Your website" ? "Website" : c.name}</button>`).join("");
  $("#viewTabs").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => {
    S.view = b.dataset.v; renderTabs(); renderPhoneChrome(); rebuildPhoneChat(); track("view_channel", { channel: S.view });
  }));
  renderPhoneChrome();
}

function renderPhoneChrome() {
  const c = chan(S.view);
  $("#phChan").innerHTML = PHICON[c.id]; $("#phChan").setAttribute("aria-label", `Watching on ${c.name === "Your website" ? "your website" : c.name}`);
  const web = S.view === "web";
  const cta = $("#pcKw"); cta.classList.toggle("web", web);
  if (S.pinned) cta.textContent = web ? "Add to cart" : "Buy " + prod(S.pinned).keyword;
  $("#viewNote").textContent = web
    ? "On your website, shoppers add to cart right inside the player."
    : `On ${c.name}, shoppers order by commenting the keyword.`;
}

/* ===== Go live ===== */
function startCountdown() {
  if (S.phase !== "setup" || S.cdStarted) return;
  if (!anyChannel()) { const cc = $("#chanChips"); cc.classList.remove("need"); void cc.offsetWidth; cc.classList.add("need"); return; }
  S.cdStarted = true;
  track("go_live", { channels: Object.keys(S.on).filter((k) => S.on[k]).join(",") });
  cfg.results.prefetch();
  coach("Going live on <b>" + Object.values(S.on).filter(Boolean).length + " channels</b> with one stream…");
  $("#chanChips").querySelectorAll(".chip").forEach((c) => c.disabled = true);
  const cd = $("#phCount"); cd.hidden = false;
  let n = 3; $("#countN").textContent = n;
  const step = () => {
    n--;
    if (n === 0) { cd.hidden = true; goLive(); return; }
    const el = $("#countN"); el.textContent = n; el.style.animation = "none"; void el.offsetWidth; el.style.animation = "";
    later(step, 800);
  };
  later(step, 800);
}

function goLive() {
  S.phase = "live";
  showPanel("pLive"); showScreen("phLive"); $("#preVid").pause(); if (TOUR.on) { playV("idle"); const v = $("#liveVid"); const seek = () => { try { v.currentTime = 4.4; } catch (e) {} }; if (v.readyState >= 1) seek(); else v.addEventListener("loadedmetadata", seek, { once: true }); } else playV("wave", () => playV("idle"));
  const b = $("#liveBadge"); b.textContent = "Live"; b.className = "badge live";
  renderBars();
  renderProducts();
  coach(`You’re live. Watch viewers arrive from every channel, all in one place.`);
  tickId = setInterval(loop, 700);
  later(() => { tourNotice("n_viewers"); tourNotice("n_feed"); }, 3500);
  const lv = $("#liveVid");
  const watch = () => {
    if (S.phase !== "live" || S.pinned || S.askPrompted) { lv.removeEventListener("timeupdate", watch); return; }
    if (lv.dataset.cur === "idle" && lv.currentTime >= SIM.askAt) {
      S.askPrompted = true; lv.removeEventListener("timeupdate", watch);
      S.onScreen = SIM.askAbout; renderProducts(); nextCue();
      for (let i = 0; i < 3; i++) later(() => addComment({ text: SIM.askLines[i % SIM.askLines.length] }), 400 + i * 900);
    }
  };
  lv.addEventListener("timeupdate", watch);
}

function renderProducts() {
  $("#prodList").innerHTML = SIM.products.map((p) => {
    const isPinned = S.pinned === p.id;
    const onAir = S.onScreen === p.id;
    const nudge = onAir && !isPinned;
    return `<li class="prod ${isPinned ? "pinned" : ""}">${thumb(p)}<div class="grow"><p class="prod-name">${p.name}${onAir ? '<span class="onair">On screen</span>' : ""}</p><p class="prod-price">${fmtM(p.price)}</p></div>
      <button class="btn ${isPinned ? "ghost" : "primary"} small ${nudge ? "pulse" : ""}" data-pin="${p.id}" ${isPinned ? "disabled" : ""}>${isPinned ? "Pinned" : "Pin"}</button></li>`;
  }).join("");
  $("#prodList").querySelectorAll("[data-pin]").forEach((b) => b.addEventListener("click", () => pin(b.dataset.pin)));
}

function renderBars() {
  $("#chanBars").innerHTML = `<div class="stack" aria-hidden="true">${SIM.channels.map((c) => `<span id="seg-${c.id}" style="background:${c.color};flex-grow:${S.phase === "setup" ? 0 : 0.001}"></span>`).join("")}</div>
    <div class="legend">${SIM.channels.map((c) => `<span class="${S.on[c.id] ? "" : "off"}"><i style="background:${c.color}"></i>${c.name === "Your website" ? "Web" : c.name} <b id="n-${c.id}">${S.on[c.id] ? "0" : "Off"}</b></span>`).join("")}</div>`;
}

function nextCue() {
  if (S.phase !== "live") return;
  const on = S.onScreen && !S.pinnedAll.includes(S.onScreen) ? prod(S.onScreen) : null;
  const remaining = SIM.products.filter((p) => !S.pinnedAll.includes(p.id));
  if (on) return coach(`She’s showing the <b>${on.name}</b> now. Pin it so viewers can buy it right away.`, `Pin ${on.name}`, () => pin(on.id), true);
  if (S.questionShown && !S.answered) return coach(`${SIM.question.who} on ${chan(SIM.question.ch).name} asks if she can see it on skin. <b>Answer her on stream.</b>`, "Answer on stream", () => $("#answerBtn").click(), true);
  if (S.answered && !S.replyDone && !S.offerUsed) return coach(`Watch your answer land in the chat for every viewer.`);
  if (S.pinnedAll.length && S.answered && S.replyDone && !S.offerUsed && !$("#offerWrap").hidden) {
    const ob = $("#offerBtn"); if (ob) { ob.disabled = false; ob.removeAttribute("title"); ob.classList.add("pulse"); ob.closest(".offer2").classList.add("nudge"); }
    return coach(`Questions answered. Now give viewers a reason to buy tonight: <b>start a show offer</b>.`, "Start offer", () => { const b = $("#offerBtn"); if (b) b.click(); }, true);
  }
  if (remaining.length) { const up = prod(nextUnpinned(S.onScreen || SIM.products[0].id) || remaining[0].id); return coach(S.pinnedAll.length ? `Nice. Next up is the <b>${up.name}</b>. Pin it as soon as she shows it.` : `Watch the stream. Pin each product when she shows it.`); }
  if (S.answered && S.offerUsed) return coach(`All three products sold live. That’s live shopping: show it, talk about it, sell it. <b>End the show</b> when you’re ready.`, "End show", endShow, true);
  return coach(`All three products are pinned. Keep an eye on the comments.`);
}
function updatePinCount() {
  const n = S.pinnedAll.length, tot = SIM.products.length;
  const el = $("#pinCount"); if (el) el.textContent = `${n}/${tot}`;
  const pl = $("#pinLbl"); if (pl) pl.textContent = `${n} of ${tot} pinned`;
  if (n >= tot) tick("pin");
}

/* ===== Selling ===== */
function pin(id) {
  const first = !S.pinned;
  S.pinned = id; if (!S.pinnedAll.includes(id)) S.pinnedAll.push(id);
  const p = prod(id);
  renderProducts();
  const card = $("#phCard"); card.hidden = false; card.style.animation = "none"; void card.offsetWidth; card.style.animation = "";
  $("#pcThumb").innerHTML = `<img src="${IMG[p.img]}" alt="">`;
  if (S.offerBanner) card.hidden = true;
  $("#pcName").textContent = p.name;
  renderPrice();
  if ($("#liveVid").dataset.cur !== "demo" && S.onScreen !== id) playProduct(id);
  renderPhoneChrome();
  track("pin", { product: id });
  updatePinCount();
  if (!first) nextCue();
  if (TOUR.on && !first) { const nx = nextUnpinned(id); if (nx && nx !== SIM.products[0].id) later(() => { if (S.onScreen === id && S.phase === "live") playProduct(nx); }, 2500); }
  if (first) {
    setStep(2); $("#checklist").hidden = false;
    [["Emma", "fb"], ["Oskar", "fb"], ["Amira", "ig"], ["Sofie", "fb"]].forEach(([w, c]) => addComment({ who: w, ch: c, text: "BUY " + p.keyword }));
    tourNotice("n_c2b1"); tourNotice("n_c2b2"); tourNotice("n_c2b3");
    coach(`Look right: the ${p.name} is now one tap away for every viewer. Keep the momentum going.`);
    later(() => {
      $("#question").hidden = false;
      $("#questionText").innerHTML = `<b>${SIM.question.who}</b> on ${chan(SIM.question.ch).name} asks: “${esc(SIM.question.text)}”`;
      addComment({ who: SIM.question.who, ch: SIM.question.ch, text: SIM.question.text });
      S.questionShown = true; nextCue();
    }, 2200);
  }
}
function renderPrice() {
  if (!S.pinned) return;
  const p = prod(S.pinned);
  $("#pcPrice").innerHTML = S.offer ? `${fmtM(p.price * (1 - SIM.offer.pct / 100))}<s>${fmtM(p.price)}</s>` : fmtM(p.price);
  const bd = $("#pcBadge"); bd.hidden = !S.offer; bd.textContent = "-" + SIM.offer.pct + "%";
}

$("#answerBtn").addEventListener("click", () => {
  S.answered = true; $("#question").hidden = true; tick("answer"); track("answer");
  S.calmUntil = Date.now() + 8000;
  S.replyDone = false;
  if (!TOUR.on) later(() => { S.replyDone = true; nextCue(); }, 5000);
  addComment({ host: true, text: SIM.question.answer, replyTo: SIM.question.who }); if (TOUR.on) later(() => tourNotice("n_reply"), 600);
  S.onScreen = null; renderProducts();
  playV("demo", () => playProduct(TOUR.on && !S.offerUsed ? SIM.products[0].id : nextProduct("oil")));
  for (let i = 0; i < 4; i++) later(() => order(true), 400 + i * 450);
  nextCue();
});


function showOfferBanner() {
  $("#ooTile").textContent = SIM.offer.tile; $("#ooHead").textContent = SIM.offer.head; $("#ooSub").textContent = SIM.offer.sub;
  const o = $("#phOffer"); o.hidden = false; S.offerBanner = true; $("#phCard").hidden = true;
  later(() => { o.hidden = true; S.offerBanner = false; if (S.pinned) { const c = $("#phCard"); c.hidden = false; c.style.animation = "none"; void c.offsetWidth; c.style.animation = ""; } }, 6000);
}

/* ===== Loop ===== */
const SHOW_MAX = 90 * 60;
function autoEnd() {
  if (S.phase !== "live") return;
  S.autoEnded = true; track("auto_end");
  if (typeof TOUR !== "undefined" && TOUR.on) { TOUR.cur = null; TOUR.nq = []; TOUR.holdUntil = 0; clearTimeout(TOUR.holdT); }
  S.paused = false; endShow();
}
function loop() {
  if (S.paused) return;
  S.liveSec += 0.7; S.showSec += 0.7 * 48;
  if (S.showSec >= SHOW_MAX) { S.showSec = SHOW_MAX; renderLive(S.v.fb + S.v.ig + S.v.web); return autoEnd(); }
  const ramp = Math.min(1, S.liveSec / (TOUR.on ? 8 : 18));
  let total = 0;
  SIM.channels.forEach((c) => {
    const target = S.on[c.id] ? SIM.peakViewers * c.share * ramp * (S.offer ? 1.25 : 1) : 0;
    S.v[c.id] = Math.max(0, S.v[c.id] + (target - S.v[c.id]) * 0.18 + (S.on[c.id] ? (Math.random() - 0.4) * 10 : 0));
    total += S.v[c.id];
  });
  S.peak = Math.max(S.peak, total);
  S.comments += Math.round((TOUR.on ? 2.6 : 1) * (9 + Math.floor(Math.random() * 8) + (S.offer ? 5 : 0)));
  if (Math.random() < 0.42) addComment({}); if (S.offer && Math.random() < 0.2) addComment({});
  if (Math.random() < 0.45) heart();
  if (S.pinned) {
    const rate = (TOUR.on ? 1.6 : 1) * (total / 1000) * (0.46 + (S.answered ? 0.34 : 0) + (S.offer ? 0.56 : 0) + 0.14 * S.pinnedAll.length);
    let k = Math.floor(rate) + (Math.random() < rate % 1 ? 1 : 0);
    while (k-- > 0) order(false);
  }
  renderLive(total);
}

function endOffer() {
  S.offer = false; track("offer_ended");
  $("#offerWrap").innerHTML = `<div class="offer2 ended"><div class="t"><p>Show offer</p><p>15% off ended after 10 minutes</p></div><button type="button" disabled>Offer ended</button></div>`;
  $("#phOffer").hidden = true; S.offerBanner = false;
  if (S.pinned) $("#phCard").hidden = false;
  renderPrice();
  addComment({ text: "Aw, missed the offer!" });
}
function renderLive(total) {
  if (S.offer && S.offerEnd) {
    const left = Math.max(0, S.offerEnd - S.showSec);
    const el = $("#offerLeft"); if (el) el.textContent = `${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, "0")} left`;
    if (left <= 0) endOffer();
  }
  $("#sWatch").textContent = fmtN(total);
  $("#sComments").textContent = fmtN(S.comments);
  $("#sOrders").textContent = fmtN(S.orders);
  $("#sRevenue").textContent = fmtM(S.revenue);
  $("#phViewers").textContent = fmtN(S.v[S.view]);
  const m = Math.floor(S.showSec / 60), s = Math.floor(S.showSec % 60);
  $("#timer").textContent = String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
  SIM.channels.forEach((c) => {
    const seg = $("#seg-" + c.id), n = $("#n-" + c.id); if (!seg || !S.on[c.id]) return;
    seg.style.flexGrow = Math.max(0.001, S.v[c.id]); n.textContent = fmtN(S.v[c.id]);
  });
}

function pickChannel() {
  const en = SIM.channels.filter((c) => S.on[c.id]);
  let r = Math.random() * en.reduce((a, c) => a + c.share, 0);
  for (const c of en) { r -= c.share; if (r <= 0) return c.id; }
  return en[0].id;
}

const feedItems = [];
function addComment({ who, ch, text, host, replyTo }) {
  const item = host
    ? { host: true, who: SIM.brand, text, replyTo }
    : { who: who || rand(SIM.names), ch: ch || pickChannel(), text: text || rand(SIM.comments) };
  if (!host) S.comments++;
  if (!host && Date.now() < (S.calmUntil || 0)) return;
  feedItems.push(item); if (feedItems.length > 40) feedItems.shift();
  const feed = $("#feed");
  const li = document.createElement("li");
  if (item.host) { li.className = "host"; li.innerHTML = `<span class="who">${esc(item.who)} (host)</span><span>${esc(item.text)}</span>`; }
  else { const c = chan(item.ch); li.innerHTML = `<span class="tag">${c.short}</span><span class="who">${esc(item.who)}</span><span>${esc(item.text)}</span>`; }
  feed.appendChild(li); while (feed.children.length > 30) feed.removeChild(feed.firstChild);
  if (item.host || item.ch === S.view) pushPhoneChat(item);
}
function pushPhoneChat(item) {
  const ul = $("#phChat");
  const li = document.createElement("li");
  const av = item.host ? `<span class="av brand">${esc(SIM.brand.charAt(0))}</span>` : `<span class="av"><img src="${avatarFor(item.who)}" alt=""></span>`;
  if (item.host) {
    li.className = "host";
    li.innerHTML = `${av}<div><b>${esc(item.who)}</b>${item.replyTo ? `<span class="re">Replying to ${esc(item.replyTo)}</span>` : ""}${esc(item.text)}</div>`;
  } else li.innerHTML = `${av}<div><b>${esc(item.who)}</b>${esc(item.text)}</div>`;
  ul.appendChild(li); while (ul.children.length > 7) ul.removeChild(ul.firstChild);
}
const MEN = ["Oskar","Lukas","Jonas","Malte","Noah"];
function avatarFor(n) { let h = 0; for (const ch of n) h = (h * 31 + ch.charCodeAt(0)) % 997; const set = MEN.includes(n) ? AVATARS.m : AVATARS.w; return set[h % set.length]; }
function avColor(n) { const c = ["#E3C9A8","#B9CDD8","#C9D9B8","#E6C4D6","#EAD7A4","#D3C7E6"]; let h = 0; for (const ch of n) h = (h * 31 + ch.charCodeAt(0)) % 997; return c[h % c.length]; }
function rebuildPhoneChat() {
  $("#phChat").innerHTML = "";
  feedItems.filter((i) => i.host || i.ch === S.view).slice(-7).forEach(pushPhoneChat);
}

let toastT;
function order(burst) {
  const id = S.pinnedAll.length > 1 && Math.random() < 0.35 ? rand(S.pinnedAll) : S.pinned;
  const p = prod(id);
  S.orders++; S.revenue += p.price * (S.offer ? 1 - SIM.offer.pct / 100 : 1);
  const name = rand(SIM.names);
  const ch = pickChannel();
  if (ch !== "web" && (burst || Math.random() < 0.3)) addComment({ who: name, ch, text: "BUY " + p.keyword });
  else if (Math.random() < 0.25) addComment({ who: name, ch, text: rand(SIM.buyLines) });
  if (ch === S.view || burst) { const b = $("#pcKw"); b.classList.remove("tap"); void b.offsetWidth; b.classList.add("tap"); }
  if (burst || Math.random() < 0.3) {
    const t = $("#phToast"); t.textContent = `${name} just bought ${p.name}`; t.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 1600);
  }
  if (S.phase === "live") renderLive(S.v.fb + S.v.ig + S.v.web);
}

function heart() {
  const h = $("#hearts");
  const el = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  el.setAttribute("viewBox", "0 0 24 24"); el.setAttribute("class", "heart");
  el.style.setProperty("--dx", (Math.random() * 30 - 20) + "px");
  el.innerHTML = `<path d="M12 21s-7-4.6-9.3-9C1 8.5 3 5 6.5 5c2 0 3.5 1.2 4.5 2.6C12 6.2 13.5 5 15.5 5 19 5 21 8.5 21.3 12 19 16.4 12 21 12 21z" fill="#FFFFFF" fill-opacity=".9"/>`;
  h.appendChild(el); setTimeout(() => el.remove(), 2300);
}

/* ===== After the show ===== */
function endShow() {
  S.phase = "after"; clearInterval(tickId); track("end_show", { orders: S.orders, revenue: Math.round(S.revenue) });
  const b = $("#liveBadge"); b.textContent = "Ended"; b.className = "badge";
  $("#checklist").hidden = true;
  showScreen("phEnd"); $("#liveVid").pause(); startEndRotation();
  $("#watchLbl").textContent = "Peak viewers"; $("#sWatch").textContent = fmtN(S.peak);
  coach(S.autoEnded ? `<b>90 minutes are up.</b> The show ended automatically. Adding up your results…` : `That’s a wrap. Adding up your show…`);
  later(showResults, 1600);
}
/* ===== Results ===== */
function showResults() {
  S.phase = "results"; setStep(3); track("complete", { orders: S.orders, revenue: Math.round(S.revenue) });
  ROOT.querySelectorAll("#steps li")[2].className = "done";
  showPanel("pResults");
  const chans = Object.values(S.on).filter(Boolean).length;
  const mins = Math.min(90, Math.max(10, Math.round(S.showSec / 60)));
  cfg.results.render({
    title: `Your ${mins}-minute show`,
    stats: [
      [fmtN(S.peak), `Peak viewers across ${chans} channel${chans === 1 ? "" : "s"}`, ""],
      [fmtN(S.orders), `Orders across ${SIM.products.length} products`, ""],
      [fmtM(S.revenue), `Revenue, with ${fmtN(S.comments)} comments in one feed`, "or"]
    ]
  });
  coach(`That’s how Sprii works: go live everywhere at once and sell in the moment.`);
  later(() => cfg.results.reveal(), 250);
  later(() => tourNotice("n_results"), 1100);
}

function restart() {
  track("restart"); start(); $("#sim").scrollIntoView({ behavior: "smooth", block: "start" });
}
ROOT.querySelectorAll(".again-btn").forEach((b) => b.addEventListener("click", restart));
$("#toResults").addEventListener("click", () => cfg.results.reveal());

ROOT.querySelectorAll(".mtabs button").forEach((b) => b.addEventListener("click", () => {
  $("#cols").dataset.mtab = b.dataset.mt;
  ROOT.querySelectorAll(".mtabs button").forEach((x) => x.setAttribute("aria-selected", x === b));
}));

/* ===== Guided tour ===== */
const TOUR = { on: null, cur: null, nq: [], seen: new Set(), raf: 0, hist: [], pos: -1, reviewing: false };
let LAST = null;
const TOUR_ORDER = ["o_studio","o_phone","o_results","o_comments","golive","pin_oil","n_c2b1","n_c2b2","n_c2b3","answer","n_reply","offer","pin_vita","pin_lip","end","n_results"];
const CH = { 0: "Your studio, step by step", 1: "1 · Go live", 2: "2 · Sell in real time", 3: "3 · Your results" };
const PHONE = ".col-c .phone";
const TDEF = {
  o_studio:  { ch: 0, title: "Your control center", body: "This is where you run the show: go live, pin products and start offers.", targets: [".colhead .ch:nth-child(1)", ".col-l"], btnLabel: "Next", union: true },
  o_phone:   { ch: 0, title: "What shoppers see", body: "The same show, live on Facebook, Instagram and your website. Switch channels under the phone.", targets: [".colhead .ch.mid", ".col-c"], btnLabel: "Next", union: true },
  o_results: { ch: 0, title: "Live results", body: "Viewers, orders and revenue update the moment they happen.", targets: [".colhead .ch:nth-child(3)", ".col-r .stat2"], btnLabel: "Next", union: true },
  o_comments:{ ch: 0, title: "Live comments", body: "Every comment from every channel lands in one feed, so you never miss a question.", targets: [".col-r .cmts"], btnLabel: "Got it" },
  golive:    { ch: 1, title: "Pick your channels, then go live", body: "Pick the channels you want to stream to. Sprii sends one show to all of them at once. Choose all three for the full experience.", targets: ["#chanChips"], btn: true },
  pin_oil:   { ch: 2, title: "Pin the Glimmer Oil", body: "She’s showing it right now. Pinning puts it on screen with a buy button on every channel.", hint: "Tap Pin to continue", targets: ['[data-pin="oil"]'], place: "below" },
  n_c2b1:    { ch: 2, sub: 1, title: "The buy code", body: "Every pinned product shows a buy code on screen. Here it’s “BUY OIL”.", targets: ["#phCard"] },
  n_c2b2:    { ch: 2, sub: 2, title: "Comment the code", body: "Shoppers type the buy code in the comments. No links, no leaving the stream.", targets: ["#phLive .ph-bar"] },
  n_c2b3:    { ch: 2, sub: 3, title: "Instant confirmation", body: "Sprii confirms the order straight away in a message. When they’re done shopping, they get a ready-made cart to check out on your website.", targets: ["#phDM"] },
  offer:     { ch: 2, title: "Start a show offer", body: "Now give viewers a reason to buy tonight. A time-limited offer drops the prices on every screen.", hint: "Tap Start offer", targets: ["#offerWrap"], place: "below" },
  n_reply:   { ch: 2, title: "Your answer, live on every screen", body: "The reply appears in the chat for every viewer, and in your live comments, marked as coming from you, the host.", targets: ["#phChat li.host@last", "#feed li.host@last"] },
  answer:    { ch: 2, title: "Answer Mia on stream", body: "Questions are buying signals. When the host answers live, the whole audience hears it, and orders follow.", hint: "Tap Answer on stream", targets: ["#question"], place: "above" },
  pin_vita:  { ch: 2, title: "Pin the Vitamin A Serum", body: "She’s moved on to the next product. Pin it so the buy button follows her.", hint: "Tap Pin to continue", targets: ['[data-pin="vita"]'], place: "below" },
  pin_lip:   { ch: 2, title: "Pin the Lip Gloss", body: "Last product of the night. Pin it while she shows it.", hint: "Tap Pin to continue", targets: ['[data-pin="lip"]'], place: "below" },
  end:       { ch: 2, title: "Wrap up the show", body: "All three products sold live. End the show to see your results.", targets: [".col-r .stat2"], btn: true },
  n_results: { ch: 3, title: "That’s Sprii in action", body: "One show on three channels, three products sold live, and every comment in one place.", targets: ["#resultsBand"], btnLabel: "Finish the tour" }
};
const DONE = {
  golive: "You’re live on every channel you picked.",
  pin_oil: "<b>Pinned.</b> The Glimmer Oil is on every channel.",
  offer: "<b>Offer live.</b> Prices drop on every screen for 10 minutes.",
  answer: "<b>Answered.</b> Everyone watching heard it, not just Mia.",
  pin_vita: "<b>Pinned.</b> The buy button followed her to the serum.",
  pin_lip: "<b>Pinned.</b> All three products are one tap away.",
  end: "<b>Show ended.</b>"
};
const CUEKEY = { "Go live": "golive", "Pin Glimmer Oil": "pin_oil", "Pin Vitamin A Serum": "pin_vita", "Pin Lip Gloss": "pin_lip", "Answer on stream": "answer", "Start offer": "offer", "End show": "end" };
const isMobile = () => window.matchMedia("(max-width:900px)").matches;

function c2bReset() { c2bStage(null); }
function c2bStage(key) {
  clearTimeout(TOUR.c2bT);
  const cta = $("#pcKw"), inp = ROOT.querySelector("#phLive .ph-input"), dm = $("#phDM");
  if (cta) cta.classList.toggle("c2b-hl", key === "n_c2b1");
  if (inp && key !== "n_c2b2") { inp.classList.remove("typing"); inp.textContent = "Add a comment…"; }
  if (dm) dm.hidden = key !== "n_c2b3";
  if (!key || !key.startsWith("n_c2b")) return;
  if (S.view !== "fb" && S.on.fb) { S.view = "fb"; renderTabs(); rebuildPhoneChat(); }
  const p = prod(S.pinned || SIM.products[0].id), kw = "BUY " + p.keyword;
  if (key === "n_c2b2" && !S.c2bPosted) {
    inp.classList.add("typing"); inp.textContent = ""; let i = 0;
    const step = () => {
      if (!TOUR.cur || TOUR.cur.key !== "n_c2b2" || TOUR.reviewing) return;
      if (i < kw.length) { inp.textContent = kw.slice(0, ++i); TOUR.c2bT = setTimeout(step, 180); return; }
      TOUR.c2bT = setTimeout(() => {
        inp.classList.remove("typing"); inp.textContent = "Add a comment…"; S.c2bPosted = true;
        addComment({ who: "Sandra", ch: "fb", text: kw });
        const pl = $("#phChat").lastElementChild; if (pl) pl.classList.add("me");
        const fl = $("#feed").lastElementChild; if (fl) fl.classList.add("me");
      }, 700);
    };
    TOUR.c2bT = setTimeout(step, 700);
  }
  if (key === "n_c2b3") {
    dm.innerHTML = `<span class="dm-av">${esc(SIM.brand.charAt(0))}</span><div class="dm-b"><div class="dm-h"><b>${esc(SIM.brand)}</b><span>now</span></div><p>Hey Sandra, thanks for ordering: ${esc(p.name)}. Just click on the link to see your cart…</p></div>`;
    dm.style.animation = "none"; void dm.offsetWidth; dm.style.animation = "";
  }
}
function tourEl(sel) {
  let el;
  if (sel === "#resultsBand") { el = cfg.results.el; return el && !el.hidden && el.getClientRects().length ? el : null; }
  if (sel.endsWith("@last")) { const all = ROOT.querySelectorAll(sel.slice(0, -5)); el = all[all.length - 1]; }
  else el = ROOT.querySelector(sel);
  if (!el || el.hidden) return null;
  if (sel.startsWith("[data-pin")) el = el.closest("li") || el;
  return el.getClientRects().length ? el : null;
}
function prevDone() {
  if (TOUR.pendingPrev) { const pp = TOUR.pendingPrev; TOUR.pendingPrev = ""; return pp; }
  return TOUR.cur && TOUR.cur.type === "do" && DONE[TOUR.cur.key] ? DONE[TOUR.cur.key] : (TOUR.cur && TOUR.cur.prevKeep) || "";
}
const MIN_READ = 4500;
function tourYoung() { return TOUR.cur && TOUR.cur.type === "wait" && Date.now() - (TOUR.shownAt || 0) < MIN_READ; }
function tourAfterWait() {
  clearTimeout(TOUR.deferT);
  TOUR.deferT = setTimeout(() => {
    if (!TOUR.on || TOUR.reviewing || !TOUR.cur || TOUR.cur.type !== "wait") return;
    if (TOUR.nq.length) return tourShow(TOUR.nq.shift());
    if (LAST) tourCue(...LAST);
  }, Math.max(60, MIN_READ - (Date.now() - (TOUR.shownAt || 0)) + 40));
}
function tourCue(html, label, action) {
  if (!TOUR.on || TOUR.reviewing) return;
  if (tourYoung()) return tourAfterWait();
  if (TOUR.cur && (TOUR.cur.type === "notice" || TOUR.cur.type === "welcome")) return;
  if (TOUR.cur && TOUR.cur.type === "gap") return;
  const key = CUEKEY[label];
  if (TOUR.cur && TOUR.cur.type === "do" && TOUR.cur.key === key) return;
  if (TOUR.cur && TOUR.cur.type === "do" && DONE[TOUR.cur.key]) {
    const gap = TOUR.cur.key === "answer" ? 1600 : 1300;
    TOUR.pendingPrev = DONE[TOUR.cur.key]; TOUR.cur = { type: "gap", key: "gap" };
    $("#tour").hidden = true; cancelAnimationFrame(TOUR.raf);
    clearTimeout(TOUR.gapT);
    TOUR.gapT = setTimeout(() => {
      if (!TOUR.on || !TOUR.cur || TOUR.cur.type !== "gap") return;
      TOUR.cur = null;
      if (TOUR.nq.length) return tourShow(TOUR.nq.shift());
      if (S.phase === "live") nextCue();
      if (!TOUR.cur && LAST) tourCue(...LAST);
    }, gap);
    return;
  }
  const prev = prevDone();
  if (key) tourShow({ type: "do", key, action, label, prev });
  else tourShow({ type: "wait", html, prev, prevKeep: prev });
}
function tourNotice(key) {
  if (!TOUR.on || TOUR.seen.has(key) || !TDEF[key]) return;
  TOUR.seen.add(key);
  const step = { type: "notice", key, prev: prevDone() };
  if (TOUR.reviewing || (TOUR.cur && (TOUR.cur.type === "notice" || TOUR.cur.type === "welcome" || TOUR.cur.type === "gap"))) TOUR.nq.push(step);
  else if (tourYoung()) { TOUR.nq.push(step); tourAfterWait(); }
  else tourShow(step);
}
function tourDone() {
  S.paused = false;
  if (S.answered && !S.replyDone) { S.replyDone = true; if (S.phase === "live") nextCue(); }
  if (TOUR.nq.length) return tourShow(TOUR.nq.shift());
  TOUR.cur = null;
  if (S.phase === "live") nextCue();
  if (!TOUR.cur) { if (LAST) tourCue(...LAST); else tourHide(); }
}
function tourHide() {
  $("#tour").hidden = true; cancelAnimationFrame(TOUR.raf); TOUR.cur = null;
}
function tourStop() {
  TOUR.on = false; TOUR.nq = []; S.paused = false; TOUR.reviewing = false; tourHide();
  HOST.classList.remove("touring"); track("tour_skip");
}
function tourStart() {
  TOUR.on = true; TOUR.cur = null; TOUR.hist = []; TOUR.pos = -1; HOST.classList.add("touring"); track("tour_start");
  if (S.phase === "setup") {
    ["o_studio", "o_phone", "o_results", "o_comments"].forEach((k) => TOUR.seen.add(k));
    TOUR.nq = ["o_phone", "o_results", "o_comments"].map((k) => ({ type: "notice", key: k }));
    tourShow({ type: "notice", key: "o_studio" });
  } else if (LAST) tourCue(...LAST);
}
function tourWelcome() {
  if (TOUR.on !== null) return;
  TOUR.on = false;
  tourShow({ type: "welcome" }, true);
}
function tourBack() {
  if (TOUR.pos <= 0) return;
  if (!TOUR.reviewing) { TOUR.reviewing = true; TOUR.wasPaused = S.paused; }
  S.paused = true; TOUR.pos--; track("tour_back");
  tourRender(TOUR.hist[TOUR.pos], true);
}
function tourForward() {
  TOUR.pos++;
  if (TOUR.pos < TOUR.hist.length - 1) return tourRender(TOUR.hist[TOUR.pos], true);
  TOUR.pos = TOUR.hist.length - 1; TOUR.reviewing = false;
  const live = TOUR.hist[TOUR.pos];
  S.paused = live.type === "notice";
  if (live.type === "notice") return tourRender(live, false);
  TOUR.cur = null; TOUR.hist.pop(); TOUR.pos--;
  if (S.phase === "live") nextCue();
  if (!TOUR.cur) { if (LAST) tourCue(...LAST); else tourRender(live, false); }
}
function tourShow(step, force) {
  if (!TOUR.on && !force) return;
  if (step.type !== "wait" && step.type !== "welcome") {
    const lastH = TOUR.hist[TOUR.hist.length - 1];
    if (!lastH || lastH.key !== step.key) TOUR.hist.push(step); else TOUR.hist[TOUR.hist.length - 1] = step;
    TOUR.pos = TOUR.hist.length - 1;
  }
  tourRender(step, false);
}
function tourRender(step, review) {
  TOUR.cur = step; TOUR.shownAt = Date.now();
  c2bStage(review ? null : step.key);
  const card = $("#tourCard"); const def = TDEF[step.key] || {};
  card.className = "tour-card" + (step.type === "welcome" ? " welcome" : step.type === "wait" ? " wait" + (S.phase === "after" || S.phase === "results" ? " on-dark" : "") : "") + (review ? " review" : "");
  card.style.animation = "none"; void card.offsetWidth; card.style.animation = "";
  const btn = $("#tourBtn"), hint = $("#tourHint"), back = $("#tourBack"), prevEl = $("#tourPrev");
  $("#tourList").hidden = step.type !== "welcome"; if (step.type === "welcome" || step.type === "wait") $("#tourSub").hidden = true;
  $("#tourPaused").hidden = true;
  $("#tourDim").hidden = step.type === "wait";
  ["#tourCh", "#tourStep", "#tourDots", "#tourTitle"].forEach((q) => $(q).hidden = step.type === "wait");
  btn.hidden = true; btn.className = "tc-btn"; hint.textContent = ""; btn.onclick = null;
  prevEl.hidden = !(step.prev && !review); prevEl.innerHTML = step.prev && !review ? step.prev : "";
  back.hidden = step.type === "welcome" || step.type === "wait" || TOUR.pos <= 0;
  back.onclick = tourBack;
  if (step.type === "welcome") {
    $("#tourCh").textContent = "Guided demo · 1 minute"; $("#tourStep").textContent = "";
    $("#tourTitle").innerHTML = "You’re Ecooking’s host <em>tonight.</em>";
    $("#tourBody").textContent = "You’ll go live on three channels and sell three products in real time. We’ll guide you one step at a time.";
    btn.hidden = false; btn.textContent = "Start the tour"; btn.classList.add("or");
    btn.onclick = () => { tourHide(); tourStart(); };
    $("#tourSkip").textContent = "Skip, I know Sprii";
    $("#tourDots").innerHTML = "";
  } else if (step.type === "wait") {
    $("#tourBody").innerHTML = step.html;
    $("#tourSkip").textContent = "Skip the tour";
  } else {
    const i = TOUR_ORDER.indexOf(step.key);
    $("#tourCh").textContent = CH[def.ch]; $("#tourStep").textContent = `Step ${i + 1} of ${TOUR_ORDER.length}`;
    $("#tourTitle").textContent = def.title; $("#tourBody").textContent = def.body;
    const sub = $("#tourSub"); sub.hidden = !def.sub;
    if (def.sub) sub.innerHTML = `<span>Comment-to-buy</span><span class="sb-steps">${[1, 2, 3].map((n) => `<i class="${n < def.sub ? "d" : n === def.sub ? "c" : ""}">${n}</i>`).join("")}</span>`;
    $("#tourDots").innerHTML = TOUR_ORDER.map((k, j) => `<span class="${j < i ? "d" : j === i ? "c" : ""}"></span>`).join("");
    $("#tourSkip").textContent = "Skip the tour";
    if (review) {
      btn.hidden = false; btn.textContent = "Next"; btn.onclick = tourForward;
    } else if (step.type === "notice") {
      S.paused = true;
      btn.hidden = false; btn.textContent = def.btnLabel || "Got it";
      if (def.ch === 0 && step.key === "o_comments") btn.classList.add("or");
      btn.onclick = () => { if (step.key === "n_reply") S.replyDone = true; if (step.key === "n_results") { tourStop(); track("tour_complete"); } else tourDone(); };
    } else if (def.btn || isMobile()) {
      btn.hidden = false; btn.textContent = step.key === "golive" ? "Let’s go live" : step.label; btn.classList.add("or");
      btn.onclick = () => { if (step.action) step.action(); };
      btn.disabled = step.key === "golive" && !anyChannel();
    } else hint.textContent = def.hint || "";
  }
  $("#tourSkip").onclick = () => tourStop();
  $("#tour").hidden = false;
  const sels = def.targets || [];
  if (isMobile()) sels.forEach((sel) => {
    const el = ROOT.querySelector(sel.replace("@last", "")); if (!el) return;
    const want = el.closest(".col-r") ? "feed" : el.closest(".lpanel") ? "studio" : null;
    if (want && $("#cols").dataset.mtab !== want) ROOT.querySelector(`.mtabs [data-mt="${want}"]`).click();
  });
  const first = !sels.length ? null : (isMobile() && sels.includes(PHONE) ? tourEl(PHONE) : sels.map(tourEl).find(Boolean));
  const stage = ROOT.querySelector(".stage2");
  const sr = stage.getBoundingClientRect();
  const stageFits = !isMobile() && sr.height <= window.innerHeight - 12;
  if (stageFits && step.key !== "n_results" && S.phase !== "results" && step.type !== "welcome") {
    if (Math.abs(sr.top - 12) > 6) stage.scrollIntoView({ behavior: "smooth", block: "start" });
  } else if (first && step.key !== "n_results") {
    const r = first.getBoundingClientRect();
    const bottomLimit = isMobile() ? window.innerHeight - 290 : window.innerHeight - 20;
    if (r.top < 70 || r.bottom > bottomLimit) first.scrollIntoView({ behavior: "smooth", block: isMobile() ? "start" : "center" });
  }
  cancelAnimationFrame(TOUR.raf); tourFrame();
}
function rrPath(x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  return `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
}
function tourFrame() {
  const step = TOUR.cur; if (!step) return;
  const W = window.innerWidth, H = window.innerHeight;
  const def = TDEF[step.key] || {};
  const rects = (step.type === "welcome" || step.type === "wait") ? [] : (def.targets || []).map((sel) => {
    const el = tourEl(sel); if (!el) return null;
    const b = el.getBoundingClientRect(); const pad = sel === PHONE ? 4 : 8;
    return { x: b.left - pad, y: b.top - pad, w: b.width + pad * 2, h: b.height + pad * 2, r: sel === PHONE ? 44 : 16 };
  }).filter(Boolean);
  if (def.union && rects.length > 1) {
    const x1 = Math.min(...rects.map((r) => r.x)), y1 = Math.min(...rects.map((r) => r.y));
    const x2 = Math.max(...rects.map((r) => r.x + r.w)), y2 = Math.max(...rects.map((r) => r.y + r.h));
    rects.splice(0, rects.length, { x: x1, y: y1, w: x2 - x1, h: y2 - y1, r: 16 });
  }
  const dim = $("#tourDim");
  dim.style.clipPath = `path(evenodd, "M0 0H${W}V${H}H0Z ${rects.map((r) => rrPath(r.x, r.y, r.w, r.h, r.r)).join(" ")}")`;
  const rings = $("#tourRings");
  if (rings.children.length !== rects.length) rings.innerHTML = rects.map(() => '<div class="tour-ring"></div>').join("");
  rects.forEach((r, k) => Object.assign(rings.children[k].style, { left: r.x + "px", top: r.y + "px", width: r.w + "px", height: r.h + "px", borderRadius: r.r + "px" }));
  const card = $("#tourCard");
  if (!isMobile()) {
    const cw = card.offsetWidth, chh = card.offsetHeight, m = 16;
    let x, y;
    if (step.type === "welcome") { x = (W - cw) / 2; y = Math.max(m, (H - chh) / 2); }
    else if (step.type === "wait") { x = (W - cw) / 2; y = 16; }
    else if (rects.length) {
      const a = rects[0];
      if (step.key === "n_results") { x = (W - cw) / 2; y = H - chh - 24; }
      else {
        let cands = [[a.x + a.w + m, a.y], [a.x - m - cw, a.y], [a.x, a.y + a.h + m], [a.x, a.y - chh - m], [a.x + a.w - cw, a.y + a.h + m]];
        if (def.place === "below") cands = [[a.x, a.y + a.h + m], [a.x + a.w - cw, a.y + a.h + m], [a.x, a.y - chh - m]].concat(cands);
        if (def.place === "above") cands = [[a.x + a.w - cw, a.y - chh - m], [a.x, a.y - chh - m]].concat(cands);
        const hit = (cx, cy) => rects.some((r) => cx < r.x + r.w && cx + cw > r.x && cy < r.y + r.h && cy + chh > r.y);
        const fits = (cx, cy) => cx >= m && cx + cw <= W - m && cy >= m && cy + chh <= H - m;
        const clampY = (cy) => Math.max(m, Math.min(H - chh - m, cy));
        let pick = cands.map(([cx, cy]) => [cx, clampY(cy)]).find(([cx, cy]) => fits(cx, cy) && !hit(cx, cy));
        if (!pick) pick = [Math.max(m, Math.min(W - cw - m, a.x)), clampY(a.y + a.h + m)];
        [x, y] = pick;
      }
    } else { x = (W - cw) / 2; y = (H - chh) / 2; }
    card.style.left = x + "px"; card.style.top = y + "px";
  }
  TOUR.raf = requestAnimationFrame(tourFrame);
}
// show the welcome when the simulator comes into view
const simObs = new IntersectionObserver((es) => { es.forEach((e) => { if (e.isIntersecting && e.intersectionRatio > 0.35) { tourWelcome(); simObs.disconnect(); } }); }, { threshold: [0.35] });
simObs.observe($("#sim"));

function fitPhone() {
  const col = ROOT.querySelector(".col-c"); if (!col) return;
  if (window.matchMedia("(max-width:900px)").matches) { col.style.setProperty("--ps", 1); return; }
  const cur = parseFloat(getComputedStyle(col).getPropertyValue("--ps")) || 1;
  const fixed = $(".stage-top").offsetHeight + $(".colhead").offsetHeight + col.offsetHeight - 596 * cur;
  const ps = Math.max(0.6, Math.min(1, (window.innerHeight - 16 - fixed) / 596));
  col.style.setProperty("--ps", ps.toFixed(3));
}
window.addEventListener("resize", fitPhone);

/* ===== Init ===== */
function start() {
  if (S) { S.timers.forEach((t) => { clearTimeout(t); clearInterval(t); }); }
  clearInterval(tickId);
  S = freshState(); feedItems.length = 0;
  $("#feed").innerHTML = ""; $("#phChat").innerHTML = "";
  $("#phCard").hidden = true; $("#phOffer").hidden = true; $("#question").hidden = true; $("#viewTabs").hidden = false;
  $("#offerWrap").innerHTML = `<div class="offer2"><div class="t"><p>Show offer</p><p>15% off everything for 10 minutes</p></div><button type="button" id="offerBtn" disabled title="Available later in the show">Start offer</button></div>`;
  $("#offerBtn").addEventListener("click", () => { S.offer = true; S.offerUsed = true; S.offerEnd = S.showSec + 600; tick("offer"); track("offer");
    $("#offerWrap").innerHTML = `<div class="offer2 on"><div class="t"><p>Show offer</p><p>15% off everything for 10 minutes</p></div><span class="live-tag" id="offerLeft">10:00 left</span></div>`;
    showOfferBanner(); renderPrice();
    if (TOUR.on) later(() => { const f = SIM.products[0].id; if (S.phase === "live" && (S.onScreen === f || $("#liveVid").dataset.cur === "demo")) playProduct(nextProduct(f)); }, 3500);
    for (let i = 0; i < 3; i++) later(() => addComment({ text: rand(["15% off, yes!", "Perfect timing", "Ordering now"]) }), 300 + i * 500);
    nextCue(); });
  ROOT.querySelectorAll("#checklist li").forEach((li) => li.classList.remove("done")); if ($("#pinCount")) $("#pinCount").textContent = `0/${SIM.products.length}`; $("#checklist").hidden = true;
  const b = $("#liveBadge"); b.textContent = "Offline"; b.className = "badge"; $("#timer").textContent = "00:00";
  const lv = $("#liveVid"); lv.pause(); lv.removeAttribute("src"); lv.dataset.cur = ""; lv.load();
  $("#pinAv").textContent = SIM.brand.charAt(0); $("#pinName").textContent = SIM.brand; $("#pcBadge").hidden = true;
  $("#preMark").textContent = SIM.brand.charAt(0); $("#endMark").textContent = SIM.brand.charAt(0); $("#preSub").textContent = SIM.tagline;
  const bg = (img) => `linear-gradient(rgba(25,43,61,.72),rgba(25,43,61,.92)),url(${IMG[img]})`;
  $("#preTitle").textContent = SIM.brandShort; $("#preQ").textContent = SIM.preQuestion; $("#preHost").src = IMG.host_cut;
  syncPre();
  $("#endBrand").textContent = SIM.brandShort; $("#endBg").style.backgroundImage = `url(${IMG.end_bg})`;
  cfg.results.hide(); $("#watchLbl").textContent = "Watching now";
  if (typeof TOUR !== "undefined") { TOUR.nq = []; TOUR.seen.clear(); TOUR.cur = null; TOUR.hist = []; TOUR.pos = -1; TOUR.reviewing = false; if (TOUR.on) $("#tour").hidden = true; } S.paused = false; $("#cols").dataset.mtab = "studio";
  ROOT.querySelectorAll(".mtabs button").forEach((x) => x.setAttribute("aria-selected", x.dataset.mt === "studio"));
  showPanel("pSetup"); showScreen("phPre"); setStep(1); renderSetup(); renderBars();
  ["#sWatch", "#sOrders", "#sComments"].forEach((q) => $(q).textContent = "0"); $("#sRevenue").textContent = fmtM(0);
  coach(`You’re about to go live as the beauty brand ${SIM.brand}. <b>Pick your channels</b>, then hit go.`, "Go live", startCountdown, true); updateGoLive();
}
/* Pre-show video: loaded/played only when the simulator is near/in view. */
let near = false, inView = false;
function syncPre() {
  const pv = $("#preVid");
  if (near && !pv.getAttribute("src")) pv.src = MEDIA.preshow;
  if (S.phase === "setup" && inView && pv.getAttribute("src")) { const p = pv.play(); if (p) p.catch(() => {}); } else pv.pause();
}
new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { near = true; warmMedia(); } syncPre(); }), { rootMargin: "700px 0px" }).observe(HOST);
new IntersectionObserver((es) => es.forEach((e) => { inView = e.isIntersecting; syncPre(); })).observe(HOST);

track("view");
start();
fitPhone();
return { restart };
}
