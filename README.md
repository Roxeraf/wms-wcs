# WMS/WCS 3D Hochregallager Simulation

Eine interaktive 3D-Simulation eines modernen Hochregallagers mit vollständiger WMS (Warehouse Management System) und WCS (Warehouse Control System) Integration.

![WMS/WCS Simulation](https://img.shields.io/badge/Status-Production%20Ready-brightgreen)
![React](https://img.shields.io/badge/React-18.2-blue)
![Three.js](https://img.shields.io/badge/Three.js-0.160-orange)

## Features

### 3D Hochregallager
- Realistische 3D-Visualisierung mit 5 Gassen und 6 Ebenen
- Interaktive Kamerasteuerung (Orbit Controls)
- Echtzeit-Animation von Fahrzeugen und Paletten
- Farbcodierte Produktgruppen
- I/O-Punkte für Ein- und Auslagerung
- Fördertechnik-Visualisierung

### WMS (Warehouse Management System)
- Auftragsmanagement (Einlagerung/Auslagerung)
- Automatische Lagerplatzvergabe
- Verschiedene Lagerstrategien:
  - Nächster freier Platz
  - FIFO (First In First Out)
  - LIFO (Last In First Out)
  - Chaotische Lagerung
- Bestandsverwaltung mit Suchfunktion
- Produktgruppen-Management

### WCS (Warehouse Control System)
- Automatische Fahrzeugsteuerung
- 3 Regalbediengeräte (RBG)
- 1 Flurförderzeug (AGV)
- Echtzeit-Positionsverfolgung
- Batterie-Monitoring
- Konfigurierbare Geschwindigkeit und Sicherheitsabstände

### Dashboard & Monitoring
- Echtzeit-KPIs
- Lagerauslastung
- Auftragsstatistiken
- Fahrzeugstatus
- Event-Log mit Historie

## Technologie-Stack

- **React 18** - UI Framework
- **Three.js / React Three Fiber** - 3D Rendering
- **@react-three/drei** - 3D Utilities
- **Zustand** - State Management
- **Tailwind CSS** - Styling
- **Vite** - Build Tool

## Installation

```bash
# Repository klonen
git clone <repository-url>
cd wms-wcs

# Dependencies installieren
npm install

# Entwicklungsserver starten
npm run dev
```

Die Anwendung ist dann unter `http://localhost:3000` erreichbar.

## Bedienung

### Simulation starten
1. Klicke auf **Start** im Control Panel
2. Wähle die Simulationsgeschwindigkeit (0.5x - 5x)

### Einlagerung
1. Gehe zum Tab **Aufträge**
2. Wähle **Einlagerung**
3. Fülle Artikel-Nr., Menge und Produktgruppe aus
4. Klicke **Auftrag erstellen**
5. Beobachte die Animation im 3D-Lager

### Auslagerung
1. Gehe zum Tab **Aufträge**
2. Wähle **Auslagerung**
3. Wähle eine eingelagerte Palette aus der Liste
4. Klicke **Auftrag erstellen**

### 3D-Navigation
- **Maus ziehen**: Kamera drehen
- **Scrollen**: Zoom
- **Shift + Maus**: Kamera verschieben

### Einstellungen
- **WMS**: Lagerstrategie, Auto-Zuweisung
- **WCS**: Fahrzeuggeschwindigkeit, Sicherheitsabstand, Kollisionsvermeidung

## Projektstruktur

```
wms-wcs/
├── src/
│   ├── components/
│   │   ├── Warehouse3D.jsx    # 3D Lagervisualisierung
│   │   ├── ControlPanel.jsx   # Simulationssteuerung
│   │   ├── OrderPanel.jsx     # Auftragsmanagement
│   │   ├── Dashboard.jsx      # KPI Dashboard
│   │   ├── SettingsPanel.jsx  # WMS/WCS Einstellungen
│   │   ├── InventoryPanel.jsx # Bestandsübersicht
│   │   └── EventLog.jsx       # Event-Historie
│   ├── store/
│   │   └── warehouseStore.js  # Zustand State Management
│   ├── App.jsx                # Haupt-App
│   ├── main.jsx               # Entry Point
│   └── index.css              # Globale Styles
├── package.json
├── vite.config.js
├── tailwind.config.js
└── README.md
```

## Moderne Automatiklager-Features

Diese Simulation demonstriert typische Features moderner Hochregallager:

- **Regalbediengeräte (RBG)**: Automatisierte Fahrzeuge, die horizontal und vertikal in Gassen fahren
- **AGV (Automated Guided Vehicle)**: Flurförderzeuge für horizontalen Transport
- **I-Punkt / O-Punkt**: Definierte Ein- und Auslagerungspunkte
- **Fördertechnik**: Rollenbahnen für automatischen Palettentransport
- **Chaotische Lagerhaltung**: Flexible Lagerplatzvergabe nach Strategie
- **Echtzeit-Tracking**: Permanente Überwachung aller Lagerbewegungen

## Build für Produktion

```bash
npm run build
```

Die optimierten Dateien werden im `dist/` Ordner erstellt.

## Autor

Dominik - WMS/WCS Consultant

## Lizenz

Open Source - Frei verwendbar für Demonstrations- und Bildungszwecke.

---

**Version**: 1.0
**Letztes Update**: Dezember 2024
