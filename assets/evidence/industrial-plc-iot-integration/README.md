# Industrial PLC-to-IoT Integration evidence

Engineering project status: **Completed**. Supporting portfolio documentation: **In progress**.

Destination for every entry: `assets/evidence/industrial-plc-iot-integration/` (relative to the repository root). All 18 IDs remain in one canonical HTML inventory. Ten artifacts are collected: 8 approved for public presentation and 2 excluded (E04/E07). Eight missing artifacts use compact collection status. Approved contextual cards and gallery entries share the same canonical inventory. A local file is not approved public evidence merely because it exists in this directory. D26 authorizes the eight explicit approved asset paths below; other source files remain unavailable through the interface.

## Evidence preparation checklist

The lowercase ID-prefixed convention below is recommended. Formats are preferences, not mandatory conversions. Keep suitable existing extensions, especially the actual payload format. Availability is a local file inventory, not verification of authenticity, technical results, privacy, or publication approval.

| ID | Evidence title | Expected content | Recommended filename | Preferred format; accepted alternatives | Case-study section | Engineering capability | Current availability |
|---|---|---|---|---|---|---|---|
| E01 | Flow sensor product reference | Reference image of the Modbus flow sensor used; not an installation photograph. | `e01-modbus-sensor.jpg` | JPEG; PNG, WebP | `#architecture` | Sensor selection and identification. | Collected; approved original reference under D26 |
| E02 | WAGO PLC product reference | Commercial product reference for the actual WAGO Compact Controller 100, 751-9301; not a project hardware photograph. | `e02-plc-hardware.jpg` | JPEG; PNG, WebP | `#architecture` | Controller selection and integration context. | Collected; approved original reference under D26 |
| E03 | General wiring reference | General technical illustration; not actual project wiring or configuration. | `e03-system-wiring.jpg` | JPEG; PNG, WebP | `#architecture` | Interpretation of wiring concepts. | Collected; approved public derivative only under D26 |
| E04 | Transmitter project technical document | Actual project technical document for the transmitter family; excluded from public presentation. | `e04-sensor-datasheet.pdf` | PDF; accessible HTML, Markdown or text with supporting images | `#register-mapping` | Technical document interpretation. | Collected; excluded from public presentation |
| E05 | ModScan software reference | Reference interface image, not a project communication test record. | `e05-modscan-reading.png` | PNG; lossless WebP, readable JPEG | `#modbus-testing` | Communication tool interpretation. | Collected; approved original reference under D26 |
| E06 | Modbus Poll software reference | A software reference illustrating Modbus Poll; not proof of project test results. | `e06-modpoll-reading.png` | PNG; lossless WebP, readable JPEG | `#modbus-testing` | Communication tool interpretation. | Collected; approved original reference under D26 |
| E07 | Flow-meter project technical document | Actual project technical document for the flow-meter family; not verified PLC configuration. | `e07-register-mapping.pdf` | PDF; accessible HTML, Markdown or text with supporting images | `#register-mapping` | Register interpretation and mapping preparation. | Collected; excluded from public presentation |
| E08 | PLC configuration or programming screenshot | A redacted view of acquisition, register interpretation, or data preparation. | `e08-plc-configuration.png` | PNG; lossless WebP, readable JPEG | `#plc-integration` | PLC integration and data processing. | Not collected; compact documentation status |
| E09 | PLC online monitoring screenshot | An online monitoring view of acquired readings within the PLC. | `e09-plc-monitoring.png` | PNG; lossless WebP, readable JPEG | `#plc-integration` | Inspection of acquired sensor values. | Not collected; compact documentation status |
| E10 | Broker communication screenshot | Actual project MQTT broker screenshot; original withheld, sanitized derivative approved. | `e10-broker-communication.png` | PNG; lossless WebP, readable JPEG | `#broker-integration` | Broker-based application integration. | Collected; approved public derivative only under D26 |
| E11 | Published data payload example | Actual project JSON payload; original withheld, sanitized derivative approved. | `e11-broker-payload.json` | Original JSON if applicable; original text, CSV or documented native payload format | `#broker-integration` | Data preparation for subscribing applications. | Collected; approved public derivative only under D26 |
| E12 | Real-time dashboard screenshot | Actual project dashboard screenshot; publication pending, with privacy review required. | `e12-realtime-dashboard.png` | PNG; lossless WebP, readable JPEG | `#dashboard` | Real-time dashboard integration. | Collected; approved public derivative only under D26 |
| E13 | Backend data subscriber implementation | Sanitized code excerpts showing broker-data reception and preparation for storage. | `e13-backend-subscriber.pdf` | PDF; sanitized source code, text or Markdown (preserve original code language) | `#database-analytics` | Backend subscription and processing. | Not collected; compact documentation status |
| E14 | Database structure | A sanitized schema showing how historical readings are organized. | `e14-database-schema.png` | PNG; lossless WebP, PDF, SQL/schema text or Markdown | `#database-analytics` | Database integration and data organization. | Not collected; compact documentation status |
| E15 | Historical database records | Redacted actual records demonstrating stored sensor readings. | `e15-historical-records.png` | PNG; lossless WebP, readable JPEG | `#database-analytics` | Historical data storage. | Not collected; compact documentation status |
| E16 | Historical analytics and trend visualization | An actual historical-data visualization with context and interpretation. | `e16-historical-analytics.png` | PNG; lossless WebP, readable JPEG | `#database-analytics` | Historical analysis and engineering interpretation. | Not collected; compact documentation status |
| E17 | End-to-end system verification report | An actual report of verification steps, observations, and limitations across the data path. | `e17-system-verification.pdf` | PDF; accessible HTML, Markdown or text with supporting images | `#outcome` | End-to-end system verification. | Not collected; compact documentation status |
| E18 | Engineering troubleshooting and validation records | Actual issue records describing symptoms, diagnostics, corrections, and verification observations. | `e18-troubleshooting-records.pdf` | PDF; accessible HTML, Markdown or text with supporting images | `#outcome` | Systematic troubleshooting and validation. | Not collected; compact documentation status |

