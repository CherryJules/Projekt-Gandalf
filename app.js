"use strict";

/* ================= Speicher ================= */
// Schlüssel mit Präfix "druckwerk-", damit sich die App eine Adresse mit anderen Programmen teilen kann
// (z. B. eingebettet in der Studio-Verwaltung). Alte Schlüssel ohne Präfix werden einmal übernommen.
const PREFIX = "druckwerk-";
const store = {
  get(key, fallback) {
    try {
      let raw = localStorage.getItem(PREFIX + key);
      const embedded = window.parent !== window;
      if (raw === null && !embedded && localStorage.getItem(key) !== null) {
        raw = localStorage.getItem(key);
        localStorage.setItem(PREFIX + key, raw);
        localStorage.removeItem(key);
      }
      const v = JSON.parse(raw); return v ?? fallback;
    } catch { return fallback; }
  },
  set(key, value) { localStorage.setItem(PREFIX + key, JSON.stringify(value)); },
};

const DEFAULT_SETTINGS = {
  filament: 20, strom: 0.35, watt: 100, verschleiss: 0.10, faktor: 3, lohn: 15,
  plattformen: [
    { name: "Etsy", pct: 10.5, fix: 0.49 },
    { name: "eBay", pct: 11, fix: 0.35 },
    { name: "Kleinanzeigen", pct: 0, fix: 0 },
    { name: "Direktverkauf", pct: 0, fix: 0 },
  ],
};
const EXAMPLE_PRODUCTS = [
  { id: "bsp1", name: "Schlüsselanhänger mit Namen (2-farbig)", plattform: "Kleinanzeigen", preis: 6, gramm: 8, purge: 3, stunden: 0.5, arbeit: 5, verpackung: 0.3, versand: 0 },
  { id: "bsp2", name: "Türschild mit Namen (2-farbig)", plattform: "Etsy", preis: 19.9, gramm: 45, purge: 8, stunden: 2.5, arbeit: 10, verpackung: 1, versand: 0 },
];

let settings = { ...DEFAULT_SETTINGS, ...store.get("settings", {}) };
let products = store.get("products", null) ?? EXAMPLE_PRODUCTS;
let sales = store.get("sales", []);

const save = () => {
  store.set("settings", settings);
  store.set("products", products);
  store.set("sales", sales);
};

/* ================= Helfer ================= */
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const num = v => { const n = parseFloat(String(v ?? "").replace(",", ".")); return Number.isFinite(n) ? n : 0; };
const eur = v => Number.isFinite(v) ? v.toLocaleString("de-DE", { style: "currency", currency: "EUR" }) : "–";
const pct = v => Number.isFinite(v) ? (v * 100).toLocaleString("de-DE", { maximumFractionDigits: 1 }) + " %" : "–";
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const safeUrl = u => /^https:\/\//i.test(String(u ?? "")) ? esc(u) : "#";
const today = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/* Läuft die Seite als Android-App (Capacitor)? Dann Marktdaten online von GitHub Pages holen. */
const NATIVE = !!window.Capacitor?.isNativePlatform?.();
const WEB_BASE = "https://cherryjules.github.io/Projekt-Gandalf/";
const APK_URL = "https://github.com/CherryJules/Projekt-Gandalf/releases/latest";

/* Eingebettet in der Studio-Verwaltung (gleiche Adresse)? Dann kann sie Verkäufe in ihre Buchhaltung buchen. */
const HOST = (() => {
  try { return window.parent !== window && typeof window.parent.JL?.druckBuchen === "function" ? window.parent.JL : null; }
  catch { return null; }
})();
const REMOTE_DATA = NATIVE || !!HOST;
if (HOST) document.documentElement.classList.add("eingebettet");

