export const projects = [
  {
    "id": "sap",
    "kicker": "01 / Python automation",
    "title": "SAP GUI Automation Tool",
    "intro": "A dependable workflow for turning spreadsheet inputs into controlled SAP operations.",
    "impactValue": "7–8 min → 2–3 min",
    "impactText": "Reported operation time falls from 7–8 minutes manually to 2–3 minutes with automation. The workflow can run across multiple virtual machines, reducing repetitive staffing effort and opportunities for manual input errors.",
    "body": "Built an Excel-driven automation flow for deduction and recharge work. The system maps transaction data, validates inputs before posting, drives the SAP interface, and keeps errors visible so an operator can review what happened instead of trusting a silent script. The result is a repeatable process that scales through parallel virtual-machine execution and reduces the opportunity for manual input errors.",
    "tags": [
      "Python",
      "Playwright",
      "xlwings",
      "Validation",
      "SAP GUI"
    ],
    "color": "#e8e4d6",
    "label": "Enterprise automation",
    "metric": "7–8 min → 2–3 min",
    "short": "Give repetitive SAP work to a repeatable process.",
    "type": "automation"
  },
  {
    "id": "excel",
    "kicker": "02 / Data + reporting",
    "title": "Excel Template Automation",
    "intro": "Mapping PostgreSQL records through Azure Databricks into structured Excel templates.",
    "impactValue": "PostgreSQL → Databricks → Excel",
    "impactText": "Automates the field-by-field mapping, validation, and writing of database values into the correct cells across repeatable Excel templates.",
    "body": "The workflow reads source records from PostgreSQL, processes and maps them through Azure Databricks, validates the required values, and writes the results into predefined Excel sheets. Instead of repeatedly finding the right source field and destination cell by hand, the mapping rules make the same transformation consistent, traceable, and easier to repeat across templates.",
    "tags": [
      "PostgreSQL",
      "Azure Databricks",
      "Excel templates",
      "Field mapping",
      "Validation"
    ],
    "color": "#e2efce",
    "label": "Data & reporting",
    "metric": "Database values. Correct Excel cells.",
    "short": "Map PostgreSQL data through Azure Databricks into structured Excel templates.",
    "type": "form"
  },
  {
    "id": "liha",
    "kicker": "03 / LMS in progress",
    "title": "LihaTech Website & LMS",
    "intro": "Replacing spreadsheet-heavy interview coordination with a student-facing scheduling workflow.",
    "impactValue": "Manual scheduling → student self-service",
    "impactText": "Students can see available slots and request interviews directly, reducing calendar checking, overlapping bookings, and the coordination load on one assigned employee.",
    "body": "Student mock-interview management was previously handled through Excel sheets and manual calendar checks. I contributed to a workflow where students can view available slots, request an interview, and move through the process without relying on a coordinator to reconcile every request. The system brings availability, requests, and scheduling into one consistent experience.",
    "tags": [
      "React",
      "TypeScript",
      "FastAPI",
      "Calendar workflows",
      "LMS"
    ],
    "links": [
      {
        "label": "Open LihaTech ↗",
        "url": "https://lihatech.com"
      },
      {
        "label": "Open LMS Studio ↗",
        "url": "https://studio.lihatech.com"
      }
    ],
    "color": "#eccad3",
    "label": "Learning & scheduling",
    "metric": "From spreadsheets to self-service.",
    "short": "Let students see available interview slots and request a time that works.",
    "type": "calendar"
  },
  {
    "id": "inspection",
    "kicker": "04 / Team development",
    "title": "Inspection Hub — Calibration",
    "intro": "Turning a difficult equipment register into a proactive calibration system.",
    "impactValue": "Manual records → tracked calibration lifecycle",
    "impactText": "Centralizes equipment data, calibration frequency, history, and reminders so teams can act before a calibration deadline is missed.",
    "body": "Industrial teams may have a large number of equipment records, each with its own calibration frequency and history. I developed a platform to register equipment, track calibration schedules and results, preserve certificate records, and notify teams when action is due. This replaces fragile manual tracking with a clearer operational source of truth and helps reduce missed or incorrect records.",
    "tags": [
      "Django REST",
      "React",
      "PostgreSQL",
      "Calibration schedules",
      "Notifications"
    ],
    "color": "#ccdeed",
    "label": "Industrial software",
    "metric": "Every instrument. Every due date.",
    "short": "Equipment records, calibration schedules, and reminders in one reliable system.",
    "type": "calibration"
  },
  {
    "id": "gst",
    "kicker": "05 / Business software",
    "title": "GST Invoice & Enterprise Management",
    "intro": "A custom billing system shaped around the company’s parts and day-to-day operations.",
    "impactValue": "Manual billing → consistent digital workflow",
    "impactText": "Brings part-based billing, GST calculations, records, dashboards, and PDF invoices into one system built for the company’s actual process.",
    "body": "Instead of forcing the company into a generic billing tool, I built around its parts, pricing, tax, and reporting needs. The platform keeps operational records current, applies GST calculations consistently, provides useful visibility through dashboards, and produces shareable PDF invoices. That makes billing easier to repeat, review, and extend as the business grows.",
    "tags": [
      "React",
      "Firebase",
      "TypeScript",
      "Parts billing",
      "PDF invoices"
    ],
    "color": "#f0cfad",
    "label": "Custom business tools",
    "metric": "Billing, built around the business.",
    "short": "A company’s parts, pricing, GST calculations, and PDF invoices — connected.",
    "type": "billing"
  },
  {
    "id": "parts",
    "kicker": "06 / AI + industrial tools",
    "title": "Parts Monitoring System",
    "intro": "Visual AI for catching the wrong box before it becomes a production problem.",
    "impactValue": "Scan a box → log and validate instantly",
    "impactText": "Operators can scan parts boxes instead of entering every item manually, while the system flags a wrong box when similar crates contain an unexpected part.",
    "body": "In a crate containing many similar-looking boxes, a single wrong box can be difficult to notice. I designed a visual-AI workflow where operators scan the box, the part entry is logged, and the system compares what it sees with the expected contents. If the wrong part appears, the operator receives an immediate notification so the issue can be corrected earlier in the process.",
    "tags": [
      "Gemini API",
      "OCR",
      "React",
      "Visual validation",
      "Production alerts"
    ],
    "color": "#d6c6e6",
    "label": "Visual intelligence",
    "metric": "Scan. Log. Catch the wrong box.",
    "short": "Visual AI that logs parts boxes and flags an unexpected part before it travels further.",
    "type": "vision"
  }
];
