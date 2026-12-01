# Industrial PLC-to-IoT Integration evidence

Engineering project status: **Completed**. Supporting portfolio documentation: **To be added**.

Destination for every entry: `assets/evidence/industrial-plc-iot-integration/` (relative to the repository root). All 18 website placeholders remain visible. A local file is not approved public evidence merely because it exists in this directory. No evidence links are enabled by this guide.

## Evidence preparation checklist

The lowercase ID-prefixed convention below is recommended. Formats are preferences, not mandatory conversions. Keep suitable existing extensions, especially the actual payload format. Availability is a local file inventory, not verification of authenticity, technical results, privacy, or publication approval.

| ID | Evidence title | Expected content | Recommended filename | Preferred format; accepted alternatives | Case-study section | Engineering capability | Current availability |
|---|---|---|---|---|---|---|---|
| E01 | Industrial sensor photograph | A photograph of the industrial sensor used in the project. | `e01-modbus-sensor.jpg` | JPEG; PNG, WebP | `#overview` | Sensor identification and integration. | Present locally; review and publication approval pending: `e01-modbus-sensor.jpg` |
| E02 | PLC hardware photograph | A photograph of the PLC hardware used in the integration. | `e02-plc-hardware.jpg` | JPEG; PNG, WebP | `#overview` | PLC hardware integration. | Present locally; review and publication approval pending: `e02-plc-hardware.jpg` |
| E03 | Physical wiring and communication setup | A photograph or wiring reference showing sensor-to-PLC connections. | `e03-system-wiring.jpg` | JPEG; PNG, WebP | `#architecture` | Physical interfaces and industrial communication. | Present locally; review and publication approval pending: `e03-system-wiring.jpeg` |
| E04 | Sensor datasheet and Modbus register table | Relevant datasheet excerpts defining communication requirements and registers. | `e04-sensor-datasheet.pdf` | PDF; accessible HTML, Markdown or text with supporting images | `#register-mapping` | Technical datasheet interpretation. | Present locally; review and publication approval pending: `e04-sensor-datasheet.pdf` |
| E05 | ModScan communication screenshot | A redacted ModScan screenshot showing communication and returned register values. | `e05-modscan-reading.png` | PNG; lossless WebP, readable JPEG | `#modbus-testing` | Communication testing and register interpretation. | Present locally; review and publication approval pending: `e05-modscan-reading.png` |
| E06 | Modpoll communication screenshot | A redacted Modpoll capture showing the command, settings, and register response. | `e06-modpoll-reading.png` | PNG; lossless WebP, readable JPEG | `#modbus-testing` | Command-line communication diagnostics. | Present locally; review and publication approval pending: `e06-modpoll-reading.png` |
| E07 | Modbus register mapping document | A mapping of sensor registers to interpreted readings and PLC data points. | `e07-register-mapping.pdf` | PDF; accessible HTML, Markdown or text with supporting images | `#register-mapping` | Register mapping and data representation. | Present locally; review and publication approval pending: `e07-register-mapping.pdf` |
| E08 | PLC configuration or programming screenshot | A redacted view of acquisition, register interpretation, or data preparation. | `e08-plc-configuration.png` | PNG; lossless WebP, readable JPEG | `#plc-integration` | PLC integration and data processing. | Not supplied; evidence to be added |
| E09 | PLC online monitoring screenshot | An online monitoring view of acquired readings within the PLC. | `e09-plc-monitoring.png` | PNG; lossless WebP, readable JPEG | `#plc-integration` | Inspection of acquired sensor values. | Not supplied; evidence to be added |
| E10 | Broker communication screenshot | A redacted communication view showing publication and subscriber reception. | `e10-broker-communication.png` | PNG; lossless WebP, readable JPEG | `#broker-integration` | Broker-based application integration. | Present locally; review and publication approval pending: `e10-broker-communication.png` |
| E11 | Published data payload example | An actual sanitized payload with an explanation of fields and units. | `e11-broker-payload.json` | Original JSON if applicable; original text, CSV or documented native payload format | `#broker-integration` | Data preparation for subscribing applications. | Present locally; review and publication approval pending: `e11-broker-payload.json` |
| E12 | Real-time dashboard screenshot | A redacted screenshot of the implemented dashboard showing sensor readings. | `e12-realtime-dashboard.png` | PNG; lossless WebP, readable JPEG | `#dashboard` | Real-time dashboard integration. | Present locally; review and publication approval pending: `e12-realtime-dashboard.png` |
| E13 | Backend data subscriber implementation | Sanitized code excerpts showing broker-data reception and preparation for storage. | `e13-backend-subscriber.pdf` | PDF; sanitized source code, text or Markdown (preserve original code language) | `#database-analytics` | Backend subscription and processing. | Not supplied; evidence to be added |
| E14 | Database structure | A sanitized schema showing how historical readings are organized. | `e14-database-schema.png` | PNG; lossless WebP, PDF, SQL/schema text or Markdown | `#database-analytics` | Database integration and data organization. | Not supplied; evidence to be added |
| E15 | Historical database records | Redacted actual records demonstrating stored sensor readings. | `e15-historical-records.png` | PNG; lossless WebP, readable JPEG | `#database-analytics` | Historical data storage. | Not supplied; evidence to be added |
| E16 | Historical analytics and trend visualization | An actual historical-data visualization with context and interpretation. | `e16-historical-analytics.png` | PNG; lossless WebP, readable JPEG | `#database-analytics` | Historical analysis and engineering interpretation. | Not supplied; evidence to be added |
| E17 | End-to-end system verification report | An actual report of verification steps, observations, and limitations across the data path. | `e17-system-verification.pdf` | PDF; accessible HTML, Markdown or text with supporting images | `#outcome` | End-to-end system verification. | Not supplied; evidence to be added |
| E18 | Engineering troubleshooting and validation records | Actual issue records describing symptoms, diagnostics, corrections, and verification observations. | `e18-troubleshooting-records.pdf` | PDF; accessible HTML, Markdown or text with supporting images | `#outcome` | Systematic troubleshooting and validation. | Not supplied; evidence to be added |