/* Eingebettet: Farben, Schriften und hell/dunkel der Studio-Verwaltung übernehmen (auch beim Umschalten). */
function hostTheme() {
  try {
    const pw = window.parent, pd = pw.document, ps = pw.getComputedStyle(pd.documentElement);
    const v = (n, alt = "") => ps.getPropertyValue(n).trim() || alt;
    const dunkel = pd.documentElement.classList.contains("dunkel");
    const kopf = pd.querySelector("h1") ? pw.getComputedStyle(pd.querySelector("h1")).fontFamily : v("--kopf");
    const t = {
      "--bg": v("--bg"), "--card": dunkel ? v("--flaeche", "#221C17") : "rgba(255,255,255,.86)",
      "--ink": v("--ink"), "--muted": v("--ink-2"), "--line": v("--linie"),
      "--field": dunkel ? v("--sand", "#2A231D") : "#ffffff", "--th-bg": dunkel ? v("--bg-2") : v("--sand", "#F4EEE5"),
      "--accent": v("--bronze"), "--accent-2": v("--bronze-2"), "--accent-strong": v("--bronze-ink"), "--accent-ink": "#ffffff",
      "--good": dunkel ? v("--salbei-ink") : v("--salbei"), "--good-bg": v("--salbei-hell"),
      "--bad": v("--gefahr"), "--warn-bg": v("--bronze-hell"),
      "--shadow": v("--schatten-2"), "--radius-big": v("--radius", "20px"),
      "--tab-active-bg": dunkel ? v("--sand-2", "#352C24") : v("--rahmen", "#211A15"), "--tab-active-ink": dunkel ? v("--ink") : "#ffffff",
      "--head-font": kopf, "--body-font": pw.getComputedStyle(pd.body).fontFamily,
    };
    for (const [k, val] of Object.entries(t)) if (val) document.documentElement.style.setProperty(k, val);
    document.documentElement.classList.toggle("dunkel", dunkel);
    document.documentElement.style.colorScheme = dunkel ? "dark" : "light";
  } catch { /* Verwaltung nicht lesbar: eigenes Aussehen behalten */ }
}
if (HOST) {
  // Schriften der Verwaltung (gleiche Adresse) laden, sonst fehlen sie im Rahmen
  const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "/schriften.css?v=2"; document.head.append(l);
  const f = document.createElement("style");
  f.textContent = "@font-face{font-family:'Cormorant Garamond';src:url(/atelier/fonts/CormorantGaramond-Variable.ttf) format('truetype');font-weight:300 700;font-display:swap}";
  document.head.append(f);
  hostTheme();
  try {
    new window.parent.MutationObserver(hostTheme)
      .observe(window.parent.document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-rahmen"] });
  } catch { }
}

function toast(text) {
  const t = $("#toast");
  t.textContent = text;
  t.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.classList.remove("show"), 2200);
}

function platform(name) {
  return settings.plattformen.find(p => p.name === name) ?? { name, pct: 0, fix: 0 };
}

/* ================= Rechnung (wie in der Excel-Datei) ================= */
function calculate(p) {
  const s = settings;
  const pl = platform(p.plattform);
  const rate = num(pl.pct) / 100, fix = num(pl.fix);
  const material = (num(p.gramm) + num(p.purge)) / 1000 * num(s.filament);
  const strom = num(p.stunden) * num(s.watt) / 1000 * num(s.strom);
  const verschleiss = num(p.stunden) * num(s.verschleiss);
  const selbst = material + strom + verschleiss + num(p.verpackung) + num(p.versand);
  const preis = num(p.preis);
  const gebuehren = preis > 0 ? preis * rate + fix : 0;
  const gewinn = preis > 0 ? preis - selbst - gebuehren : NaN;
  const marge = preis > 0 ? gewinn / preis : NaN;
  const proStunde = preis > 0 && num(p.arbeit) > 0 ? gewinn / (num(p.arbeit) / 60) : NaN;
  const empfohlen = rate < 1 ? (selbst * num(s.faktor) + fix) / (1 - rate) : NaN;
  const mindest = rate < 1 ? (selbst + num(p.arbeit) / 60 * num(s.lohn) + fix) / (1 - rate) : NaN;
  return { material, strom, verschleiss, selbst, gebuehren, gewinn, marge, proStunde, empfohlen, mindest, preis };
}

/* ================= Navigation ================= */
function showTab(name) {
  $$(".tab").forEach(t => t.classList.toggle("active", t.id === name));
  $$("#tabs button").forEach(b => b.classList.toggle("active", b.dataset.tab === name));
  if (location.hash !== "#" + name) history.replaceState(null, "", "#" + name);
  window.scrollTo({ top: 0 });
}
window.addEventListener("hashchange", () => {
  const t = location.hash.slice(1);
  if (document.getElementById(t)?.classList.contains("tab")) showTab(t);
});
$("#tabs").addEventListener("click", e => {
  const b = e.target.closest("button[data-tab]");
  if (b) showTab(b.dataset.tab);
});
document.addEventListener("click", e => {
  const a = e.target.closest("[data-goto]");
  if (a) { e.preventDefault(); showTab(a.dataset.goto); }
});

function fillPlatformSelects() {
  $$(".plattform-select").forEach(sel => {
    const current = sel.value;
    sel.innerHTML = settings.plattformen.map(p => `<option>${esc(p.name)}</option>`).join("");
    if (current && settings.plattformen.some(p => p.name === current)) sel.value = current;
  });
}

/* ================= Kalkulator ================= */
const calcForm = $("#calc-form");
const FIELDS = ["id", "name", "plattform", "preis", "gramm", "purge", "stunden", "arbeit", "verpackung", "versand"];

function readCalc() {
  const o = {};
  FIELDS.forEach(f => { o[f] = calcForm.elements[f].value; });
  return o;
}
function writeCalc(p) {
  FIELDS.forEach(f => { calcForm.elements[f].value = p?.[f] ?? ""; });
  if (!p?.plattform) calcForm.elements.plattform.selectedIndex = 0;
  $("#save-product").textContent = p?.id ? "Änderungen speichern" : "Als Produkt speichern";
  renderResult();
}

