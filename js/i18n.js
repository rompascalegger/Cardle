// Sprachen DE/EN [Nutzer, 28.11.2026]. Das Spiel ist auf Deutsch geschrieben; im englischen Modus übersetzt diese
// Schicht alle angezeigten Texte (Textknoten und die Attribute title, placeholder, aria-label, data-tip, alt).
// Wörterbuch: js/i18n-en.js. Fehlende Texte findet tools/i18n/extrahieren.py.
// Übersetzt wird in drei Stufen: 1. exakter Text, 2. Muster mit Platzhaltern ({0}, {1}, {n}; Inhalte werden
// selbst wieder übersetzt), 3. Listen („Feuer · Lava“) Stück für Stück.
const SCHLUESSEL = 'cardle-sprache';
export const SPRACHEN = ['de', 'en'];

export function sprache() {
  try { const s = localStorage.getItem(SCHLUESSEL); if (SPRACHEN.includes(s)) return s; } catch { /* privat */ }
  return (navigator.language || 'de').toLowerCase().startsWith('de') ? 'de' : 'en';
}
export function spracheSetzen(s) {
  try { localStorage.setItem(SCHLUESSEL, s); } catch { /* privat */ }
  location.reload();
}
export const istEnglisch = () => sprache() === 'en';
// Zahlenformat passend zur Sprache
export const locale = () => (istEnglisch() ? 'en-US' : 'de-DE');

let EXAKT = null;      // Map deutsch → englisch
let MUSTER = [];       // [{ re, en, n }]
const CACHE = new Map();

function vorbereiten(woerterbuch) {
  EXAKT = new Map();
  MUSTER = [];
  for (const [de, en] of Object.entries(woerterbuch)) {
    if (!/\{(\d+|n)\}/.test(de)) { EXAKT.set(de, en); continue; }
    // Muster: Platzhalter → (.+?), Rest wörtlich
    const teile = de.split(/(\{\d+\}|\{n\})/);
    const namen = [];
    const re = teile.map((t, i) => {
      const m = /^\{(\d+|n)\}$/.exec(t);
      if (m) {
        namen.push(m[1] === 'n' ? 'n' : Number(m[1]));
        // Platzhalter direkt nach einem Buchstaben ist eine Endung („Pack{1}“ → „s“): nur kurz, ohne Leerzeichen
        return /[A-Za-zÄÖÜäöüß]$/.test(teile[i - 1] || '') ? '([a-zäöüße]{0,3})' : '([\\s\\S]*?)';
      }
      return t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }).join('');
    // Leere Platzhalter erlauben, aber das Muster muss genug festen Text haben
    const fest = teile.filter((t) => !/^\{(\d+|n)\}$/.test(t)).join('').trim();
    if (fest.length < 2) continue;
    MUSTER.push({ re: new RegExp('^' + re + '$'), en, namen, laenge: fest.length });
  }
  MUSTER.sort((a, b) => b.laenge - a.laenge); // spezifischere Muster zuerst
}

// Deutsche Zahlen ins englische Format: 1.234.567 → 1,234,567 und 1,8 → 1.8 (das Spiel formatiert überall de-DE)
function zahlenEn(s) {
  return s.replace(/\d[\d.,]*\d/g, (z) => {
    if (z.includes(',') && z.includes('.')) return z.replace(/\./g, '\u0001').replace(/,/g, '.').replace(/\u0001/g, ',');
    if (/^\d{1,3}(\.\d{3})+$/.test(z)) return z.replace(/\./g, ',');
    if (/^\d+,\d+$/.test(z)) return z.replace(',', '.');
    return z;
  });
}

// Einen Text übersetzen (ohne umgebende Leerzeichen)
export function tr(text) {
  if (!EXAKT || !text) return text;
  if (/\d[.,]\d/.test(text)) text = zahlenEn(text);
  const kern = text.trim();
  if (!kern || !/[A-Za-zÄÖÜäöüß]/.test(kern)) return text;
  if (CACHE.has(kern)) return text.replace(kern, CACHE.get(kern));
  let aus = uebersetze(kern, 0);
  if (aus == null) aus = kern;
  // Großschreibung des Originals behalten („Packs“ bleibt groß)
  if (aus !== kern && /^[A-ZÄÖÜ]/.test(kern) && /^[a-z]/.test(aus)) aus = aus[0].toUpperCase() + aus.slice(1);
  CACHE.set(kern, aus);
  return aus === kern ? text : text.replace(kern, aus);
}

