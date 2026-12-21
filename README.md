# BGF Streamplan

TanStack Start, React Query, Cloudflare Workers und D1 über Drizzle.

## Lokal

1. `bun install --frozen-lockfile` und `bun run db` ausführen.
2. In der ignorierten Datei `.dev.vars` EDITORS als JSON-Objekt hinterlegen. Jeder Rechnername erhält eine eindeutige zufällige sechsstellige PIN als Zeichenkette, auch bei führender Null. Ohne Eintrag sind Änderungen gesperrt.
3. `bun run dev` starten. Nach Codewechsel neu starten.

Unter /admin mit der PIN freischalten. Die PIN bleibt im Arbeitsspeicher der Seite und wird bei jedem Speichern serverseitig geprüft. Sperren oder Neuladen beendet die Freigabe. Nach fünf Fehlversuchen pro IP gilt eine Sperre bis fünf Minuten nach dem ersten Versuch. Erfolgreiche Prüfungen setzen den Zähler zurück. Alle PINs haben dieselben Rechte. Die Historie zeigt den Namen zur PIN, das Gerät wird nicht überprüft. Zum Widerruf den Eintrag entfernen und neu bereitstellen.

Die höchste Jahreszahl erscheint unter /. Ältere Jahre bleiben über /2025 oder /streamplan-2025 abrufbar. Beim Kopieren werden auch Hinweise übernommen. Alle Hinweise sind öffentlich. Für jeden Speichervorgang legt D1 eine Version mit Bearbeiter an. Rückgängig stellt die vorherige Version als neue Version her. Bei Konflikten den eigenen Entwurf sichern und neu laden.

## Tests

`bun test`, `bun run build`, `bun run check`. Für `node tests/editor.mjs` einen isolierten lokalen Testbestand mit dem unveränderten Import, einem temporären Eintrag namens test in .dev.vars und einem Dev-Server auf Port 5127 verwenden. Der Browser-Test erzeugt zwei lokale Revisionen. Optional CHROME auf die ausführbare Chromium-Datei setzen.

## Deployment

Für Alchemy das Secret EDITORS als JSON-Objekt in der Umgebung setzen, Cloudflare-Zugang und Alchemy-State konfigurieren. Mit `bun run deploy --stage staging` eine eigene Stage bereitstellen. D1-Migrationen liegen unter migrations/. Vor einer Umschaltung die Stage testen. Die bestehende Pages-Domain und DNS werden hier nicht verwaltet.
