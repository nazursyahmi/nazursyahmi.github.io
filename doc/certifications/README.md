# Portfolio certificate library

The homepage contains one authoritative structured HTML inventory of 20 unique credentials. Three featured cards are derived by `assets/js/certificates.js` before language initialization. The English categorized collection and native links remain usable without JavaScript.

## Categories

| Category | IDs | Count |
|---|---|---:|
| Electronics & Hardware Design | C01, C11, C12, C13, C19 | 5 |
| Embedded Systems & IoT | C02, C04, C05, C06, C07 | 5 |
| Industrial Automation & Communication | C03, C08, C09, C10 | 4 |
| Software, Dashboard & UI Development | C14, C15, C16, C17 | 4 |
| Product Reliability & Professional Development | C18, C20 | 2 |

IDs are portfolio identifiers, not issuer certificate numbers. Original titles and issuer names remain untranslated; supporting copy uses English HTML and the BM dictionary. Keep examination, competence, completion, preparation, and attendance classifications distinct. EasyEDA states an examination pass. Electronics Reliability is attendance/professional development. The SOLIDWORKS document is a Udemy CSWA preparation course, not evidence of passing the examination.

Date labels preserve exam, completion, training, event, or document meaning. Unknown dates are Not Verified; never infer issue dates from file timestamps.

## Public assets and unresolved privacy

Certificate previews are maintained under `assets/evidence/certifications/`; downloadable documents remain under `doc/certifications/`. See the root README for the historical folder migration mapping. Moving a preview does not change its publication clearance or protect direct file access.

- `public/easyeda-professional.jpg` removes the customer ID through opaque redaction and has no inherited EXIF metadata. Its preview, `assets/evidence/certifications/easyeda.webp`, comes exclusively from that sanitized image. Public filenames contain no customer identifier.
- `public/smart-factory-upright.pdf` is a lossless incremental page-rotation derivative retaining all original PDF bytes and embedded content. The upright preview preserves substantive certificate content.
- The unchanged EasyEDA original is preserved in a private archive outside the repository; SHA-256, file size, and image readability were verified before removing the website repository copy. An exact-path ignore rule prevents accidental reintroduction of that filename. Repository removal and deployed website withdrawal are separate: verify the published revision and original URL after each release rather than assuming deployment has removed access. Public Git history retains the original, including commit `94292635a2f5ccbcb8eea9e4fc5c0d1f6d33225c`; repository removal does not remediate that history. Only sanitized assets may be linked or deployed. This documentation does not assert publication or complete privacy remediation.
- The original AI webinar and Design a Web PDFs contain a national ID according to the previous privacy review. Their originals remain excluded by the existing `.gitignore`; UI links use only redacted copies under `public/`. Ignored files can still be included by deployment processes that copy a working directory: inspect deployment inputs before release.
- Hiding a record does not prevent direct file access. Private storage and withdrawal are separate approved operations. Do not rewrite Git history without explicit authorization.

## Change featured certificates

Edit `data-featured-order` on the source `<li data-certificate-id="...">` in `index.html`. Assign exactly one visible record to each of `1`, `2`, and `3`; remove the attribute from outgoing selections. Current order: C19, C01, C03.

A featured record needs `data-preview`, `data-preview-width`, and `data-preview-height` on its view link. C02 retains its existing preview for future selection. Add an approved preview before featuring another record. Invalid configuration produces a diagnostic with no substitute selection; the complete collection remains accessible.

## Add or maintain a certificate

1. Review actual content and privacy before adding a public asset. Preserve originals and use approved sanitized derivatives when needed.
2. Add one source record with a new stable ID inside its primary category. Do not register featured copies or alternate file formats as separate credentials.
3. Supply original title, issuer, type, capability, verified date/type where available, display order, and matching public view/download links. PDF, JPG, JPEG, and PNG are supported case-insensitively. PNG is available for future credentials; no fabricated PNG certificate is included.
4. Add BM supporting copy and format-aware accessible labels in `assets/js/i18n.js`. Reuse generic action/type keys. Keep original titles, issuers, IDs, and documents unchanged.
5. To change category, move the record. To reorder, change `data-display-order` and align HTML order for the English fallback.
6. To hide a record, add native `hidden` and remove its featured assignment. This affects presentation/counting, not file access.
7. To replace an asset, update both action paths and any preview reference. File extension and declared format must agree.
8. Update fallback total/category numbers, count-dependent introductory wording in both languages, and this inventory. JavaScript recalculates counts but rejects stale fallback numbers.
9. Update release-specific expected IDs/counts in `tests/certificates.test.cjs` after an approved inventory change; keep general validation rules.

## Validation

Run `node --test tests/*.test.cjs`, JavaScript syntax checks, and `git diff --check`. Tests cover unique records, approved selection/counts, invalid configuration, formats, references, matching actions, and translation keys. Review both languages, keyboard navigation, native viewing/downloading, and 375px/768px/1280px layouts before release. Report unavailable checks as Not Verified.

No framework, dependency installation, build step, directory discovery, or custom document viewer is required.

## D27 public presentation

Stable C-IDs remain in inventory attributes; the visible ID spans are hidden. Unverified date rows retain `data-cert-date`, their unknown-date translation key and `data-date-verification="unverified"`, but are hidden from public presentation. Show a date only when verified; do not replace unknown dates with estimates. Keep all twenty credentials, classifications, category counts, featured order and view/download paths unchanged. Hidden metadata remains inspectable and is not private.
