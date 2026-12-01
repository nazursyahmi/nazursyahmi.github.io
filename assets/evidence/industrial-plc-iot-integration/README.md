# Industrial PLC-to-IoT Integration evidence

Engineering project status: **Completed**. Supporting portfolio documentation: **In progress**.

Destination for every entry: `assets/evidence/industrial-plc-iot-integration/` (relative to the repository root). All 18 IDs remain in one canonical HTML inventory. Ten collected artifacts have metadata-only gallery cards; eight missing artifacts use compact collection status. A local file is not approved public evidence merely because it exists in this directory. No evidence links are enabled by this guide.

## Evidence preparation checklist

The lowercase ID-prefixed convention below is recommended. Formats are preferences, not mandatory conversions. Keep suitable existing extensions, especially the actual payload format. Availability is a local file inventory, not verification of authenticity, technical results, privacy, or publication approval.

| ID | Evidence title | Expected content | Recommended filename | Preferred format; accepted alternatives | Case-study section | Engineering capability | Current availability |
|---|---|---|---|---|---|---|---|
| E01 | Flow sensor product reference | Reference image of the Modbus flow sensor used; not an installation photograph. | `e01-modbus-sensor.jpg` | JPEG; PNG, WebP | `#architecture` | Sensor selection and identification. | Collected; publication pending: `e01-modbus-sensor.jpg` |
| E02 | WAGO PLC product reference | Commercial product reference for the actual WAGO Compact Controller 100, 751-9301; not a project hardware photograph. | `e02-plc-hardware.jpg` | JPEG; PNG, WebP | `#architecture` | Controller selection and integration context. | Collected; publication pending: `e02-plc-hardware.jpg` |
| E03 | General wiring reference | General technical illustration; not actual project wiring or configuration. | `e03-system-wiring.jpg` | JPEG; PNG, WebP | `#architecture` | Interpretation of wiring concepts. | Collected; publication pending: `e03-system-wiring.jpeg` |
| E04 | Transmitter project technical document | Actual project technical document for the transmitter family; publication pending. | `e04-sensor-datasheet.pdf` | PDF; accessible HTML, Markdown or text with supporting images | `#register-mapping` | Technical document interpretation. | Collected; publication pending: `e04-sensor-datasheet.pdf` |
| E05 | ModScan software reference | Reference interface image, not a project communication test record. | `e05-modscan-reading.png` | PNG; lossless WebP, readable JPEG | `#modbus-testing` | Communication tool interpretation. | Collected; publication pending: `e05-modscan-reading.png` |
| E06 | Modbus Poll software reference | A software reference illustrating Modbus Poll; not proof of project test results. | `e06-modpoll-reading.png` | PNG; lossless WebP, readable JPEG | `#modbus-testing` | Communication tool interpretation. | Collected; publication pending: `e06-modpoll-reading.png` |
| E07 | Flow-meter project technical document | Actual project technical document for the flow-meter family; not verified PLC configuration. | `e07-register-mapping.pdf` | PDF; accessible HTML, Markdown or text with supporting images | `#register-mapping` | Register interpretation and mapping preparation. | Collected; publication pending: `e07-register-mapping.pdf` |
| E08 | PLC configuration or programming screenshot | A redacted view of acquisition, register interpretation, or data preparation. | `e08-plc-configuration.png` | PNG; lossless WebP, readable JPEG | `#plc-integration` | PLC integration and data processing. | Not collected; compact documentation status |
| E09 | PLC online monitoring screenshot | An online monitoring view of acquired readings within the PLC. | `e09-plc-monitoring.png` | PNG; lossless WebP, readable JPEG | `#plc-integration` | Inspection of acquired sensor values. | Not collected; compact documentation status |
| E10 | Broker communication screenshot | Actual project MQTT broker screenshot; publication pending, with privacy review required. | `e10-broker-communication.png` | PNG; lossless WebP, readable JPEG | `#broker-integration` | Broker-based application integration. | Collected; publication pending: `e10-broker-communication.png` |
| E11 | Published data payload example | Actual project JSON payload; publication pending, with identifiers and operational information requiring review. | `e11-broker-payload.json` | Original JSON if applicable; original text, CSV or documented native payload format | `#broker-integration` | Data preparation for subscribing applications. | Collected; publication pending: `e11-broker-payload.json` |
| E12 | Real-time dashboard screenshot | Actual project dashboard screenshot; publication pending, with privacy review required. | `e12-realtime-dashboard.png` | PNG; lossless WebP, readable JPEG | `#dashboard` | Real-time dashboard integration. | Collected; publication pending: `e12-realtime-dashboard.png` |
| E13 | Backend data subscriber implementation | Sanitized code excerpts showing broker-data reception and preparation for storage. | `e13-backend-subscriber.pdf` | PDF; sanitized source code, text or Markdown (preserve original code language) | `#database-analytics` | Backend subscription and processing. | Not collected; compact documentation status |
| E14 | Database structure | A sanitized schema showing how historical readings are organized. | `e14-database-schema.png` | PNG; lossless WebP, PDF, SQL/schema text or Markdown | `#database-analytics` | Database integration and data organization. | Not collected; compact documentation status |
| E15 | Historical database records | Redacted actual records demonstrating stored sensor readings. | `e15-historical-records.png` | PNG; lossless WebP, readable JPEG | `#database-analytics` | Historical data storage. | Not collected; compact documentation status |
| E16 | Historical analytics and trend visualization | An actual historical-data visualization with context and interpretation. | `e16-historical-analytics.png` | PNG; lossless WebP, readable JPEG | `#database-analytics` | Historical analysis and engineering interpretation. | Not collected; compact documentation status |
| E17 | End-to-end system verification report | An actual report of verification steps, observations, and limitations across the data path. | `e17-system-verification.pdf` | PDF; accessible HTML, Markdown or text with supporting images | `#outcome` | End-to-end system verification. | Not collected; compact documentation status |
| E18 | Engineering troubleshooting and validation records | Actual issue records describing symptoms, diagnostics, corrections, and verification observations. | `e18-troubleshooting-records.pdf` | PDF; accessible HTML, Markdown or text with supporting images | `#outcome` | Systematic troubleshooting and validation. | Not collected; compact documentation status |