function renderResult() {
  const p = readCalc();
  const r = calculate(p);
  const box = $("#calc-result");
  const hasPrice = r.preis > 0;
  const cls = v => (v >= 0 ? "pos" : "neg");
  let tip = "";
  if (r.selbst > 0) {
    if (!hasPrice) tip = `Trag einen Verkaufspreis ein. Mein Vorschlag: <b>${eur(r.empfohlen)}</b>.`;
    else if (r.preis < r.mindest) tip = `Unter <b>${eur(r.mindest)}</b> deckst du deinen Wunsch-Stundenlohn nicht. Überleg, ob du den Preis erhöhst oder mehrere Teile auf einmal druckst.`;
    else if (r.preis < r.empfohlen) tip = `Solide. Mit dem Wunsch-Faktor ×${num(settings.faktor)} wären es <b>${eur(r.empfohlen)}</b>.`;
    else tip = `Guter Preis: Selbstkosten, Gebühren und Arbeitszeit sind gedeckt.`;
  }
  box.innerHTML = `
    <div class="big">
      <span class="muted">Gewinn pro Stück</span>
      <span class="value ${hasPrice ? cls(r.gewinn) : ""}">${hasPrice ? eur(r.gewinn) : "–"}</span>
    </div>
    <dl>
      <dt>Material</dt><dd>${eur(r.material)}</dd>
      <dt>Strom</dt><dd>${eur(r.strom)}</dd>
      <dt>Verschleiß</dt><dd>${eur(r.verschleiss)}</dd>
      <dt>Verpackung + Versand</dt><dd>${eur(num(p.verpackung) + num(p.versand))}</dd>
      <hr>
      <dt><b>Selbstkosten</b></dt><dd><b>${eur(r.selbst)}</b></dd>
      <dt>Gebühren (${esc(p.plattform || "–")})</dt><dd>${eur(r.gebuehren)}</dd>
      <dt>Marge</dt><dd>${pct(r.marge)}</dd>
      <dt>Gewinn pro Arbeitsstunde</dt><dd>${eur(r.proStunde)}</dd>
      <hr>
      <dt>Empfohlener Preis</dt><dd>${eur(r.empfohlen)}</dd>
      <dt>Mindestpreis inkl. Lohn</dt><dd>${eur(r.mindest)}</dd>
    </dl>
    ${tip ? `<div class="tip">${tip}</div>` : ""}`;
}

calcForm.addEventListener("input", renderResult);
calcForm.addEventListener("submit", e => {
  e.preventDefault();
  const p = readCalc();
  ["preis", "gramm", "purge", "stunden", "arbeit", "verpackung", "versand"].forEach(f => { p[f] = num(p[f]); });
  if (p.id) {
    products = products.map(x => (x.id === p.id ? p : x));
    toast("Produkt aktualisiert");
  } else {
    p.id = uid();
    products.push(p);
    toast("Produkt gespeichert");
  }
  save();
  writeCalc(p);
  renderProducts();
});
$("#reset-calc").addEventListener("click", () => writeCalc(null));

/* ================= Produkte ================= */
function renderProducts() {
  const list = $("#product-list");
  $("#product-names").innerHTML = products.map(p => `<option value="${esc(p.name)}">`).join("");
  if (!products.length) {
    list.innerHTML = `<div class="empty">Noch keine Produkte. Rechne eins im Kalkulator durch und speichere es.</div>`;
    return;
  }
  list.innerHTML = products.map(p => {
    const r = calculate(p);
    return `<div class="item" data-id="${esc(p.id)}" role="button" tabindex="0">
      <span class="title">${esc(p.name)}</span>
      <span class="figure"><b class="${r.gewinn >= 0 ? "pos" : "neg"}">${eur(r.gewinn)}</b><br><span class="muted">Gewinn</span></span>
      <span class="meta">${esc(p.plattform)} · ${eur(r.preis)} · Selbstkosten ${eur(r.selbst)} · Marge ${pct(r.marge)}
        · <button class="icon-btn danger" data-delete="${esc(p.id)}" title="Löschen">Löschen</button></span>
    </div>`;
  }).join("");
}
$("#product-list").addEventListener("click", e => {
  const del = e.target.closest("[data-delete]");
  if (del) {
    e.stopPropagation();
    const p = products.find(x => x.id === del.dataset.delete);
    if (p && confirm(`„${p.name}“ löschen?`)) {
      products = products.filter(x => x.id !== p.id);
      save(); renderProducts(); toast("Gelöscht");
    }
    return;
  }
  const item = e.target.closest(".item");
  if (item) {
    writeCalc(products.find(x => x.id === item.dataset.id));
    showTab("kalkulator");
  }
});
$("#product-list").addEventListener("keydown", e => {
  if (e.key === "Enter" && e.target.classList.contains("item")) e.target.click();
});

