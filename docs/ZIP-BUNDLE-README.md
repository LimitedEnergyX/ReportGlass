# ReportGlass — Offline MRI & CT Scan Viewer

**Your scans. Your screen. No upload.**

ReportGlass lets you open and explore MRI and CT scans directly in your browser, 100% offline. **Using AI is completely optional** — you never need an AI assistant or an internet connection to view, enhance, compare, zoom, or inspect your scans.

## Quick Start (Offline, No AI Needed)
1. Unzip this package anywhere on your computer.
2. Open `index.html` in any modern browser.
3. Click **Open Study** (or drag and drop your clinic/hospital scan folder or `.zip` onto the page) to browse slices, compare enhanced color side-by-side with raw grayscale, and adjust contrast.

## Optional: Use an AI Assistant to Explain Your Report
If you want plain-English explanations or clickable markers paired with your written radiology report:
1. Click **AI Prompt** inside ReportGlass (or copy `PASTE-INTO-YOUR-AI-PROMPT.md`).
2. Before pasting into any cloud AI chat, remove your personal details (name, date of birth, medical record number, address, phone, and doctor or hospital names) from your radiology report.
3. Paste the prompt along with your de-identified radiology report (and optional slice images if you want visual circles).
4. Save the `annotations.json` file your AI returns and click **Load Findings** in ReportGlass.

> **For developers & coding agents:** See `AI-AGENT-PLAYBOOK.md` and `schema-v2.md` for local batch preparation and automated QA checks.

## Important Notice
ReportGlass is an educational and patient-review visual viewer only. It is **not** a medical device and does **not** provide medical diagnoses or treatment advice. Always review your scans and official radiology report with a qualified clinician.
