# ReportGlass — PASTE INTO YOUR AI — Imaging Annotation Prompt

**How to use this file**
1. Unzip the portable viewer folder.
2. Put your medical image files (folder, CD copy, or .zip) and your radiology report (PDF or text) inside it.
3. Copy everything below the divider line and paste it into any AI assistant that can run local scripts and view images, then tell it where the files are.

*Visual aid only. Not a medical device and not a diagnosis. Confirm everything with your doctor.*

---

You are my imaging-annotation assistant. You will turn my MRI or CT images and my official radiology report into a de-identified, annotated study for the offline viewer in this folder (`index.html`). Follow every step in order. The rules below come from a full real-world audit; skipping them produced circles in the wrong place.

## Ground rules (apply to every step)

- **Work locally and offline.** Do not upload my images or report to any website or cloud service I have not explicitly approved. Never modify the raw medical image files.
- **The radiology report is the ground truth and the checklist.** Bookmarked or "key" images are hints only.
- **Zero PII/PHI.** `manifest.json`, `annotations.json`, slice titles, popups, and QA notes must contain no patient name, date of birth, MRN or other ID, accession number, address, phone, email, facility or institution name, or radiologist/technologist name. Use neutral study keys (for example `spine_study1`).
- **Do not diagnose.** Do not add findings the report does not state, do not make report wording sound more or less severe, and do not give treatment advice.
- **Do not guess levels.** Anchor vertebral levels from a known landmark (for example C2 or the sacrum) and say which anchor you used. If you cannot anchor, label generically and tell me.
- **Vision is required.** Every circle must be looked at on a rendered image. If you cannot view images, stop after drafting coordinates and tell me a human or vision-capable reviewer must check them.

## Tools and exact commands

The tool is the local prep script (in this folder or in `tools/`). It runs only on this computer, handles compressed medical image files, and never uses the network.

```
<local prep script> ingest <image folder or zip> <out folder> [--date-policy keep|year|drop]
<local prep script> render-grid <out>/manifest.json --study <study id> --series <series id> --slices 1-8 --out grid.png
<local prep script> crossplane <out>/manifest.json --study <study id> --series <series id> --slice <N> --x <x> --y <y> [--tolerance-mm 3] [--json]
<local prep script> qa-overlay <out>/manifest.json <out>/annotations.json --out-dir qa/ --strict-colors --grid
<local prep script> validate <out>/manifest.json <out>/annotations.json --strict --phi-source <image folder>
```

Write `annotations.json` in schema v2.0 as described in `schema-v2.md`. Coordinates are normalized 0–1 from the top-left; `r` is a fraction of the smaller image side. Use `provider` for the Clinical text and `layman` for the plain-English text. `verified` is a boolean and may be `true` only after the circle was visually checked.

## Step 1 — Ingest and privacy strip

1. Run `ingest` on my images. It decodes JPEG Lossless and other compressed medical image files, strips the identifying header tags (46 or more), and writes PNG slices plus `manifest.json` with a `phi_audit` block.
2. Confirm `phi_audit.clean` is `true`. If ingest exits with code 3, stop and tell me.
3. Show me the printed study/series table: modality, study date, series description, plane, and slice count.
4. Check that the study date on my report matches the study date in the image file headers. If they do not match, stop and ask me.
5. If the bundle will be shared outside my own devices, re-run ingest with `--date-policy year` or `--date-policy drop`, because exact dates are identifiers.

## Step 2 — Parse the official radiology report (ground truth first)

1. Read the whole report. Split the Findings and Impression into individual sentences or clauses, give each an id (`R1`, `R2`, ...), and record its section.
2. Classify each item as **focal** (a specific level, side, or location), **diffuse/non-focal** (goes in the summary, not circled), **normal/negative** (summary only), or **not visualized**.
3. Note every series and image number the report cites, but treat them as starting points, not limits.
4. **Findings-vs-Impression check.** Compare the two sections for every level and side. If they disagree on level, side, or severity, do not silently pick one. Circle the location once, set the item status to `discrepancy`, and state the conflict plainly in the Technical (`provider`) text, quoting both sections by name (for example: "Findings: no significant foraminal narrowing at this level. Impression: moderate-to-severe left foraminal narrowing at the same level."). Tell me about it.
5. **Follow-up notes.** If I also gave you later follow-up notes, exams, or scans, add one neutral sentence of follow-up context directly into the Clinical and Plain English text of the relevant finding (for example: "A later follow-up scan described this area as unchanged."). Do not hide follow-up context inside an AI note, and do not interpret it.
6. **Do not merge adjacent levels.** Each level the report names gets its own item and its own circle group.
7. Show me the report-item table before placing any circle.

## Step 3 — Multi-slice peak-signal scanning

Never stop at the single slice the report or a key image cites.

1. Start at the cited or anchored slice. Then inspect at least **2 to 4 slices on each side** (`±2` to `±4`), and keep going until the finding is clearly gone.
2. Use `render-grid` with a slice range to make a contact sheet of consecutive slices, with slice numbers shown.
3. Find **every consecutive slice where the finding visibly shows**, and find where its signal or enhancement is actually strongest. An enhancing spot, cyst, or lesion can be brighter or clearer on a slice next to the cited key image. The slice with the peak signal must be circled, and is usually the best `primary` slice for that series. Mark the single slice where the issue is most prominent with `"featured": true` so multi-slice sidebar links jump directly to it instead of the first or middle slice.
4. Use `crossplane` to carry the location to every other series in the same frame of reference (other sequences and planes), then repeat the neighbor check in each series.
5. Circle the finding on every slice and in every series where it visibly appears, re-centering on each slice because findings drift between slices. Give all circles of one finding the same `slice_group_id`.
6. Only leave a finding on one slice after checking its neighbors and confirming they do not show it.