/* ================= Verkäufe ================= */
const saleForm = $("#sale-form");

function saleNumbers(s) {
  const pl = platform(s.plattform);
  // extra: bei Importen Versand minus Rabatte der Bestellung (einmal pro Bestellung)
  const umsatz = Math.max(0, num(s.menge) * num(s.preis) + num(s.extra));
  const gebuehren = umsatz > 0 ? umsatz * num(pl.pct) / 100 + num(pl.fix) : 0;
  const gewinn = umsatz - num(s.menge) * num(s.kosten) - gebuehren;
  return { umsatz, gebuehren, gewinn };
}

function renderSales() {
  const year = new Date().getFullYear();
  let umsatz = 0, gewinn = 0, stueck = 0, umsatzJahr = 0, anzahlJahr = 0;
  const sorted = [...sales].sort((a, b) => (b.datum || "").localeCompare(a.datum || ""));
  const rows = sorted.map(s => {
    const n = saleNumbers(s);
    umsatz += n.umsatz; gewinn += n.gewinn; stueck += num(s.menge);
    if ((s.datum || "").startsWith(String(year))) { umsatzJahr += n.umsatz; anzahlJahr += 1; }
    const d = s.datum ? new Date(s.datum + "T00:00").toLocaleDateString("de-DE") : "";
    let buchung = "";
    if (HOST) {
      buchung = s.buchung && HOST.druckGebucht?.(s.buchung.einnahme)
        ? ` <span class="badge ja" title="In der Buchhaltung gebucht">gebucht</span>`
        : ` <button class="icon-btn" data-sale-book="${esc(s.id)}" title="In die Buchhaltung buchen">buchen</button>`;
    }
    if (s.ohneKosten) buchung += ` <span class="badge pruefen" title="Kein passendes Produkt gefunden: Selbstkosten fehlen, der Gewinn ist zu hoch.">Kosten fehlen</span>`;
    return `<tr><td>${d}</td><td>${esc(s.produkt)}${buchung}</td><td>${esc(s.plattform)}</td>
      <td class="num">${num(s.menge)}</td><td class="num">${eur(n.umsatz)}</td>
      <td class="num ${n.gewinn >= 0 ? "pos" : "neg"}">${eur(n.gewinn)}</td>
      <td><button class="icon-btn" data-sale-delete="${esc(s.id)}" title="Löschen">✕</button></td></tr>`;
  });
  $("#sales-table tbody").innerHTML = rows.join("") ||
    `<tr><td colspan="7" class="muted" style="text-align:center;padding:1.2rem">Noch keine Verkäufe eingetragen.</td></tr>`;
  $("#sales-stats").innerHTML = [
    ["Umsatz gesamt", eur(umsatz)], ["Gewinn gesamt", eur(gewinn)],
    ["Verkaufte Stück", stueck.toLocaleString("de-DE")], [`Umsatz ${year}`, eur(umsatzJahr)],
  ].map(([l, v]) => `<div class="stat"><div class="label">${l}</div><div class="value">${v}</div></div>`).join("");

  const warnings = [];
  if (anzahlJahr >= 25 || umsatzJahr >= 1700)
    warnings.push(`Achtung: Ab <b>30 Verkäufen oder 2.000 € Umsatz pro Jahr und Plattform</b> melden Etsy, eBay &amp; Co. deine Verkäufe ans Finanzamt (DAC7). Spätestens jetzt brauchst du ein Gewerbe.`);
  if (umsatzJahr >= 20000)
    warnings.push(`Du näherst dich der Grenze der Kleinunternehmerregelung (25.000 € Vorjahresumsatz). Sprich mit einer Steuerberatung.`);
  $("#sales-warnings").innerHTML = warnings.map(w => `<div class="warn">${w}</div>`).join("");
}

