# XmlShift — Zero-Touch DITA Migration Engine (Frontend Simulation)

Interactive client-side frontend prototype of **XmlShift**, an enterprise B2B SaaS platform that converts legacy Microsoft Word (`.docx`) and HTML specifications into structured OASIS DITA XML. Built to validate real browser state transitions, live telemetry, and mobile reflow beyond static Figma frames.

- **Live Demo:** https://xmlshift-demo-two.vercel.app/
- **Case Study (Portfolio):** https://aditya-portfolio-delta-six.vercel.app/#case-study/xmlshift
- **Case Study (Behance):** https://www.behance.net/gallery/258050741/XmlShift-Enterprise-B2B-SaaS-Workflow

<img width="1366" height="895" alt="screencapture-xmlshift-demo-two-vercel-app-2026-12-15-00_43_34" src="https://github.com/user-attachments/assets/ca9d6341-8b49-4067-87df-77f7b24280c3" />


---

## Why I Built This Simulation

Technical writers using the legacy XML conversion wizard had to wait through 5 disconnected manual gates with raw parser logs and zero stage visibility. After redesigning the workflow in Figma into a single-click automated pipeline, I built this standalone React + TypeScript simulation to test how asynchronous stages, error recovery, and live status updates actually feel in a real browser.

## What You Can Test in the Demo

- **Zero-Touch 6-Stage Pipeline:** Auto-chained execution across Upload, Pre-Flight, Transform, Post-Flight, Enrich, and Ready states with zero manual clicks between stages.
- **Preloaded Sample `.docx` Scenarios:** Test clean runs, schema warnings, and slow abortable migrations directly in the browser—no backend or file prep required.
- **Live Activity Log & Telemetry:** Real-time `aria-live="polite"` status updates pairing `INFO`, `OK`, and `WARN` badges with icons and plain-language messages (never color alone).
- **Emergency Stop Recovery:** Trigger **Stop Migration** mid-run to test safe cancellation and immediate workspace reset.
- **Responsive & Accessible UI:** Built for WCAG 2.2 AA contrast, keyboard `focus-visible` states, `44px` touch targets, and `390px` mobile viewport reflow.

---

## Tech Stack

- **Framework:** React, TypeScript, Vite
- **Styling:** Tailwind CSS
- **Workflow:** Figma → AI-Assisted Design-to-Code → Manual UX & Accessibility Polish
- **Deployment:** GitHub → Vercel

---

## Run Locally

    git clone https://github.com/adityamulawekar/xmlshift-demo.git
    cd xmlshift-demo
    npm install
    npm run dev

Build for production:

    npm run build

---

## Author

**Aditya Mulawekar** — UI/UX Designer & AI-Native Design Engineer  
[Portfolio](https://aditya-portfolio-delta-six.vercel.app/) · [LinkedIn](https://www.linkedin.com/in/aditya-mulawekar-790023220) · [Behance](https://www.behance.net/adityamulawekar) · [GitHub](https://github.com/adityamulawekar)