The original E03 file `e03-system-wiring.jpeg` is preserved unchanged and is not presented; only the approved original-reference PNG in `public/` is used. E08, E09 and E13-E18 have not been supplied. E01-E07 and E10-E12 are collected. Public presentation is limited to the eight assets approved under D24-D26; E04/E07 remain excluded.

## Image and document quality (applies to every entry)

- Keep original photographs at their native resolution; prefer roughly 1600-2400 pixels on the long edge when the original supports it. Do not upscale low-resolution evidence or invent detail. Keep an unmodified original privately where required.
- Capture screenshots at native resolution, preferably 1280 pixels or wider where available; use PNG or lossless WebP for register values, code, wiring labels and small text. Existing smaller files need a readability review, not automatic enlargement.
- Preserve aspect ratios. Provide full-size access and appropriately sized previews only after approval. Check technical labels at desktop and mobile sizes; offer a text explanation for dense content.
- PDFs should open correctly, have upright readable pages and selectable text where available. Preserve actual document content; never create empty reports. Source excerpts and payloads must remain faithful to their original formats and units.

## Privacy and confidentiality (review every entry before publication)

Inspect photographs, screens, PDF layers/metadata, payload fields and source code. Remove or redact credentials, tokens, account/customer identifiers, personal data, private network addresses, hostnames, device identifiers where confidential, proprietary code, customer/site details and confidential labels. Review background screens, faces, badges and location/EXIF metadata in photographs. Check datasheet redistribution rights. Confirm permission for employer/customer artifacts. Keep sensitive originals outside the public repository; hiding a website link does not prevent direct file or Git access. Check tracking and history separately. Do not change supplied files merely to mark this checklist complete.

## Classification and conditional publication

The owner confirmed the mixed collection: E01/E02 are product references for the sensor and WAGO 751-9301 used; E03 is a general technical reference, not actual wiring; E05/E06 are software references. E06 shows Modbus Poll, not Modpoll. Keep its original filename unchanged. E04/E07 are actual project technical documents; E10-E12 are actual project evidence.

D24-D26 approve eight artifacts for presentation; E04/E07 are explicitly excluded. Originals stay unchanged under the approved preservation decision. The inventory is presentation control, not access protection: the original files have existing direct public and historical exposure. The owner approved presentation of the eight specified artifacts, including retention of the PLC image watermark and attribution. Approval does not establish third-party rights or resolve existing direct-file exposure. Do not modify, move, redact or remove originals under this implementation.

## Inventory maintenance

`projects/industrial-plc-iot-integration.html` contains the canonical `[data-evidence-record]` entries. Each record has its stable ID, classification, contextual section, collection state, publication state and separate register-reference publication state. Keep source English and BM dictionary keys aligned. Contextual views are derived from the canonical gallery records, not additional artifacts.

- Collection states: `collected` or `missing`. When collecting a missing entry, supply its title, classification and publication label markup as on the collected gallery cards; validate the transition before enabling media. Do not merely change the state attribute on an incomplete row.
- Publication states: `pending`, `cleared` or `excluded`. Missing artifacts stay `pending`; E04/E07 stay `excluded`. Excluded records remain collected and have no asset/format configuration or reference clearance.
- Classification values: `product-reference`, `general-technical-reference`, `project-document`, `software-reference`, `project-evidence`.
- Pending and excluded records must contain no asset paths, previews, source payloads or document-derived values, including hidden attributes/templates.
- Do not infer or construct URLs from IDs or filenames.
- Counts are calculated from unique records. Keep static English fallback values consistent: 10/18 collected, 8/18 missing, 55.6% collection, 8/10 approved and 2/10 excluded. Collection progress is not engineering completion.

## Enabling an artifact after separate approval