saleForm.elements.produkt.addEventListener("input", () => {
  const p = products.find(x => x.name === saleForm.elements.produkt.value);
  if (p) {
    saleForm.elements.kosten.value = calculate(p).selbst.toFixed(2);
    if (!saleForm.elements.preis.value) saleForm.elements.preis.value = num(p.preis) || "";
    saleForm.elements.plattform.value = p.plattform;
  }
});
// Verkauf in der Buchhaltung der Studio-Verwaltung buchen (nur eingebettet)
async function bookSale(s, leise = false) {
  const n = saleNumbers(s);
  try {
    s.buchung = await HOST.druckBuchen({
      id: s.id, datum: s.datum, produkt: s.produkt, plattform: s.plattform, bestellung: s.etsyOrder || "",
      menge: num(s.menge), preis: num(s.preis), betrag: Math.round(n.umsatz * 100) / 100,
      gebuehren: Math.round(n.gebuehren * 100) / 100,
    });
    return true;
  } catch (err) {
    bookSale.fehler = err?.message || String(err);
    if (!leise) alert("Buchen nicht möglich: " + bookSale.fehler);
    return false;
  }
}
if (HOST) {
  const label = document.createElement("label");
  label.className = "wide check";
  label.innerHTML = `<span><input type="checkbox" name="buchen" checked> In der Buchhaltung buchen
    (Einnahme und Plattformgebühr, Steuer wie bei deiner Fotografie)</span>`;
  saleForm.querySelector(".actions").before(label);
}
saleForm.addEventListener("submit", async e => {
  e.preventDefault();
  const f = saleForm.elements;
  const sale = {
    id: uid(), datum: f.datum.value, produkt: f.produkt.value.trim(), plattform: f.plattform.value,
    menge: num(f.menge.value) || 1, preis: num(f.preis.value), kosten: num(f.kosten.value),
  };
  const gebucht = HOST && f.buchen?.checked ? await bookSale(sale) : false;
  sales.push(sale);
  save(); renderSales();
  f.produkt.value = ""; f.preis.value = ""; f.kosten.value = ""; f.menge.value = 1;
  toast(gebucht ? "Verkauf eingetragen und gebucht" : "Verkauf eingetragen");
});
$("#sales-table").addEventListener("click", async e => {
  const book = e.target.closest("[data-sale-book]");
  if (book) {
    const s = sales.find(x => x.id === book.dataset.saleBook);
    if (s && await bookSale(s)) { save(); renderSales(); toast("In der Buchhaltung gebucht"); }
    return;
  }
  const b = e.target.closest("[data-sale-delete]");
  if (!b) return;
  const s = sales.find(x => x.id === b.dataset.saleDelete);
  const hinweis = HOST && s?.buchung && HOST.druckGebucht?.(s.buchung.einnahme)
    ? "\n\nDie Buchungen in der Buchhaltung bleiben bestehen. Falls nötig, dort stornieren." : "";
  if (confirm("Diesen Verkauf löschen?" + hinweis)) {
    sales = sales.filter(x => x.id !== b.dataset.saleDelete);
    save(); renderSales();
  }
});
/* ================= Etsy-Import (CSV „Bestellte Artikel“ / Order Items) ================= */
function parseCSV(text) {
  text = String(text).replace(/^﻿/, "");
  const first = text.split(/\r?\n/, 1)[0];
  const sep = (first.match(/;/g) || []).length > (first.match(/,/g) || []).length ? ";" : ",";
  const rows = []; let row = [], field = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else q = false; }
      else field += c;
    } else if (c === '"') q = true;
    else if (c === sep) { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field); rows.push(row); row = []; field = "";
    } else field += c;
  }
  if (field !== "" || row.length) { row.push(field); rows.push(row); }
  return rows.filter(r => r.some(x => x.trim() !== ""));
}
// "19.90", "€19.90", "1,234.50", "19,90"
const etsyNum = v => {
  let s = String(v ?? "").replace(/[^\d,.\-]/g, "");
  if (/,\d{1,2}$/.test(s)) s = s.replace(/\./g, "").replace(",", "."); else s = s.replace(/,/g, "");
  const n = parseFloat(s); return Number.isFinite(n) ? n : 0;
};
// Etsy: "12/13/26" (Monat/Tag/Jahr); auch ISO und deutsch
function etsyDate(v) {
  const s = String(v ?? "").trim(); let m;
  const jahr = y => y.length === 2 ? "20" + y : y, zwei = x => x.padStart(2, "0");
  if ((m = s.match(/^(\d{4})-(\d{2})-(\d{2})/))) return `${m[1]}-${m[2]}-${m[3]}`;
  if ((m = s.match(/^(\d{1,2})\.(\d{1,2})\.(\d{2,4})$/))) return `${jahr(m[3])}-${zwei(m[2])}-${zwei(m[1])}`;
  if ((m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/))) return `${jahr(m[3])}-${zwei(m[1])}-${zwei(m[2])}`;
  return "";
}
const ETSY_SPALTEN = {
  datum: ["sale date", "verkaufsdatum"],
  produkt: ["item name", "artikelname"],
  menge: ["quantity", "menge", "anzahl"],
  preis: ["price", "preis"],
  versand: ["order shipping", "order delivery", "versand der bestellung"],
  versandRabatt: ["delivery discount", "shipping discount", "versandrabatt"],
  rabatt: ["discount amount", "rabattbetrag"],
  bestellung: ["order id", "bestellnummer"],
  transaktion: ["transaction id", "transaktionsnummer"],
  waehrung: ["currency", "währung"],
};
// Etsy-Titel sind lang ("Türschild mit Namen | personalisiert | ..."): Produkt, dessen Name darin vorkommt
function findProduct(titel) {
  const t = String(titel).toLowerCase();
  return products.filter(p => p.name && (t.includes(p.name.toLowerCase()) || p.name.toLowerCase().includes(t)))
    .sort((a, b) => b.name.length - a.name.length)[0] || null;
}
function importEtsy(text) {
  const rows = parseCSV(text);
  if (rows.length < 2) throw new Error("Die Datei enthält keine Bestellungen.");
  const head = rows[0].map(h => h.trim().toLowerCase());
  const col = {};
  for (const [k, names] of Object.entries(ETSY_SPALTEN)) col[k] = head.findIndex(h => names.includes(h));
  if (col.produkt < 0 || col.preis < 0 || col.datum < 0) {
    if (head.includes("order value") || head.includes("number of items"))
      throw new Error("Das ist der Export „Bestellungen“. Bitte bei Etsy den Typ „Bestellte Artikel“ (Order Items) herunterladen, darin stehen die einzelnen Produkte.");
    throw new Error("Das sieht nicht nach dem Etsy-Export „Bestellte Artikel“ aus (es fehlen die Spalten Sale Date, Item Name oder Price).");
  }
  const get = (r, k) => col[k] >= 0 ? String(r[col[k]] ?? "").trim() : "";
  const bekannt = new Set(sales.map(s => s.etsyKey).filter(Boolean));
  const versandGezaehlt = new Set(sales.filter(s => s.etsyOrder).map(s => s.etsyOrder));
  const neu = []; let doppelt = 0, fremdeWaehrung = 0;
  for (const r of rows.slice(1)) {
    const produkt = get(r, "produkt"); if (!produkt) continue;
    const order = get(r, "bestellung"), tx = get(r, "transaktion");
    const key = tx ? "tx" + tx : "o" + order + "|" + produkt + "|" + get(r, "datum");
    if (bekannt.has(key)) { doppelt++; continue; }
    bekannt.add(key);
    const w = get(r, "waehrung"); if (w && w.toUpperCase() !== "EUR") fremdeWaehrung++;
    // Versand und Rabatte gelten für die ganze Bestellung: nur beim ersten Artikel der Bestellung zählen
    let extra = 0;
    if (order && !versandGezaehlt.has(order)) {
      extra = etsyNum(get(r, "versand")) - etsyNum(get(r, "versandRabatt")) - etsyNum(get(r, "rabatt"));
      versandGezaehlt.add(order);
    }
    const p = findProduct(produkt);
    neu.push({
      id: uid(), datum: etsyDate(get(r, "datum")) || today(), produkt, plattform: "Etsy",
      menge: Math.max(1, Math.round(etsyNum(get(r, "menge")) || 1)), preis: etsyNum(get(r, "preis")),
      kosten: p ? Math.round(calculate(p).selbst * 100) / 100 : 0, extra: Math.round(extra * 100) / 100,
      etsyKey: key, etsyOrder: order, ohneKosten: !p,
    });
  }
  return { neu, doppelt, fremdeWaehrung };
}
if (HOST) $("#import-buchen-wrap").hidden = false;
$("#etsy-import-btn").addEventListener("click", () => $("#etsy-import").click());
$("#etsy-import").addEventListener("change", async e => {
  const file = e.target.files[0]; e.target.value = "";
  if (!file) return;
  const out = $("#import-result");
  let res;
  try { res = importEtsy(await file.text()); }
  catch (err) { out.innerHTML = `<div class="warn">${esc(err.message)}</div>`; return; }
  let gebucht = 0, fehler = 0;
  if (HOST && $("#import-buchen").checked) {
    for (const s of res.neu) { if (await bookSale(s, true)) gebucht++; else fehler++; }
  }
  sales.push(...res.neu); save(); renderSales();
  const teile = [`<b>${res.neu.length}</b> ${res.neu.length === 1 ? "Verkauf" : "Verkäufe"} importiert`];
  if (res.doppelt) teile.push(`${res.doppelt} schon vorhanden (übersprungen)`);
  if (gebucht) teile.push(`${gebucht} in der Buchhaltung gebucht`);
  const hinweise = [];
  if (fehler) hinweise.push(`${fehler} nicht gebucht: ${esc(bookSale.fehler || "")} Du kannst sie in der Liste mit „buchen“ nachholen.`);
  const ohne = res.neu.filter(s => s.ohneKosten).length;
  if (ohne) hinweise.push(`Bei ${ohne} ${ohne === 1 ? "Verkauf" : "Verkäufen"} passt kein Produkt aus deiner Liste, deshalb fehlen die Selbstkosten. Tipp: Lege Produkte so an, dass ihr Name im Etsy-Titel vorkommt.`);
  if (res.fremdeWaehrung) hinweise.push(`${res.fremdeWaehrung} Zeilen sind nicht in Euro. Die Beträge wurden ohne Umrechnung übernommen.`);
  out.innerHTML = `<div class="ok">${teile.join(" · ")}.</div>` + hinweise.map(h => `<div class="warn">${h}</div>`).join("");
  toast(`${res.neu.length} Etsy-Verkäufe importiert`);
});

