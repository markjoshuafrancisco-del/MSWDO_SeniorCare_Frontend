# Accessibility audit evidence

**Run date:** December 1, 2026  
**Tool:** Lighthouse 13.6.0 with Chrome 158.0.8127.38  
**Configuration:** Accessibility category only; Lighthouse mobile emulation (412 × 823). Each page was checked in the local static build and again on the published GitHub Pages site. These are not performance scores.

## Final accessibility scores

| Page | Local | Published |
|---|---:|---:|
| Login | 100/100 | 100/100 |
| Dashboard | 100/100 | 100/100 |
| Dashboard view-only | 100/100 | 100/100 |
| Senior Registry | 100/100 | 100/100 |
| Duplicate Detection | 100/100 | 100/100 |
| Assistance & AICS | 100/100 | 100/100 |
| Social Pension | 100/100 | 100/100 |
| Payout Verification | 100/100 | 100/100 |
| Audit Logs | 100/100 | 100/100 |
| Audit Trail | 100/100 | 100/100 |
| Logout | 100/100 | 100/100 |

Each local and published route's JSON report is in this folder. `login-final.report.html` and `published-login.report.html` are human-readable examples.

## Remediation evidence

The pre-fix login report scored 96/100 and identified insufficient contrast for the small authorization note: `#6b7280` on `#f2f3f5` measured 4.35:1, below the 4.5:1 WCAG AA requirement for normal text. The text now uses the darker shared muted color. The final login audit scores 100/100 locally and on the published site.

The cross-page review also led to darker status/sidebar colors, a darker view-only badge, semantic `main` landmarks, and a corrected dashboard heading sequence. Final Lighthouse accessibility audits report no failed accessibility audits for all 11 local routes and all 11 published routes.

## Scope and limitations

- The earlier Lighthouse claim of 50 to 80 was not supported by a saved report and is not used.
- `login-pre-fix-contrast.json` records the one pre-fix login run; it is a contrast-remediation comparison, not a usability or original-design baseline.
- Reports prefixed `published-` were collected from `https://markjoshuafrancisco-del.github.io/MSWDO_SeniorCare_Frontend/`.
- WAVE was not run.
- A keyboard spot-check covered the login skip-link order, account-menu Arrow Down/Escape and focus restoration, and dialog Escape/focus behavior. Full keyboard-only completion across every page was not verified.
- NVDA/VoiceOver screen-reader testing was not performed or documented.
- Lighthouse does not replace manual testing. Dynamic dialogs, every form state, informative image alternatives, browser/zoom variations, and the published deployment still need review.
