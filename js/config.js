// Cardle – zentrale Konfiguration aller Balancing-Werte.
//
// Statuskürzel wie im MANIFEST.md:
//   [FEST]      vom Nutzer festgelegt, so gebaut
//   [ANNAHME]   Lesart einer Nutzeraussage, gebaut, aber hier änderbar
//   [VORSCHLAG] Entwurf, als Standardwert gesetzt
//   [OFFEN]     ungeklärt, nur Platzhalter, damit das Spiel läuft
//
// Alles, was Balancing ist, steht hier. Der übrige Code liest nur diese Werte.

// Versionskennung, oben in der Hilfe angezeigt. Bei jedem Release hochzählen (Datum + Buchstabe für mehrere am Tag).
export const VERSION = { kennung: '2026.12.04a', stand: '04.12.2026', notiz: 'Manuell öffnen ×2, alle Packs auf einmal öffnen, dezente Set-Meldung, Auto-Öffnen günstiger und Ultrarasend' };

export const CONFIG = {
  spielname: 'Cardle', // [OFFEN] Platzhalter, Arbeitsname (Manifest 1.2)
  version: '0.1.0',

  packGroesse: 10, // [FEST]
  // [Nutzer, 21.11.2026] Glückspack: Belohnung für Weltenbosse. 5 Karten, alle seltenen Chancen ×10
  // (Klassen ab Emerald, Holo-Stufen, Zusatzlooks, Effekte). Die häufigen Klassen werden anteilig seltener.
  gluecksPack: { karten: 5, faktor: 10, klasseAb: 4 },

  rad: {
    anzahl: 32, // [FEST]
    gegenpolAbstand: 16, // [FEST]
    primFaktoren: { 2: 1.1, 3: 1.2, 5: 1.4, 7: 1.6, 11: 1.8, 13: 2.0 }, // [FEST] Faktor der starken Seite, schwach = Kehrwert
    gegenpolFaktor: 2.5, // [ANNAHME] Nutzer sagte "2,4, äh, 5"
    // [ANNAHME 4.5] +1: Ein Angreifer, der d Schritte im Uhrzeigersinn hinter dem Verteidiger liegt, ist stark.
    // -1 kehrt die Richtung um (Manifest: "nur das Vorzeichen von d umkehren").
    richtung: 1,
  },

  // [FEST] Bereiche Bronze bis Ruby und "Saphire ab 50". [VORSCHLAG] Saphire-Deckel 80, Diamond 70–100.
  // Chancen [Nutzer, 21.11.2026]: Bronze deutlich häufiger (vorher 40/28/17/9/4/1,5/0,4/0,1 %).
  klassen: [
    { key: 'bronze', name: 'Bronze', min: 1, max: 7, chance: 0.5999 },
    { key: 'silber', name: 'Silber', min: 7, max: 15, chance: 0.22 },
    { key: 'gold', name: 'Gold', min: 13, max: 25, chance: 0.10 },
    { key: 'platin', name: 'Platin', min: 23, max: 35, chance: 0.05 },
    { key: 'emerald', name: 'Emerald', min: 30, max: 45, chance: 0.02 },
    { key: 'ruby', name: 'Ruby', min: 40, max: 60, chance: 0.006 },
    { key: 'saphire', name: 'Saphire', min: 50, max: 80, chance: 0.003 },
    { key: 'diamond', name: 'Diamond', min: 70, max: 100, chance: 0.001 },
    // [Nutzer, 24.11.2026] Brilliant: 10× seltener als Diamond, kein harter Deckel: ab 100, darüber exponentiell seltener
    { key: 'brilliant', name: 'Brilliant', min: 100, max: Infinity, chance: 0.0001, mittelUeber: 20 },
  ],

  // [VORSCHLAG 5.5] Obergrenzen. Hinweis: Summe 88 (78 ohne Kapazität) liegt unter dem Diamond-Deckel 100.
  // Punkte über der Summe der Obergrenzen lassen sich nicht verteilen, die Stärke wird dann gedeckelt (siehe generator.js).
  obergrenzen: {
    kraft: 30, schutz: 15, groesse: 5, wildheit: 5,
    seltsamkeit: 8, schlagzahl: 5, teamplatz: 10, heilung: 10, kapazitaet: 10,
  },

  // [VORSCHLAG 5.1] Rollen mit Gewichten für die Punkteverteilung. Pro Monsterart fest.
  // min: Mindestpunkte, wenn die Stärke es zulässt (sorgt dafür, dass Angreifer überhaupt angreifen).
  rollen: {
    angreifer: { name: 'Angreifer', schlagMax: 2, g: { kraft: 6, schutz: 2, groesse: 1, wildheit: 1.5, seltsamkeit: 1, schlagzahl: 2, teamplatz: 1 }, min: { kraft: 1, schlagzahl: 1 } },
    tank: { name: 'Tank', schlagMax: 1, g: { kraft: 2, schutz: 6, groesse: 3, wildheit: 0.5, seltsamkeit: 0.5, schlagzahl: 1, teamplatz: 0.5 }, min: { schutz: 1, schlagzahl: 1 } },
    wildling: { name: 'Wildling', schlagMax: 2, g: { kraft: 4, schutz: 1, groesse: 0.5, wildheit: 4, seltsamkeit: 1, schlagzahl: 2, teamplatz: 0.5 }, min: { kraft: 1, schlagzahl: 1 } },
    riese: { name: 'Riese', schlagMax: 1, g: { kraft: 4, schutz: 3, groesse: 4, wildheit: 1, seltsamkeit: 0.3, schlagzahl: 1, teamplatz: 2 }, min: { kraft: 1, schlagzahl: 1 } },
    sonderling: { name: 'Sonderling', schlagMax: 2, g: { kraft: 3, schutz: 2, groesse: 1, wildheit: 1, seltsamkeit: 5, schlagzahl: 1, teamplatz: 0.5 }, min: { kraft: 1, schlagzahl: 1 } },
    wirbler: { name: 'Wirbler', schlagMax: 4, g: { kraft: 4, schutz: 1, groesse: 0.5, wildheit: 2, seltsamkeit: 1, schlagzahl: 4, teamplatz: 0.5 }, min: { kraft: 1, schlagzahl: 1 } },
    koloss: { name: 'Koloss', schlagMax: 1, g: { kraft: 5, schutz: 2, groesse: 2, wildheit: 1, seltsamkeit: 0.5, schlagzahl: 1, teamplatz: 4 }, min: { kraft: 1, schlagzahl: 1 } },
    heiler: { name: 'Heiler', schlagMax: 1, g: { kraft: 2, schutz: 2, groesse: 1, wildheit: 1, seltsamkeit: 1, schlagzahl: 1, teamplatz: 0.5, heilung: 5 }, min: { heilung: 1 } }, // [Nutzer, 21.11.2026]
    // [FEST] Teamkapazität ist optional, nur diese Rolle trägt sie ([OFFEN] welche Karten sie haben, Platzhalter).
    kommandant: { name: 'Kommandant', schlagMax: 1, g: { kraft: 2, schutz: 2, groesse: 1, wildheit: 1, seltsamkeit: 1, schlagzahl: 1, teamplatz: 0.5, kapazitaet: 5 }, min: { kapazitaet: 1 } },
  },

  holo: { reverse: 0.01, holo: 0.005, secret: 0.001, ghost: 0.0002 }, // [FEST] Chance pro Karte, schließen sich aus. Ghost Rare [Nutzer, 21.11.2026]: neue, seltenste Holo-Stufe
  lookChance: 0.005, // [FEST] je Zusatzlook, unabhängig

  // Farb-Tags für Karten [Nutzer, 24.11.2026]: 10 Farben, eine je Karte
  tags: [
    { name: 'Rot', farbe: '#ff4d5e' }, { name: 'Orange', farbe: '#ff9a3d' }, { name: 'Gelb', farbe: '#ffd447' }, { name: 'Grün', farbe: '#3ddc84' }, { name: 'Türkis', farbe: '#2fd5d0' },
    { name: 'Blau', farbe: '#3d9bff' }, { name: 'Violett', farbe: '#b066ff' }, { name: 'Pink', farbe: '#ff6fd0' }, { name: 'Braun', farbe: '#b0794a' }, { name: 'Grau', farbe: '#9aa3b2' },
  ],
  // Effekt-Seltenheit [Nutzer, 24.11.2026]: Stufe 1–5, kostet +Stufe Beschwörungspunkte. Neue Effekte wirken je Stufe stärker (bis ×5).
  effektStufen: {
    // Stufe 6 „Brillant“ (pink) nur als Zusatzeffekt von Brilliant-Karten
    namen: ['Gewöhnlich', 'Selten', 'Episch', 'Legendär', 'Mythisch', 'Brillant'],
    farben: ['#3ddc84', '#3d9bff', '#b066ff', '#ffc83d', '#ff4d5e', '#ff5fd2'],
    chancen: [0.55, 0.25, 0.12, 0.06, 0.02], // Würfel für skalierende Effekte
  },
  effekte: {
    mind1: 0.003, // [Nutzer, 21.11.2026] etwas häufiger: 0,3 % statt 0,1 % mindestens ein Effekt
    // [ANNAHME 9.3] daraus: genau 1 = 0,05 %, genau 2 = 0,04 %, genau 3 = 0,01 %. Als bedingte Anteile:
    anteilGenau: { 1: 0.5, 2: 0.4, 3: 0.1 },
    maxProKarte: 3, // [FEST]
  },

  // Mittelweicher Pity [FEST], an die höhere Effektchance angepasst (vorher 100 / 25 / 200 bei 0,1 %).
  pity: {
    schwelle: 35, // ungefährer Erwartungswert bei 0,3 % je Karte
    verdopplung: 9,
    garantie: 70,
    // [ANNAHME] "sicher" heißt: mindestens eine Karte im Pack bekommt Effekte. 'alle_karten' wäre die wörtliche Formel p = 1 pro Karte.
    garantieModus: 'eine_karte',
  },

  // [FEST 7.3] Punktemodell der Kartenseltenheit
  seltenheit: {
    basis: { keins: 1, reverse: 3, holo: 4, secret: 5, ghost: 6 }, // Ghost 6, Stufe wird bei 14 (Omega) gedeckelt
    effekt: [0, 3, 4, 5],
    looksMitEffekt1bis4: 3,
    looksMitEffekt5: 4,
    namen: ['normal', 'uncommon', 'rare', 'super rare', 'mega rare', 'hyper rare', 'elite rare',
      'Titan Rare', 'Galactic Rare', 'Top Rare', 'Master Rare', 'Alpha Rare', 'Beta Rare', 'Omega Rare'],
    kurz: ['N', 'U', 'R', 'SR', 'MR', 'HR', 'ER', 'TR', 'GR', 'TopR', 'MaR', 'AR', 'BR', 'ΩR'],
  },

  staub: {
    auftragKosten: 10, // [FEST]
    abtragMenge: 'klassennummer', // [ANNAHME 11.2] Bronze 1 bis Diamond 8
  },

  kampf: {
    beschwoerungProZug: 10, // [FEST] "sagen wir 10"
    sparenOhneGrenze: true, // [FEST]
    spielerLeben: 5, // [FEST]
    teamGrundplaetze: 10, // [VORSCHLAG]
    teamSlots: 5, // gespeicherte Teams [Spielerfeedback 24.11.2026]
    // Kostenkurve für automatische Teams (aus der Balance-Simulation): je Kostenstufe so viele Karten zuerst
    teamKurve: [{ bis: 10, anzahl: 2 }, { bis: 20, anzahl: 2 }, { bis: 35, anzahl: 3 }, { bis: 50, anzahl: 3 }],
    // [OFFEN] Teamplatz: wie der Multiplikator entsteht. Platzhalter: 1 + 0,2 je Punkt, belegt max(1, Teamplatz) Plätze.
    teamplatzMultProPunkt: 0.2,
    teamplatzMinPlaetze: 1,
    // [OFFEN] Rundung der Beschwörungskosten. Platzhalter: kaufmännisch, mindestens 1.
    kostenRundung: 'round',

    rundenLimit: 80, // [OFFEN] Platzhalter gegen Endlos-Patts
    // [ANNAHME 5.4] Teamplatz-Multiplikator wirkt auf den Schaden ([OFFEN], Platzhalter).
    effektStart: 'naechsterZug', // [FEST] außer Blitz
  },

  // [OFFEN 11.3/14.2] Münzen und Packbeschaffung. Alles hier ist Platzhalter.
  // Version 2 (21.11.2026): Münzwerte ×10, damit Kartenverkauf ganze Münzen ergibt. Alte Spielstände werden umgerechnet.
  wirtschaft: {
    version: 2,
    startPacks: 10,
    startMuenzen: 3000,
    packPreis: 50, // Basispreis eines Packs in Münzen
    manuellKostetMuenzen: false, // manuelles Öffnen verbraucht ein Pack aus dem Vorrat
    packKaufbar: true, // Packs für den Vorrat lassen sich zum Basispreis kaufen
    // Verkauf: Wert je Stärkeklasse × Faktor je Seltenheitsstufe. Im Schnitt ~30 Münzen je Pack, also unter dem Packpreis.
    verkaufKlasse: [1, 1, 2, 5, 12, 30, 80, 200, 1000],
    verkaufStufe: [0, 1, 3, 6, 10, 20, 40, 80, 120, 200, 400, 800, 1600, 3200, 6400],
  },

  // [VORSCHLAG 11.3] Tempostufen des Auto-Öffnens. [FEST] jedes Pack kostet Münzen, schneller ist teurer.
  // gebuehr: Münzen je automatisch geöffnetem Pack. Ist der Vorrat leer, wird das Pack zusätzlich zum Packpreis gekauft.
  autoOeffnen: {
    // [Nutzer, 04.12.2026] günstiger für alle Stufen (vorher 1/3/6/10) und neue Stufe Ultrarasend
    stufen: [
      { name: 'Gemütlich', packsProSekunde: 1 / 3, gebuehr: 0 },
      { name: 'Zügig', packsProSekunde: 1, gebuehr: 1 },
      { name: 'Schnell', packsProSekunde: 5, gebuehr: 2 },
      { name: 'Rasend', packsProSekunde: 20, gebuehr: 4 },
      { name: 'Ultrarasend', packsProSekunde: 100, gebuehr: 6 },
    ],
    // Ohne Vorrat kauft das Auto-Öffnen Packs zu diesem Preis (statt dem normalen Packpreis)
    kaufPreis: 35,
  },

  // [VORSCHLAG 12.7] Kampagne. Version 4 [Nutzer, 21.11.2026]: Für jedes Element eine Dimension (32),
  // je Dimension 8 Welten, je Welt 10 Stufen (Stufe 5 Zwischenboss, Stufe 10 Weltenboss) = 2560 Kämpfe.
  // Alle Dimensionen sind offen, die Welten einer Dimension der Reihe nach. Karte auf dem Elementrad.
  kampagne: {
    version: 5, // v5: 12 Stufen je Welt, Fortschritt wird übernommen
    weltenProDimension: 8,
    stufenProWelt: 12, // [Nutzer, 24.11.2026] Stufen 9–12 dazu (vorher 10), Weltenboss jetzt auf Stufe 12
    zwischenbossStufe: 6,
    // Werte aus der Balance-Simulation (23.11.2026, 1,09 Mio. Spiele, 10 Teamtypen):
    // die besten Aufstellungen gewinnen im Schnitt ~54 %, der Median ~2 %. Nur gute Teams kommen durch.
    staerkeBasis: 193, // Teamstärke des ersten Gegners einer Dimension
    wachstumProStufe: 1.0, // Steigerung kommt über Einkommen, Startbank, Bosse und Fortschritt
    bossFaktor: 1.52,
    zwischenbossFaktor: 1.22,
    // Einstieg: die ersten drei Kämpfe einer Welt 1 sind leichter (Simulation: Kampf 1 war mit Startkarten kaum zu schaffen)
    einstieg: [0.6, 0.75, 0.9],
    // Je mehr Welten insgesamt abgeschlossen sind, desto stärker werden alle Gegner (bis ×1,77)
    fortschrittFaktor: (weltenFertig) => Math.min(1.77, 1 + 0.001 * weltenFertig),
    // Beschwörung ist der Engpass (10 je Zug): spätere Gegner beschwören mehr und starten mit Vorsprung
    // Aus der Balance-Simulation: Tempo entscheidet die Kämpfe. Früh kein Vorsprung, später langsam mehr.
    gegnerEinkommen: (w, l, fertig) => 10 + Math.floor((w - 1) / 2) + Math.min(6, Math.floor(fertig / 8)),
    gegnerStartBank: (w, l) => 3 * (w - 1) + Math.floor((l - 1) / 3),
    lebenNormal: 5,
    lebenZwischenboss: (w) => 6 + Math.floor(w / 3),
    lebenWeltBoss: (w) => 8 + w,
    effektChance: (w, l) => Math.min(0.6, 0.05 + 0.04 * w + 0.01 * l), // Chance je Gegnerkarte auf einen Effekt
    bossEffekte: (weltBoss) => (weltBoss ? 3 : 2), // Weltenbosse haben eine Karte mit 3 Effekten
    // Belohnungen. Wiederholte Siege geben einen Teil davon.
    wiederholungsAnteil: 0.3,
    belohnung: {
      stufePacks: (w, l) => 1 + Math.ceil(w / 2) + Math.floor(l / 4),
      stufeMuenzen: (w, l) => 250 * w + 60 * l,
      zwischenbossPacks: (w) => 4 + w,
      zwischenbossMuenzen: (w) => 1200 * w,
      weltBossPacks: (w) => 8 + 2 * w,
      weltBossMuenzen: (w) => 3000 * w,
    },
    // [Nutzer] Sonderpacks für jede abgeschlossene Welt: Glückspack(s) und ein Elementpack der Dimension
    weltBelohnung: (w) => ({ gluecks: w >= 6 ? 2 : 1, element: 1 + Math.floor(w / 3), muenzen: 5000 * w }),
  },

  // [Nutzer, 21.11.2026] 33. Dimension: der Kern des Rads. 16 Welten à 10 Stufen, offen ab 2 fertigen Welten in jeder Dimension.
  kern: {
    welten: 16,
    freiAbWeltenJeDimension: 2,
    staerkeStart: 700, wachstumProStufe: 1.008, staerkeMax: 2200,
    gegnerEinkommen: (w, l) => 22 + w + Math.floor(l / 3),
    gegnerStartBank: (w, l) => 40 + 6 * w + 2 * l,
    effektChance: (w) => Math.min(0.75, 0.4 + 0.02 * w),
    weltBelohnung: (w) => ({ gluecks: 2 + Math.floor(w / 4), element: 2, muenzen: 20000 + 2000 * w, kern: 2 + Math.floor(w / 4) }),
  },

  // [Nutzer, 24.11.2026] Tiefer Kern: 16 weitere Welten nach dem Kern, Gegnereffekte mit Seltenheit 2–5
  tiefKern: {
    welten: 16,
    staerkeStart: 1600, wachstumProStufe: 1.006, staerkeMax: 3600,
    gegnerEinkommen: (w, l) => 30 + w + Math.floor(l / 3),
    gegnerStartBank: (w, l) => 60 + 8 * w + 2 * l,
    effektChance: (w) => Math.min(0.9, 0.55 + 0.02 * w),
    effektStufe: (w) => Math.min(5, 2 + Math.floor((w - 1) / 4)), // Welt 1–4: 2, 5–8: 3, 9–12: 4, 13–16: 5
    weltBelohnung: (w) => ({ gluecks: 4 + Math.floor(w / 3), element: 3, muenzen: 60000 + 6000 * w, tief: 2 + Math.floor(w / 4) }),
  },

  // [Nutzer, 21.11.2026] Erfolgspack: eins je Erfolg zum Abholen, 10 Karten, seltene Chancen ×5
  erfolgsPack: { karten: 10, faktor: 5 },
  // [Nutzer, 24.11.2026] Endgame-Packs: Kern ×20, Tiefer Kern ×30, Ewiger Turm ×50 (je 10 Karten)
  sonderPackTypen: {
    kern: { name: 'Kernpack', karten: 10, faktor: 20, symbol: '★', farbe: '#b45cff' },
    tief: { name: 'Tiefkernpack', karten: 10, faktor: 30, symbol: '✷', farbe: '#ff3d5e' },
    turm: { name: 'Turmpack', karten: 10, faktor: 50, symbol: '♜', farbe: '#ffd447' },
  },
  // Ewiger Turm [Nutzer, 24.11.2026]: nach dem Tiefen Kern, 1000 Stufen, jede Stufe +10 % stärker, Sieg: Turmpack
  turm: {
    stufen: 1000,
    staerkeFaktor: (n) => 1.1 ** n, // Gegner-Elementarkraft und -Leben
    basisStaerke: 3000,
    gegnerEinkommen: (n) => 40 + Math.floor(n / 10),
    gegnerStartBank: (n) => 80 + n,
    leben: (n) => 10 + Math.floor(n / 25),
    kampfstaub: (n) => 50 + 5 * n,
  },
  // Manuell (einzeln mit Zeremonie) geöffnete Packs: alle seltenen Chancen ×2 [Nutzer, 04.12.2026]
  manuellBonus: 2,
  // ---------- Mehr Dopamin [Nutzer, 26.11.2026] ----------
  // Kritische Treffer: Chance je Treffer und Faktor (beide Seiten gleich, ändert die Balance kaum)
  krit: { chance: 0.1, faktor: 1.5 },
  // Glücksrad nach jedem Sieg. gewicht = relative Chance. Werte wachsen mit dem Kampfrang (rang 1 = Welt 1).
  gluecksrad: {
    felder: [
      { typ: 'muenzen', basis: 400, gewicht: 22, farbe: '#ffd447' },
      { typ: 'packs', basis: 1, gewicht: 18, farbe: '#5ffff0' },
      { typ: 'kampfstaub', basis: 25, gewicht: 15, farbe: '#ff9a3d' },
      { typ: 'muenzen', basis: 1500, gewicht: 12, farbe: '#ffe9a8' },
      { typ: 'gluecksstaub', basis: 25, gewicht: 13, farbe: '#9af7ff' },
      { typ: 'packs', basis: 3, gewicht: 9, farbe: '#3d9bff' },
      { typ: 'gluecks', basis: 1, gewicht: 4, farbe: '#ff5fd2' },
      { typ: 'jackpot', basis: 1, gewicht: 1, farbe: '#ffffff' },
    ],
    // Jackpot: 10 Packs, 1 Kernpack, viele Münzen
    jackpot: { packs: 10, kern: 1, muenzen: 25000 },
  },
  // Tägliche Login-Truhe: Belohnung nach Tag der Serie (Tag 8 = wieder Tag 1, aber Serie läuft weiter), jeder 30. Tag extra
  login: {
    tage: [
      { muenzen: 1000 }, { packs: 2 }, { kampfstaub: 50 }, { packs: 3, muenzen: 1500 },
      { gluecksstaub: 80 }, { packs: 5 }, { gluecks: 1, packs: 5, muenzen: 5000 },
    ],
    alle30: { kern: 1, gluecks: 2 },
  },
  // Quests: 3 täglich, 3 wöchentlich, zufällig aus diesen Vorlagen (Seed = Datum/Woche)
  quests: {
    tag: [
      { id: 'packs', text: 'Öffne {n} Packs', stat: 'packs', ziele: [10, 20, 40], lohn: { muenzen: 1500, kampfstaub: 20 } },
      { id: 'siege', text: 'Gewinne {n} Kämpfe', stat: 'siege', ziele: [3, 5, 8], lohn: { packs: 3 } },
      { id: 'holo', text: 'Ziehe {n} Holo-Karte', stat: 'holoKarten', ziele: [1], lohn: { gluecksstaub: 40 } },
      { id: 'verstaerken', text: 'Verstärke {n} Karten', stat: 'verstaerkt', ziele: [2, 4], lohn: { kampfstaub: 40 } },
      { id: 'ernten', text: 'Ernte {n} Karten', stat: 'geerntet', ziele: [5, 10], lohn: { packs: 2, gluecksstaub: 20 } },
      { id: 'wuerfeln', text: 'Würfle {n} Karten neu', stat: 'gewuerfelt', ziele: [2, 3], lohn: { gluecksstaub: 50 } },
      { id: 'rad', text: 'Drehe {n}× das Glücksrad', stat: 'radDrehungen', ziele: [2, 4], lohn: { muenzen: 2500 } },
    ],
    woche: [
      { id: 'w-packs', text: 'Öffne {n} Packs', stat: 'packs', ziele: [100, 200], lohn: { gluecks: 1, packs: 10 } },
      { id: 'w-siege', text: 'Gewinne {n} Kämpfe', stat: 'siege', ziele: [20, 35], lohn: { gluecks: 1, kampfstaub: 200 } },
      { id: 'w-effekt', text: 'Ziehe {n} Effektkarte', stat: 'effektKarten', ziele: [1], lohn: { gluecks: 2 } },
      { id: 'w-verstaerken', text: 'Verstärke {n} Karten', stat: 'verstaerkt', ziele: [15, 25], lohn: { kampfstaub: 300, gluecksstaub: 150 } },
      { id: 'w-daily', text: 'Schaffe {n} Daily Challenges', stat: 'dailySiege', ziele: [5, 10], lohn: { kern: 1 } },
    ],
  },
  // Goldene Stunde: zufällige Stunden mit erhöhten Chancen (Seed = Datum + Stunde, für alle gleich)
  goldeneStunde: { chance: 0.15, mult: 2 },
  // Element-Sets: alle Monster eines Elements gefunden → Belohnung und dauerhaft +1 Elementarkraft für dieses Element
  elementSet: { bonusKraft: 1, lohn: { element: 2, gluecks: 1, muenzen: 2000 } }, // [Nutzer, 04.12.2026] weniger Münzen (vorher 10.000 und 3 Elementpacks)

  // Staub zum Verbessern [Nutzer, 24.11.2026]
  kampfstaub: {
    proSieg: (w, l, boss) => Math.round((3 + 2 * w + l) * boss), // erster Sieg; Wiederholung: Anteil wie Packs
    verstaerkenKosten: (staerke) => Math.ceil(1.1 ** staerke), // je +1 Stärke, exponentiell
  },
  gluecksstaub: { rerollKosten: (kl) => 10 * (kl + 1) },
  // Elementpack: 10 Karten nur aus dem Element einer Dimension, seltene Chancen ×3
  elementPack: { karten: 10, faktor: 3 },

  monster: {
    artenProElement: 20, // [FEST seit 21.11.2026] 20 Monster je Element = 640. Namen und Kunst bleiben [OFFEN] Platzhalter.
    // [Nutzer, 21.11.2026] Silber-Monster: erscheinen nur als Silber und sind seltener als normale Arten.
    silberArtenProElement: 2,
    silberGewicht: 0.3, // Ziehgewicht je Silber-Art (normale Arten: 1). Insgesamt ~3 % aller Karten.
    silberKlasse: 1,
  },

  // [OFFEN 3] Ob die Zahl neben dem Symbol steht. Platzhalter: ja.
  zahlNebenSymbol: true,
};

export const KLASSEN = CONFIG.klassen;
export const HOLO_STUFEN = ['keins', 'reverse', 'holo', 'secret', 'ghost'];
export const HOLO_NAMEN = { keins: 'ohne Holo', reverse: 'Reverse Holo', holo: 'Holo', secret: 'Secret Holo', ghost: 'Ghost Rare' };
export const LOOKS = [
  { key: 'spiegelH', name: 'Horizontal gespiegelt', kurz: 'Spiegel ↔', staub: 'Spiegel-↔-Staub' },
  { key: 'spiegelV', name: 'Vertikal gespiegelt', kurz: 'Spiegel ↕', staub: 'Spiegel-↕-Staub' },
  { key: 'invertiert', name: 'Invertiert', kurz: 'Invertiert', staub: 'Invert-Staub' },
  { key: 'glitch', name: 'Glitch', kurz: 'Glitch', staub: 'Glitch-Staub' },
  { key: 'fehldruck', name: 'Fehldruck', kurz: 'Fehldruck', staub: 'Fehldruck-Staub' },
];
