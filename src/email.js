/*
 * Work-email policy for step 1 of the results form (same rules as the "See your brand in Sprii"
 * hero form on sprii.io): format check, free providers blocked, optional disposable-domain list,
 * optional allow-list that always wins.
 */

const FREE_PROVIDERS = new Set([
  "gmail.com", "googlemail.com",
  "yahoo.com", "yahoo.es", "yahoo.co.uk", "yahoo.fr", "yahoo.de", "yahoo.it", "ymail.com", "rocketmail.com",
  "outlook.com", "hotmail.com", "live.com", "msn.com",
  "hotmail.es", "hotmail.co.uk", "hotmail.fr", "hotmail.it",
  "icloud.com", "me.com", "mac.com",
  "proton.me", "protonmail.com",
  "aol.com",
  "gmx.com", "gmx.net", "gmx.de",
  "yandex.com", "yandex.ru",
  "mail.ru",
  "hey.com",
  "fastmail.com", "fastmail.fm"
]);

const CACHE_HOURS = 24;
const listPromises = new Map();

const normalize = (d) => (d || "").trim().toLowerCase().replace(/^@+/, "").replace(/\.$/, "");

export function isValidEmail(v) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((v || "").trim());
}

function domainOf(email) {
  const v = (email || "").trim().toLowerCase();
  const at = v.lastIndexOf("@");
  return at === -1 ? "" : normalize(v.slice(at + 1));
}

/* "sub.mail.example.com" matches an entry "example.com" */
function inSet(domain, set) {
  if (!domain) return false;
  if (set.has(domain)) return true;
  const parts = domain.split(".");
  for (let i = 1; i < parts.length; i++) if (set.has(parts.slice(i).join("."))) return true;
  return false;
}

function parseList(text) {
  return new Set((text || "").split(/\r?\n/).map(normalize).filter((d) => d.indexOf(".") !== -1));
}

function loadDisposable(url) {
  if (!url) return Promise.resolve(new Set());
  if (listPromises.has(url)) return listPromises.get(url);
  const key = "nc_demo_disposable::" + url;
  let cached = null;
  try { cached = JSON.parse(localStorage.getItem(key) || "null"); } catch (e) { /* storage blocked */ }
  let p;
  if (cached && cached.ts && cached.domains && Date.now() - cached.ts < CACHE_HOURS * 3600 * 1000) {
    p = Promise.resolve(new Set(cached.domains));
  } else {
    p = fetch(url, { cache: "no-store" })
      .then((r) => { if (!r.ok) throw new Error("list " + r.status); return r.text(); })
      .then((txt) => {
        const set = parseList(txt);
        try { localStorage.setItem(key, JSON.stringify({ ts: Date.now(), domains: Array.from(set) })); } catch (e) { /* ignore */ }
        return set;
      })
      .catch(() => new Set()); // never hard-block if the list can't be loaded
  }
  listPromises.set(url, p);
  return p;
}

/* Returns async (email) => boolean (true = allowed). */
export function createEmailPolicy({ allowDomains, disposableUrl }) {
  const allow = new Set((allowDomains || "").split(",").map(normalize).filter(Boolean));
  return (email) => {
    const domain = domainOf(email);
    if (allow.size && inSet(domain, allow)) return Promise.resolve(true);
    if (inSet(domain, FREE_PROVIDERS)) return Promise.resolve(false);
    return loadDisposable(disposableUrl).then((set) => !inSet(domain, set));
  };
}