function uebersetze(s, tiefe) {
  if (EXAKT.has(s)) return EXAKT.get(s);
  // Satzzeichen am Ende abtrennen („Karten:“, „Sieg!“)
  const m = /^([\s\S]*?)(\s*[.:!?,;…·]+)$/.exec(s);
  if (m && m[1]) { if (EXAKT.has(m[1])) return EXAKT.get(m[1]) + m[2]; const u = tiefe < 3 ? uebersetzeMuster(m[1], tiefe + 1) : null; if (u != null) return u + m[2]; }
  // Zahl am Ende abtrennen („Spiegel ↔ 0“, „Bronze 47“)
  const z = /^([\s\S]*?[A-Za-zÄÖÜäöüß↔↕)])(\s+[×x]?[\d.,]+\s*%?)$/.exec(s);
  if (z && EXAKT.has(z[1])) return EXAKT.get(z[1]) + z[2];
  // Zahl am Anfang abtrennen („2 Glückspacks“)
  const v = /^([\d.,]+\s+)([A-Za-zÄÖÜäöüß][\s\S]*)$/.exec(s);
  if (v && EXAKT.has(v[2])) return v[1] + EXAKT.get(v[2]);
  if (tiefe > 3) return null;
  return uebersetzeMuster(s, tiefe) ?? listenweise(s, tiefe + 1);
}

// Muster mit Platzhaltern; die Inhalte der Platzhalter werden selbst übersetzt (Elementnamen, „für 9“ …)
function uebersetzeMuster(s, tiefe) {
  for (const p of MUSTER) {
    const r = p.re.exec(s);
    if (!r) continue;
    let en = p.en;
    p.namen.forEach((name, i) => {
      const wert = r[i + 1];
      const kern = wert.trim();
      const uebersetzt = /[A-Za-zÄÖÜäöüß]/.test(kern) ? (uebersetze(kern, tiefe + 1) ?? listenweise(kern, tiefe + 1) ?? kern) : kern;
      en = en.split(`{${name}}`).join(kern ? wert.replace(kern, uebersetzt) : wert);
    });
    return en;
  }
  return null;
}

// „Feuer · Lava · Kohle“ oder „Spiegel ↔, Glitch“: jedes Stück einzeln
function listenweise(s, tiefe) {
  for (const sep of [' · ', ', ', ' und ', ' / ', ' – ', ' + ']) {
    if (!s.includes(sep)) continue;
    const teile = s.split(sep);
    let geaendert = false;
    const aus = teile.map((t) => { const u = uebersetze(t.trim(), tiefe + 1); if (u != null) { geaendert = true; return t.replace(t.trim(), u); } return t; });
    if (geaendert) return aus.join(sep === ' und ' ? ' and ' : sep);
  }
  return null;
}

// ---------- DOM ----------
const ATTRIBUTE = ['title', 'placeholder', 'aria-label', 'data-tip', 'alt'];
const ORIGINAL = new WeakMap(); // Textknoten → zuletzt gesetzte Übersetzung (verhindert Schleifen)

function knotenUebersetzen(n) {
  if (n.nodeType === 3) {
    const v = n.nodeValue;
    if (ORIGINAL.get(n) === v) return;
    const p = n.parentNode;
    if (p && (p.nodeName === 'SCRIPT' || p.nodeName === 'STYLE' || p.closest?.('[data-kein-uebersetzen]'))) return;
    const u = tr(v);
    ORIGINAL.set(n, u);
    if (u !== v) n.nodeValue = u;
    return;
  }
  if (n.nodeType !== 1) return;
  if (n.hasAttribute?.('data-kein-uebersetzen')) return;
  for (const a of ATTRIBUTE) {
    const v = n.getAttribute(a);
    if (v) { const u = tr(v); if (u !== v) n.setAttribute(a, u); }
  }
  if ((n.nodeName === 'INPUT' && (n.type === 'button' || n.type === 'submit')) && n.value) n.value = tr(n.value);
  for (const k of n.childNodes) knotenUebersetzen(k);
}

export async function i18nStarten() {
  if (!istEnglisch()) { document.documentElement.lang = 'de'; return; }
  document.documentElement.lang = 'en';
  const { EN } = await import('./i18n-en.js');
  vorbereiten(EN);
  knotenUebersetzen(document.body);
  document.title = tr(document.title);
  const beobachter = new MutationObserver((liste) => {
    for (const m of liste) {
      if (m.type === 'characterData') knotenUebersetzen(m.target);
      else if (m.type === 'attributes') { const v = m.target.getAttribute(m.attributeName); if (v) { const u = tr(v); if (u !== v) m.target.setAttribute(m.attributeName, u); } }
      else for (const n of m.addedNodes) knotenUebersetzen(n);
    }
  });
  beobachter.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRIBUTE });
}