E03 currently uses `e03-system-wiring.jpeg`; this accepted JPEG extension needs no conversion or rename. E08, E09 and E13-E18 have not been supplied. E01-E07 and E10-E12 are present locally but remain unreviewed and unapproved for publication.

## Image and document quality (applies to every entry)

- Keep original photographs at their native resolution; prefer roughly 1600-2400 pixels on the long edge when the original supports it. Do not upscale low-resolution evidence or invent detail. Keep an unmodified original privately where required.
- Capture screenshots at native resolution, preferably 1280 pixels or wider where available; use PNG or lossless WebP for register values, code, wiring labels and small text. Existing smaller files need a readability review, not automatic enlargement.
- Preserve aspect ratios. Provide full-size access and appropriately sized previews only after approval. Check technical labels at desktop and mobile sizes; offer a text explanation for dense content.
- PDFs should open correctly, have upright readable pages and selectable text where available. Preserve actual document content; never create empty reports. Source excerpts and payloads must remain faithful to their original formats and units.

## Privacy and confidentiality (review every entry before publication)

Inspect photographs, screens, PDF layers/metadata, payload fields and source code. Remove or redact credentials, tokens, account/customer identifiers, personal data, private network addresses, hostnames, device identifiers where confidential, proprietary code, customer/site details and confidential labels. Review background screens, faces, badges and location/EXIF metadata in photographs. Check datasheet redistribution rights. Confirm permission for employer/customer artifacts. Keep sensitive originals outside the public repository; hiding a website link does not prevent direct file or Git access. Check tracking and history separately. Do not change supplied files merely to mark this checklist complete.

## Integrating approved actual evidence later

1. Verify authenticity, relevance to this project, technical readability, privacy, redistribution rights and explicit publication approval. Record the real artifact's limitations; never substitute simulated output or inferred results.
2. Retain the stable E01-E18 IDs, `evidence-eXX` anchors and associated case-study section. Keep the current placeholder until its actual artifact is approved. A local file's presence does not change the page status.
3. Use the recommended base name with the suitable actual extension. For non-JSON payloads, preserve the original format and explain fields, types and engineering units without inventing values.
4. Only after approval, add the real image/document link from `projects/industrial-plc-iot-integration.html` as `../assets/evidence/industrial-plc-iot-integration/ACTUAL-FILENAME`. Verify that the exact file exists. Add descriptive alt text, dimensions, a caption and full-size access. Do not create speculative links now.
5. Preserve or refine the expected-content and capability explanation. Change only that evidence card's status using its own translation key; the existing pending key is shared by all 18 cards. Add matching English and BM descriptions without changing source artifacts.
6. Update this availability inventory and tests to reflect approved evidence. Keep engineering project status Completed; overall supporting documentation remains pending until actual coverage warrants changing it.
7. Run all tests, syntax/reference checks and both-language browser checks at 375px, 768px and 1280px. Recheck public assets, metadata and historical exposure before separately authorized publication.

## Project information requiring owner confirmation

- Personal engineering responsibilities and team/component ownership; artifacts alone do not establish sole responsibility.
- Actual sensor identification/specifications, datasheet versions, register addressing conventions, function codes, data types, lengths, ordering, scaling and units.
- PLC brand/model, configuration or programming details, acquisition timing and interpretation logic; supply E08 and E09.
- Broker protocol/product, connectivity/security approach and payload field definitions. Preserve the actual supplied payload format; do not infer MQTT from generic broker terminology.
- Dashboard platform and observed behavior, backend implementation and database technology/schema; supply E13-E16.
- Actual validation procedure, observations, troubleshooting records and limitations; supply E17-E18. No performance figures, reliability claims, deployment scale or analytical results are inferred.
- Ownership/permission, privacy clearance and publication approval for every supplied artifact, including the ten files already present locally.