$("#export-csv").addEventListener("click", () => {
  const head = ["Datum", "Produkt", "Plattform", "Menge", "Preis pro Stück", "Selbstkosten pro Stück", "Gebühren", "Umsatz", "Gewinn"];
  const q = v => `"${String(v).replace(/"/g, '""')}"`;
  const dec = v => num(v).toFixed(2).replace(".", ",");
  const lines = sales.map(s => {
    const n = saleNumbers(s);
    return [s.datum, s.produkt, s.plattform, s.menge, dec(s.preis), dec(s.kosten), dec(n.gebuehren), dec(n.umsatz), dec(n.gewinn)].map(q).join(";");
  });
  download("verkaeufe.csv", "﻿" + [head.map(q).join(";"), ...lines].join("\r\n"), "text/csv");
});

async function download(name, content, type) {
  if (NATIVE) {
    // In der Android-App gibt es keinen Browser-Download: Datei speichern und über "Teilen" weitergeben
    // (z. B. an Google Drive, E-Mail oder "In Dateien speichern").
    const { Filesystem, Share } = window.Capacitor.Plugins || {};
    try {
      const { uri } = await Filesystem.writeFile({ path: name, data: content, directory: "CACHE", encoding: "utf8" });
      await Share.share({ title: name, files: [uri], dialogTitle: "Datei speichern oder senden" });
    } catch (err) {
      if (!/cancel/i.test(String(err?.message))) alert("Speichern nicht möglich: " + (err?.message || err));
    }
    return;
  }
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ================= Einstellungen ================= */
const settingsForm = $("#settings-form");
function renderSettings() {
  ["filament", "strom", "watt", "verschleiss", "faktor", "lohn"].forEach(k => { settingsForm.elements[k].value = settings[k]; });
  $("#fee-table tbody").innerHTML = settings.plattformen.map((p, i) => `<tr>
    <td>${esc(p.name)}</td>
    <td class="num"><input type="number" step="0.1" min="0" max="99" data-fee="${i}" data-key="pct" value="${p.pct}"></td>
    <td class="num"><input type="number" step="0.01" min="0" data-fee="${i}" data-key="fix" value="${p.fix}"></td></tr>`).join("");
}
settingsForm.addEventListener("input", e => {
  if (e.target.name) { settings[e.target.name] = num(e.target.value); save(); refreshAll(); }
});
$("#fee-table").addEventListener("input", e => {
  const i = e.target.dataset.fee;
  if (i !== undefined) { settings.plattformen[i][e.target.dataset.key] = num(e.target.value); save(); refreshAll(false); }
});
$("#backup").addEventListener("click", () => {
  const data = { app: "druckwerk", version: 1, erstellt: new Date().toISOString(), settings, products, sales };
  download(`druckwerk-sicherung-${today()}.json`, JSON.stringify(data, null, 2), "application/json");
});
$("#restore").addEventListener("change", async e => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (data.app !== "druckwerk") throw new Error("Keine Druckwerk-Sicherung");
    if (!confirm("Aktuelle Daten durch die Sicherung ersetzen?")) return;
    settings = { ...DEFAULT_SETTINGS, ...data.settings };
    products = Array.isArray(data.products) ? data.products : [];
    sales = Array.isArray(data.sales) ? data.sales : [];
    save(); refreshAll(); toast("Sicherung geladen");
  } catch (err) {
    alert("Die Datei konnte nicht geladen werden: " + err.message);
  } finally { e.target.value = ""; }
});

