// Englisches Wörterbuch (deutscher Text → englischer Text) [Nutzer, 28.11.2026]
// Schlüssel mit Unterstrich am Ende sind Platzhalter für doppelte Wörter und werden ignoriert.
import { EN_DATEN } from './i18n-en-daten.js';
import { EN_UI1 } from './i18n-en-ui1.js';
import { EN_UI2 } from './i18n-en-ui2.js';
import { EN_UI3 } from './i18n-en-ui3.js';

export const EN = {};
for (const teil of [EN_DATEN, EN_UI1, EN_UI2, EN_UI3]) {
  for (const [de, en] of Object.entries(teil)) {
    if (/_$/.test(de)) continue;
    EN[de.replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim()] = en;
  }
}
