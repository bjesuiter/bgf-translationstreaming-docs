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

GitHub Actions deployt bei jedem Push auf `main` und manuell über „Deploy Streamplan“ auf `main`. Nach Tests und Typprüfung baut Alchemy die App und verwaltet den Worker `bgf-streamplan-production` und die D1-Datenbank `bgf-streamplan-production-db` samt Migrationen aus `migrations/`. Pages und DNS bleiben unverändert.

Im GitHub-Environment `production` vor dem ersten Lauf diese Werte einrichten und Deployments auf `main` beschränken.

| Name | Typ | Inhalt |
| --- | --- | --- |
| `CLOUDFLARE_ACCOUNT_ID` | Variable | ID des Cloudflare-Kontos |
| `CLOUDFLARE_API_TOKEN` | Secret | API-Token für Workers Scripts und D1 mit Schreibrechten im Zielkonto |
| `ALCHEMY_PASSWORD` | Secret | Dauerhaftes Passwort zur Verschlüsselung des Alchemy-Zustands |
| `ALCHEMY_STATE_TOKEN` | Secret | Gemeinsames Token des Alchemy-State-Workers im Konto. Bei bestehendem Dienst dasselbe Token verwenden. |
| `EDITORS` | Secret | JSON-Objekt wie unter „Lokal“, ohne das Präfix `EDITORS=` |

Alchemy speichert den Zustand in einem Durable Object über den Worker `alchemy-state-service`. Dafür muss die workers.dev-Subdomain des Kontos eingerichtet sein. Nach einer Änderung von `EDITORS` den Workflow erneut starten.

Für eine separate Testumgebung dieselben Variablennamen lokal setzen und `bun run deploy --stage staging` ausführen.
