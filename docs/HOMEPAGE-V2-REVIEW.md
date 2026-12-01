# Homepage v2 — the fixes still owed

**Version:** 1 · **Written:** 1 December 2026, at the version switch (`docs/PUBLIC-PAGES-PLAN.md` step 36).
**Where this came from:** `~/CompliBoard/homepage-v2/REVIEW-FROM-CLAUDE-2026-12-01.md`, written the same day
after a full read and a browser run of the source folder at 1440px and 390px. Copied into `docs/` unchanged
below the line, because the source folder is outside this repository and a list of owed work that lives
outside the repository is a list nobody finds.

**Why it exists.** The owner's decision of 1 December 2026 was to make v2 the homepage **as it is**, with its
known problems, and work through them one at a time afterwards. Two of them are sentences on the page that
are not true yet — §1 below. That trade is recorded as a decision in `docs/PUBLIC-PAGES-PLAN.md` step 36 and
§3, not buried here.

**What the switch itself already fixed**, so it is not re-done from this list: the `noindex` meta tag is out
of the copy (the header on `/home-v2/*` does that job instead, and only there), the thirteen
`compliboard.vercel.app` links are now relative, the footer's "Local homepage preview" is gone, and the five
relative asset paths are absolute. §5 of the review below is therefore **done**; everything above it is not.

---

# Homepage v2 — review notes for later

**Written:** 1 December 2026, after a full read and a browser run of `homepage-v2` (desktop 1440px, phone 390px).
**Status:** the owner made homepage-v2 the homepage as it is. These notes are to be worked through later, one at a time. Nothing here has been changed yet.

## What already works

- No console errors, no sideways scroll on the phone, all 23 interactive pieces work (every report opens, both downloads work, checklist ticks update).
- The owner's hard rules hold: no "AI", no "compliant", no email address, no readiness percentages.
- The binder and "Send to your calendar" claims match real code (`components/AuditBinder`, `lib/calendarIcs.ts`).

## 1. Claims that are not true yet (release gate — the truth rule)

| Line on the page | Problem | Fix |
| --- | --- | --- |
| "Upload your files or connect a SharePoint folder." (dark band after the binder) | No SharePoint code in the repo (copy at `b319644`, 6 Nov). Connector not applied for yet. | Build the connector before relying on the line, or change it to "Upload your files. CompliBoard reads what's there." |
| "All of this, in under 15 minutes." | Never measured; the folder's own README says so. A 40-file upload plus an audit may take longer. | Time it on a real folder, or drop the line. |
| Security, Privacy, Terms, FAQ links | Live pages are still placeholder text. | Write the four pages (PUBLIC-PAGES-PLAN Part C). |

## 2. Too much trucking, too little Oregon

Research, checklist and calendar are all trucking (Ohio, Indiana, Georgia DOT, IFTA). HR is Kentucky. The first 100 customers are in Portland.
- HR example → Oregon's final-pay rule.
- Calendar → a different industry (food, or a care home — the adult foster home push).
- The DEQ audit scene already fits.

## 3. The hero is the weakest part

"Getting compliance right takes time and effort" is true but generic. It is not the short line about the SMB compliance person's life that was asked for. Options:
- "You run the business. We keep the paperwork ready for the inspector."
- "Compliance is your fourth job. Let it be the easy one."
- "The inspector is coming. Your files are already ready."

## 4. Smaller fixes

- **"Executable" appears four times** — software talk. Use "checklists you can follow". "Extracts deadlines" → "finds deadlines".
- **British spelling and date order** — "Summarise", "1 October 2026", "31 Mar". The app also says "Summarise" (17 places). Fix both together: "Summarize", "Oct 1, 2026".
- **Section order** — the plan was Calendar then HR; the page has HR then Calendar.
- **Links that do nothing** — "Print", "Audit again", "Add a document", the binder's "report" and "Google Calendar · Outlook" look clickable but are plain text. Make them work or make them look like text.
- **"Illustrative example" on all seven cards** — honest, but it is the kind of disclaimer the owner said is "for medicines". One quiet line near the top could do the job. Owner's call.
- **No link preview** — no Open Graph tags or share image, so a texted link shows as a bare URL. Add title, description and one image.

## 5. Switches done at go-live (from this review)

- Remove `noindex` and the footer's "Local homepage preview".
- Links to `compliboard.vercel.app/...` become relative (`/signup`, `/login`, …) so they work on compliboard.com.
- Served from the app repo, behind a version switch, so the panel homepage stays available.
