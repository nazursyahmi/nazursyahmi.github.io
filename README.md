# Engineering portfolio

Static portfolio for Ts Muhammad Nazur Syahmi at https://nazursyahmi.github.io.

## Structure

- `index.html`: professional identity, selected projects, CV-backed experience, capabilities/tools, credentials, and recruitment contact.
- `projects.html` and `projects/`: project listing, two engineering case studies, and a retained retirement notice.
- `contact.html`: editable WhatsApp and email recruitment templates; no backend.
- `notes.html`: completed note and inert `<template>` elements preserving unfinished drafts.
- `assets/css/site.css` and `assets/js/site.js`: shared styling and navigation/reveal behavior.
- `doc/`: public résumé and certificate documents. See `doc/certifications/README.md` for privacy rules.
- `sitemap.xml`, `robots.txt`, and `404.html`: search discovery and missing-page recovery.

## Local preview

No build or package installation is needed. With Python already installed, run `python -m http.server 8000` from this directory and open `http://localhost:8000/`.

The site uses Bootstrap 5.3.3 CSS, Bootstrap Icons pinned to 1.11.3, and Google Fonts. Internet access is needed for those external resources. No Bootstrap JavaScript bundle is required.

## Maintenance and validation

- Keep titles, descriptions, canonical/social metadata, and `sitemap.xml` aligned with public URLs.
- Keep contact templates consistent with `contact.html`. Links open a draft; visitors send messages themselves.
- Preserve original project images. Lossless WebP copies are served where smaller; do not downsample engineering diagrams without checking readability.
- Decorative motion previews use a static first frame; the original GIF remains available in the repository.
- Run `node --check assets/js/site.js` and `git diff --check`.
- Verify internal paths and fragments, keyboard navigation, and layouts at 375px, 768px, and 1280px.
- Inspect public documents and screenshots for private details before publication. `.gitignore` does not remove files from earlier history.

## Industrial integration evidence

`projects/industrial-plc-iot-integration.html` documents the completed industrial integration. Supporting portfolio documentation remains pending. The canonical 18-ID evidence inventory, contextual metadata views, gallery and compact documentation status follow the maintenance guide in `assets/evidence/industrial-plc-iot-integration/README.md`. Under D24-D26, eight artifacts are approved for presentation: four unchanged product/software references, the approved RS-485 reference derivative and three original project artifacts (E10-E12), following explicit owner/employer publication permission. E04/E07 remain collected but excluded; eight other IDs remain uncollected. Only approved assets are loaded by the interface. Conditional presentation does not protect existing direct URLs or historical Git exposure.

`projects/smart-rice-machine.html` remains a bilingual retirement notice for existing links. It has `noindex,follow`, a self-referencing canonical URL, and no sitemap entry. It links to the separate industrial integration project without automatically redirecting.

## Languages

All eight HTML pages offer an EN / BM switch. English is the default; `portfolio.language` in browser local storage remembers `en` or `ms`. If storage is blocked, switching works for the current page. Without JavaScript, the complete English page remains usable and the language controls stay hidden.

`assets/js/i18n.js` contains the Bahasa Melayu dictionary and updates existing text nodes through explicit `data-i18n-text` keys. Keys correspond to the element's nonempty direct text nodes in order; `-` leaves a node unchanged. Attribute keys use `data-i18n-aria-label` or `data-i18n-alt`. Preserve the original English text in HTML and add or update dictionary entries whenever copy changes. Do not translate certificate titles, personal names, device identifiers, code, or original documents.

Contact draft templates follow the selected language; recipients and the original English URLs remain unchanged. Page URLs, source metadata, canonical links, and social previews remain English; this implementation does not provide separately indexed BM pages.

Run `node --test tests/*.test.cjs` for language behavior, eight-page integration, and industrial case-study acceptance checks. Also visually review both languages on mobile and desktop, especially longer Malay labels, before publishing.

## GitHub Pages publishing

This is the root user site, using real `.html` paths without client-side routing. The custom 404 uses root-relative links so recovery works for nested missing URLs. No build system or routing rewrite is required.

Repository Pages settings, deployment source, published revision, and live HTTP status must be checked in GitHub before release; they are not established by the local source. Deployment settings have not been changed. Commit, push, and deployment each require separate user authorization.

## Asset folder convention

- `assets/images/`: general website visual assets.
- `assets/evidence/smart-iot-datalogger/`: Smart IoT Datalogger supporting images, including preserved PNG originals and WebP copies.
- `assets/evidence/industrial-plc-iot-integration/`: industrial integration supporting artifacts; publication approval remains separate.
- `assets/evidence/certifications/`: professional qualification supporting images and previews.
- `doc/`: downloadable documents; document paths are unchanged.
- `assets/css/`: website styling.
- `assets/js/`: website functionality.

Historical migration mapping (filenames and contents preserved):

| Previous folder | Current folder |
|---|---|
| `assets/images/smart-iot-datalogger/` | `assets/evidence/smart-iot-datalogger/` |
| `assets/images/certifications/` | `assets/evidence/certifications/` |

These previous paths document the migration, not active asset locations. Existing external links to old asset URLs may stop working after publication; no duplicate assets or compatibility redirects are provided. Moving folders provides no privacy protection and does not resolve direct-access or historical Git exposure.

## D27 hiring-focused presentation

The homepage follows identity, projects, professional experience, capabilities/tools, credentials and contact. Employment summaries use the linked CV's role titles and responsibilities; no exact experience duration or assumption of current employment is added. Legacy section IDs remain as anchors after consolidation. Notes is linked from secondary footers.

The industrial case study retains its eleven section anchors, eight approved artifacts, canonical eighteen-record inventory and publication gates. Collection statistics, pending lists, IDs and clearance labels remain internal presentation metadata. Hiding them does not restrict source, direct-file or historical access; F01/F08 remain separate deferred work. The educational Modbus reference is a native disclosure; the general mapping workflow remains visible. All original assets and the CV are preserved.
