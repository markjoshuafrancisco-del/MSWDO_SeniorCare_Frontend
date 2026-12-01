# Accessibility audit evidence

**Run date:** December 1, 2026  
**Tool:** Lighthouse 13.6.0 with Chrome 158.0.8127.38  
**Configuration:** Accessibility category only; Lighthouse mobile emulation (412 × 823); local static site served over HTTP. These scores are not performance scores and are not an audit of the published GitHub Pages deployment.

## Final accessibility scores

| Page | Lighthouse accessibility |
|---|---:|
| Login | 100/100 |
| Dashboard | 100/100 |
| Dashboard view-only | 100/100 |
| Senior Registry | 100/100 |
| Duplicate Detection | 100/100 |
| Assistance & AICS | 100/100 |
| Social Pension | 100/100 |
| Payout Verification | 100/100 |
| Audit Logs | 100/100 |
| Audit Trail | 100/100 |
| Logout | 100/100 |

Each route's JSON report is in this folder. `login-final.report.html` is a human-readable example report.

## Remediation evidence

The pre-fix login report scored 96/100 and identified insufficient contrast for the small authorization note: `#6b7280` on `#f2f3f5` measured 4.35:1, below the 4.5:1 WCAG AA requirement for normal text. The text now uses the darker shared muted color.

The cross-page review also led to darker status/sidebar colors, a darker view-only badge, semantic `main` landmarks, and a corrected dashboard heading sequence. Final Lighthouse accessibility audits report no failed accessibility audits for the 11 static routes.

## Scope and limitations

- The earlier Lighthouse claim of 50 to 80 was not supported by a saved report and is not used.
- `login-pre-fix-contrast.json` records the one pre-fix login run; it is a contrast-remediation comparison, not a usability or original-design baseline.
- WAVE was not run.
- A keyboard spot-check covered the login skip-link order, account-menu Arrow Down/Escape and focus restoration, and dialog Escape/focus behavior. Full keyboard-only completion across every page was not verified.
- NVDA/VoiceOver screen-reader testing was not performed or documented.
- Lighthouse does not replace manual testing. Dynamic dialogs, every form state, informative image alternatives, browser/zoom variations, and the published deployment still need review.
