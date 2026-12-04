// Hilfe: alle Regeln und Bildschirme erklärt. Zahlen kommen aus der Konfiguration.
import { CONFIG, KLASSEN, LOOKS, HOLO_NAMEN, VERSION } from '../config.js';
import { ATTRIBUTE, attrIcon } from '../attributes.js';
import { EFFEKTE } from '../effects.js';
import { ARTEN, REGULAERE_ARTEN } from '../species.js';
import { ALLE_KAEMPFE } from '../campaign.js';
import { prozent, seltenheitsChancen, einsVon, pHolo } from '../rules.js';
import { esc } from '../cardview.js';
import { faktorText } from '../elements.js';
import { h, modal, fmt } from './dom.js';
import { spielstandExport, spielstandPruefen, spielstandImport, speichern } from '../state.js';

const lohnTextHilfe = (l) => Object.entries(l).map(([k, v]) => `${v} ${({ kern: 'Kernpack', gluecks: 'Glückspacks', packs: 'Packs', muenzen: 'Münzen' })[k] || k}`).join(' und ');
const abschnitt = (titel, html, offen = false) => `<details class="hilfe-abschnitt"${offen ? ' open' : ''}><summary>${titel}</summary><div class="hilfe-text">${html}</div></details>`;

export function hilfe() {
  const K = CONFIG.kampagne, G = CONFIG.gluecksPack, P = CONFIG.pity;
  const ch = seltenheitsChancen();
  const silber = ARTEN.length - REGULAERE_ARTEN.length;
  const html = [
    abschnitt('Worum geht es?', `<p>Du sammelst Monsterkarten aus Booster-Packs, baust ein Team und kämpfst dich durch eine lange Kampagne. Jede Karte hat ein <b>Element</b>, eine <b>Stärkeklasse</b>, acht <b>Attribute</b> und eine <b>Kartenseltenheit</b>. Es gibt ${fmt(REGULAERE_ARTEN.length)} Monster (${CONFIG.monster.artenProElement} je Element) und ${silber} seltene Silber-Monster.</p>
<p><b>Ablauf:</b> Packs öffnen → im Album sammeln und Looks übertragen → Team aufstellen → Kampagne spielen → Belohnungen (Packs, Münzen, Glückspacks) → wieder Packs öffnen.</p>`, true),
    abschnitt('Packs öffnen', `<p>Ein Pack hat ${CONFIG.packGroesse} Karten. Alle Zufallswerte stehen fest, sobald du das Pack öffnest. Die Animation zeigt das Ergebnis nur.</p>
<ul><li><b>Aufreißen:</b> An der Lasche oben ziehen oder „Aufreißen“ drücken.</li>
<li><b>Karte wählen:</b> Die Karten liegen gemischt im Fächer. Tippe eine an, um sie aufzudecken. Sehr seltene Karten <b>glühen</b> schon im Fächer.</li>
<li><b>Würfe:</b> Neben der Karte laufen die Zufallszahlen für Klasse, Holo, Looks und Effekt sichtbar ab. Landet die Nadel in einer farbigen Zone, ist es ein Treffer. „knapp!“ heißt, der Wurf lag kurz davor.</li>
<li>Tippe die aufgedeckte Karte an, um die Animation zu beschleunigen. „Alle aufdecken“ springt zur Übersicht.</li>
<li>In der Übersicht öffnet ein Klick auf eine Karte die <b>große Ansicht</b> mit allen Werten und Chancen.</li></ul>
<p><b>Manuell öffnen lohnt sich:</b> Einzeln mit Zeremonie geöffnete Packs haben alle seltenen Chancen ×${CONFIG.manuellBonus}. Beim Öffnen mehrerer Packs auf einmal und beim Auto-Öffnen gilt das nicht.</p>
<p><b>Sonderpacks</b> (Glückspack, Elementpack) bekommst du für abgeschlossene Welten, Erfolge und hohe Daily Challenges.</p>`),
    abschnitt('Stärkeklassen', `<p>Die Klasse bestimmt den Bereich der Punktesumme (Stärke). Der Rahmen der Karte zeigt die Klasse.</p>
<table class="hilfe-tab"><tr><th>Klasse</th><th>Stärke</th><th>Chance</th></tr>${KLASSEN.map((k) => `<tr><td><span class="kl-chip kl-${k.key}">${k.name}</span></td><td>${k.min}–${k.max}</td><td>${prozent(k.chance)}</td></tr>`).join('')}</table>
<p><b>Silber-Monster</b> erscheinen nur als Silber und werden seltener gezogen als normale Monster.</p>`),
    abschnitt('Kartenseltenheit (14 Stufen)', `<p>Unabhängig von der Klasse. Sie ergibt sich aus Holo-Stufe, Anzahl der Zusatzlooks und Anzahl der Effekte (Punktemodell).</p>
<table class="hilfe-tab"><tr><th>Stufe</th><th>Name</th><th>Chance je Karte</th></tr>${CONFIG.seltenheit.namen.map((n, i) => `<tr><td>${i + 1}</td><td>${esc(n)}</td><td>${einsVon(ch[i + 1])}</td></tr>`).join('')}</table>`),
    abschnitt('Holo-Stufen und Zusatzlooks', `<p><b>Holo-Stufen</b> schließen sich aus und sind fest an die Karte gebunden:</p>
<ul>${['reverse', 'holo', 'secret', 'ghost'].map((x) => `<li><b>${HOLO_NAMEN[x]}</b> (${prozent(pHolo(x))}): ${{ reverse: 'Hintergrund und Rahmen schimmern, das Monster nicht.', holo: 'Regenbogen über dem ganzen Bild.', secret: 'Tiefe, Prisma über der Karte, Partikel.', ghost: 'die seltenste Stufe: blasse, durchscheinende Karte, das Monster als schimmerndes Geisterbild.' }[x]}</li>`).join('')}</ul>
<p><b>Zusatzlooks</b> (je ${prozent(CONFIG.lookChance)}, kombinierbar): ${LOOKS.map((l) => esc(l.name)).join(', ')}. Sie sind mit <b>Staub</b> übertragbar.</p>`),
    abschnitt('Spezialeffekte', `<p>Sehr selten (mindestens ein Effekt: ${prozent(CONFIG.effekte.mind1)} je Karte, bis zu ${CONFIG.effekte.maxProKarte} pro Karte). Karten mit Effekt leuchten. Effekte wirken ab dem Zug nach der Beschwörung, Blitzeffekte (⚡) sofort.</p>
<p><b>Effekt-Seltenheit:</b> Jeder Effekt hat eine Seltenheit von 1 bis 5: ${CONFIG.effektStufen.namen.map((n, i) => `<b style="color:${CONFIG.effektStufen.farben[i]}">${n}</b>`).join(', ')}. Jeder Effekt erhöht die <b>Beschwörungskosten</b> um seine Seltenheit (+1 bis +5), nicht die Stärke. Die klassischen Effekte sind immer Seltenheit 1. Die neuen Effekte (Bann, Giftstachel, Flink, Winzlingswut, Eintrittsstich, Schrumpfzauber, Lebensraub, Rudelbiss, Schutzgeist) sind für kleine Kreaturen gedacht und wirken je Seltenheit stärker, bis ×5. Chancen für ihre Seltenheit: ${CONFIG.effektStufen.chancen.map((c, i) => `${CONFIG.effektStufen.namen[i]} ${prozent(c)}`).join(', ')}.</p>
<p><b>Pity:</b> Nach ${P.schwelle} Packs ohne Effektkarte verdoppelt sich die Chance alle ${P.verdopplung} Packs, im ${P.garantie}. Pack ist eine Effektkarte sicher.</p>
<details><summary>Alle ${EFFEKTE.length} Effekte</summary><table class="hilfe-tab">${EFFEKTE.map((e) => `<tr><td>${e.blitz ? '⚡' : '✦'} <b>${esc(e.name)}</b></td><td>${e.skaliert ? `${esc(e.text(1))}<br><small>Seltenheit 5: ${esc(e.text(5))}</small>` : esc(e.wirkung)}</td><td>${e.skaliert ? '1–5' : '1'}</td></tr>`).join('')}</table></details>`),
    abschnitt('Attribute', `<p>Die Summe aller Attributpunkte ist die <b>Stärke</b> und zugleich die <b>Lebenspunkte</b> der Karte.</p>
<div class="hilfe-attr">${ATTRIBUTE.map((a) => `<div>${attrIcon(a.key)}<b>${esc(a.name)}</b><span>${esc(a.info)}</span></div>`).join('')}</div>`),
    abschnitt('Elementrad', `<p>32 Elemente auf einem Kreis. Der Abstand zweier Elemente bestimmt den Schaden:</p>
<ul><li>Nachbarn und Abstände ohne Primzahl: neutral (×1).</li>
<li>Abstände 2, 3, 5, 7, 11, 13: in die eine Richtung stark (${[1.1, 1.2, 1.4, 1.6, 1.8, 2].map((f) => faktorText(f)).join(', ')}), in die andere schwach (Kehrwert).</li>
<li>Gegenpol (16 Felder): ×${String(CONFIG.rad.gegenpolFaktor).replace('.', ',')} in beide Richtungen, ein riskantes Duell.</li></ul>
<p>Schaden = Elementarkraft × Faktor × Teamplatz-Multiplikator ÷ (Elementarschutz + 1). Unter „Elementrad“ kannst du jedes Element anklicken und siehst seine Stärken und Schwächen.</p>`),
    abschnitt('Kampf', `<p>Jede Seite hat ${CONFIG.kampf.spielerLeben} Leben (Bosse mehr). Pro Zug:</p>
<ol><li>Beschwörungspunkte: +${CONFIG.kampf.beschwoerungProZug} je Zug (spätere Gegner mehr), Ungenutztes wird angespart.</li>
<li>Beschwören: Karte aus der Hand antippen und eine freie Spalte wählen (zweimal tippen setzt sie automatisch). Feldkarten lassen sich durch Antippen tauschen.</li>
<li>„Kampf!“: Monster verschieben ihr Element mit Seltsamkeit, dann greifen sie Spalte für Spalte an. Wer auf 0 Leben fällt, ist sofort aus dem Spiel.</li></ol>
<ul><li>Ohne Wildheit trifft ein Monster nur sein Gegenüber. Mit Wildheit wählt es Ziele frei und teilt den Angriff auf. Große Ziele (Größe) kann nur angreifen, wer genug Wildheit hat.</li>
<li>Greift ein Monster ins Leere, wählt der Verteidiger, wen es trifft.</li>
<li>Ein Leben verliert, wessen Monster alle ausgeschaltet werden oder wer ohne Monster angegriffen wird (höchstens 1 je Runde).</li>
<li>Hat eine Seite keine Karten mehr, ist der Kampf sofort entschieden.</li>
<li>„Auto“ spielt für dich, die Tempo-Taste beschleunigt die Animation.</li></ul>`),
    abschnitt('Team', `<p>Dein Team hat ${CONFIG.kampf.teamGrundplaetze} Grundplätze. Jede Karte belegt so viele Plätze wie ihr Teamplatz-Wert (mindestens 1), Teamplatz erhöht dafür ihren Angriff. Karten mit Teamkapazität bringen zusätzliche Plätze mit. Gegner bauen ihre Teams nach denselben Regeln.</p>`),
    abschnitt('Kampagne', `<p>Für jedes der 32 Elemente gibt es eine <b>Dimension</b> mit ${K.weltenProDimension} Welten zu je ${K.stufenProWelt} Stufen (Stufe ${K.zwischenbossStufe}: Zwischenboss, Stufe ${K.stufenProWelt}: Weltenboss). Alle Dimensionen sind offen, ihre Welten spielst du der Reihe nach. Dazu kommt die <b>Kern-Dimension</b> in der Mitte des Rads mit ${CONFIG.kern.welten} Welten. Sie öffnet sich, wenn du in jeder Dimension ${CONFIG.kern.freiAbWeltenJeDimension} Welten abgeschlossen hast. Danach öffnet sich der <b>Tiefe Kern</b> mit ${CONFIG.tiefKern.welten} weiteren Welten: Seine Gegner tragen Effekte mit Seltenheit ${CONFIG.tiefKern.effektStufe(1)} bis ${CONFIG.tiefKern.effektStufe(CONFIG.tiefKern.welten)}. Insgesamt sind es ${fmt(ALLE_KAEMPFE.length)} Kämpfe.</p>
<ul><li>Die Karte ist das Elementrad: Tippe eine Dimension an, dann eine Welt. Jede Welt hat einen eigenen Namen und eine eigene Landschaft.</li>
<li>Je mehr Welten du insgesamt abgeschlossen hast, desto stärker werden alle Gegner. Spätere Gegner beschwören auch mehr Punkte je Zug.</li>
<li>Die Farbe am Kampf zeigt, wie schwer er im Vergleich zu deinem Team ist (leicht, machbar, schwer, sehr schwer).</li>
<li>Jeder Sieg bringt Packs und Münzen, Wiederholungen einen Teil davon. Für jede abgeschlossene Welt gibt es <b>Sonderpacks</b>: Glückspacks und Elementpacks der Dimension.</li></ul>`),
    abschnitt('Daily Challenges', `<p>Jeden Tag gibt es acht Challenges, von der „Daily Bronze Challenge“ bis zur „Daily Diamond Challenge“. Es kämpfen nur deine stärksten Karten genau dieser Klasse gegen ein Team derselben Klasse. Jede Challenge gibt einmal am Tag eine Belohnung, höhere Klassen mehr. Wer an mehreren Tagen in Folge gewinnt, baut eine Serie auf.</p>`),
    abschnitt('Erfolge und Sonderpacks', `<p>Erfolge gibt es für Welten, Dimensionen, den Kern, Siege, Daily-Serien, die Sammlung und besondere Funde. Jeder Erfolg bringt eine Belohnung.</p>
<ul><li><b>Glückspack</b>: ${G.karten} Karten, alle seltenen Chancen ×${G.faktor}.</li><li><b>Elementpack</b>: ${CONFIG.elementPack.karten} Karten nur aus einem Element, seltene Chancen ×${CONFIG.elementPack.faktor}.</li></ul>`),
    abschnitt('Auto-Öffnen', `<p>Öffnet Packs automatisch gegen Münzen. Zuerst werden Packs aus deinem Vorrat geöffnet (nur die Tempo-Gebühr), danach werden Packs gekauft. Je schneller, desto teurer: ${CONFIG.autoOeffnen.stufen.map((t) => `${t.name} ${t.gebuehr}`).join(', ')} Münzen Gebühr je Pack.</p>
<p>Besondere Funde (einstellbar) erscheinen groß oben im Auto-Öffnen, das Öffnen läuft dabei weiter. Mit „bei einem Fund anhalten“ stoppt es stattdessen.</p>`),
    abschnitt('Album, Staub und Verkauf', `<ul><li><b>Monster</b>-Ansicht: ein Stapel je Monster mit allen Ausführungen (Kombinationen aus Holo-Stufe und Zusatzlooks) als kleine Marken. <b>Alle Karten</b>: jede Karte einzeln.</li>
<li>Filter für Name, Element, Klasse, Seltenheit, Holo, Look, Effekt, Rolle, Bauplan, Entwicklung, Attribute, Stärke und Team. Sortieren nach jeder Eigenschaft, auf- oder absteigend.</li>
<li>Klick auf eine Karte öffnet die große Ansicht. Dort schaltest du zwischen deinen Ausführungen um und kannst verkaufen.</li>
<li><b>Looks übertragen</b> (unter „Alle Karten &amp; Looks“): Abtragen gibt Staub dieses Looks (Klassennummer), Auftragen kostet ${CONFIG.staub.auftragKosten} Staub.</li>
<li><b>Doppelte verkaufen</b>: Je Monster und Ausführung bleiben die stärksten Karten, schwache Doppelte werden zu Münzen. Teamkarten werden nie verkauft.</li></ul>`),
    abschnitt('Belohnungen: Glücksrad, Truhe, Quests, Goldene Stunde', `<ul>
<li><b>🎡 Glücksrad:</b> Nach jedem Sieg drehst du einmal. Münzen, Packs, Staub, selten ein Glückspack, ganz selten der <b>Jackpot</b> (${CONFIG.gluecksrad.jackpot.packs} Packs, ein Kernpack, viele Münzen). Je weiter du bist, desto größer die Gewinne. Die Chancen stehen unter dem Rad.</li>
<li><b>🧰 Tägliche Truhe:</b> Einmal am Tag (oben in der Leiste). Die Belohnung wächst mit deiner Login-Serie, Tag ${CONFIG.login.tage.length} ist die große Truhe, jeder 30. Tag gibt zusätzlich ${lohnTextHilfe(CONFIG.login.alle30)}. Ein ausgelassener Tag setzt die Serie zurück.</li>
<li><b>📜 Quests:</b> Jeden Tag 3 neue, jede Woche 3 größere (unter „Erfolge“). Fertige Quests holst du dort ab; die rote Zahl an „Erfolge“ zeigt, was bereitliegt.</li>
<li><b>✨ Goldene Stunde:</b> Zufällige Stunden (etwa ${Math.round(CONFIG.goldeneStunde.chance * 24)} am Tag), in denen normale Packs alle seltenen Chancen ×${CONFIG.goldeneStunde.mult} haben. Oben in der Leiste siehst du die nächste und den Countdown.</li>
<li><b>🧩 Element-Sets:</b> Alle Monster eines Elements gefunden: Belohnung und dauerhaft +${CONFIG.elementSet.bonusKraft} Elementarkraft für deine Karten dieses Elements im Kampf.</li></ul>`),
    abschnitt('Staub, Verbessern und Ernten', `<p>Jede Karte lässt sich über <b>⬆ Verbessern</b> verbessern: im Album in der großen Kartenansicht, in „Alle Karten &amp; Looks“ und im Team.</p>
<ul><li><b>⚔ Kampfstaub</b> gibt es für jeden Kampagnensieg (Bosse, Kern und Turm mehr). Damit verstärkst du ein Attribut um +1. Kosten: aufgerundet 1,1^Stärke, also exponentiell teurer, je stärker die Karte ist.</li>
<li><b>🎲 Glücksstaub</b> würfelt eine Karte neu (${CONFIG.gluecksstaub.rerollKosten(0)} × Klassennummer). Die Karte wird dabei <b>nie schwächer</b>: Deine bisherigen Attributpunkte bleiben erhalten, zusätzliche Stärke wird nach der Rolle obendrauf verteilt. Die Klasse kann aufsteigen, bis zu <b>Brilliant</b>, und neue Effekte können dazukommen. Bestehende Effekte bleiben.</li>
<li><b>Ernten</b> zerstört eine Karte. Du bekommst je Klassennummer × Stärke <b>Kampfstaub und Glücksstaub</b>, dazu Look-Staub für jeden Look der Karte. Einzeln über 🌾 Ernten in der Kartenansicht, mehrere über „🌾 Doppelte ernten …“ im Album (Bestätigung: „Alle doppelten harvesten“). Favoriten und Effektkarten musst du mit „ERNTEN“ bestätigen. Teamkarten kann man nicht ernten.</li></ul>`),
    abschnitt('Brilliant', `<p>Die seltenste Klasse: ${prozent(KLASSEN[8].chance, 3)} je Karte, 10× seltener als Diamond. Brilliant-Karten haben <b>keine feste Obergrenze</b>: ab Stärke ${KLASSEN[8].min}, jeder weitere Punkt etwas unwahrscheinlicher. Jede Brilliant-Karte trägt zusätzlich ihren <b style="color:${CONFIG.effektStufen.farben[5]}">Brillant-Effekt</b>: je Monster einer der 50 klassischen Effekte, Seltenheit 6 (+6 Beschwörung). Daneben kann sie bis zu drei weitere Effekte haben.</p>`),
    abschnitt('Endgame: Kernpacks und Ewiger Turm', `<ul><li><b>★ Kernpacks</b> (Chancen ×${CONFIG.sonderPackTypen.kern.faktor}) für jede Welt der Kern-Dimension, <b>✷ Tiefkernpacks</b> (×${CONFIG.sonderPackTypen.tief.faktor}) für jede Welt des Tiefen Kerns.</li>
<li>Der <b>♜ Ewige Turm</b> öffnet sich nach dem Tiefen Kern: ${fmt(CONFIG.turm.stufen)} Stufen, jede Stufe <b>+10 %</b> stärker (Elementarkraft und Leben der Gegner × 1,1^Stufe, im Kampf als „Stärkebuff“ angezeigt). Jeder Sieg bringt ein <b>Turmpack</b> (Chancen ×${CONFIG.sonderPackTypen.turm.faktor}) und viel Kampfstaub.</li></ul>`),
    abschnitt('Kampf steuern', `<ul><li><b>Eigene Feldkarte antippen:</b> Unter dem Brett wählst du <b>Angriff auf</b> (gegenüber oder, mit Wildheit, ein Gegner bis zu dieser Größe) und das <b>Element</b> für die Verschiebung (Seltsamkeit). „Automatisch“ lässt die beste Wahl treffen.</li>
<li><b>Kritische Treffer:</b> Jeder Treffer hat ${Math.round(CONFIG.krit.chance * 100)} % Chance auf ×${String(CONFIG.krit.faktor).replace('.', ',')} Schaden. Mehrere Kills in einer Runde ergeben eine <b>Kombo</b>.</li>
<li><b>👁 Vorschau</b> zeigt, wer wen angreift und wer ausgeschaltet wird, wenn du jetzt „Kampf!“ drückst.</li>
<li><b>Auto-Beschwören</b> (Standard aus) beschwört zu Beginn jedes Zuges automatisch, du kämpfst selbst. Mit 🤖 auf einer Handkarte legst du fest, ob sie automatisch beschworen werden darf (Standard: alle). Beides wird je Team gespeichert.</li>
<li><b>Kampfprotokoll</b>: Filter für alle Aktionen, nur deine oder nur die des Gegners.</li></ul>`),
    abschnitt('Tipps', `<ul><li>Nutze den Gegenpol: ×${String(CONFIG.rad.gegenpolFaktor).replace('.', ',')} Schaden, aber du nimmst ihn auch.</li>
<li>Spare Beschwörungspunkte für starke Karten, wenn dein Feld steht.</li>
<li>Elementarschutz teilt jeden Treffer, schon 1 Punkt halbiert den Schaden.</li>
<li>Verkaufe schwache Doppelte, um Münzen für das Auto-Öffnen zu bekommen.</li></ul>`),
  ].join('');
  const version = h('div', { class: 'hilfe-version', title: VERSION.notiz, html: `<b>Version ${esc(VERSION.kennung)}</b><span>Stand ${esc(VERSION.stand)} · ${esc(VERSION.notiz)}</span>` });
  const inhalt = h('div', { class: 'hilfe' }, version, sicherung(), h('div', { html }));
  modal({ titel: 'Hilfe', inhalt, klasse: 'breit' });
}

