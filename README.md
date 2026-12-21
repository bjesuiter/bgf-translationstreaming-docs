# BGF Streamplan

TanStack Start, React Query, Cloudflare Workers und D1 über Drizzle.

## Lokal

1. `bun install --frozen-lockfile` und `bun run db` ausführen.
2. In der ignorierten Datei `.dev.vars` die gemeinsame vierstellige PIN als `EDITOR_PIN` setzen. Ohne Eintrag sind Änderungen gesperrt.
3. `bun run dev` starten. Nach Codewechsel neu starten.

Im aktuellen Streamplan „Bearbeitung entsperren“ wählen und die PIN eingeben. Auch /admin öffnet die gesperrte Ansicht. Die PIN bleibt im Arbeitsspeicher der Seite und wird bei jedem Speichern serverseitig geprüft. Sperren oder Neuladen beendet die Freigabe. Nach fünf Fehlversuchen pro IP gilt eine Sperre bis fünf Minuten nach dem ersten Versuch. Erfolgreiche Prüfungen setzen den Zähler zurück. Die Historie zeigt für neue Änderungen den Namen „Redaktion“.

Die höchste Jahreszahl erscheint unter /. Ältere Jahre bleiben über /2025 oder /streamplan-2025 abrufbar. Beim Kopieren werden auch Hinweise übernommen. Alle Hinweise sind öffentlich. Für jeden Speichervorgang legt D1 eine Version mit Bearbeiter an. Rückgängig stellt die vorherige Version als neue Version her. Bei Konflikten den eigenen Entwurf sichern und neu laden.

Unter „Farbschema“ stehen System, Hell und Dunkel zur Auswahl. Standardmäßig folgt die Seite dem Gerät. Eine abweichende Auswahl bleibt im jeweiligen Browser gespeichert.

## Tests

Mit `node tests/appearance.mjs` bei laufendem lokalen Server auf Port 5127 den Farbwechsel und das Layout von 300 bis 1440 Pixeln prüfen. Dieser Test ändert keine Plandaten.

`bun test`, `bun run build`, `bun run check`. Für `node tests/editor.mjs` einen isolierten lokalen Testbestand mit dem unveränderten Import, einer vierstelligen Test-PIN in .dev.vars und einem Dev-Server auf Port 5127 verwenden. Der Browser-Test erzeugt zwei lokale Revisionen. Optional CHROME auf die ausführbare Chromium-Datei setzen.

## Deployment

GitHub Actions deployt bei jedem Push auf `main` und manuell über „Deploy Streamplan“ auf `main`. Nach Tests und Typprüfung baut Alchemy die App und verwaltet den Worker `bgf-streamplan-production` und die D1-Datenbank `bgf-streamplan-production-db` samt Migrationen aus `migrations/`. Pages und DNS bleiben unverändert.

Im GitHub-Environment `production` vor dem ersten Lauf diese Werte einrichten und Deployments auf `main` beschränken.

| Name | Typ | Inhalt |
| --- | --- | --- |
| `CLOUDFLARE_ACCOUNT_ID` | Variable | ID des Cloudflare-Kontos |
| `CLOUDFLARE_API_TOKEN` | Secret | API-Token für Workers Scripts und D1 mit Schreibrechten im Zielkonto |
| `ALCHEMY_PASSWORD` | Secret | Dauerhaftes Passwort zur Verschlüsselung des Alchemy-Zustands |
| `ALCHEMY_STATE_TOKEN` | Secret | Gemeinsames Token des Alchemy-State-Workers im Konto. Bei bestehendem Dienst dasselbe Token verwenden. |
| `EDITOR_PIN` | Secret | Gemeinsame vierstellige PIN als reine Ziffernfolge |

Alchemy speichert den Zustand in einem Durable Object über den Worker `alchemy-state-service`. Dafür muss die workers.dev-Subdomain des Kontos eingerichtet sein. Nach einer Änderung von `EDITOR_PIN` den Workflow erneut starten.

Für eine separate Testumgebung dieselben Variablennamen lokal setzen und `bun run deploy --stage staging` ausführen.