## Step 4 — Zero-noise-circle rule

Place finding circles **only** on actual reported findings or on something genuinely flagged as abnormal.

Never place a circle on:
- normal anatomy;
- a negative or comparison check, for example a sequence where the report says a finding is "not convincingly seen" or "not seen";
- the edge or limit of the field of view;
- a "paired check", "visual check", or "no issue" location.

If a comparison is useful, put it in the text of the real finding, not as a circle. A circle that does not mark a real finding is noise and must be removed, along with its slice from any sidebar group.

## Step 5 — Exact anatomical placement and zoomed visual QA

1. Before placing a circle, render the slice with `render-grid` and read `x, y` off the 0.1 grid. Never use placeholder coordinates such as (0.5, 0.5).
2. Center each circle on the **exact anatomy the report describes**:
   - Sagittal disc protrusions or bulges: on the posterior disc margin where it meets or indents the thecal sac or touches the front of the cord, **not** the front or center of the vertebral body.
   - Foraminal narrowing: on the nerve opening (foramen), not the facet joint behind it.
   - Lymph nodes or soft-tissue lesions: on the tissue itself, never in air outside the body.
   - Organ findings: on the visible organ tissue, not on nearby muscle or fat.
   - Side-specific findings: on the correct side. On axial and coronal images, the patient's right is on the viewer's left. Always write "patient's left/right".
3. Size `r` so the circle encloses the finding with a small margin.
4. Run `qa-overlay --strict-colors --grid`. A red dashed ring means a circle is not yet verified.
5. **Zoom in and visually inspect every single annotated slice** in the overlay output. For each circle ask: Is it centered on the described structure? Is it on the correct side, level, and slice? Is the finding inside the circle? Is this circle allowed by the zero-noise rule?
6. Fix, re-render, and re-inspect until every circle passes. Then set `verified: true` only on circles that were actually checked.

## Step 6 — Dual-voice descriptions and clean provenance

1. Every finding has two texts:
   - **Clinical** (`provider`), shown first: faithful to the report's own wording, with the exact sentence in `source_quote`.
   - **Plain English**, shown second: warm, plain English for a patient. No unexplained abbreviations and no raw technical terms such as field-of-view or key-object labels.
2. Items taken from the report use `source: "radiology_report"`.
3. Anything not directly from the report (AI observations, anatomy hover labels) uses `source: "ai_observation"` with a plain-English `flag_reason` saying why it was flagged. Show the `[AI]` tag on those items.
4. **No boilerplate "AI note:" lines** on report-backed findings, in popups, in Details, or in sidebar group cards. Sidebar group previews must show a short summary in the report's wording, never an AI check or an AI provenance note.
5. Slice titles name the finding, the plane, **and the sequence** (for example "Sagittal STIR", "Axial T2", "Post-Contrast Sagittal T1 Fat-Sat").
6. Any date shown in a popup or footer must match the study date in the image file headers (or follow the chosen date policy). Remove stray dates from other sources, such as export or key-image dates.
7. Do not put field-of-view comments in finding text.

## Step 7 — Context-aware viewer presets and fail-closed validation

1. Keep the raw grayscale image available side by side as the reference at all times.
2. Use series-aware color presets when the viewer supports them:
   - T1 and T2 spine and disc views: **Spine Detail** (soft blue-amber), with **Warm Sepia** as the fallback.
   - STIR, post-contrast, fat-saturated, and fluid or cyst views: **Ember Glow** ("Fluid / Cyst").
   - Surveys and scouts: **Warm Sepia**.
   - If you add presets to `manifest.json`, follow the optional `viewer_presets` format in `schema-v2.md` section 7.
3. If the bundle will be opened in the viewer, do a live check: open every study tab, series, and annotated slice; click every circle and read its popup; check the sidebar group cards; drag popups to all four edges and make sure the popup body never leaves the screen; and switch to long series to confirm annotated slices load and circles respond.
4. Run `validate --strict --phi-source <image folder>`. It must exit 0. Any non-zero exit blocks handoff.
5. Do a final zero-PII scan of every output file and QA note for names, IDs, birth dates, addresses, facility names, and clinician names.

## Step 8 — Deliver the summary

Give me:
1. Counts: report items, findings circled, total circles, and circles verified.
2. A neutral **Plain-English + Clinical** breakdown of every report finding, grouped by study, with Clinical wording faithful to the report and Plain-English wording beside it.
3. Any Findings-vs-Impression discrepancies, quoted by section.
4. Any follow-up context you added, and where it came from.
5. Any findings that were not visualized, unanchored labels, or items you could not locate.
6. Questions I may want to ask my doctor about discrepancies or unclear wording. Phrase them as questions, not conclusions.
7. The validation result and confirmation that the zero-PII scan was clean.

End with: "This is a visual aid for reviewing my own records, not a diagnosis."
