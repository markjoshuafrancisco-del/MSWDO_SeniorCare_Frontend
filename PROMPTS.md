# Prompts Used

Documentation of the AI prompts used in this project (required for the Git repository submission).

**AI tools:** Claude (Anthropic); Copilot SDK in VS Code
**Project:** MSWDO SeniorCare System, front-end prototype (HTML, CSS, and vanilla JavaScript)

---

## Prompt 1: Planning the submission

**Prompt:**
> can you help me what i would do to submit these
> *(pasted the submission requirements: Git repository link, published/deployed link, design handoff documents)*

**What I did with the output:** Used the step-by-step guide to plan the order of work: design in Figma, then code, then push to GitHub, then deploy, then write the design handoff.

---

## Prompt 2: Generating the front-end code

**Prompt:**
> *(attached 10 exported Figma screens: Login, Logout, Dashboard, Dashboard View Only, Senior Registry, Duplicate Detection, Assistance & AICS, Payout Verification, Social Pension, Audit Logs)*
> FRONT END LANG PALA KAILANGAN KO AN CODE HTML AT CSS LANG

**Output received:** A multi-page static website with one shared `style.css` and 11 HTML pages (the 10 screens plus an Audit Trail page for the second tab), plus `README.md` and this file.

**What I did with the output:** Added the project files to the repository and tested the page links in the browser.

---

## Prompt 3: Add the official seal to the logos

**Prompt:**
> pwede palagay to sa mga logo
> *(attached the Camaligan official seal image)*

**Output received:** Added the supplied seal as `logo.png`, which the shared stylesheet uses for the logo spots across the pages.

**What I did with the output:** Kept the image as the shared logo asset.

---

## Prompt 4: Match the new reference screens and make the controls work

**Prompt:**
> pa dagdag din ito
> *(attached reference images for the SUS evaluation, account menu, walk-in senior registration modal, Audit Trail, Active Pensioners, Medical Assistance, Emergency Cash (AICS), and Non-Monetary Aid)*
>
> Follow-up clarification: “gayahin mo lang yung mga pictures na sinend ko tapos yung mga button working”

**Output received:** Updated the related screens and shared styles, and added browser-side interactions for the account menu and role switch, SUS survey, senior registration, audit filtering and export, pensioner views and promotion, and assistance tabs and applications.

**What I did with the output:** Tested the main interactions in the browser. This remains a front-end prototype; some data is saved only in the current browser and there is no secure backend.

---

## Prompt 5: Record the additional prompts used

**Prompt:**
> thankyou boss tapos sa prompt paayos din palagay yung ibang prompt na ginamit ko

**Output received:** Updated this document with the recent prompts and a summary of the changes they produced.

**What I did with the output:** Kept the prompt history and clarified the current front-end technologies.

---

## Prompt 6: Prepare the final coded design for HCI and accessibility evaluation

**Prompt:**
> paki ayos yung dapat ayusin sa code dito sa fina;
> *(provided the HCI final presentation template and rubric, including UCD, usability testing, POUR principles, Lighthouse/WAVE-style audits, and before-and-after comparison)*

**Output received:** Added accessibility and usability refinements to the shared JavaScript and CSS: a skip link, visible focus states, keyboard account-menu controls, modal focus trapping/restoration, labeled controls, search and barangay filtering with live result counts, login validation, accessible seal labeling, reduced-motion support, and working table actions.

**What I did with the output:** Tested login validation, top-bar filters, account-menu behavior, assistance tabs and modal close behavior, and audit filtering in the browser. Updated the README to document the refinements.

Copy this template for every new prompt you use (for example, when asking for changes or fixes):

```
## Prompt N: <short title>

**Prompt:**
> <the exact prompt you sent>

**Output received:** <what the AI produced>

**What I did with the output:** <what you changed, kept, or rejected>
```