1. Obtain explicit artifact-specific publication clearance covering privacy, rights, caption and approved asset. Presence in Git is not clearance.
2. Only then change that record to `data-publication="cleared"`, add its explicit root-relative `data-asset` URL and matching `data-format` (`png`, `jpg`, `jpeg`, `webp`, `pdf` or `json`). Keep the approved native open/download fallback links in its source HTML for no-JavaScript use. Do not add source links while pending.
3. Review actual source content again before clearance. Do not create sensitive derivatives or modify originals without separate approval.
4. E04/E07 and their document-derived register values are excluded under D25/D26; do not enable them without new explicit authorization. Publication of a document would not automatically approve extracted values. `data-reference-publication="cleared"` requires separate approval for document-derived reference content; retain device-family separation, page references, uncertainties and conflicts.
5. Use `[data-register-choice]` buttons and matching `[data-register-detail]` panels only for cleared reference content. Include measurement, addressing convention, function/count, representation, byte/word order, scaling/unit, source/page and verification status. Preserve a readable source fallback. The actual PLC configuration table stays empty until separately verified.
6. Run all tests, network-request checks, local references, bilingual/browser checks and integrity comparisons before separately authorized publication. Invalid configurations fail closed; no replacement artifacts are selected.

## Confirmed facts and remaining gaps

Direct OT responsibilities and IT support, MQTT/JSON, WAGO controller, operational deployment and completed handover are owner-confirmed. This does not independently document measured results. Sensor model, actual register configuration, serial settings, broker product/security and database technology remain unspecified.

E04 is the transmitter family; E07 is the flow-meter family. E04 contains an editorial address correction. E07 K-value and SV1 examples conflict with table decimal scaling. Do not silently resolve these discrepancies or infer undocumented signedness, ordering or units. Excluded source values are not copied into public UI/code/test fixtures. The general mapping workflow and unpopulated actual-PLC table remain available.

E08/E09 and E13-E18 remain uncollected. Public reference captions must not imply project photographs or test results. All original filenames and document contents are preserved.

## D24-D26 approved presentation mapping

| ID | Explicit asset relative to this evidence directory | Presentation |
|---|---|---|
| E01 | `e01-modbus-sensor.jpg` | Architecture; unchanged product reference |
| E02 | `e02-plc-hardware.jpg` | Architecture; unchanged product reference with original watermark/attribution |
| E03 | `public/e03-rs485-modbus-rtu-reference.png` | Architecture; original general RS-485 reference diagram, not project wiring |
| E05 | `e05-modscan-reading.png` | Modbus testing; unchanged software reference, not project test results |
| E06 | `e06-modpoll-reading.png` | Modbus testing; unchanged Modbus Poll reference (original filename retained) |
| E10 | `public/e10-mqtt-broker-sanitized.png` | Broker integration; sanitized project screenshot |
| E11 | `public/e11-broker-payload-sanitized.json` | Broker integration; sanitized structure, readings null, identifiers/control fields removed |
| E12 | `public/e12-dashboard-sanitized.png` | Dashboard; sanitized project screenshot |

Do not use the superseded E03 wiring image or original E10/E11/E12 in any preview, link or download. The public folder contains only the four approved derivatives; no private preparation manifest or SVG master belongs there. Derivatives are representations of existing IDs, not additional collected artifacts. The existing viewer supports their PNG/JSON formats. Native open/download links provide the English fallback without JavaScript; interactive contextual media and the gallery reuse the same inventory.

E04/E07 records are retained hidden for inventory accounting, without public cards, media actions or source-derived values. This presentation exclusion does not remove originals from direct URLs, repository history or deployment. F01/F08 remediation is outside this integration scope.

## D27 public presentation and internal tracking

The visible heading is Project Gallery / Galeri Projek. Public cards and viewer titles use descriptive names, classifications and approved captions, without tracking-ID prefixes or approval labels. The original `data-evidence-id`, collection/publication/reference states, eighteen unique records, calculated counts and validation rules remain unchanged.

`#documentation-status`, missing collection notices, evidence-ID badges, clearance labels and the unpopulated actual-PLC table are hidden in all language variants and the English no-JavaScript fallback. They remain inspectable in source; this is presentation cleanup, not access protection. Keep excluded E04/E07 and superseded originals unlinked. Never remove validation hooks simply to change public labels.

The complete responsibility lists now appear in the overview, with concise direct OT and IT-support summaries. Overall outcomes remain distinct from personal ownership. The three educational Modbus variants remain interactive inside an expandable reference and do not confirm project communication settings. All eleven case-study anchors remain valid.

## R16-R21 original project presentation

The owner confirmed permission to publish the complete unmodified E10, E11 and E12 originals, including network, identifier, operational and other visible project information. These original paths now supply the contextual cards and Project Gallery. E11 is also immediately readable in the Broker section, with safe formatting and copy/manual-copy fallback. The prepared public derivatives are retained unchanged but are no longer selected for E10-E12. E03 continues to use the approved public RS-485 reference; E04/E07 remain excluded. This supersedes the earlier sanitized-only presentation instructions, without changing or removing original artifacts.
