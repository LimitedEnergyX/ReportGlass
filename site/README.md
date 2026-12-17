# ReportGlass website

Static marketing site for ReportGlass. It is plain HTML, CSS, and a little JavaScript. There is no framework and no build step. The pages do not load external fonts, analytics, or trackers.

The product is pre-release and in development. This draft is not deployed.

## Preview locally

From the repository root:

```bash
python3 -m http.server -d site
```

Then open <http://127.0.0.1:8000/>.

Links and styles use root-relative paths, so use that server. Opening an HTML file directly from disk will not load the stylesheet.

## Pages

| File | Page |
| --- | --- |
| `index.html` | Home: what it is, benefits, side-by-side view, how it works, privacy, roadmap, questions, and a call to action |
| `features.html` | Import, display, measurement, exports, report annotation, and what is out of scope |
| `privacy.html` | How no-upload works, in plain words |
| `roadmap.html` | Phase 1 (in development) and Phase 2 (planned, not shipped) |
| `get-started.html` | Download coming soon, and source code coming soon on GitHub |
| `about.html` | Builder, MIT license, and contributors |
| `404.html` | Missing page |

Also `sitemap.xml` and `robots.txt`.

The required disclaimer is in the footer of every page and in a banner near the top of the home page.

## Screenshots

`assets/screenshots/` holds gray placeholders that say “Screenshot coming”. They are not product images and they are not patient data. See `assets/screenshots/README.md` for the shot each file needs. Real screenshots will come later from an anonymized demo study.

## Netlify

`netlify.toml` in this folder sets the publish directory to `site` and adds security headers, including a Content-Security-Policy with no third-party origins.

Netlify reads `netlify.toml` from the site’s base directory, and the publish path is relative to that base.

- If the base directory is the repository root, which is the usual setting, move or copy this file to the repository root before a deploy and keep `publish = "site"`.
- If the base directory is `site`, change `publish` to `.` before a deploy. Otherwise Netlify looks for a `site/site` folder.

Do not deploy this draft. Hosting is planned for reportglass.com, and that step is separate from this pull request.
