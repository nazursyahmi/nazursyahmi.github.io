# Industrial PLC-to-IoT Integration evidence

Engineering project status: **Completed**. Supporting portfolio documentation: **To be added**.

This directory initially contains documentation only. E01-E18 are placeholders, not reviewed evidence or measured results.

| ID | Expected evidence | Suggested file | Section |
|---|---|---|---|
| E01 | Industrial sensor photograph | `E01-industrial-sensor-photograph.png` | `#overview` |
| E02 | PLC hardware photograph | `E02-plc-hardware-photograph.png` | `#overview` |
| E03 | Physical wiring and communication setup | `E03-physical-wiring-and-communication-setup.png` | `#architecture` |
| E04 | Sensor datasheet and Modbus register table | `E04-sensor-datasheet-and-modbus-register-table.pdf` | `#register-mapping` |
| E07 | Modbus register mapping document | `E07-modbus-register-mapping-document.pdf` | `#register-mapping` |
| E05 | ModScan communication screenshot | `E05-modscan-communication-screenshot.png` | `#modbus-testing` |
| E06 | Modpoll communication screenshot | `E06-modpoll-communication-screenshot.png` | `#modbus-testing` |
| E08 | PLC configuration or programming screenshot | `E08-plc-configuration-or-programming-screenshot.png` | `#plc-integration` |
| E09 | PLC online monitoring screenshot | `E09-plc-online-monitoring-screenshot.png` | `#plc-integration` |
| E10 | Broker communication screenshot | `E10-broker-communication-screenshot.png` | `#broker-integration` |
| E11 | Published data payload example | `E11-published-data-payload-example.txt` | `#broker-integration` |
| E12 | Real-time dashboard screenshot | `E12-real-time-dashboard-screenshot.png` | `#dashboard` |
| E13 | Backend data subscriber implementation | `E13-backend-data-subscriber-implementation.txt` | `#database-analytics` |
| E14 | Database structure | `E14-database-structure.png` | `#database-analytics` |
| E15 | Historical database records | `E15-historical-database-records.png` | `#database-analytics` |
| E16 | Historical analytics and trend visualization | `E16-historical-analytics-and-trend-visualization.png` | `#database-analytics` |
| E17 | End-to-end system verification report | `E17-end-to-end-system-verification-report.pdf` | `#outcome` |
| E18 | Engineering troubleshooting and validation records | `E18-engineering-troubleshooting-and-validation-records.pdf` | `#outcome` |

## Recommended formats

- Photographs: WebP, PNG, or JPEG. Preserve resolution needed to inspect technical details.
- Screenshots and diagrams: PNG or lossless WebP, with readable labels.
- Datasheet excerpts, mapping documents, and actual reports: PDF with a text summary for accessibility. Check redistribution rights.
- Actual payloads and subscriber code: sanitized UTF-8 text or source excerpts. E14 may alternatively use a sanitized schema text file.
- Suggested filenames are conventions, not existing files or required technologies.

## Preparation and replacement

1. Add only actual project artifacts. Remove credentials, personal data, customer identifiers, private network details, and confidential information first. Do not present simulated output as project evidence.
2. Use the evidence ID in the filename and retain the corresponding `evidence-eXX` anchor and `data-evidence-id` in `projects/industrial-plc-iot-integration.html`.
3. Add the image or document link using `../assets/evidence/industrial-plc-iot-integration/FILE`. Add descriptive alternative text, a caption, and image width/height where applicable. Never link a nonexistent file.
4. Preserve or refine the expected-evidence description and capability explanation. Replace that card's pending status only after reviewing the artifact. Use an evidence-specific translation key: the current pending-status key is shared by all 18 entries.
5. Add matching Bahasa Melayu text in `assets/js/i18n.js`. Preserve original technical identifiers and source documents.
6. Update overall documentation status and inventory tests only when actual evidence coverage warrants it. Keep engineering project status Completed. Distinguish recorded observations from measured outcomes.
7. Check links, readability, both languages, mobile layouts, and `node --test tests/*.test.cjs`.

Confirm personal responsibilities separately before updating "My Engineering Contribution." A component artifact alone does not establish sole ownership. Publication requires separate authorization.
