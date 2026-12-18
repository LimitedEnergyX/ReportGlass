# ReportGlass

**Your scans. Your screen. No upload.**

ReportGlass is an open-source, 100% offline MRI and CT scan viewer that runs right in your browser. Open a hospital or clinic scan folder, CD copy, or `.zip` bundle on your own computer—nothing is ever uploaded to any server.

**Using AI is completely optional.** You can browse slices, compare enhanced color side-by-side with raw grayscale, zoom, pan, adjust contrast, and inspect tissue intensity completely offline without an AI assistant or an internet connection.

## Features
- **100% Local & Offline:** Zero network requests, zero external fonts or CDNs, zero telemetry, zero uploads.
- **Side-by-Side Comparison:** View enhanced color presets (`Blue-Gold`, `Ocean-Sand`, `Ember Glow`) next to the raw grayscale reference scan.
- **Interactive Demo Built In:** Click **Demo** (or open `index.html#demo`) for a 75-second guided walkthrough that uses real de-identified MRI sample images, embedded in the app and shown fully offline (no network requests).
- **Optional AI Report Pairing:** Click **AI Prompt** for a paste-ready general-user prompt (with built-in privacy checklist and `annotations.json` v2.0 schema) to pair your written radiology report with **Clinical** and **Plain English** popups and optional verified slice markers via **Open Study -> Load Findings**.

## Quick Start (Offline, No Install)
1. Download and unzip `ReportGlass-v1.0.1-portable.zip` (or clone this repository).
2. Open `index.html` in any modern browser (Chrome, Edge, Firefox, Safari).
3. Click **Open Study** (or drag and drop your scan folder, `.zip`, or uncompressed scan files onto the window), or click **Watch Demo** to preview with the built-in real de-identified MRI sample images.

## Documentation
- [Portable Bundle Quick Start](docs/ZIP-BUNDLE-README.md)
- [Optional AI Prompt (Everyday Users)](docs/PASTE-INTO-YOUR-AI-PROMPT.md)
- [Developer / Local-CLI Playbook](docs/AI-AGENT-PLAYBOOK.md)
- [Security & Privacy Policy](SECURITY.md)

## Important Notice
Visual aid and structured review tool. **Not a medical device and not for clinical diagnosis.** Confirm all findings with a qualified clinician.

## License
MIT License — Copyright (c) 2026 The ReportGlass contributors. See [LICENSE](LICENSE).
