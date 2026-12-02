# MSWDO SeniorCare System (Front-End)

A front-end prototype of the **MSWDO SeniorCare System** for the Municipality of Camaligan. It is a centralized workspace for senior citizen records, assistance (AICS), social pension waitlisting, and payout verification.

Built with **HTML, CSS, and vanilla JavaScript** (no frameworks). The pages follow the Figma design made by Group 22.

## Pages

| File | Screen |
| --- | --- |
| `index.html` | Login |
| `logout.html` | Logout Successful |
| `dashboard.html` | Dashboard Overview (MSWDO Staff) |
| `dashboard-view-only.html` | Dashboard Overview (Mayor / Council, View Only) |
| `senior-registry.html` | Senior Citizen Registry |
| `duplicate-detection.html` | Duplicate Detection Engine |
| `assistance.html` | Assistance & AICS Management |
| `social-pension.html` | Social Pension Waitlist |
| `payout-verification.html` | Payout Verification (QR scanner and queue) |
| `audit-logs.html` | Audit Logs & Reports: Analytics tab |
| `audit-trail.html` | Audit Logs & Reports: Audit Trail tab |
| `style.css` | Shared stylesheet for every page |
| `app.js` | Browser-side interactions for menus, forms, filters, tabs, and exports |

## How to run

1. Download or clone this repository.
2. Open `index.html` in any modern browser.
3. Click **Log In** to go to the dashboard, then use the sidebar to move between screens.

No installation or build step is needed. Registered senior rows and SUS responses are stored in the browser's local storage; assistance rows last only for the current page session. There is no server or shared database.

## Deployment

The project is a static site, so it can be hosted for free:

- **GitHub Pages:** Repository **Settings → Pages → Deploy from a branch → `main` / root**.
- **Netlify / Vercel:** import the repository and deploy with the default settings (no build command).

## Using the official seal

The MSWDO / Camaligan seal is shown as a colored placeholder circle. To use the real seal, save the image as `logo.png` in the same folder as the HTML files. `style.css` picks it up automatically.

## Design

- Colors: navy `#0F1A52`, blue `#2563EB`, orange `#E8691E`, green `#2BA66B`, purple `#5F2D87`, page background `#F2F3F5`
- Fonts: Inter (text) and JetBrains Mono (IDs, amounts, dates), loaded from Google Fonts
- Layout: fixed left sidebar, top bar with search / barangay filter / status, and card-based content. It stacks on tablet and mobile widths.

## Notes

- All names, IDs, and amounts are sample data for the prototype.
- The login is a presentation-only gate: any non-empty username and password opens the dashboard. It does not authenticate users, and the credentials are not sent to a server.
- The account menu opens a ten-question SUS evaluation and provides a switch to the view-only dashboard.
- The registry includes search, category/status filters, and a walk-in registration form. Duplicate review supports selecting and resolving sample flags; payout verification matches a transaction or QR-formatted ID to today's queue.
- Social pension tabs support masterlist, queue, history, slot-holder, promote, and report-export interactions.
- Assistance tabs filter the table; new applications can be added in the current browser session. Audit Trail supports filtering and CSV export.
- This is a front-end prototype. Do not enter real senior personal data; local browser storage is not a substitute for a secure backend or a shared database.

## Accessibility and usability refinements

The refined prototype includes:

- A skip-to-main-content link for keyboard users.
- Visible keyboard focus states and high-contrast selected controls.
- Accessible labels for search fields, barangay filters, and the account menu.
- A keyboard-operable account menu with Escape and Arrow Down support.
- Modal focus trapping, Escape-to-close behavior, and focus restoration.
- Clear login error messages, invalid-field states, and focus on the first missing field.
- Live status messages for search results and saved/created records.
- Semantic role and label information for the official seal.
- CSV export and working table filters for testing task completion.
- Reduced-motion support for users who enable that operating-system preference.
- Static rendered-page contrast scan across 11 HTML pages found and corrected low-contrast text in muted labels, amber status tags, queued labels, sidebar counts, notification badges, and success indicators. The checked default page states have no detected normal-text pair below 4.5:1; this does not cover every dynamic state, image, or browser configuration.
- Browser spot checks confirmed the skip link is first in keyboard order on login, the account menu opens with Arrow Down and restores focus on Escape, and a dialog opens and closes with Escape. Full keyboard-only completion across every page remains unverified.
- Lighthouse 13.6.0 accessibility-only mobile audits scored 100/100 on all 11 static pages locally and on the published GitHub Pages site; JSON reports and sample HTML reports are in `audit-reports/`. This is not a performance score.
- WAVE and NVDA/VoiceOver screen-reader testing have not been performed or documented. Do not claim those tests passed without saved evidence.

## Documentation

- `PROMPTS.md` lists the AI prompts used to produce the code.
- The design handoff documents (Figma link and specifications) are submitted separately.
