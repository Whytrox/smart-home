# Smart Home

[Web-App öffnen](https://whytrox.github.io/smart-home/)

Deutschsprachiger Schichtplan für Handy und Tablet. Die Demo funktioniert ohne Konto und ohne Zugang zu einem Smart Home. Alle mitgelieferten Geräte und Zeiten sind Beispiele. Das Projekt enthält keine Zugangsdaten.

## Einrichtung

1. Im Browser öffnen. Auf dem iPhone in Safari „Teilen“ und „Zu Home-Bildschirm hinzufügen“ wählen. Auf Android im Browsermenü installieren. Die installierte App vor der Einrichtung einmal online öffnen.
2. In der Übersicht auf den Stift tippen. Eine Bezugswoche, die Schicht dieser Woche, den Rhythmus und die Arbeitstage festlegen. Wochen starten montags. Die Schichten beginnen und enden am selben Kalendertag.
3. Geräte eintragen und unter „Routinen“ Aktionen mit einem Zeitabstand zu Schichtbeginn oder -ende konfigurieren. Die Schalter aktivieren oder pausieren eine Routine für alle zugeordneten Schichten.
4. Über die Pfeile im Wochenplan die andere Schicht prüfen. Jeder Eintrag wird beim zugehörigen Arbeitstag angezeigt, auch wenn er auf den Vor- oder Folgetag fällt.

Die Konfiguration bleibt im lokalen Browserspeicher. Verschiedene Geräte und Browser können unterschiedliche Einstellungen haben. Beim Löschen der Websitedaten geht der Plan verloren. Der Offline-Cache speichert die App nach dem ersten erfolgreichen Online-Aufruf.

## Home Assistant und Alexa

Die Web-App ist eine Vorschau und sendet keine Gerätebefehle. Für den Betrieb bei geschlossenem Browser braucht es einen laufenden Automationsserver. iPadOS schränkt Hintergrundprozesse ein. Das iPad kann die Oberfläche anzeigen.

- Geräte in Home Assistant verbinden und ihre Entitäts-IDs in der App eintragen. Unterstützt werden light, switch, cover, fan und scene. Keine Tokens eingeben.
- Unter „Geräte“ die aktiven Routinen exportieren. Die YAML-Datei enthält pro aktiver Routine und Schicht einen Eintrag. Datei privat halten.
- Die Zeitzone des Servers prüfen und bestehende Automationen sichern. Die geprüften Einträge in die vorhandene Liste in automations.yaml übernehmen. Bei einem erneuten Export die alten Smart-Home-Einträge ersetzen. Die Konfiguration prüfen und Automationen neu laden. Keine automatische Synchronisierung.
- Geräte und Schaltzeiten unter Aufsicht testen. Nur für automatischen Betrieb geeignete Geräte verwenden. Schaltungen während der Zeitumstellung in der übersprungenen oder mehrfach auftretenden Stunde vermeiden.
- [Dokumentation zu Automationen](https://www.home-assistant.io/docs/automation/yaml/) und [Alexa-Anbindung](https://www.home-assistant.io/integrations/alexa/).

## Entwicklung

Statische Dateien ohne Build-Schritt. Für den Offline-Modus über HTTPS oder localhost bereitstellen. Bei Änderungen am App-Cache die Version in sw.js hochzählen. Mit `node plan.test.cjs` die Kalenderlogik und den Export prüfen.