/* ================= Marktforschung ================= */
function repoInfo() {
  const host = location.hostname;
  if (!host.endsWith(".github.io")) return null;
  const owner = host.split(".")[0];
  const repo = location.pathname.split("/").filter(Boolean)[0] || `${owner}.github.io`;
  return { owner, repo };
}
const BADGE = { "ja": ["ja", "ja"], "eingeschränkt": ["eingeschraenkt", "eingeschränkt"], "nein": ["nein", "nein"], "prüfen": ["pruefen", "prüfen"] };
const badge = v => { const [c, t] = BADGE[v] || BADGE["prüfen"]; return `<span class="badge ${c}">${t}</span>`; };
const stamp = iso => iso ? "Stand: " + new Date(iso).toLocaleString("de-DE", { dateStyle: "medium", timeStyle: "short" }) : "";

async function loadJSON(path) {
  try {
    const r = await fetch(REMOTE_DATA ? WEB_BASE + path : path, { cache: "no-store" });
    return r.ok ? await r.json() : null;
  } catch { return null; }
}

let modelle = [];
async function renderMarket() {
  const info = repoInfo();
  const link = $("#run-link");
  if (info) link.href = `https://github.com/${info.owner}/${info.repo}/actions/workflows/marktforschung.yml`;
  else { link.href = "https://github.com/CherryJules/Projekt-Gandalf/actions/workflows/marktforschung.yml"; }

  const etsy = await loadJSON("data/etsy.json");
  $("#etsy-updated").textContent = stamp(etsy?.aktualisiert);
  const begriffe = etsy?.begriffe ?? [];
  $("#etsy-results").innerHTML = begriffe.length ? begriffe.map(b => `
    <div class="card market">
      <div class="head"><b>„${esc(b.begriff)}“</b>
        <span class="muted">${num(b.gesamt).toLocaleString("de-DE")} Angebote · ${stamp(b.abgefragt)}</span></div>
      <div class="prices">
        <div><span>Min</span>${eur(num(b.preis_min) || NaN)}</div>
        <div><span>Median</span><b>${eur(num(b.preis_median) || NaN)}</b></div>
        <div><span>Durchschnitt</span>${eur(num(b.preis_mittel) || NaN)}</div>
        <div><span>Max</span>${eur(num(b.preis_max) || NaN)}</div>
      </div>
      <div class="tags">${(b.top_tags || []).map(([t, n]) => `<span>${esc(t)} · ${num(n)}</span>`).join("")}</div>
      <details><summary class="muted">Beliebteste Angebote (nach Favoriten)</summary>
        <ol>${(b.top_angebote || []).map(a => `<li><a href="${safeUrl(a.url)}" target="_blank" rel="noopener">${esc(a.titel)}</a>
          · ${a.preis != null ? num(a.preis).toFixed(2) + " " + esc(a.waehrung) : "–"} · ♥ ${num(a.favoriten)}</li>`).join("")}</ol>
      </details>
    </div>`).join("")
    : `<div class="empty">Noch keine Etsy-Daten. Starte die Marktforschung auf GitHub (Modus „etsy“).</div>`;

  const m = await loadJSON("data/modelle.json");
  $("#modelle-updated").textContent = stamp(m?.aktualisiert);
  modelle = m?.modelle ?? [];
  renderModelle();
}
function renderModelle() {
  const q = $("#modell-suche").value.trim().toLowerCase();
  const nurErlaubt = $("#modell-filter").value === "erlaubt";
  const rows = modelle
    .filter(x => !nurErlaubt || x.verkauf === "ja" || x.verkauf === "eingeschränkt")
    .filter(x => !q || [x.name, x.suchbegriff, x.designer, x.lizenz].join(" ").toLowerCase().includes(q))
    .map(x => `<tr><td><a href="${safeUrl(x.url)}" target="_blank" rel="noopener">${esc(x.name)}</a><br><span class="muted">${esc(x.suchbegriff)}</span></td>
      <td>${badge(x.verkauf)}</td><td title="${esc(x.hinweis)}">${esc(x.lizenz || "–")}</td>
      <td class="num">${x.likes != null ? num(x.likes) : "–"}</td><td>${esc(x.designer)}</td></tr>`);
  $("#modelle-table tbody").innerHTML = rows.join("") ||
    `<tr><td colspan="5" class="muted" style="text-align:center;padding:1.2rem">${modelle.length ? "Keine Treffer für diesen Filter." : "Noch keine Modelle. Am PC im Projektordner „marktforschung\\Modelle aktualisieren.cmd“ doppelklicken."}</td></tr>`;
}
$("#modell-suche").addEventListener("input", renderModelle);
$("#modell-filter").addEventListener("change", renderModelle);

/* ================= Anleitung ================= */
document.addEventListener("click", async e => {
  const b = e.target.closest("[data-copy-parent]");
  if (!b) return;
  const text = b.parentElement.innerText.replace(b.innerText, "").trim();
  try { await navigator.clipboard.writeText(text); toast("Text kopiert"); }
  catch { toast("Kopieren nicht möglich, bitte markieren"); }
});

/* ================= Start ================= */
function refreshAll(withSettings = true) {
  fillPlatformSelects();
  if (withSettings) renderSettings();
  renderResult(); renderProducts(); renderSales();
}

saleForm.elements.datum.value = today();
refreshAll();
writeCalc(null);
renderMarket();
const start = location.hash.slice(1);
if (start && document.getElementById(start)?.classList.contains("tab")) showTab(start);

const excel = $("#excel-link");
if (REMOTE_DATA) {
  excel.href = WEB_BASE + "Kalkulation_3D-Druck.xlsx";
  excel.removeAttribute("download");
}
if (NATIVE) $("#apk-link")?.remove();
else $("#apk-link").href = APK_URL;

if (!NATIVE && !HOST && "serviceWorker" in navigator && location.protocol === "https:") {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