E03 currently uses `e03-system-wiring.jpeg`; this accepted JPEG extension needs no conversion or rename. E08, E09 and E13-E18 have not been supplied. E01-E07 and E10-E12 are present locally but remain unreviewed and unapproved for publication.

## Image and document quality (applies to every entry)

- Keep original photographs at their native resolution; prefer roughly 1600-2400 pixels on the long edge when the original supports it. Do not upscale low-resolution evidence or invent detail. Keep an unmodified original privately where required.
- Capture screenshots at native resolution, preferably 1280 pixels or wider where available; use PNG or lossless WebP for register values, code, wiring labels and small text. Existing smaller files need a readability review, not automatic enlargement.
- Preserve aspect ratios. Provide full-size access and appropriately sized previews only after approval. Check technical labels at desktop and mobile sizes; offer a text explanation for dense content.
- PDFs should open correctly, have upright readable pages and selectable text where available. Preserve actual document content; never create empty reports. Source excerpts and payloads must remain faithful to their original formats and units.

## Privacy and confidentiality (review every entry before publication)

Inspect photographs, screens, PDF layers/metadata, payload fields and source code. Remove or redact credentials, tokens, account/customer identifiers, personal data, private network addresses, hostnames, device identifiers where confidential, proprietary code, customer/site details and confidential labels. Review background screens, faces, badges and location/EXIF metadata in photographs. Check datasheet redistribution rights. Confirm permission for employer/customer artifacts. Keep sensitive originals outside the public repository; hiding a website link does not prevent direct file or Git access. Check tracking and history separately. Do not change supplied files merely to mark this checklist complete.

## Classification and conditional publication

The owner confirmed the mixed collection: E01/E02 are product references for the sensor and WAGO 751-9301 used; E03 is a general technical reference, not actual wiring; E05/E06 are software references. E06 shows Modbus Poll, not Modpoll. Keep its original filename unchanged. E04/E07 are actual project technical documents; E10-E12 are actual project evidence.

All ten collected artifacts initially remain publication-pending. Originals stay unchanged under the approved preservation decision. The inventory is presentation control, not access protection: the original files have existing direct public and historical exposure. Copyright and redistribution clearance remain unresolved, including the commercial PLC reference image. Do not modify, move, redact or remove originals under this implementation.

## Inventory maintenance

`projects/industrial-plc-iot-integration.html` contains the canonical `[data-evidence-record]` entries. Each record has its stable ID, classification, contextual section, collection state, publication state and separate register-reference publication state. Keep source English and BM dictionary keys aligned. Contextual views are derived from the canonical gallery records, not additional artifacts.

- Collection states: `collected` or `missing`. When collecting a missing entry, supply its title, classification and publication label markup as on the collected gallery cards; validate the transition before enabling media. Do not merely change the state attribute on an incomplete row.
- Publication states: `pending` or `cleared`; use `pending` initially for every entry.
- Classification values: `product-reference`, `general-technical-reference`, `project-document`, `software-reference`, `project-evidence`.
- Pending records must contain no asset paths, previews, source payloads or document-derived values, including hidden attributes/templates.
- Do not infer or construct URLs from IDs or filenames.
- Counts are calculated from unique records. Keep static English fallback values consistent: 10/18 collected, 8/18 missing, 55.6% collection, 0/10 publication-cleared initially. Collection progress is not engineering completion.

## Enabling an artifact after separate approval

1. Obtain explicit artifact-specific publication clearance covering privacy, rights, caption and approved asset. Presence in Git is not clearance.
2. Only then change that record to `data-publication="cleared"`, add its explicit root-relative `data-asset` URL and matching `data-format` (`png`, `jpg`, `jpeg`, `webp`, `pdf` or `json`). Keep the approved native open/download fallback links in its source HTML for no-JavaScript use. Do not add source links while pending.
3. Review actual source content again before clearance. Do not create sensitive derivatives or modify originals without separate approval.
4. Publication of E04/E07 does not automatically approve extracted values. `data-reference-publication="cleared"` requires separate approval for document-derived reference content; retain device-family separation, page references, uncertainties and conflicts.
5. Use `[data-register-choice]` buttons and matching `[data-register-detail]` panels only for cleared reference content. Include measurement, addressing convention, function/count, representation, byte/word order, scaling/unit, source/page and verification status. Preserve a readable source fallback. The actual PLC configuration table stays empty until separately verified.
6. Run all tests, network-request checks, local references, bilingual/browser checks and integrity comparisons before separately authorized publication. Invalid configurations fail closed; no replacement artifacts are selected.

## Confirmed facts and remaining gaps

Direct OT responsibilities and IT support, MQTT/JSON, WAGO controller, operational deployment and completed handover are owner-confirmed. This does not independently document measured results. Sensor model, actual register configuration, serial settings, broker product/security and database technology remain unspecified.

E04 is the transmitter family; E07 is the flow-meter family. E04 contains an editorial address correction. E07 K-value and SV1 examples conflict with table decimal scaling. Do not silently resolve these discrepancies or infer undocumented signedness, ordering or units. Pending source values are not copied into public UI/code/test fixtures.

E08/E09 and E13-E18 remain uncollected. Public reference captions must not imply project photographs or test results. All original filenames and document contents are preserved.
