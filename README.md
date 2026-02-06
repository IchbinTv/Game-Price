# Game Preis Tracker

Eine Next.js App mit Google-Login (Firebase), Firestore-Datenbank und Preisverlauf (Linienchart).

## Features

- Google Login
- Games hinzufügen (Titel, Beschreibung, Bild, Links)
- Preise in CHF (Steam + Instant Gaming)
- Preisverlauf als Liniendiagramm
- Direkt zu den Shops wechseln

## Setup

1) Firebase Projekt anlegen (Auth, Firestore, Storage aktivieren)
2) Google Login im Firebase Auth aktivieren
3) Web-App in Firebase erstellen und die Konfiguration kopieren
4) Datei .env.local erstellen (Vorlage: .env.local.example)
5) Abhängigkeiten installieren und App starten

```bash
npm install
npm run dev
```

## Hinweise

- Preisverläufe werden manuell gespeichert (im Game-Detail kannst du Preise hinzufügen).
- Firestore Collection: games
- Images werden in Firebase Storage gespeichert.

## Anpassungen

Die wichtigsten Dateien findest du unter src/app und src/lib.
Im Code sind kurze Kommentare, damit du Änderungen leichter findest.