// Spielstand exportieren und importieren (Datei oder Text zum Kopieren)
function sicherung() {
  const info = h('p', { class: 'sicherung-info' });
  const feld = h('textarea', { class: 'sicherung-text', rows: 3, spellcheck: false, placeholder: 'Spielstand hier einfügen …' });
  const melde = (t, fehler = false) => { info.textContent = t; info.classList.toggle('fehler', fehler); };
  const datei = h('input', { type: 'file', accept: '.cardle,.txt,text/plain', hidden: true, onchange: async () => { const f = datei.files[0]; if (f) { feld.value = await f.text(); importieren(); } datei.value = ''; } });

  const exportieren = async () => {
    await speichern();
    let text;
    try { text = await spielstandExport(); } catch (e) { return melde(e.message, true); }
    const tag = new Date().toISOString().slice(0, 10);
    const a = h('a', { href: URL.createObjectURL(new Blob([text], { type: 'text/plain' })), download: `cardle-spielstand-${tag}.cardle` });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    melde('Spielstand als Datei gespeichert.');
  };
  const kopieren = async () => {
    await speichern();
    let text;
    try { text = await spielstandExport(); } catch (e) { return melde(e.message, true); }
    feld.value = text;
    try { await navigator.clipboard.writeText(text); melde('Spielstand in die Zwischenablage kopiert.'); } catch { feld.select(); melde('Text unten markiert: mit Strg+C kopieren.'); }
  };
  const importieren = async () => {
    let p;
    try { p = await spielstandPruefen(feld.value); } catch (e) { return melde(e.message, true); }
    const wann = p.zeit ? ` vom ${new Date(p.zeit).toLocaleString('de-DE')}` : '';
    modal({
      titel: 'Spielstand importieren?',
      inhalt: `<p>Spielstand${wann}: <b>${fmt(p.karten)}</b> Karten, <b>${fmt(p.muenzen)}</b> Münzen, <b>${fmt(p.packs)}</b> Packs.</p><p>Dein aktueller Spielstand wird dabei <b>ersetzt</b>. Exportiere ihn vorher, wenn du ihn behalten willst.</p>`,
      knoepfe: [
        { text: 'Abbrechen' },
        { text: 'Ersetzen und laden', klasse: 'primaer', aktion: () => { spielstandImport(feld.value).catch((e) => melde(e.message, true)); } },
      ],
    });
  };
  return h('div', { class: 'panel sicherung' },
    h('h3', { text: 'Spielstand sichern' }),
    h('p', { text: 'Exportiere deinen Spielstand als Datei oder Text, um ihn zu sichern oder auf ein anderes Gerät mitzunehmen. Der Export ist verschlüsselt (AES-256, Schlüssel per SHA-256) und lässt sich nicht verändern.' }),
    h('div', { class: 'sicherung-knoepfe' },
      h('button', { class: 'btn primaer', text: 'Exportieren (Datei)', onclick: exportieren }),
      h('button', { class: 'btn', text: 'Als Text kopieren', onclick: kopieren }),
      h('button', { class: 'btn', text: 'Datei importieren', onclick: () => datei.click() }),
      h('button', { class: 'btn', text: 'Text importieren', onclick: importieren })),
    feld, datei, info);
}
