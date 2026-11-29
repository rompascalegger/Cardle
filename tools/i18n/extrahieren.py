#!/usr/bin/env python3
"""Zieht alle deutschen Textstücke aus js/**/*.js für die Übersetzung (tools/i18n/de-texte.json).
Template-Strings werden an ${…} und HTML-Tags zerlegt; Platzhalter werden zu {0}, {1} …
Aufruf: python tools/i18n/extrahieren.py   (danach fehlende Einträge in js/i18n-en.js ergänzen)"""
import glob
import json
import os
import re
import sys

WURZEL = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DE = re.compile(
    r"[äöüÄÖÜß]|\b(der|die|das|den|dem|des|und|oder|mit|für|nicht|ein|eine|einen|einem|ist|sind|kein|keine|noch|alle|jede|jeder|beim|wird|werden|auf|aus|von|bis|zum|zur|im|ins|am|vom|nach|über|unter|wenn|dann|dein|deine|du|dich|dir)\b"
    r"|\b(Karte|Karten|Kampf|Zug|Packs?|Münzen|Staub|Effekte?|Welt|Welten|Stufe|Stufen|Gegner|Leben|Seltenheit|Klasse|Sieg|Siege|Element|Monster|Team|Album|Belohnung|Erfolg|Erfolge|Holo|Looks?|Wildheit|Schutz|Kraft|Schlagzahl|Heilung|Teamplatz|Seltsamkeit|Weiter|Fertig|Abbrechen|Speichern|Ernten|Verkaufen|Automatisch|Alle|Neu|Name|Rolle|Bauplan|Entwicklung|Favoriten|Suche|Filter|Spitzname|Tag|Packs|Galerie|Kampagne|Elementrad|Hilfe|Einstellungen|Ton|Tempo|Aufgeben|Vorschau|Kern)\b"
)
SKIP_DATEI = ('species.js', 'i18n.js', 'i18n-en.js')  # Monsternamen bleiben Eigennamen
BS = chr(92)  # Backslash


def strings(src):
    """Liefert (art, inhalt) für jedes JS-Stringliteral; Templates als Liste aus Text und ('expr', …)."""
    i, n = 0, len(src)
    out = []
    while i < n:
        c = src[i]
        if c == '/' and i + 1 < n and src[i + 1] == '/':
            j = src.find('\n', i)
            i = n if j < 0 else j
            continue
        if c == '/' and i + 1 < n and src[i + 1] == '*':
            j = src.find('*/', i + 2)
            i = n if j < 0 else j + 2
            continue
        if c in "'\"":
            j = i + 1
            buf = ''
            while j < n and src[j] != c:
                if src[j] == BS:
                    buf += src[j:j + 2]
                    j += 2
                    continue
                if src[j] == '\n':
                    break
                buf += src[j]
                j += 1
            out.append(('s', buf))
            i = j + 1
            continue
        if c == '`':
            teile, i = template(src, i + 1)
            out.append(('t', teile))
            continue
        i += 1
    return out


def template(src, i):
    teile = []
    buf = ''
    n = len(src)
    while i < n:
        c = src[i]
        if c == BS:
            buf += src[i:i + 2]
            i += 2
            continue
        if c == '`':
            teile.append(buf)
            return teile, i + 1
        if c == '$' and i + 1 < n and src[i + 1] == '{':
            teile.append(buf)
            buf = ''
            tiefe = 1
            j = i + 2
            start = j
            while j < n and tiefe:
                if src[j] == '`':
                    _, j = template(src, j + 1)
                    continue
                if src[j] in "'\"":
                    q = src[j]
                    j += 1
                    while j < n and src[j] != q:
                        j += 2 if src[j] == BS else 1
                    j += 1
                    continue
                if src[j] == '{':
                    tiefe += 1
                elif src[j] == '}':
                    tiefe -= 1
                j += 1
            teile.append(('expr', src[start:j - 1]))
            i = j
            continue
        buf += c
        i += 1
    teile.append(buf)
    return teile, i


def segmente(teile):
    """Template → Textknoten-Muster: an HTML-Tags trennen, ${…} → {0},{1}…"""
    segs = []
    cur = ''
    k = 0
    for t in teile:
        if isinstance(t, tuple):
            cur += '{%d}' % k
            k += 1
            continue
        for stueck in re.split(r'(<[^>]*>)', t):
            if stueck.startswith('<') and stueck.endswith('>'):
                segs.append(cur)
                cur = ''
                k = 0
            else:
                cur += stueck
    segs.append(cur)
    return segs


def bereinigen(s):
    s = s.replace(BS + "'", "'").replace(BS + 'n', ' ')
    s = re.sub(r'&nbsp;', ' ', s)
    return re.sub(r'\s+', ' ', s).strip()


def main():
    texte = {}
    for f in sorted(glob.glob(os.path.join(WURZEL, 'js', '**', '*.js'), recursive=True)):
        if os.path.basename(f) in SKIP_DATEI:
            continue
        rel = os.path.relpath(f, WURZEL).replace(os.sep, '/')
        for art, inhalt in strings(open(f, encoding='utf-8').read()):
            kandidaten = segmente(inhalt) if art == 't' else re.split(r'<[^>]*>', inhalt)
            for seg in kandidaten:
                s = bereinigen(seg)
                if len(s) < 2 or not DE.search(s):
                    continue
                if re.fullmatch(r'[\w./-]+\.(js|css|json|webp|png)', s) or re.fullmatch(r'[a-z0-9_-]+', s):
                    continue
                texte.setdefault(s, rel)
    ziel = os.path.join(WURZEL, 'tools', 'i18n', 'de-texte.json')
    with open(ziel, 'w', encoding='utf-8') as fh:
        json.dump(texte, fh, ensure_ascii=False, indent=1)
    print(len(texte), 'Textstücke ->', ziel, file=sys.stderr)


if __name__ == '__main__':
    main()
