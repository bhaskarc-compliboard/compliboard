# RELEASE — HOW A CHANGE REACHES PRODUCTION

**Version:** 1 · **Updated:** 6 November 2026, housekeeping half two.
*(This file had no version line until now, which is why the `~/Desktop/Compliboard` path below survived
three weeks of releases: nothing recorded when the file was last checked as a whole. `docs/README.md`
§Versioning: the version goes inside the file, never in the filename.)*

*Written 24 September 2026 from the two releases of 23 September (Runs 1–3 + Fix Round 1, then Fix Round 2). The owner runs every step below. Claude Code never runs anything against production.*

*Updated 5 November 2026, the gaps release's preparation (`docs/GAPS-PLAN.md` Parts A–F, decisions 11–76): **"The gaps release's routine"** is at the end of this file — the three owner commands in order, what each of the **five** pending migrations does on production, thirteen free checks, **one** paid check costed from the ledger, Night Watch's first morning, and what the runtime needs for `sharp`, `heic-decode` and `bmp-ts` (nothing). Two things worth knowing from writing it: **the pending list is five, not four** — `091` was written on 2 November and left out of the brief's sentence, and it is the one that must go first, because until it lands every ledger row the two new chats write is refused by a CHECK and swallowed; and **an image upload on production is a paid reading**, because the five-minute sweep claims it unasked, so it rides with the one paid check instead of being claimed as free. The variable table above gains the four new names that are read and deliberately left unset.*

*Updated 29 October 2026, My Account part C (`DECISIONS.md` §213–§223): **the Release C routine as it ran** is at the end of this file, with the three backup CSVs, migrations 087–090 in one run, the read-backs, the trial parking and why it was an extension rather than a faked status, and the live checks. **Billing shipped INERT: not one Stripe variable is set on production**, so every billing route refuses in plain words and nothing can be charged. The section **"When Stripe live mode is ready"** holds the six dashboard steps, the three variables and the seven checks that wait for them.*

*Updated 19 October 2026, Calendar step 14b (`DECISIONS.md` §201) and step 15 (§202): **migration 079 — applied by the owner the same day, and read back under step 3a below.** It writes no row; it changes what `calendar_v` computes, so 20 live rows appear on the grid, the list, the Dashboard and the monthly email that are on none of them today, and several of those days are in the past and will show as passed.*

*Updated 16 October 2026, Calendar step 14 (`DECISIONS.md` §200): **the Calendar's release routine** below, the monthly-email cron row, and the sending-domain gate. Two corrections while writing it: this file has **never** carried a backup step (one is written below, and it is new, not quoted), and **`check:live` cannot be pointed at production** — it signs in as a staging fixture and writes rows. The free production checks are unauthenticated HTTP probes, listed in the routine.*

*Updated 8 October 2026, §183: the cron table, the morning-after paragraph and the free checks describe HR live.*

*Updated 8 October 2026: `AI_MODEL_HR` and `AI_MODEL_HR_CHECK` = `claude-opus-5-5`, added by the owner at HR's release (§181).*

*Updated 8 October 2026: production's address recorded (`https://compliboard.vercel.app`) with the free checks after a push.*

*Updated 8 October 2026: the three research switches confirmed `true` on production, re-entered as visible by the owner; HR reads the same three (below).*

*Updated 4 October 2026, at the close of the workspace work: `check:live` before a release runs on the dead port 3999; the retention gate states the 12-month rule; no Vercel variable changed with the Stage 4 or cron releases.*

---

## The one rule

**Migrations first, then variables, then code.** Every migration is additive, so the old code ignores new tables and nothing changes for customers when a migration lands. Code that ships before its migration looks for tables that aren't there and fails quietly. Code first is never acceptable.

## The facts that shape the procedure

- **PRODUCTION IS `https://compliboard.vercel.app`** (the owner, 8 October 2026). `compliboard.com` is the marketing site
  (Framer, a separate site), and **`app.compliboard.com` does not exist** (NXDOMAIN, 8 October): an earlier session
  used it, and the check it was meant for could not run. Do not guess an address; this line is the record.
  - **The free checks after a push** (no login, nothing written), since HR went live (8 October, `804d85e`):
    `GET /hr` → 200 with the new HR page; `GET /hr/new`, `/api/hr` and `/api/hr-audits` → 404 (gone);
    `POST /api/hr/answer` with no login → 401. *(Before the go-live the line read "`GET /hr/new` → 404 while HR is
    off", with `PATCH /api/handbooks` 404/405 telling which deploy served; with the switch gone it answers 401.)*
  - **A 200 page contains "This page could not be found" twice.** That is Next's built-in not-found template, and
    `/compliance` has it too. A real 404 page has it six times.
- There is **no staging deployment**. "Staging" means the owner's laptop (`npm run dev`) pointed at the staging database. The only deployed app is production.
- **A `git push` to `main` deploys production.** Vercel builds on every push and reads its Environment Variables at build time. There is no separate "redeploy" step after a push. Changing a variable on its own also triggers a redeploy.
- The owner's laptop reads `.env.local`; production reads Vercel. They are separate. A model or switch changed in one is not changed in the other.
- Two Supabase databases: staging (`amzsavsrabrlcprltpom`) and production (`dsfwmafnphdlfogetsus`). The migration scripts print which one they target and refuse to run against production without the word `PRODUCTION` typed by a person.

## Before a release

All three must be true:

1. `npm run check` is green (Claude Code's report says so, with the test count).
2. `npm run check:live` has run on staging with every pending migration applied (Claude Code's report says so). A migration that adds or alters a tenant table does not go to production without this. **The owner's free run is `CHECK_LIVE_BASE_URL=http://localhost:3999 npm run check:live`**: nothing listens on 3999, so the table probes run and nothing paid is called (`CLAUDE.md` §3.11). A full run that drives the routes is paid and goes against an isolated Haiku server, when a brief asks for it (`docs/HOW-WE-BUILD.md` §3c).
3. The owner has done the manual tests in `docs/TESTING.md` for the feature being shipped, on the laptop against staging.

## The cron entries (`vercel.json`) — as of 8 October 2026 (HR Step 10, `DECISIONS.md` §178)

| Path | Schedule (UTC) | What it does |
|---|---|---|
| `/api/jobs/summarise` | `0 10 * * *` — 10:00 | Nightly summaries of conversations quiet 6 hours or more: the workspace's and HR's (HR's since the go-live, 8 October) |
| `/api/jobs/delete` | `30 10 * * *` — 10:30 | Clears transcripts 12 months after the last message |
| `/api/jobs/scan-documents` | `*/5 * * * *` | Documents sweep |
| `/api/jobs/audit-sections` | `*/5 * * * *` | Audits sweep |
| `/api/jobs/handbook-queue` | `0 10 * * *` — 10:00 | HR's night queue: queues the handbook checks that are due (live since 8 October; a 404 without the cron secret) |
| `/api/jobs/handbook-checks` | `*/5 * * * *` | HR's handbook sweep (live since 8 October; a 404 without the cron secret) |
| `/api/jobs/calendar-month` | `0 14 1 * *` — **the 1st at 14:00** | The monthly calendar email, one per company (Calendar step 11, `DECISIONS.md` §197). **It is the only job that mails every person at every company on a schedule nobody presses**, and the only one gated on the sending domain — see the calendar routine below |
| `/api/jobs/quality` | `30 13 * * *` — 13:30 | **Night Watch** (`docs/GAPS-PLAN.md` decision 75, added 5 November 2026). Eleven read-only counts over the previous **Pacific** day across every company, written to `quality_reports` and mailed to the owner. **It calls no model and writes nothing but its own report.** See the drift note below |

**THE PLAN AND THE CEILING, read from the dashboard and the docs page on 5 November 2026:** the project is on
**Vercel Pro**, and vercel.com/docs/limits (dated **2026-08-03**) lists **Cron Jobs per project at 100 on every
plan**. **Eight are in use.** *Older copies of that page said 40 on Pro, which is why the number is written here
with the date of the page it came off rather than from memory — if it is ever load-bearing, read it again.*

The summary job and the deleter ran at 03:00 and 03:30 UTC until 8 October.

> ### ⚡ 13:30 UTC IS 05:30 PACIFIC IN WINTER AND 06:30 IN SUMMER. THE FILE CANNOT SAY OTHERWISE.
>
> Vercel's schedules are UTC — that is what this table's heading means — and `vercel.json` has no way to
> name a timezone. The owner asked for Night Watch at **05:30 Pacific**, so it is pinned at **13:30 UTC**,
> which is 05:30 PST and **06:30 PDT**. It walks an hour later from the second Sunday in March to the first
> Sunday in November, every year, and nothing can be done about that in this file.
>
> **The job itself does not care, and that is deliberate.** It computes its own window from `now()` in
> `America/Los_Angeles` (`lib/quality.ts` `pacificWindow`), so it always reads the whole of the previous
> *Pacific* day whatever hour it fires — and **the email's first line states the window it covered, with
> the date**. Had it instead read `current_date - 1`, the report would have covered Tuesday 16:00 to
> Wednesday 16:00 Pacific and called it Wednesday. That is not hypothetical: eight `document_scans` rows
> dated 4 November in UTC all landed between 00:00 and 00:40 UTC, which is 4pm Pacific on the **3rd**.
>
> It runs three hours after the summariser and the deleter, so nothing it reads is still moving.

**Since 5 November 2026 Night Watch does this check every day and mails it.** The *jobs' pulse* block in
its email names every job, when it last started and whether it left a row open — so the routine below is
now the thing to do when the email itself does not arrive, rather than every morning.

**The morning after a deploy:** check `job_runs` — a `summarise` row started after 10:00 UTC (HR conversations
included since HR went live), a `delete` row after 10:30 UTC, and `handbook_checks` rows from the night queue and the
sweep, each with `finished_at` set. The queue and the sweep both write under the job name `handbook_checks`; each
row's counts show which job wrote it (`job: 'queue'` for the night queue). The two read-only queries are in
`docs/HANDOFF-FROM-HR.md` §7 item 3.

## The procedure

All commands in Terminal 3, from `/Users/bhaskar/CompliBoard/compliboard-code`.

> ### ⚠ THAT PATH WAS WRONG UNTIL 6 NOVEMBER 2026, AND THE WRONG ONE STILL EXISTS ON THE DISK.
>
> This line read *"from `~/Desktop/Compliboard`"*. **That directory is a real, second checkout of this
> same repository**, and it is three weeks and eleven migrations behind:
>
> | | the live repo | the Desktop copy |
> |---|---|---|
> | path | `/Users/bhaskar/CompliBoard/compliboard-code` | `/Users/bhaskar/Desktop/compliboard` |
> | HEAD | current | **`ff94757`**, *"Calendar attempt 1: park the E10 independent review"*, **14 October 2026** |
> | migrations on disk | 96 — `000`…`095` | **85 — `000`…`084`** |
> | `git status` | — | **clean**, and its `origin/main` ref is stale too, so **it looks up to date from inside** |
>
> Both have the same `origin`, so every command in this file would have *worked* there and done the
> wrong thing: `npm run db:migrate:prod` would have offered an eleven-migration-old chain, and
> `git push` would have pushed a 14 October branch. **Nothing like that happened** — the owner has
> always run from the live path — which is exactly why it went unnoticed: the document was wrong and
> the habit was right, and only someone following the document instead of the habit would have found it.
>
> **The Desktop copy is not deleted here** — deleting a checkout is the owner's call, not a
> housekeeping edit. If it is kept, it is worth a `README` inside it saying what it is.

**Step 1 — see what's pending on production.**
```
npm run preflight
```
It prints every migration on disk, every one applied on production, and the difference. Read the pending list. It must be exactly the migrations this release adds and nothing else. If it names anything unexpected, stop.

**Step 2 — apply them.**
```
npm run db:migrate:prod
```
It shows the production ref, lists the pending files again, and asks for the word `PRODUCTION`. Check the list matches step 1, type it, wait for "Finished". It regenerates `lib/database.types.ts` from production afterwards.

**Step 3 — variables, only if this release adds any.**
Vercel dashboard → the project → Settings → Environment Variables → Add Environment Variable. Key, value, tick **Production**, Save. One at a time. Keep secrets (like `CRON_SECRET`) in a note; Vercel hides them after saving. Claude Code's report names any new variable a release needs.

**Step 4 — confirm the tree is clean and the types agree.**
```
git status --porcelain && npm run typecheck
```
Empty status (or only `lib/database.types.ts`) and a green typecheck. If the types file changed after step 2, commit it.

**Step 5 — push.**
```
git push
```
Watch the Vercel dashboard until the deployment is green.

**Step 6 — prove it on the live site.**
Sign in with a test account and run the first three manual tests for the feature: for the research section, ask a question, ask a follow-up, attach a PDF. Only then is the release done.

## THE CALENDAR'S RELEASE ROUTINE — written 16 October 2026 at step 14 (`DECISIONS.md` §200)

*Every command below is one the owner pastes, in this order. Claude Code has run none of them. The
branch is `calendar-v2`, **22 commits ahead of `origin/main` and 0 behind** (read 16 October); the
pending migrations are **073–078**, six of them, and `npm run preflight` says so in full.*

**WHAT CAN GO TODAY AND WHAT WAITS FOR THE DNS.** The gate is on the *email*, not on the release:

| | |
|---|---|
| **Today, with no DNS** | the backup (2), the migrations (3), `AI_MODEL_CALENDAR` (4), the merge and push (5), the free checks (6), the guard's own probe (7), the one paid answer (8), the morning after (9). **The whole Calendar works for a signed-in person** — the dates, the chat, the queue, the drawer, the feed, printing. |
| **Waits for the DNS (step 0)** | **the monthly email, and only that.** Until the domain is verified and step 0.3 is pushed, the 1st-of-the-month job refuses itself and nobody is emailed. That is the designed state; `job_runs` records each refusal. |

If the DNS is verified before 1 November, nothing else is needed — the cron sends on its own. If it
is not, the first email is simply the first of December, and no customer sees anything missing.

> ### ⛔ STEP 0 IS A GATE, NOT A STEP: THE SENDING DOMAIN.
>
> Every product email today is sent `from: CompliBoard <onboarding@resend.dev>`. **That is Resend's
> shared sandbox address, not a CompliBoard one.** The three existing emails (documents, audits, HR
> checks) are each a reply to something a person just did, and they have been going out that way
> since June. The monthly calendar email is different in kind: it goes **to every person at every
> company**, on `0 14 1 * *`, with nobody watching. On production `NOTIFY_TEST_TO` is absent by
> design, so there is no test address to catch it.
>
> **So the code refuses rather than trusting this page.** `lib/email.ts` `sandboxSenderRefusal`:
> on production, with the sandbox sender still in place, the job claims nothing, sends nothing,
> prints `CALENDAR EMAIL NOT SENT: …` and writes the reason onto its `job_runs` row. A dry run is
> still let through, because it sends nothing by construction. **Until step 0.3 is done, the first
> of the month is safe and the email does not go out.** That is the intended state, not a failure.

**Step 0.1 — add the domain in Resend.** Resend dashboard → Domains → Add Domain. **Use a
subdomain**, e.g. `send.compliboard.com`: the root `compliboard.com` already carries the Framer
marketing site's records, and a sending subdomain keeps the two sets of DNS from ever being
confused with each other. (The From address can still read `dates@compliboard.com` if you prefer;
the records are what must live on the subdomain.)

**Step 0.2 — add the records your dashboard prints, not the ones in any guide.** Resend's Records
tab shows the exact records for *your* domain. Historically that is three — an **MX** for the
return path, a **TXT** SPF record, and a **TXT** DKIM record at `resend._domainkey` — but Resend's
own troubleshooting page says **domains added after August 2026 may be given CNAME records
instead**, and this domain would be added now. **Copy what the dashboard shows.** Three things go
wrong most often, all of them avoidable:

- the DKIM value gets truncated or picks up a stray quote on paste — it is the longest value and the
  usual culprit;
- some registrars append your domain to an MX value, which breaks it — a trailing dot fixes it;
- on Cloudflare, a CNAME must **not** be proxied (grey cloud, not orange).

Confirm from the command line before clicking Verify, so a failure is the registrar's and not a
mystery (replace the names with the ones the dashboard gave):

```
nslookup -type=TXT resend._domainkey.send.compliboard.com
nslookup -type=TXT send.compliboard.com
nslookup -type=MX  send.compliboard.com
```

Then press Verify in Resend. It is usually minutes; DNS can take up to 72 hours, and the dashboard
has a **Restart verification** button for when records were fixed after a failed attempt.

**Step 0.3 — the one commit that moves all four senders.** Four `from:` lines, read from the files
on 16 October. Change all four in one commit so none is left behind, and give the three older ones
the guard at the same time:

| File | Line | What it sends |
|---|---|---|
| `lib/email.ts` | `SANDBOX_FROM` | the constant the calendar job uses — **change this one and the calendar email moves** |
| `lib/documentBatch.ts` | 215 | the Documents batch email |
| `lib/auditNotify.ts` | 186 | an audit run finished |
| `lib/handbookCheckNotify.ts` | 103 | an HR handbook check finished |

*(There is a **fifth** `from:` — `app/api/feedback/route.ts:11` — and it is deliberately not in
that table. It goes to `FEEDBACK_EMAIL`, the owner's own inbox, never to a customer, so the gate
does not apply to it. Move it with the rest if you like the tidiness.)*

> **Why the three older senders do NOT carry the guard today.** All three send from the sandbox
> address on production **right now**. Switching the guard on for them in this release would
> silence three emails that work — a change nobody asked for, shipped in the release of something
> else. They take `sandboxSenderRefusal` in the commit above, where it is inert from the moment it
> lands. `tests/unit/calendarEmail.test.ts` holds a test that **fails** when their `from:` lines
> change, and the sentence it fails on says to give them the guard.
>
> **And one question only the Resend dashboard can answer**, worth asking while you are in it:
> the shared sandbox sender is normally limited to the account's own verified address. If that is
> true here, the audits/documents/HR emails have never reached anyone but you — check
> Resend → Logs for a delivery to an address that is not yours. This is a hypothesis; the dashboard
> settles it. Nothing in this repository can.

---

**Step 1 — see what's pending.** As the generic procedure, `npm run preflight`. **It must say
`PENDING COUNT: 6`** and name exactly `073`–`078`. It said that on 16 October: 79 files on disk,
73 rows in production's history.

**Step 2 — take a backup first. THIS STEP IS NEW AND THIS FILE HAS NEVER CARRIED ONE.** Every
release before this one was purely additive — new tables the old code ignores — so there was
nothing a rollback could not survive. **073 is the first migration that changes a table holding
customer rows**: it drops `completed`, `completed_at`, `category`, `is_recurring` and
`recurrence_period` from `calendar_events`, over **47 real rows**, and a dropped column is not
additive and cannot be reverted by reverting a commit.

`.env.local` is not loaded in your shell, so the ref is read out of it on the same line
(that is the only reason this looks long):

```
REF=$(grep -m1 '^SUPABASE_PROD_REF=' .env.local | cut -d= -f2) && \
OUT=~/Desktop/prod-calendar-backup-$(date +%Y%m%d).sql && \
npx supabase db dump --project-ref "$REF" --linked --data-only -s public -f "$OUT" && \
wc -l "$OUT" && grep -c calendar_events "$OUT"
```

The last two numbers are the check: a line count that is not zero, and `calendar_events` appearing
in the file. A dump that wrote nothing looks exactly like a dump of an empty database. Supabase
also takes its own backups — Dashboard → Database → Backups shows the retention on this plan — but
this one you can point at by name, which is what you want at 2am.

**Step 3 — apply 073–078.** `npm run db:migrate:prod`, the typed `PRODUCTION`, as the generic
procedure. **What production will do, read from production on 16 October so the numbers are not a
surprise:**

| | |
|---|---|
| `calendar_events` before | **47 rows**, 2 companies, 0 with a null `company_id`, 0 with a `document_id`, 0 `completed`, all `category = 'compliance'` |
| 073 makes them | all **`confirmed`**, all `source = 'person'` (no row names a document), 24 `recurs = true` |
| the period words | 19 `annually` → `year`, and **3 `biennially` → `2 years`** — the product's own word for it (*changed 16 October 2026, after production was read; `DECISIONS.md` §200a*). **Only 2 rows lose their period, both `every 3 years`**, because there is no three-year word and `period = '3 years'` is refused by 073's own CHECK (23514, proved on staging). Those two become "repeats — how often wasn't read" and appear in the how-often picker on *Dates to confirm* (decision 23) — correct behaviour, and **two** rows a person will be asked about, not five |
| 074 then files | **27 rows and 27 stamps** — 27 document deadlines on a current scan, all eligible, all fileable, **0 undated one-offs skipped**, 27 distinct keys. All 27 belong to **one** company, which has **0 calendar rows today**, so its *Dates to confirm* badge goes from 0 to 27 and 7 of those repeat with no day yet |
| `calendar_events` after | **74 rows** |
| nothing already exists | `calendar_mailings`, `calendar_feed_tokens`, `calendar_v`, both new indexes, both 078 functions, `calendar_events.status/source/replaced_by` and `audit_findings`'s `unique (company_id, id)` — **all eleven absent**, checked with controls that proved the probe could see what *is* there |

**Step 3a — apply 079, and read what it moves first** *(added 19 October 2026, Calendar step 14b;
`DECISIONS.md` §201)*. The same command and the same typed `PRODUCTION`. **It writes no row** —
everything it changes is arithmetic inside `calendar_v` — but it changes what production *shows*,
and these are production's own figures, read with one SELECT before the file was written:

| | |
|---|---|
| live rows on production | **74** |
| had a day the calendar could place | **47** |
| **repeating, with a DAY and no how often** | **20 — these appear on the grid and in the list for the first time**, and in the Dashboard's "Upcoming — next 30 days" and the monthly email's due section with them |
| of those, a day already behind us | they will read **"passed N days ago"**, correctly: there is no next occurrence to count to, so the day the product shows is the day that has gone |
| repeating with no day at all | **7**, which stay off both views and are listed on *Dates to confirm* under **"Needs a day or how often (7)"** |
| the monthly email's undated line | falls from **27 dates** to **7**, and now points at that section |

Read it back the way the rest of this file does — from the database, not from the exit code:

```bash
npx supabase db query --project-ref "$SUPABASE_PROD_REF" --linked --agent no -o json \
  "select count(*) filter (where next_due is not null) as on_the_calendar,
          count(*) filter (where next_due is null)     as needs_a_day
     from public.calendar_v
    where status in ('proposed','confirmed') and replaced_by is null;"
```

**Expect `on_the_calendar` 67 and `needs_a_day` 7** (47 + 20). If the first number does not move,
079 did not run, whatever the command printed.

> **DONE 19 October 2026.** The owner applied it, and the query above came back **`on_the_calendar` 67,
> `needs_a_day` 7** — the expected numbers to the row. 20 dates moved onto the grid; one of them has a day behind
> it and now reads "passed", the other 19 passed rows being one-offs as before. Kept here as the routine's step
> because the same reasoning applies to any later migration that changes what `calendar_v` computes.

**Step 4 — the variables, BEFORE the push.** A variable change is itself a redeploy, so doing them
first means the deployment that first serves the Calendar already has them. Vercel → Settings →
Environment Variables, tick **Production**, Save.

| Variable | Value | Why |
|---|---|---|
| `AI_MODEL_CALENDAR` | `claude-opus-5-5` | **The one addition this release needs.** Unset, the Calendar's answers fall back to `AI_MODEL_PROSE`, which is the same model — so nothing moves today, and that is exactly the problem: the choice would be an accident of a fallback chain rather than a decision anybody can read back. Set it and it is in this table. `lib/ai.ts:151` |

And four this release reads and production **already has** — nothing to do, listed so nobody adds a
second copy: `NEXT_PUBLIC_APP_URL` (the links in the email and the date drawer), `RESEND_API_KEY`,
`CRON_SECRET` (the job's only door), `AI_EFFORT` (`medium`).

Two that must stay as they are:

- **`NOTIFY_TEST_TO` stays ABSENT.** Set on production, every customer's calendar email goes to that
  one address instead of to them. The line at the foot of this file already says it; it matters more
  now, because this is the first email with no human in the loop.
- **`ASK_CONTEXT_BUDGET_TOKENS` stays unset**, which means 120,000 tokens of context per answer
  (`lib/ask/calendarBrief.ts:39`). Set it only to make an answer cheaper on purpose.
- **There is no search cap for the Calendar's answers**, by inheritance: `AI_SEARCH_MAX_HR` is unset
  and the Calendar reads the same "no limit". Step 13 measured an answer at **$0.157–$0.273 capped
  at two searches**, so uncapped is a floor, not a ceiling. If that is not acceptable, it is a code
  change and not a variable — say so and it gets one.

**Step 5 — merge and push.** `main` has not moved since 9 October (`54ec6ae`), so this is a
fast-forward and there is nothing to resolve:

```
git status --porcelain && npm run typecheck     # empty, green
git checkout main && git merge --ff-only calendar-v2 && git push
```

Watch Vercel until the deployment is green. *(If `main` has moved by the time you run this, stop:
the merge wants looking at, not forcing.)*

**Step 6 — the free checks on production.** No login, nothing written, nothing paid.

> **`npm run check:live` is NOT one of them, and cannot be made into one.** It signs in as the
> staging fixture `testgamma@example.com` and **writes a probe row into every tenant table**, and it
> builds its database client from `NEXT_PUBLIC_SUPABASE_URL` — staging — so pointing
> `CHECK_LIVE_BASE_URL` at production would drive production's routes with a staging token (401 on
> everything) while still writing to staging. It stays on staging, where Claude Code runs it.
> `scripts/check-live.js:66–92`.

These are the calendar's equivalents, in the shape of the existing free checks above:

```
curl -s -o /dev/null -w '%{http_code}\n' https://compliboard.vercel.app/calendar
curl -s -o /dev/null -w '%{http_code}\n' -X POST https://compliboard.vercel.app/api/calendar/answer
curl -s -o /dev/null -w '%{http_code}\n' -X POST https://compliboard.vercel.app/api/jobs/calendar-month
curl -s -o /dev/null -w '%{http_code}\n' 'https://compliboard.vercel.app/api/calendar/feed/not-a-real-token'
```

Expect **200** (the page shell, as every signed-in page returns), **401** (no login), **404** (no
cron secret — the job must not even admit it exists), **404** (an unknown feed token). Then sign in
and look at `/calendar`: the four tabs, the counts, and the *Dates to confirm* badge reading what
step 3's table predicted for your company.

**Step 7 — prove the guard, for free, on production.** One call, and it is the only way to see the
gate from the outside:

```
SECRET=$(grep -m1 '^CRON_SECRET=' .env.local | cut -d= -f2-) && \
curl -s -X POST -H "x-cron-secret: $SECRET" \
  'https://compliboard.vercel.app/api/jobs/calendar-month?month=2026-12' | python3 -m json.tool
```

*(`CRON_SECRET` in `.env.local` and the one on Vercel must be the same value for this to work; if
it answers 404, that is what to check first.)*

Before the DNS is verified this answers **503** with `"refused": "the sender is still
onboarding@resend.dev…"`, and `calendar_mailings` stays empty for that month. After step 0.3 it
sends. **Either answer is information and neither costs anything.** To see what the email would
*say* without sending it, add `&dryRun=1`: a dry run claims nothing, sends nothing, and reports
`would_be_refused` so you can tell the guard is armed.

**Step 8 — the one paid check.** Sign in as your own company and ask the Calendar one question
about a date you have. **About $0.20** at production settings (step 13 measured $0.157–$0.273 with
searches capped at two; production has no cap, so treat $0.20 as the floor). Read the answer
against the three things step 13 found Opus does well: it cites official sources, it says which
document a date came from, and it says *"I can't tell you yet"* where it does not know. If it
asserts a rule number with no source, that is the one failure worth reporting.

**Step 9 — the morning after, and then the 1st.** The generic morning-after paragraph plus one
calendar row:

```sql
-- the overnight jobs, as usual, and the calendar email's own row if the 1st has passed
select job, started_at, finished_at, ok, counts, errors
  from job_runs where started_at > now() - interval '36 hours' order by started_at desc;
```

There will be **no `calendar_month` row until the 1st** — it is a monthly cron, so its absence on
the 17th is correct and not a failure. On **1 November, after 14:00 UTC**, that row is the whole
step 15:

```sql
select company_id, month, sent_at, sent_to, error from calendar_mailings where month = '2026-11';
```

One row per company with a person, `sent_at` stamped, `sent_to` holding the real addresses, `error`
null. **Four people across four companies** is what production holds today (10 companies, 6 of them
with nobody on them, which the job skips as "nobody to send to"). Every one of those four companies
has exactly **one site**, so no email in this release groups its dates by site (decision 24).

## THE DASHBOARD'S RELEASE ROUTINE — written 20 October 2026 at step 9

> ### ✅ RUN ON 20 OCTOBER 2026. Migrations **080** and **081** are on production; `main` is at
> ### **`3c2c2bf`**, and the hotfix **`f4e09d4`** followed the same day.
>
> Read back from production after the migrations, from the database and not from the exit code:
> `newest` **081** · both counter columns · `welcomed_at` present · `usage_counters` **2 rows → 10**,
> CB-Test-3 at `files_read` 15 · `questions_answered` 16 · `audits_done` 2 · `checklists_created` 2
> and every other company 0 · 0 · 0 · 0, exactly the figures step 3 recorded in advance ·
> `has_column_privilege('authenticated','profiles','company_id','UPDATE')` **false**, where it was
> **true** that morning · `help_plain` filled for all 22 company-scope questions and none of the 73
> site-scope ones · the three label maps · the five triggers and the guard · `welcomed_at` null on
> all four profiles.
>
> **The free checks found one defect, and it was the owner who found it.** `/audits?run=<id>` opened
> a report the X could not close. Fixed the same day as `f4e09d4`; `DECISIONS.md` §206 has the cause.
> **Check 11 below is the rule that came out of it.**

*Every command below is one the owner pastes, in this order. Claude Code has run none of them
against production and pushes nothing. The branch is `dashboard`, **9 commits ahead of `main` and 0
behind** (read 20 October: `main` is at `fa26070`, unmoved since the branch was cut, so step 4 is a
fast-forward); the pending migrations are **080 and 081**, two of them, and `npm run preflight` says
`PENDING COUNT: 2` and names both.*

**There is no step 0 and no gate.** Nothing in this release sends an email, calls a model, or needs
a variable. Every live check at step 5 is free.

### What goes out

| | |
|---|---|
| **The Dashboard** | the shared 900 column, the welcome title, four numbers from `usage_counters`, Upcoming, Recent audits, three questions a day |
| **Login lands on `/dashboard`** | it landed on the marketing homepage until now |
| **The sidebar** | the owner's order, "Documents" and "Audit Workspace", a hairline, the active page marked as a workspace marks its active tab, no green box, plain grey counts |
| **The breadcrumb goes** | `/ Dashboard` and `/ My Account` beside the wordmark; six of the eight signed-in pages never had one |
| **080** | `files_read` and `audits_done` kept by database triggers, backfilled once; `profiles.welcomed_at`; **the `profiles` UPDATE grant narrowed to two columns** |
| **081** | `switches.help_plain` for all 22 company-scope questions, eleven questions reworded, `allowed_value_labels` for the three option switches |
| **Two shared files move with it** | `lib/calendarView.ts` — a date's state leads its meta line, so a long document title can no longer cut "not confirmed" off (the Calendar's list changes too, deliberately); `app/audits/page.tsx` — the run-naming words move to `lib/auditView.ts`, same words, now shared |

### Step 1 — the backup

**Production SQL editor → run each, Download CSV, keep the three files together with the date.**
These are the three tables 080 and 081 change, and nothing else in this release writes a row.

```sql
select * from public.usage_counters order by company_id;
select * from public.profiles order by id;
select * from public.switches order by id;
```

`usage_counters` holds **2 rows** today and `profiles` **4**; `switches` is 95 rows of reference
data and is the one worth having, because 081 rewrites 22 of its `question_plain` values in place.
**A switch row is not versioned** — unlike a requirement, which gets a new version and an
`effective_to` — so the CSV is the only copy of the old wordings once 081 runs.

### Step 2 — preflight, and read the pending list

```
npm run preflight
```

**Expect `PENDING COUNT: 2`**, with `080_dashboard_counters.sql` and
`081_a_question_says_what_counts.sql` named in `INPUT 1 minus INPUT 2`, and
`INPUT 2 minus INPUT 1` empty. If it says anything else, stop: the subtraction is checkable without
trusting the script, and both lists are printed.

### Step 3 — the migrations

```
npm run db:migrate:prod
```

Type `PRODUCTION` when asked. Both files carry a self-test that fails loudly and rolls the whole
migration back; **080's refused once on staging over an aliasing bug and 081's refused once over
its own check being too blunt**, and in both cases nothing was applied. If a self-test fires here,
stop and read it: the migration failing is not the same as the migration being wrong.

**Read the result from the database, not from the exit code:**

```bash
npx supabase db query --project-ref "$SUPABASE_PROD_REF" --linked --agent no -o json \
  "select max(version) as newest,
          (select count(*) from information_schema.columns
            where table_schema='public' and table_name='usage_counters'
              and column_name in ('files_read','audits_done')) as counter_cols,
          (select count(*) from information_schema.columns
            where table_schema='public' and table_name='profiles' and column_name='welcomed_at') as welcomed_at,
          has_column_privilege('authenticated','public.profiles','company_id','UPDATE') as can_still_move_company,
          (select count(*) from public.switches where scope='company' and help_plain is not null) as helped
     from supabase_migrations.schema_migrations;"
```

**Expect `newest` 081, `counter_cols` 2, `welcomed_at` 1, `can_still_move_company` FALSE, `helped`
22.** `can_still_move_company` is the one that matters most: it is **true on production today**, and
080 is what makes it false. Until then a signed-in person can move their own profile to another
company's id, because the UPDATE grant is table-wide and the policy had no `WITH CHECK`.

**What the backfill will write**, read from production on 20 October before any of this ran — so
the numbers can be checked afterwards rather than taken on trust:

| Company | `files_read` after | `audits_done` after | had a counter row |
|---|---|---|---|
| CB-Test-3 | **15** | **2** | yes |
| the other 9 companies | 0 | 0 | one of them yes, eight no |

The backfill inserts a row for every company, so `usage_counters` goes from **2 rows to 10**. It
does **not** touch `questions_answered` or `checklists_created` — CB-Test-3's 16 and 2 stay exactly
as they are, because recomputing them from rows would make a counter go down, which decision 2
forbids.

**And 081 changes no stored answer, because there are none.** `company_switches` is **completely
empty on production** — 0 rows, no company has ever answered a switch — so the eleven reworded
questions have no answers behind them to be re-read under new wording. (The check that found that
was proved able to see a presence: the same query returns 16 rows on staging.)

### Step 4 — merge and push

`main` has not moved since the branch was cut (`fa26070`), so this is a fast-forward:

```
git status --porcelain && npm run typecheck     # empty, green
git checkout main && git merge --ff-only dashboard && git push
```

Watch Vercel until the deployment is green. *(If `main` has moved by the time you run this, stop:
the merge wants looking at, not forcing.)*

### Variables — none

**This release adds no environment variable and changes none.** Every file it touches was checked
on 20 October: not one reads `process.env`. Nothing here is behind a flag, and the pipeline
switches in `lib/pipelineConfig.ts` are not part of it.

### Step 5 — the free checks on production

Sign in as yourself. Nothing below calls a model, so the whole list is free.

| # | Check | What to see |
|---|---|---|
| 1 | **Log in** | you land on **`/dashboard`**, not the marketing homepage |
| 2 | **The welcome** | the title reads **"Welcome, ‹your first name›"** the first time — the first-visit wording — and the lede under it is *"This page will show what has been done and what is coming up. Three quick questions below get things started."* |
| 3 | **Reload** | now **"Welcome back, ‹name›"**, and the lede changes. This is `profiles.welcomed_at`, written once by the first view. It cannot be undone from the product — only the service role can clear it, so check 2 has one chance per person |
| 4 | **The four numbers** | they equal step 3's table. For a company with nothing, four **em dashes** in faint grey — never a 0 |
| 5 | **The sidebar** | Dashboard · Compliance Workspace · Audit Workspace · HR Workspace · Calendar · Documents — a hairline — Company information · My Account. The page you are on has **no green box**: the word in dark green with a 2px green underline, the same mark a workspace's active tab uses. Counts are plain grey numbers, no pill |
| 6 | **The breadcrumb** | there is none beside the wordmark, on any page. The logo is unchanged and still goes to `/dashboard` |
| 7 | **One Upcoming row** | click it: `/calendar?tab=calendar&date=…` opens with that date's drawer open. A date that is not yet confirmed reads **"not confirmed" first** in its grey line, before the date and the document — check the Calendar's own list tab shows it the same way |
| 8 | **One Recent audits row** | click it: `/audits?run=…` opens with that report open |
| 9 | **One question** | answer it. The card moves to the next question and says nothing about what the answer did. Then open **Company information** — the fact is there under its topic, reading *"you answered · ‹the question›"* |
| 10 | **The help line** | each question carries a grey sentence under it saying what counts. An option question draws its options as **words** — "Toll processor", not `toll_processor` |
| 11 | **A drawer opened from the address** | open `/audits?run=<id>` and press the X: the report closes and the address becomes `/audits`. Escape closes it too, and so does a click on the scrim. **This is the check the hotfix bought** — see the rule below |

**Nothing is paid and nothing is a model call**, including check 9: `/api/switches/answer` writes two
rows and recomputes obligations in code (`lib/obligationWriter.ts`), and nothing in its import
closure reaches `lib/ai.ts`.

> **One thing check 9 does that is worth knowing.** Answering a switch rewrites that company's whole
> `obligations` table. On a fixture with 16 facts that is 221 rows. Nothing in the product shows
> them — `/requirements` is the only page that does and **nothing in the app links to it** — so this
> is invisible work, not a visible change.

### After

- **`usage_counters` only ever goes up.** `check:live` seeds a real `document_scans` row and deletes
  its parent document afterwards, so **every `db:migrate` run against a database adds 1 to that
  company's `files_read`**. On staging the test company's number drifts upward per run. Production
  is not reachable by `check:live`, so this does not apply there — but it is why a staging number
  and a row count will not agree.
- **The three site-scope questions that cannot be answered Yes or No** are recorded as owed in
  `docs/HANDOFF-CODE.md` §7. Site questions are asked nowhere yet, so nothing on production shows
  them.

## MY ACCOUNT PART A'S RELEASE ROUTINE — written 21 October 2026 at step 11

*Every command below is one the owner pastes, in this order. **Claude Code has run none of them
against production and pushes nothing.** The branch is `account`, **12 commits ahead of `main` and 0
behind** — read 21 October: `main` is at `c22025b`, unmoved since the branch was cut, and
`git merge-base --is-ancestor main account` passes, so step 4 is a fast-forward. The pending
migrations are **082 and 083**, two of them, and `npm run preflight` says `PENDING COUNT: 2` and
names both.*

**There is no step 0 and no gate.** Nothing in part A calls a model: `npm run cost` read **$3.45 / 63
calls at the start and the end of every step from 5 to 10**. Every live check at step 5 is free.

> ### ONE THING IS KNOWN TO BE OFF ON PRODUCTION, AND IT IS NOT A DEFECT.
> Inviting a colleague **will not send an email** while the `from:` is `onboarding@resend.dev`. The
> route asks before it writes anything, so no invitation row is created, and the card says
> *"Invitations by email are not switched on yet. We will let you know when they are."* Check 8
> below expects exactly that sentence. It changes the day the Resend domain is verified, and
> `docs/TEST-AT-FINISH-LINE.md` → "My Account, part A" → B is the list to run then.

### What goes out

| | |
|---|---|
| **The Company tab** | the company's own facts, the name read-only, "What you do" typed with NAICS suggestions, the website, the main site, the three questions, the sites list and the site drawer |
| **The geocoder** | `lib/geocode.ts` — an address to the U.S. Census Bureau, back a state and a county in the formats the columns hold. Free, no key, and it is the authority the FIPS codes come from |
| **The People tab** | who can sign in, an invitation by email, `/join` where a colleague sets their own password, remove, and the per-person monthly-email switch the Calendar's job now reads |
| **Sign-in and Cancel** | your name, your email, a password changed by reset link; and board 5's two different things kept apart |
| **082** | `what_you_do`, `naics_code`, `library`, `trial_started_at`; the company NAME closed to a person at the grant level; the `entities` grants narrowed so a person may add and edit a site but never delete the main one; the `invitations` table; `profiles.calendar_email` |
| **083** | the main site's state, county and city mirrored onto the company row by a trigger, backfilled once, and those three columns closed to a person — plus `INSERT`/`DELETE` on `companies` revoked from `authenticated` |
| **Four shared files move with it** | `components/DashboardQuestions.tsx` (its answer control moved to a shared piece — the Dashboard renders identically); `app/api/jobs/calendar-month/route.ts` (sends only to people who still want it); `app/reset-password/page.tsx` (**gated on a real recovery, and its floor 6 → 10**); `app/company-information/page.tsx` + its route (the name, state and city leave its company block) |

### Step 1 — the backup

**Production SQL editor → run each, Download CSV, keep the four files together with the date.**
These are the four tables 082 and 083 change — by column, by grant, or by row.

```sql
select * from public.companies order by id;
select * from public.entities  order by company_id, is_primary desc;
select * from public.profiles  order by id;
select * from public.switches  order by id;
```

Read from production on 21 October 2026, so you know what to expect: **companies 10 rows,
entities 10 (every one of them a main site, 8 with a county, and **not one with an address**),
profiles 4.** `switches` is 95 rows of reference data and neither migration touches it — it is in
the list because it is the only table here whose rows are not versioned, so a CSV is the only copy
if anything ever goes wrong beside it.

**What the CSVs are actually for.** 083 rewrites `companies.state/county/city` from the main site.
Previewed against production the same day, **it would change 0 of the 10 rows** — every company
already matches its main site, because `create_primary_site` copied company → site at creation and
nothing on production has ever moved a site. So the backfill should be a no-op, and the
`companies` CSV is what proves it was.

### Step 2 — preflight, and read the pending list

```
npm run preflight
```

**Expect `PENDING COUNT: 2`**, with `082_the_company_its_sites_and_who_can_sign_in.sql` and
`083_one_address.sql` named in `INPUT 1 minus INPUT 2`, and `INPUT 2 minus INPUT 1` empty. On
21 October it read 84 files on disk against 82 rows on production. If it says anything else, stop:
both lists are printed, so the subtraction is checkable without trusting the script.

### Step 3 — the migrations

```
npm run db:migrate:prod
```

It asks you to type **PRODUCTION**. Both migrations carry their own self-test — 082 has 66 checks
and 083 has 21 — and each runs inside the push's transaction, so a failure aborts and leaves no
version row.

### Step 4 — read back, from the database and not from the exit code

**Production SQL editor.** `CLAUDE.md` §3.7: twice in September a migration command appeared to run
and did nothing, and the only way to tell was to ask the database afterwards.

```sql
-- 1. both are recorded
select version, name from supabase_migrations.schema_migrations order by version desc limit 3;

-- 2. the five columns a person may still write on companies, and the thirteen they may not
select c.column_name,
       has_column_privilege('authenticated','public.companies',c.column_name,'UPDATE') as may
  from information_schema.columns c
 where c.table_schema='public' and c.table_name='companies' order by 2 desc, 1;

-- 3. INSERT and DELETE are gone for a person; the service role keeps everything
select r.rolname, p.p, has_table_privilege(r.rolname,'public.companies',p.p) as holds
  from (values ('anon'),('authenticated'),('service_role')) r(rolname)
  cross join (values ('SELECT'),('INSERT'),('UPDATE'),('DELETE')) p(p) order by 1,2;

-- 4. the mirror is in place and aimed at the right columns
select t.tgname, pg_get_triggerdef(t.oid)
  from pg_trigger t join pg_class c on c.oid=t.tgrelid
 where c.relname='entities' and t.tgname='entities_mirror_main_site';

-- 5. and every company still matches its main site (the backfill's own test, after the fact)
select count(*) as rows_that_differ
  from public.companies c join public.entities m on m.company_id=c.id and m.is_primary
 where (m.state  is not null and m.state  is distinct from c.state)
    or (m.county is not null and m.county is distinct from c.county)
    or (m.city   is not null and m.city   is distinct from c.city);

-- 6. invitations exists, with no DELETE for a person and no token they can read
select has_table_privilege('authenticated','public.invitations','DELETE') as can_delete,
       has_column_privilege('authenticated','public.invitations','token','SELECT') as can_read_token;
```

**Expect:** 083 newest · five writable columns (`industry`, `naics_code`, `obligations_computed_at`,
`website_url`, `what_you_do`) and thirteen closed · `authenticated` holding **SELECT only** where it
held `SELECT, INSERT, UPDATE, DELETE` that morning · the trigger `AFTER INSERT OR UPDATE OF state,
county, city … WHEN (new.is_primary)` · **0 rows that differ** · `can_delete` **false** and
`can_read_token` **false**.

### Step 5 — merge and push (the owner)

```
git checkout main
git merge --ff-only account
git push origin main
```

`--ff-only` is the point: if it refuses, `main` has moved since the branch was cut and the merge
needs looking at rather than forcing. Then watch Vercel go green before step 6.

### Variables — none

**Nothing new.** Read from the branch's own diff on 21 October: the only variables any changed file
reads are `GEOCODER_URL`, `NEXT_PUBLIC_APP_URL`, `RESEND_API_KEY`, `NOTIFY_TEST_TO` and `VERCEL_ENV`
(the rest are read by scripts that never run in a deployment).

| Variable | What to do | Why |
|---|---|---|
| `GEOCODER_URL` | **nothing** | `lib/geocode.ts:147` is `process.env.GEOCODER_URL ?? CENSUS_ONELINE_URL`, so unset means the Census endpoint, which is what you want. Set it to an **empty string** only to switch the geocoder off — every address then reads "not matched", every site still saves, and the person is told |
| `NEXT_PUBLIC_APP_URL` | **nothing** | already set; it is the origin of the `/join` link. `NEXT_PUBLIC_*`, so it is inlined at build time and must exist before the push that builds — it does |
| `RESEND_API_KEY` | **nothing** | already set since June |
| `NOTIFY_TEST_TO` | **leave ABSENT** | set here, every invitation goes to that address instead of to the person invited |
| `VERCEL_ENV` | **nothing** | Vercel sets it. It is what makes the sandbox guard refuse on production and nowhere else |

### Step 6 — one measured walk against the BUILT app

The rule below this section, in every routine since 20 October. `npm run build && npx next start`,
then the walk — **not** `next dev`, which does not reproduce the class of bug the audits hotfix was.

### Step 7 — the free live checks on production

Signed in as yourself. None of these costs anything.

| # | Do this | Expect |
|---|---|---|
| 1 | Sign in | Lands on **`/dashboard`**, not the marketing homepage |
| 2 | My Account | Title **"My Account"** on the shared 900 column, five tabs: Company · People · Sign-in · Billing · Cancel. The address carries `?tab=` and closing anything never empties it |
| 3 | Company tab → the Company row | The name is **shown, not editable**, with *"Tied to your account and cannot be changed here. Write to us if the name is wrong."* and no control beside it |
| 4 | Sites → **+ Add a site** → a name and a **real street address** → Save | **The drawer closes**, and the new row shows the address **and its county** — read from the address by the geocoder, never typed |
| 5 | Open the main site in the drawer | The grey line names its state and county; **there is no "Remove this site" button at all** |
| 6 | Open the site you just added → Remove this site → Remove it | It goes. (A site with dates or requirements attached is refused instead, with the database's own sentence naming what is attached) |
| 7 | Three things we need to know | Three questions with their help lines; Change answers one; the Dashboard stops asking that one |
| 8 | People tab | Your own row with the **You** pill, the monthly-email switch on it, and **no Remove on yourself**. Then **Send the invitation** → *"Invitations by email are not switched on yet. We will let you know when they are."* and **no Invited row appears** |
| 9 | Sign-in tab | Your name, your email, and the Password row reading *"To change it, we'll send a link to ‹you›."* with **Send me a reset link**. **Do not press it** until the Resend domain is live |
| 10 | Cancel tab | ***Rewritten 23 October 2026 (My Account step 19): the row is no longer inert.*** With **no subscription** — which is what a trial company has — the "Stop paying" row reads *"You have no subscription yet, so there is nothing to stop. Your trial runs on its own."* and **there is no button**. With a subscription it reads the cancellation sentence and offers **Cancel the subscription**, which opens Stripe's own portal. Then the download row, and the red box naming your company. **Do not type the name** |
| 10a | **Billing tab** | ***New at step 19.*** Plan **$199 a month**; Status **Trial** with the days left and *"Your trial ends ‹date›. Add a card before then and nothing changes on the day."*; Card **No card yet · Add a card**; the Stripe line with **Manage billing and invoices**; and **After the trial**'s three paragraphs. **Press neither button on a live customer's account** — both navigate to Stripe |
| 11 | Cancel tab → **Download my data** | A JSON file downloads. Open it: your company, your people, your documents **described**, your dates and requirements |
| 12 | Company information | The company block shows the name read-only AND the main site's address read-only with **"Change it on My Account"**; saving the industry still works |
| 13 | The address line on that page | **No part is said twice** — "1221 SW 4th Ave, Portland, OR 97204, Multnomah County, Oregon", not "…, Portland, Multnomah County, Oregon" |

### After

`docs/ACCOUNT-PLAN.md` step 11 ticked, `main`'s new hash recorded here, and the morning-after
`job_runs` check. Part B (the front door) and part C (billing) are separate releases.

---

## ⚡ ONE WALK PER RELEASE AGAINST A PRODUCTION BUILD — every routine, from 20 October 2026

**`npm run build && npx next start`, not `npm run dev`.** In an isolated copy of the tree when the
owner's server is up on 3000, because a build empties `.next/`.

Walk the screens the release touched and press the things a person presses. It costs about a minute
of build time.

**Why it is here.** On 20 October the Dashboard's own free checks passed and the owner then found
that `/audits?run=<id>` opened a report the X could not close. Every automated gate was green, and
the first attempt to reproduce it against a dev server showed the X working perfectly: the bug exists
only on a production build, because `router.replace` will not navigate to the bare path of a
prerendered route (`DECISIONS.md` §206). **Every measured walk in this project before that day ran
against the dev server.** `docs/TESTING.md` carries the same rule.

## A HOTFIX — the short shape

For a defect found on production, code only, no migration.

1. **Branch from `main`** — `git checkout -b hotfix-<what> main`. Reproduce it first, on a
   production build, and say in one sentence what the cause is with file and line. A fix for a
   defect nobody has reproduced is a guess.
2. **The owner pushes**, after the gates: `git checkout main && git merge --ff-only hotfix-<what> &&
   git push origin main`. Then watch Vercel, and **run the one live check that proves the thing the
   customer saw** — for `f4e09d4`, open a report from `/audits?run=<id>` and press the X.

## Rolling back

- **Code:** revert the commit and push. Migrations stay; they're additive and the old code ignores them.
- **A switch or model:** change the Vercel variable. Rollback is one value, no push.
- **A migration:** don't. Additive migrations are left in place. If one must be undone, that is a new migration, written and reviewed like any other.

## Still owed before real customers (release gates)

- Credential rotation (see `docs/HANDOFF-CODE.md` and `TODO.md`).
- The privacy-policy line stating the retention promise (gate four): **full conversations are kept 12 months after the last message; summaries until the person deletes them** (Workspace Task 2, `lib/retention.ts`; `DECISIONS.md` §154). *(Corrected 4 October 2026: this line said transcripts are cleared 7 days after summarising — the rule before Task 2.)* The deleter that enforces it runs nightly from the cron release (`DECISIONS.md` §162).

## Variables currently set on Vercel Production (as of 4 Oct 2026, after the Workspace Task 6 release)

*(4 October 2026, at the close of the workspace work: **unchanged** by the Stage 4 Part 2 release (migration 065) and the cron release — both needed no variable; the cron release uses the `CRON_SECRET` already set.)*

**This list is the authoritative record of what Vercel holds.** `CLAUDE.md` §3.4a points here and deliberately does not keep a second copy: on 26 September that section and this one disagreed about whether the `AI_MODEL_*` variables are set at all, which made the model that reads a customer's document unknowable from the repository. It was settled by reading the dashboard, §3.4a was the one that was wrong, and the rule now is **the dashboard wins and this list gets corrected.** `DECISIONS.md` §136.

> ### THE MODELS, EFFORT AND SEARCH LIMITS IN PRODUCTION — 4 OCTOBER 2026 (THE OWNER), AFTER THE TASK 6 RELEASE.
>
> **Every value in this table is saved on Vercel Production as VISIBLE (not sensitive)**, so each can
> be read back from the dashboard — and **the dashboard wins** over this file. Line numbers are
> `lib/ai.ts` at `a701436`.
>
> | Variable | Production value (owner, 4 October 2026, visible) | Read by |
> |---|---|---|
> | `AI_MODEL_PROSE` | `claude-opus-5-5` | `lib/ai.ts:127` `TASK_MODELS.prose` |
> | `AI_MODEL_JUDGEMENT` | `claude-opus-5-5` | `lib/ai.ts:125` `TASK_MODELS.judgement` |
> | `AI_MODEL_SUBSTEPS` | `claude-opus-5-5` | `lib/ai.ts:133` `TASK_MODELS.substeps` |
> | `AI_MODEL_SUMMARY` | `claude-opus-5-5` (was Sonnet until 4 October) | `lib/ai.ts:134` `TASK_MODELS.summary` |
> | `AI_MODEL_DOCUMENT_SCAN` | `claude-opus-5-5` | `lib/ai.ts:141` `TASK_MODELS.document_scan` |
> | `AI_MODEL_DOCUMENT_DRAFT` | `claude-opus-5-5` | `lib/ai.ts:145` `TASK_MODELS.document_draft` |
> | `AI_MODEL_AUDIT` | `claude-opus-5-5` | `lib/ai.ts:152` `TASK_MODELS.audit` |
> | `AI_MODEL_CRITIQUE` | `claude-opus-5-5` | `lib/ai.ts:123` `TASK_MODELS.critique` |
> | `AI_MODEL_HOWTO` | `claude-opus-5-5` — **added 4 October with the Task 6 release** | `lib/ai.ts:157` `TASK_MODELS.howto` |
> | `AI_MODEL` (the fallback for all of them) | `claude-opus-5-5` | the whole `TASK_MODELS` block, `lib/ai.ts:115`–`:190`, and `TASK_MODELS.default` at `:190` |
> | `AI_EFFORT` | **`medium`** — **re-entered 4 October as visible.** Before that it was hidden and its value unknown, so **every production result before 4 October ran at an unknown effort**. `lib/ai.ts:895` `DEFAULT_EFFORT` is also medium, so unset would mean the same | `lib/ai.ts:897` `effortFromEnv` |
> | `AI_EFFORT_HOWTO` | **unset** — so "How do I do this?" falls back to `AI_EFFORT`, i.e. medium | `lib/ai.ts:915` `effortForHowto` |
> | `AI_SEARCH_MAX_HOWTO` | `6` — added 4 October with the Task 6 release | `lib/ai.ts:313`–`:315` `searchLimit` |
> | `AI_SEARCH_MAX_COMPLETE` | `8` — added 4 October with the Task 6 release | `lib/ai.ts:313`–`:315` `searchLimit` |
> | `AI_SEARCH_MAX_HR` | **not set; the testing step decides.** Unset means no limit for an HR answer's searches, as for the workspace's research answer (HR Step 6b, `DECISIONS.md` §169) | `lib/ai.ts` `searchLimit` |
> | `AI_MODEL_HR` | `claude-opus-5-5`, visible — **added by the owner on 8 October 2026 at HR's release** (HR Step 13, `DECISIONS.md` §181). Unset it would fall back to `AI_MODEL_PROSE` | `lib/ai.ts:163` `TASK_MODELS.hr` |
> | `AI_MODEL_HR_CHECK` | `claude-opus-5-5`, visible — **added by the owner on 8 October 2026 at HR's release** (the handbook check and the reading's outline calls). Unset it would fall back to `AI_MODEL_PROSE` | `lib/ai.ts:164` `TASK_MODELS.hr_check` |
> | `AI_MODEL_WEBSITE` | `claude-opus-5-5` — **to be added by the owner at RELEASE B** (My Account step 13, `ACCOUNT-PLAN.md` decision 9, `DECISIONS.md` §210). The one read of a new customer's website, after signup. **Unset it falls back to the JUDGEMENT tier**, which on production is also `claude-opus-5-5` — so leaving it out would work and would also mean the first thing this product ever says about a customer moves silently whenever the judgement tier moves. The two real cards were read on Opus 5.5 at **$0.0272 and $0.0312**; the staging walk on Haiku cost **$0.0036** | `lib/ai.ts` `TASK_MODELS.website` |
>
> ### ⚡ EVERY LINE NUMBER IN THE COLUMN ABOVE WAS RE-READ FROM `lib/ai.ts` ON 6 NOVEMBER 2026, AND ALL SIXTEEN WERE STALE.
> They were right when they were written and drifted as the file grew — `lib/ai.ts` has gained
> nineteen lines above `TASK_MODELS` since, and five tiers inside it (`hr`, `hr_check`, `calendar`,
> `documents`, `audits_chat`, `website`). The prose tier's `:108` had become `:127`, and every row
> was out by the same kind of margin; `AI_MODEL_DOCUMENTS` and `AI_MODEL_AUDITS_CHAT` further down
> this file were the only two correct, being the newest. **So each row now carries the symbol beside
> the number** — `TASK_MODELS.prose`, `effortFromEnv`, `searchLimit` — because a symbol cannot go
> stale and a line number always will. The two rows that already used the symbol form
> (`AI_SEARCH_MAX_HR`, `AI_MODEL_WEBSITE`) were the two that never needed correcting, which is the
> argument made for us. **Nothing about a value changed, only where to look for the code behind it.**

> **The 4 October correction it replaces:** the 3 October statement *"Every `AI_MODEL_*` variable set
> on Vercel Production is `claude-opus-5-5`"* was wrong for `AI_MODEL_SUMMARY`, which was Sonnet until
> 4 October. The owner then set every model variable to `claude-opus-5-5`, visible, and redeployed; so
> the Task 5 paid check on production ran first on Sonnet, then on Opus 5.5. `DECISIONS.md` §154, §156.

From June: `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `ANTHROPIC_API_KEY`, `RESEND_API_KEY`, `FEEDBACK_EMAIL`.

**Added 5 November 2026 — `QUALITY_EMAIL` (Night Watch, `docs/GAPS-PLAN.md` decision 75). A RELEASE NEEDS IT.**
One address: the only person `/quality` opens for, and the only recipient of the morning email. Set it to the
same address `FEEDBACK_EMAIL` holds.

> ### ⚡ THE VALUE IS `bhaskarc@compliboard.com`, ALL LOWER CASE — SET BY THE OWNER ON 6 NOVEMBER 2026, AND THE CASE IS WHY.
> It held **`BhaskarC@compliboard.com`** for Night Watch's first production run, and **that run's email did
> not send.** The reading itself was fine — `job_runs` `ba7d06f7`, `ok = true`, `errors []`, counts naming
> the Pacific day 2026-11-05 — and the refusal is on the row, whole, where the route puts it:
>
> *"You can only send testing emails to your own email address (bhaskarc@compliboard.com). To send emails
> to other recipients, please verify a domain at resend.com/domains, and change the `from` address to an
> email using this domain."*
>
> **What is proved:** the sender is still `onboarding@resend.dev` (S1), so the Resend account has no verified
> domain, is in testing mode, and will deliver to **its own address only**. **What is NOT proved, and is a
> hypothesis the next morning settles:** that the capital letters are what it refused. The refusal names the
> permitted address in lower case while the variable held `BhaskarC@`, and every send on record that worked
> from this address used the lower-case form — suggestive, not a cause anybody has seen.
>
> So **write it in lower case**, and read it back from the dashboard rather than from this file: a Vercel
> value is a dashboard fact and nothing in this repository can confirm one (§3.4a — the dashboard wins,
> this file records). **S1 removes the constraint entirely**: a verified domain and the one-line
> `SANDBOX_FROM` change let the report go to any address, and mend the other three senders in the same
> commit.

**Unset refuses everyone** — `requireOwner` (`lib/auth.ts`) answers 404
to every caller when it is blank, which is `cronVerdict`'s rule and is the safe reading of a missing value, so
forgetting it closes the page rather than opening it. It is not a secret and should be saved **visible**, so
it can be read back; `AI_EFFORT`'s hidden-and-forgotten value is why that matters.

**A NEW TABLE CAME WITH IT: `quality_reports` (migration 095).** One row per company per day plus one
`company_id = null` totals row that holds no row ids. **`anon` and `authenticated` are granted NOTHING on it**
— revoked from both and granted to neither, read back with `has_table_privilege` for all eight rights — and
RLS is enabled with no policy. The only reader is `app/api/quality/route.ts`, behind `QUALITY_EMAIL`, with one
named service-role SELECT. Migration 095 also **restates `job_runs_job_check` whole** to admit the eighth job
word, `quality`.

**And its email sends from the sandbox address on purpose.** `sandboxSenderRefusal` guards the two senders
that can reach a CUSTOMER; Night Watch's only recipient is the Resend account's own address, which is the one
address `onboarding@resend.dev` can reach. It uses `SANDBOX_FROM`, so **S1's one-line change reaches it** —
unlike the four senders that hold the address as a literal.

Added 23 Sep: `CRON_SECRET`, `AI_MODEL_PROSE`, `AI_MODEL_JUDGEMENT`, `AI_MODEL_SUBSTEPS`, `AI_MODEL_SUMMARY`, `AI_EFFORT`, `RESEARCH_PREFER_GOV`, `RESEARCH_SPECIALIST`, `RESEARCH_PROVENANCE`. *(Corrected 4 October 2026: `AI_EFFORT` was saved hidden on 23 September and its value was never recorded. On 4 October the owner re-entered it as visible `medium`; see the table above. Results on production before 4 October ran at an effort nobody can now name.)*

> ### THE WORKSPACE'S THREE RESEARCH SWITCHES ON PRODUCTION — CONFIRMED 8 OCTOBER 2026: ALL THREE `true`.
> Added on 23 September as SECRET variables, so their values could not be read back and were never recorded here.
> On 8 October the owner re-entered all three as **visible**, as he did for `AI_EFFORT` on 4 October:
> **`RESEARCH_PROVENANCE = true`, `RESEARCH_PREFER_GOV = true`, `RESEARCH_SPECIALIST = true`.**
> Each is ON only for the exact word `true` (any case, trimmed); unset or anything else is OFF
> (`lib/pipelineConfig.ts` pipelineSwitch). Each adds one block to the workspace's open research prompt after its
> role sentence, in this order (`prompts/checklist.ts` buildSystemPrompt):
> - `RESEARCH_PROVENANCE` — "Numbered sources in earlier answers in this conversation came from web searches run at
>   the time; treat them as real."
> - `RESEARCH_PREFER_GOV` — "When you cite sources, prefer official ones: the regulation itself, or the government
>   agency or regulator that enforces it. Use another source only when no official one covers the point, and say
>   so." (It governs the workspace's checklist too.)
> - `RESEARCH_SPECIALIST` — "Answer what was asked, then say what they didn't ask but need to know. Where the answer
>   depends on a fact you don't have, say which fact and what each answer would mean, rather than assuming. Write
>   for a busy owner: plain sentences, the most important thing first, and only as long as it needs to be. End with
>   one specific offer of what you could do next."
>
> **HR's answers and handbook checks read the same three settings** (`prompts/hr-answer.ts` hrAnswerPrompt builds
> the workspace's open research prompt and adds HR's one sentence; DECISIONS §175). Changing one changes both
> sections.

**`HR_ANSWER_USES_CHECK` — not set; the testing step decides** (HR Step 9, DECISIONS §177). A switch, off by default: on
only for the exact word `true`. Off, an HR answer is the baseline's; on, it is given each handbook's latest finished check.

**Added 4 Oct, with the Workspace Task 6 release (owner), all visible:** `AI_MODEL_HOWTO = claude-opus-5-5`, `AI_SEARCH_MAX_HOWTO = 6`, `AI_SEARCH_MAX_COMPLETE = 8`. `AI_EFFORT_HOWTO` is deliberately **not** set, so it falls back to `AI_EFFORT`. Migration 064 was applied first (`npm run preflight` afterwards: 65 on disk, 65 on production, `PENDING COUNT: 0`).

> ### ⚡ STRIPE — THREE VARIABLES, **NOT YET ON PRODUCTION**, ADDED TO THE CODE AT MY ACCOUNT STEP 17 (23 OCTOBER 2026).
>
> **None of these three is set on Vercel Production yet, and the code is written so that nothing
> breaks until they are:** `/api/billing/checkout` and `/api/billing/portal` answer **503** with
> "Card payment is not set up on this server yet. Nothing was charged.", and
> `/api/stripe/webhook` refuses every request. The Billing tab is still step 19's work, so no
> customer can reach any of them. Nothing is charged to anybody by this release.
>
> The owner holds **sandbox** values in `.env.local` as of 23 October 2026. Live values are step
> 20's by-hand list, together with the live product, the live price, the live webhook endpoint and
> the Billing Portal's default configuration saved in live mode.
>
> ### ⚡ STEP 20'S BY-HAND LIST, AS IT STANDS AFTER THE OWNER'S WALK — 27 October 2026
>
> Four findings came out of walking it with a real card, and each adds something to do in live mode
> that no test can do for us. `DECISIONS.md` §217–§221.
>
> | # | To do in LIVE mode, by hand | Why it cannot be skipped |
> |---|---|---|
> | 1 | Create the live **product and $199/month price**, and put the price id in `STRIPE_PRICE_ID` | Test and live price ids differ. The Billing tab's `$199` is a constant here and Stripe's truth there; **if they ever disagree the page is lying about a price** (§216 A) |
> | 2 | Save the **Billing Portal's default configuration** in live mode | The configuration object carries `livemode`, so test and live are separate records. With none saved, the portal 500s — and the portal IS "change the card", "see my invoices" and "stop paying" |
> | 3 | Register the **live webhook endpoint** and put its signing secret in `STRIPE_WEBHOOK_SECRET` | The CLI's test secret is a different value. Without it the route refuses every event with a 400 that is indistinguishable from a bad signature — and the mirror silently stops tracking Stripe (§220 is the repair, not a substitute) |
> | 4 | **Subscribe that endpoint to the six events** `lib/stripeWebhook.ts` handles | `checkout.session.completed`, `customer.subscription.created|updated|deleted`, `invoice.paid`, `invoice.payment_failed`. A missing one is a column that stops moving |
> | 5 | ⚡ **Issue `forever` coupons only** | §217: a coupon that zeroes only the FIRST charge on a no-trial session collects no card, and month two has nothing to charge. §221 gave the mirror the ability to SEE the difference and the page the words for it — but the chain that catches a lapsed repeating discount (`invoice.payment_failed` with no payment method → the seven-day grace) **has not been observed** and is recorded as owed |
> | 6 | After the first live checkout, **read the mirror back** and confirm the Billing tab's amount is the customer's own, not `$199` | §221: `next_charge_amount_cents` comes from `invoices.createPreview`, which is a second round trip per event. If it ever returns nothing the tab says "shortly" rather than inventing a price — which is correct and worth seeing once |
> | 7 | ⚡ **Items 3 and 4 are the precondition for `DECISIONS.md` §222, not just good practice** | A registered endpoint means Stripe retries for up to three days with backoff and emails on repeated failure. Without one, the only delivery mechanism is a CLI process on one machine — which failed three times in two days on the owner's walk and left a paying customer reading "payment failed". §222's reconcile is sized for the residue that remains *after* items 3 and 4, not as a substitute for them |
> | 8 | After the first live decline-and-recovery, **run `npm run check:live` and read its billing-mirror question** | §222 H. It lists every company sitting in a state Stripe would not leave them in and never fails the run. An empty list is the evidence that deliveries are landing; a list that is routinely non-empty is the condition under which the periodic sweep §222 declined to build becomes the right thing |
> | 9 | Confirm `payment_method_collection` on a live session: **`always` whenever a trial is sent** | §217. Stripe evaluates what is due NOW, so `if_required` on a trialling session collected **no card at all** and every trial customer would have lapsed on day 15 |
>
> | Variable | Who reads it | What it must be |
> |---|---|---|
> | `STRIPE_SECRET_KEY` | `lib/stripe.ts` `getStripe()` | `sk_test_…` on a laptop, `sk_live_…` on Vercel and nowhere else. **Sensitive, never visible** — unlike the `AI_MODEL_*` rows above, this one is a credential and the read-back argument of §136 does not apply to it. Server-only: `tests/unit/clientImports.test.ts` holds `lib/stripe.ts` in the same forbidden list as `lib/auth.ts` |
> | `STRIPE_WEBHOOK_SECRET` | `lib/stripe.ts` `stripeWebhookSecret()`, via `/api/stripe/webhook` | The signing secret of the **live Dashboard endpoint** pointed at `https://<domain>/api/stripe/webhook`, subscribed to the six event types below. ***This is NOT the same value as the laptop's***, and the laptop's is new every time `stripe listen` starts |
> | `STRIPE_PRICE_ID` | `lib/stripe.ts` `stripePriceId()`, via `/api/billing/checkout` | The **live** `price_…` for the one $199/month recurring price. ***Test mode and live mode have different price ids***, and this is the variable most easily carried across by mistake — a wrong one is a Checkout session for the wrong amount, which is the worst kind of silent bug in this release |
>
> **The six events the live endpoint must be subscribed to**, each mapped to a column in
> `lib/stripeWebhook.ts`: `checkout.session.completed`, `customer.subscription.created`,
> `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.paid`,
> `invoice.payment_failed`. Anything else is acknowledged, recorded in `stripe_events`, and ignored.
>
> **And no publishable key appears in this table, which is not an omission.** With Stripe-hosted
> Checkout the server makes the session and the browser is sent to `session.url`; there is no
> Stripe.js and nothing Stripe-shaped in the client bundle. A `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
> is needed for the embedded and Elements modes, which this product does not use. *(Stripe's own
> Next.js quickstart lists one because the same sample also covers those modes.)*
>
> **`NEXT_PUBLIC_APP_URL` gains a second reader** and is already set (the row below). It is where
> Checkout and the portal send the person back to — `/account?tab=billing`. `lib/stripe.ts`
> `appBaseUrl()` **refuses** rather than building a relative URL Stripe would reject, which would
> have surfaced as an error about Stripe instead of about a variable nobody set.

**Added 26 Sep, with Documents rev 1 — values given, because these four decide what a customer's document costs and who reads it:**

| Variable | Value | |
|---|---|---|
| `NEXT_PUBLIC_APP_URL` | the site's public origin, no trailing slash | The only source of the link in the batch email. `NEXT_PUBLIC_*`, so it is inlined at build time and must exist **before** the push that builds |
| `AI_MODEL_DOCUMENT_SCAN` | **`claude-opus-5-5`** | What reads a document. *(Corrected 27 September 2026: was `claude-opus-5`. The bake-off — `tests/golden/documents/bakeoff/2026-09-27-rejudged.md`, `DECISIONS.md` §139 — measured Opus 5.5 at 42% of Opus 5's cost per scan and 59s against 113s, with zero must-not violations against Opus 5's nine.)* |
| `AI_SCAN_STRUCTURED` | **`true`** | **The JSON schema is ON, as of 28 September 2026.** *(Was `false` from 26 to 28 September: Opus 5 refused the request outright — "the compiled grammar is too large" — and the schema was flattened by two object shapes afterwards so all four models accept it. `DECISIONS.md` §136, §139, §140.)* **Turned on as its own redeploy, after the code push, not with it** — a variable change is itself a redeploy, and riding the two together would leave nobody able to say which one moved a result. Smoke result on production: read on **`claude-opus-5-5`**, **$0.2531**. |
| `AI_MODEL_JUDGEMENT` | ~~`claude-opus-5`~~ **`claude-opus-5-5`** (owner, 3 Oct; see the box above) | **Re-added as a Config variable, not a secret, so it can be read back** rather than only overwritten. That is the change that made this list checkable |
| `AI_MODEL_AUDIT` | **`claude-opus-5-5`** | **This row is the Audits release's value and is owed one dashboard action — see the note under this table.** What runs an audit. It is named so the audit can be moved on its own: it was the only ledger task with no tier of its own, so the spend was recorded as `audit` while the model was whatever `judgement` happened to be. **Set BEFORE the push**, so the first deployment of the Audits code already carried it — a variable change is itself a redeploy, and doing it afterwards leaves a window in which audits ran on a model nobody chose. Unset it and `lib/ai.ts` falls back to the judgement tier, which here is `claude-opus-5`: a different model from the one the baseline measured, and the dearer one ($0.5153 a scan against $0.2809 on the same seven documents, `DECISIONS.md` §139). The reference it was chosen against is `tests/golden/audits/bakeoff/RESULTS.md` — fifteen runs, five cases, $5.37, 41 of 51 must-lines holding in all three runs against Haiku's 32, at $0.3578 an audit. `DECISIONS.md` §148, §149. |

> ### ⏳ `AI_MODEL_AUDIT` IS THE ONE ROW IN THIS TABLE THAT THE DASHBOARD DOES NOT HOLD YET.
>
> *(3 October 2026: per the owner, every `AI_MODEL_*` on Vercel Production is `claude-opus-5-5`,
> `AI_MODEL_AUDIT` included — see the box at the top of this list. The box below is kept as written.)*
>
> It is written here with its value because the value is decided and the release note depends on it
> (`docs/releases/2026-10-01-audits-rev1.md` §3), and it is marked because **this list is the record
> of what Vercel holds** and nothing had been pushed when the row was written. **The owner sets it
> before the push**, so the first deployment of the Audits code already carries it. When that is done,
> delete this box and the row stands as every other row in the table does. If the release is abandoned,
> delete the row — not the box.
>
> The rule has not changed and this is not an exception to it: **the dashboard wins and this list gets
> corrected.** The one thing that must never happen again is a value living in two files
> (`CLAUDE.md` §3.4a, `DECISIONS.md` §136).

**`AI_AUDIT_STRUCTURED` is deliberately NOT set, and unset means OFF** — not the scan variable's inverted convention. It exists in `lib/pipelineConfig.ts` and has never been measured against the rev 1 audit baseline; it is a switch for a later run, measured one change at a time.

**`NOTIFY_TEST_TO` is confirmed ABSENT and must stay absent.** Set here, every customer's batch email goes to that address instead of to them. `DEV_MAX_SEARCHES` is likewise not set and must not be.

**AND IT NOW GOVERNS NIGHT WATCH TOO, WHICH IS A SECOND REASON IT MUST STAY ABSENT.**
`app/api/jobs/quality/route.ts:368` reads `NOTIFY_TEST_TO` as an override *before* `QUALITY_EMAIL`,
which is how the staging runs were kept off the owner's inbox. Set on production, the morning
report goes to the test address and `QUALITY_EMAIL` — the variable this release exists to need —
is silently ignored.

> ### THE FOUR NEW NAMES THIS RELEASE'S CODE READS AND **DOES NOT NEED SET** — 5 November 2026.
>
> Derived by grepping every `process.env.*` name added in the 59 unpushed commits
> (`git diff origin/main..HEAD`, 59 commits at the time of reading), then reading each one's fallback in the file that reads it. They
> are written down because *unrecorded and unset* and *recorded as deliberately unset* look the
> same on the dashboard and are not the same thing — `AI_EFFORT`'s hidden-and-forgotten value is
> why. **None of them is a stop before the push.**
>
> | Variable | Read by | What unset means |
> |---|---|---|
> | `AI_MODEL_DOCUMENTS` | `lib/ai.ts:180` | Falls back to `TASK_MODELS.prose()`, which on production is `claude-opus-5-5` — **which is what decision 76 says rev 1 ships on.** Leaving it unset is therefore correct, not an oversight, and it is named so the Documents chat can be moved on its own later |
> | `AI_MODEL_AUDITS_CHAT` | `lib/ai.ts:181` | The same, for the Audits chat. ***Not* `AI_MODEL_AUDIT`**, which is the agency audit and is set: one long reasoning call over a filing cabinet is not a chat answer, and the ledger has to be able to tell them apart (`DECISIONS.md` §128 J) |
> | `ASK_CONTEXT_BUDGET_TOKENS` | `lib/ask/calendarBrief.ts:40` `contextBudgetTokens()` | Falls back to `DEFAULT_CONTEXT_BUDGET_TOKENS = 120_000`. A non-numeric or non-positive value falls back too, so it cannot be set to something that breaks |
> | `ASK_DUMP_DIR` | `lib/ask/engine.ts:448` | Nothing. It is a development aid and the line that reads it is guarded by `process.env.NODE_ENV !== 'production'`, so **setting it on production would still do nothing.** It must stay absent all the same |
>
> **Three more new names are read only by `scripts/` and never by the app**, so they have no place
> on Vercel at all: `ATTACH_DEBUG` (`scripts/measure-layout.mjs`), `CHECK_LIVE_DOCUMENTS_ASK` and
> `CHECK_LIVE_PASSWORD` (`scripts/check-live.js` and the three answer probes).
>
> **Everything else the diff turned up is already in this list and already set:** `ANTHROPIC_API_KEY`,
> `RESEND_API_KEY`, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_SUPABASE_URL`,
> `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `CRON_SECRET` (unchanged — the new
> cron uses the one already there) and `QUALITY_EMAIL`. `NODE_ENV` is the platform's own.

> ### ⚡ `HOMEPAGE_VERSION` — WHICH HOMEPAGE ANSWERS `/`. ADDED TO THE CODE 1 DECEMBER 2026; **NOT SET ON PRODUCTION.**
>
> | Variable | Production value | Read by |
> |---|---|---|
> | `HOMEPAGE_VERSION` | **not set** as of 1 December 2026, so `/` still serves the panel homepage. Set it to exactly `v2` for the static page in `public/home-v2/`; unset, blank or any other value is the panel homepage | `next.config.ts` `HOMEPAGE_V2`, which decides whether `rewrites()` returns the one `beforeFiles` entry |
>
> **CHANGING THIS VARIABLE DOES NOTHING UNTIL THE PROJECT IS REDEPLOYED, AND THAT IS NOT A DEFECT.**
> `next.config.ts` is evaluated by `next build`, and the rewrite list it returns is baked into the
> routing manifest; at request time there is no code left to read the variable. So the switch is **two
> actions, in this order: change `HOMEPAGE_VERSION` in Vercel Production, then redeploy** — a plain
> redeploy of the same commit is enough, since nothing in the repository changes. A dashboard edit on
> its own leaves the live site exactly as it was, which looks like the switch not working.
>
> It is not a secret. Save it **visible**, so it can be read back — `AI_EFFORT`'s hidden-and-forgotten
> value is why that matters (above). **The dashboard wins over this file** (§3.4a); this row records
> what the code expects and the fact that nobody has set it yet.
>
> **Setting it wrong is harmless in one direction only.** A typo (`V2`, `v2 `, `2`) means the panel
> homepage — the comparison is `=== 'v2'`, exact and case-sensitive. There is no value that produces a
> broken page. What the variable cannot protect against is the two sentences on the v2 page that are
> not true yet; those are listed in `docs/HOMEPAGE-V2-REVIEW.md` and were shipped on the owner's
> decision of 1 December 2026 (`docs/PUBLIC-PAGES-PLAN.md` step 36).

---

## MY ACCOUNT PART B'S RELEASE ROUTINE — AS IT RAN, 22 October 2026

*Written after the fact, from what actually happened, so the next one can be followed rather than
reconstructed. The branch was `account`, **12 commits ahead of `main` and 0 behind** — `main` sat at
`b97e1da`, unmoved since the branch was cut, so step 5 was a fast-forward. The pending migrations
were **084, 085 and 086**, and `npm run preflight` said `PENDING COUNT: 3` and named all three.*

**Claude Code ran nothing against production.** Every production reading in steps 3 and 6 was
`SELECT`-only through the Supabase CLI's own connection, with `SUPABASE_PROD_SERVICE_ROLE_KEY` and
`SUPABASE_PROD_URL` both blank on the laptop (§3.8). The owner ran the backup, the migration, the
variable and the push.

### What goes out

| | |
|---|---|
| **Signup, four fields** | work email, password, company name, website. The account, the company and its main site are created **together or not at all** — one SECURITY DEFINER function, and the login is deleted again if that transaction fails, so the address is free to try again (084) |
| **The website read** | one read of the site the person gave us, on `AI_MODEL_WEBSITE`. It proposes; nothing is written on its word. The old scanner's blind SSRF is closed with it: https only, no IP literals, every resolved address checked, every redirect hop re-checked (085) |
| **The walk** | three screens after signup, every one leavable. The card is three lines of text — the sentence, the industry, the address — each with its own `change`; "Yes, that's us" saves what is in the fields through the routes that already own those tables |
| **086** | `companies.about` for the sentence; `what_you_do` changes meaning to the broad industry line; **`naics_code` closed to a person** — NAICS leaves every screen a customer sees |
| **The Dashboard's greeting** | "Welcome, ‹company name›" / "Welcome back, ‹company name›", and a tab that has been greeted stays greeted |

### Step 1 — the four backup CSVs

**Production SQL editor → run each, Download CSV, keep the four files together with the date.**

```sql
select * from public.companies order by id;
select * from public.entities  order by company_id, is_primary desc;
select * from public.profiles  order by id;
select * from public.ai_calls  order by created_at;
```

Part A took `switches` as its fourth; part B takes **`ai_calls`**, because 085 drops and recreates
`ai_calls_task_check` on a table holding real spend. Read from production before the migration:
**companies 10, entities 10, profiles 4, ai_calls 83.**

### Step 2 — `AI_MODEL_WEBSITE`, on Vercel, BEFORE the push

| Variable | Value | Why before |
|---|---|---|
| `AI_MODEL_WEBSITE` | `claude-opus-5-5`, visible | A variable change is itself a redeploy. Set afterwards, there is a window in which every new customer's website is read on whatever the judgement tier happens to be — which is the same model today and need not stay so. `lib/ai.ts` `TASK_MODELS.website` falls back to `judgement` unset |

Nothing else. Read from the branch's own diff: the only variables any shipped file reads are the
`AI_MODEL_*` family, `ANTHROPIC_API_KEY`, `GEOCODER_URL` (**still deliberately unset** — unset means
the Census endpoint), `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` and `NODE_ENV`.
`lib/websiteFetch.ts` and both `/api/website-read` routes read **no environment variable at all**:
the caps, the host checks and the http fallback are constants in the file.

### Step 3 — the migrations

```
npm run preflight            # PENDING COUNT: 3 — 084, 085, 086
npm run db:migrate:prod      # typed confirmation, a human action, never automated
```

084 carries 16 self-test checks, 085 carries 15 and 086 carries 15; each runs inside the push's
transaction, so a failure aborts and leaves nothing behind.

### Step 4 — read production back

Six readings, `SELECT` only, every one of them:

| | |
|---|---|
| newest three | **086, 085, 084** |
| `create_company_for_login` | SECURITY DEFINER, `search_path=""`, EXECUTE held by **postgres and service_role only** — anon false, authenticated false |
| `companies` | `industry` defaults to `'chemical-manufacturing'`; `about` is nullable text; a person may write `about` and `what_you_do` and **not** `naics_code`; no table-wide UPDATE; `anon` holds none of the eight rights |
| `website_reads` | exists, RLS on, **one** policy — `website_reads_select → (company_id = auth_company_id())`; a person may SELECT and not INSERT, UPDATE or DELETE; `anon` nothing |
| the ledger | `ai_calls_task_check` contains `website`; **ai_calls still 83**; companies 10, profiles 4, entities 10 |
| no row rewritten | The ten companies still read 7 × `chemical-manufacturing`, 1 × `wood-products-sawmills`, 1 × `hospice`, 1 × `food-beverage-manufacturing`. **If 084's default had touched existing rows every one would say `chemical-manufacturing`** — a default applies to inserts. `about` and `naics_code` are NULL on all ten |

> **One thing that looked like a change and was not.** Comparing each company with its main site,
> **2 of 10 differ** where Release A recorded 0 — `ZZ Throwaway Test` and `zz-test-empty`, both from
> July, both differing in `county` alone: `''` on the company, NULL on the site. That is the old
> signup's `county: ''`, which `create_primary_site` nullified at creation, and which **083's
> backfill deliberately preserves** (its SET is `coalesce(m.county, c.county)`, so a NULL on a site
> never erases a value on a company). Release A's 0 was measured with the backfill's own coalesce
> semantics; the step 4 reading used a stricter `is distinct from`. Nothing in this release caused
> it, and both rows are throwaway accounts.

### Step 5 — the merge and the push

```
git checkout main && git merge --ff-only account && git push origin main
```

Then Vercel green before the live checks.

### Step 6 — one measured walk against the BUILT app

**`next build && next start`, never `next dev`** — the rule in every routine since 20 October,
because dev does not reproduce the class of bug the audits hotfix was. It ran on an isolated copy on
port 3998, under the Haiku guard, and is recorded in `docs/TESTING.md` under "My Account, part B".

### Step 7 — the live checks on production, by hand

Thirteen, listed at the step 16 pre-flight: sign in and the greeting; the Company tab's two lines
and their `change`; **one real signup with a tagged address and the owner's own website** (paid,
about 3¢ on Opus 5.5); the card; "Yes, that's us"; exactly three questions; the Dashboard saying
**"Welcome, ‹company›"** and still saying it after a reload; My Account on the new account; sign out
and in for **"Welcome back"**; then Cancel → type the company name → delete it.

---

### WHEN THE PUSH IS REFUSED WITH 403

**What happened on 22 October.** `git push origin main` returned **403**. The laptop had **one
GitHub login in its keychain, for a different account**, and git offered it to every host — so the
push authenticated as somebody with no write access to this repository.

**The fix, which is per-account rather than per-machine:**

```
git remote set-url origin https://bhaskarc-compliboard@github.com/bhaskarc-compliboard/compliboard.git
```

Putting the username in the remote URL makes git keep a **separate credential per account**, so the
other login in the keychain is no longer offered for this repository. Then, at the password prompt,
a **classic personal access token with `repo` scope** — not the account password, which GitHub has
not accepted for git over HTTPS for years.

**`gh` is not installed on this laptop**, so `gh auth login` is not the route; the token goes in at
the prompt and the keychain remembers it against that username.

*This belongs in a release routine because it stops a release dead at the last step, it looks like a
permissions problem on GitHub's side, and the thing that is actually wrong is on the laptop.*

---
---

# MY ACCOUNT PART C'S RELEASE ROUTINE — AS IT RAN, 29 OCTOBER 2026

*`docs/ACCOUNT-PLAN.md` steps 17–21; `DECISIONS.md` §213–§223. The owner ran every step below.
Claude Code ran the read-backs and nothing else.*

> ### ⚡ THE ONE THING TO UNDERSTAND BEFORE READING THE REST.
>
> **Billing shipped INERT, on purpose.** Not one of `STRIPE_SECRET_KEY`, `STRIPE_PRICE_ID` or
> `STRIPE_WEBHOOK_SECRET` is set on production. So the code is live, the Billing tab draws, the
> read-only rule is in force — and **nothing can be charged, because nothing can reach Stripe**.
> Every billing route refuses by name, in plain words, and says nothing was charged. The webhook
> refuses every request with a 500 so Stripe would retry if an event ever arrived.
>
> This is the honest shape for a release whose payment provider is not configured, and it is
> possible only because `lib/stripe.ts` builds its client **lazily** and every reader names the
> variable it wanted. A `new Stripe(process.env.STRIPE_SECRET_KEY!)` at module scope would have
> crashed the build instead.

| | |
|---|---|
| **Commits** | `ce72bdb` … `e81ecbb` — 22 on `account`, merged to `main` and pushed |
| **Migrations** | **087, 088, 089, 090** on production, in one run |
| **New variables needed** | three (Stripe), **none set** — see the section after this one |
| **Variables changed** | none. `NEXT_PUBLIC_APP_URL` gains a reader and was already set |
| **What a customer can do that they could not** | see their plan, their trial and its end date; everything else about billing is inert |
| **What a customer can no longer do** | nothing — every production trial was parked past the window first |

---

### Step 1 — the three backup CSVs

**Production SQL editor → run each, Download CSV, keep the files together with the date.**

Only **one** table these four migrations touch has rows on production. 087 and 090 `alter table
public.companies`; 087 creates `public.stripe_events`, which did not exist there, so there was
nothing to save from it; 088 and 089 touch `companies` alone. The other two files are context, and
they are labelled as context rather than padded into the list.

```sql
-- MANDATORY — the only table these four migrations alter, and 088 rewrites a column in every row.
select * from public.companies order by id;

-- CONTEXT — what the read-back in step 4 counts against, and the only record of who belongs where.
select * from public.profiles order by id;
select * from public.entities order by company_id, is_primary desc;
```

Read from production on 29 October 2026, so you know what to expect: **companies 10 rows,
profiles 4, entities 10.** The `companies` CSV is what proves 088 changed `trial_ends_at` and
nothing else — it is the only copy of the values the pre-billing code wrote.

### Step 2 — preflight

```
npm run preflight
```

Expect `PENDING COUNT: 4` — `087`, `088`, `089`, `090`.

### Step 3 — the four migrations, in one run

```
npm run db:migrate:prod
```

They go together and must: **088 exists only to repair 087**, and 089 and 090 add columns the code
pushed in step 6 reads. Splitting them would leave production in a state no branch was ever tested
against.

> **⚠ WHY 088 IS NOT OPTIONAL.** 087 adds `trial_ends_at` **NOT NULL with a default**, and
> PostgreSQL 11+ folds a non-volatile default into **one value for every existing row**
> (`pg_attribute.attmissingval`), so 087's own backfill — `where trial_ends_at is null` — matches
> nothing. Every company would hold *the instant 087 ran* + 14 days. 088 replaces that with
> `coalesce(trial_started_at, created_at) + interval '14 days'`: the fourteen days each company
> actually got. `DECISIONS.md` §213 I.5.

Each migration carries its own `do $$ … end $$;` self-test and raises rather than returns if the
database disagrees with it. **Read the result from the database, never from the command's exit
code** (§3.7's pty lesson).

### Step 4 — the read-backs, before anything is pushed

SELECT-only, through the Supabase CLI's own DB connection (**not** the service role, which is blank
on a laptop). Each is a stated need, and the SQL is the evidence:

```sql
-- 1. the four are recorded
select version from supabase_migrations.schema_migrations order by version desc limit 5;
--    → 090 089 088 087 086

-- 2. the seventeen columns exist with the right types, and only trial_ends_at is NOT NULL
select column_name, data_type, is_nullable, coalesce(column_default,'(none)')
  from information_schema.columns
 where table_schema='public' and table_name='companies'
   and column_name in ('stripe_customer_id','stripe_subscription_id','subscription_status',
       'current_period_end','payment_failed_at','card_brand','card_last4','trial_ends_at',
       'cancel_at','next_charge_amount_cents','next_charge_currency','discount_name',
       'discount_percent_off','discount_amount_off_cents','discount_duration','discount_months',
       'discount_ends_at');
--    → 17 rows. 16 nullable with no default; trial_ends_at NOT NULL, default now() + 14 days.

-- 3. NOTHING was backfilled into the eight 090 columns
select count(next_charge_amount_cents)+count(next_charge_currency)+count(discount_name)
      +count(discount_percent_off)+count(discount_amount_off_cents)+count(discount_duration)
      +count(discount_months)+count(discount_ends_at) as any_090_value
  from public.companies;
--    → 0

-- 4. a person may READ every billing column and WRITE none
select count(*) filter (where has_column_privilege('authenticated','public.companies',column_name,'SELECT')) as can_read,
       count(*) filter (where has_column_privilege('authenticated','public.companies',column_name,'UPDATE')) as can_write,
       count(*) filter (where has_column_privilege('anon','public.companies',column_name,'SELECT')) as anon_reads
  from information_schema.columns where table_schema='public' and table_name='companies'
   and column_name in ( … the same seventeen … );
--    → can_read 17, can_write 0, anon_reads 0

-- 5. the table ACL itself, because has_table_privilege(UPDATE) is satisfied by a COLUMN grant
select array_to_string(relacl,' | ') from pg_class c join pg_namespace n on n.oid=c.relnamespace
 where n.nspname='public' and c.relname='companies';
--    → postgres=arwdDxtm/postgres | authenticated=r/postgres | service_role=arwdDxtm/postgres
--      `authenticated=r` is read-only at table level. `anon` is ABSENT, which is stronger than empty.

-- 6. stripe_events: exists, RLS on, no policy, closed to people
select c.relrowsecurity, (select count(*) from pg_policy p where p.polrelid=c.oid) as policies,
       array_to_string(c.relacl,' | ') as acl, (select count(*) from public.stripe_events) as rows
  from pg_class c join pg_namespace n on n.oid=c.relnamespace
 where n.nspname='public' and c.relname='stripe_events';
--    → rls true, policies 0, rows 0,
--      acl = postgres=arwdDxtm | service_role=arwdDxtm   ← see the note below

-- 7. the unique index and the card CHECK, read rather than tested (this is production)
select pg_get_indexdef(ix.indexrelid) from pg_index ix … like '%stripe_customer_id%';
--    → CREATE UNIQUE INDEX … (stripe_customer_id) WHERE (stripe_customer_id IS NOT NULL)
select pg_get_constraintdef(con.oid) from pg_constraint con … like '%card_last4%';
--    → CHECK ((card_last4 ~ '^[0-9]{4}$'::text))

-- 8. counts unchanged
--    → companies 10 · profiles 4 · entities 10 · ai_calls 83 · stripe_events 0
```

> **⚡ WHAT READ-BACK 6 FOUND, AND IT IS A CORRECTION TO 087'S OWN COMMENT.**
> 087 says `grant select, insert, update on table public.stripe_events to service_role`, which
> reads as though it narrowed that role to three privileges. **It did not, and cannot.**
> `service_role` holds all eight — SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER,
> MAINTAIN — because `postgres`'s default ACL on `public` (migration 068) grants it everything on
> any table created there, before a GRANT runs. **Staging's ACL is byte-identical, so this is the
> default-privilege rule and not a production anomaly.** §3.6's own lesson, arriving in the file
> that quotes it: *a grant list describes what you added, not what the role holds.*
> The security property is untouched: `anon` and `authenticated` hold **nothing** on all eight
> rights. 087's comment was corrected on 29 October; **its SQL was not**, and `docs/SCHEMA.md` has
> always printed the true set because `scripts/schema-doc.js` reads the catalog.

### Step 5 — park every trial, BEFORE the push

After step 3, **every one of the ten production companies had a trial end in the past** — the
newest was 6 August. The gate ships in step 6; the moment it does, all ten would turn read-only.

```sql
-- Park every production trial past the Release C window.
-- The two null guards are 088's own scope: this can never touch a company that has started
-- paying, so it is safe to run again later.
update public.companies
   set trial_ends_at = timestamptz '2027-01-31 00:00:00+00'
 where stripe_subscription_id is null
   and subscription_status is null;

-- Read it back. Expect 10 rows, all 2027-01-31, all read_only_now = false.
select name, trial_ends_at, (trial_ends_at < now()) as read_only_now
  from public.companies order by name;
```

**An absolute date, not `now() + interval`.** Run twice, an interval gives two answers; a fixed date
is legible in the row and in the CSV as *deliberately parked* rather than as a real trial end. Three
months is past any plausible live-mode setup; a year would be a state you stop seeing.

> ### ⚠ WHY AN EXTENSION, AND NOT `subscription_status = 'active'`.
>
> Faking the status is one word and it is the wrong word. The Billing tab would then say
> *"Active · Next payment … · $199 a month, charged to the card below"* to a company with no card
> and no subscription — **§221's exact defect, self-inflicted, in the one table built to be true
> about money.** It would also put a value in the mirror that Stripe never said, which is the single
> invariant §213 exists to hold.
>
> A trial extension changes a number the product already owns, in the direction it already
> understands, and leaves `stripe_customer_id` and `stripe_subscription_id` null — so
> `reconcileNeeded` returns null, no Stripe call is ever made, and §222's machinery stays quiet.
>
> **The one honest cost:** the tab reads *"Your trial ends 31 January 2027"* for a company created
> in June. True of what the product will do, visible only on test companies, and gone the moment a
> real subscription exists.

**Before the push, not after.** The deployed code before step 6 is pre-billing: `accessFor`,
`requireAccess`, the banner and the Billing tab do not exist in it, so between the migration and the
push **nothing changes for anyone** and the window is safe for as long as you like. Run the parking
after the push instead and every company — including the one you work in — is read-only from the
moment the deploy goes green until the write lands, with the banner up, asking refused, and the
**Add a card** button a dead end.

### Step 6 — the merge and the push

```
git checkout main && git merge --ff-only account && git push origin main
```

`main` at **`e81ecbb`**. Vercel green.

### Step 7 — the free checks on production

No login, nothing written, nothing paid.

```
curl -s -o /dev/null -w '%{http_code}\n' https://compliboard.vercel.app/account
curl -s -o /dev/null -w '%{http_code}\n' -X POST https://compliboard.vercel.app/api/billing/checkout
curl -s -o /dev/null -w '%{http_code}\n' -X POST https://compliboard.vercel.app/api/billing/reconcile
curl -s -o /dev/null -w '%{http_code}\n' -X POST https://compliboard.vercel.app/api/billing/portal
curl -s          -X POST https://compliboard.vercel.app/api/stripe/webhook
```

Expect **200** (the page shell, as every signed-in page returns), **401** on all three billing
routes (no login — and the third proves §220's reconcile cannot be aimed without a session), and
from the webhook:

```
HTTP/2 500
{"error":"Webhooks are not configured on this server."}
```

> **⚡ THAT LAST PROBE IS THE ONE THAT EARNS ITS PLACE.** It is the only check that distinguishes an
> **unset** signing secret from a **set** one, and it does it without a login or a Stripe account:
> **500 + "Webhooks are not configured"** means the variable is absent; **400 + "No stripe-signature
> header."** means it is present and the route got as far as looking for a signature. Keep it in the
> list for every future billing release.

### Step 8 — the owner's own screens

Signed in, on production: **no read-only banner on any page**; Ask / Research this / Make a checklist
**live, not dimmed**; **Billing** reads `Trial`, the parked date and `No card yet · Add a card`; and
pressing **Add a card** answers *"Card payment is not set up on this server yet. Nothing was
charged."* — **which is the check that the gap is honest rather than a dead button.**

### Step 9 — one measured walk against a production BUILD

The standing rule since the Dashboard's release: `next build && next start` on an isolated copy
(§3c), under `npm run haiku`, measured rather than looked at.

```
rsync -a --exclude .next --exclude node_modules --exclude .git ./ <scratch>/relc/
cp -cR node_modules <scratch>/relc/
cd <scratch>/relc && node scripts/haiku.mjs npx next build
                  && node scripts/haiku.mjs npx next start -p 3998
npm run measure -- "/account?tab=billing" --base http://localhost:3998 --as <fixture> --wait 2500 \
  --shot shots/relc-billing-trial.png
```

Three screens, `shots/relc-*`: the Billing tab in a **parked trial** (what every production company
sees today), the Billing tab **paying** (`Active · Next payment 27 November 2026 · Visa ending
4242`), and the **read-only** Compliance Workspace with the banner up and both buttons dimmed.
`BLOCKED (0)` on two of the three; the third blocked one `POST /api/billing/reconcile`, correctly,
because the measure harness blocks every write — and the page drew anyway, which is §220's "never a
spinner that can hang" seen from the outside.

### Step 10 — the morning after

Nothing to watch. There is no new cron, no new email and no new model tier in this release, and
`stripe_events` cannot gain a row while the webhook has no secret. The only thing that moves is
`ai_calls`, exactly as before.

---

# THE GAPS RELEASE'S ROUTINE — written 5 November 2026, AS IT RAN on 5–6 November

*`docs/GAPS-PLAN.md` Parts A–F, decisions 11–76. **IT HAS NOW RUN.** Claude Code prepared it read-only;
the owner ran every command. **Migrations 091–095 are on production, the push is live at
`https://compliboard.vercel.app`, and the deployment is `compliboard-501g6po1x`, commit `ee0356c`,
Ready in 45s.** The read-backs and the free checks below answered as written, with **two exceptions,
both recorded in place**: check 9's wording was wrong (see its row), and the pre-flight and
`db:migrate:prod` each stopped once on a Supabase CLI confirmation wall before applying anything — see
the box at `npm run db:migrate:prod`. **The one paid check in step 5 has not been run yet.***

| | |
|---|---|
| **Commits** | **62** on `main`, none pushed — from `d14ac16` to the records commit at the tip, which is this routine itself. `git log origin/main..HEAD --oneline \| wc -l` is the number to trust on the day |
| **Migrations** | **091, 092, 093, 094, 095** — **five, not four.** See the box below |
| **New variables needed** | **one**: `QUALITY_EMAIL`, which the owner set on Vercel Production on 5 November. Nothing else |
| **Variables changed** | none. Four new names are read by this code and **all four are meant to stay unset** — see the list under the variable table |
| **New cron** | **one**: `/api/jobs/quality` at `30 13 * * *`. Eight in use against a ceiling of 100 |
| **New runtime dependencies** | `sharp`, `heic-decode`, `bmp-ts` — prebuilt binaries, no native build step. Step 4's reading is under the routine |
| **What a customer can do that they could not** | ask questions inside Documents and inside Audits, each billed as itself; upload an iPhone photo, a flatbed scan or a `.bmp` and have it read; read an audit that can say *"on file, gaps found"*; print a summary report |
| **What a customer can no longer do** | nothing. No column is dropped, no row is rewritten, no route is removed |

> ### ⚡ THE PENDING LIST IS **FIVE**, AND THE FIFTH IS NOT A SURPRISE — IT IS AN UNDERCOUNT IN THE BRIEF.
>
> The release brief expected four pending migrations: the converted-photo column, the two
> word-check restatements, and Night Watch's table. `npm run preflight` derives **five**. The extra
> one is **`091_each_chat_section_is_its_own.sql`**, and it belongs to this same unreleased batch:
> `git log --diff-filter=A` puts it in **`29324c5`, 2 November 2026**, Part A step 1, and
> `git log origin/main..HEAD` confirms that commit is one of the 59 unpushed. It was simply written
> three days before the other four and left out of the sentence that listed them.
>
> **It is also the one that must go first, and the order in the command below is not alphabetical by
> accident.** 091 teaches `ai_calls_task_check` the words `documents` and `audits_chat`. Until it is
> applied, the first ledger row either chat writes is refused by the CHECK and swallowed by
> `recordAICall`'s catch — **the answer arrives, the money is spent, and nothing records it.** Push
> the code without 091 and the Documents and Audits chats are live and unbilled.
>
> **And the pre-flight proves the chain is a strict prefix, which is the thing worth having.**
> `INPUT 2 minus INPUT 1` is **`(none)`** — no migration is applied on production that is absent
> from disk. So production's chain is `000`–`090` of the same chain staging ran, and these five
> applied cleanly on staging from exactly that state. That is why no row can fail the three
> restated CHECK constraints: each one restates every value the 090-state constraint already held,
> so no existing row becomes invalid, and `ADD CONSTRAINT`'s validation pass has nothing to refuse.

### Step 1 — the backups

**Production SQL editor → run each, Download CSV, keep the files with the date.**

**No migration in this set rewrites a single existing row**, which is unusual and is the reason
this list is short. 092 adds one nullable column. 091, 094 and 095 drop and re-add CHECK
constraints with every prior value restated. 093 replaces a view. 095 creates a table that does not
exist on production. So these CSVs are **context** — what the read-back in step 3 counts against —
and not a rescue copy of values about to be overwritten.

```sql
-- CONTEXT — the two tables whose CHECK constraints are restated. Nothing here is rewritten;
-- these are the counts step 3 reads back against.
select task, count(*) from public.ai_calls group by 1 order by 1;
select section, count(*) from public.topics group by 1 order by 1;

-- CONTEXT — 092 adds `converted_url` to this table, nullable, default null.
select id, name, file_type, status from public.documents order by created_at desc;

-- CONTEXT — 094 restates the word check. Read it before, so a refused value is visible as a value
-- and not as a migration that "failed".
select word, count(*) from public.audit_findings group by 1 order by 1;
```

### Step 2 — the three commands, in Terminal 3, in order

From `/Users/bhaskar/CompliBoard/compliboard-code` — **not** `~/Desktop/Compliboard`, which is a stale second checkout; see the box at *The procedure*. **In this order, and not reordered:** the pre-flight is read-only and
tells you what the second command will do; the migrations go **before** the push, because 091 is
what makes the two new chats billable; the push is last.

```
npm run preflight
```

Expect **`PENDING COUNT: 5`** — `091`, `092`, `093`, `094`, `095`, in that order, and
`INPUT 2 minus INPUT 1` **`(none)`**. If it says anything else, stop and read the two lists it
printed; they are above the subtraction for exactly this reason.

```
npm run db:migrate:prod
```

> ### ⚡ THIS COMMAND STOPPED BEFORE APPLYING ANYTHING ON 5 NOVEMBER 2026, AND IS FIXED.
>
> It reported `could not read the remote migration history` after one retry, with the underlying
> error given only as `Command failed`. **Nothing was applied**, which is the script behaving
> correctly — a failed read is not an empty history, and it refuses to guess. The cause was the
> same CLI confirmation wall that refused `npm run preflight` the same night: the history read
> passed neither `--read-only` nor `--yes`, and its stderr was piped and then discarded, so the
> message naming the fix was thrown away. Measured against production, the same statement twice:
> **without the flag, exit 1; with `--read-only`, 91 rows, `000` … `090`.**
>
> `scripts/db-migrate.js` now passes `--read-only` on both history reads and prints their stderr
> redacted instead of swallowing it, and the apply statements pass `--yes`. **The typed-`PRODUCTION`
> gate is untouched** — the run still prints `*** PRODUCTION MIGRATION ***`, lists every pending
> file, refuses outright when stdin is not a TTY, and aborts unless the word typed is exactly
> `PRODUCTION`.

It asks for a typed confirmation and there is no bypass flag. It applies all five in one run and
regenerates `lib/database.types.ts`. **It does not run `check:live`**, by construction — that is
`AUDIT-CHECKS.md` check 27 and it is deliberate: `check:live` writes rows as a signed-in fixture
user, which is a thing to do on staging and never on production.

**What each of the five does on production the moment it runs:**

| File | What it does, and what it writes or deletes beyond the schema |
|---|---|
| `091_each_chat_section_is_its_own.sql` | Drops and re-adds **two** CHECK constraints — `ai_calls_task_check` (17 values restated, `documents` and `audits_chat` added) and `topics_section_is_known` (3 restated, the same two added). **It creates a probe company, writes topics and ledger rows against it, and deletes the company again** (`:135` insert, `:194` delete) — its own company, not a customer's, so no existing row is touched. All inside one transaction: a failed probe rolls the migration back. **No existing production row moves** |
| `092_where_the_converted_photo_lives.sql` | Adds `documents.converted_url`, nullable, and a comment on it. **Writes and deletes nothing.** Two statements. **No existing row moves** — every existing document gets `null`, which is what "this file needed no conversion" means |
| `093_needs_work_only_on_a_gap_read_from_the_page.sql` | `create or replace view public.document_index_v`, then `revoke` from `anon` and `authenticated` and `grant select` to `authenticated`. **Its probe creates its own `'093 probe company'`, writes a document, scan, two gaps and a deadline against it, then deletes the document and the company and proves both gone** — corrected 5 November, see the box below this table. **No existing row moves, and no customer's counter moves** |
| `094_the_fifth_word_an_audit_can_say.sql` | Drops and re-adds `audit_findings_word_check` with a fifth word, every prior value restated, and comments the column. **Its probe creates its own `'094 probe company'`**, writes one `audit_runs` row with two child rows, then deletes the run and the company and proves both gone — corrected 5 November with 093's. **No existing row moves** |
| `095_night_watch_the_nightly_read_only_finder.sql` | Creates **`public.quality_reports`** — RLS on, revoked from `anon` and `authenticated`, granted to neither, no policy — plus its index and comments. Restates **`job_runs_job_check`** whole to admit the eighth word, `quality`. **Its probe creates its own `'095 probe company'`** and tears down in two halves, because the teardown is not symmetrical: the row written **for that company** is left standing deliberately and taken by `quality_reports_company_id_fkey ON DELETE CASCADE` when the company is dropped, which the probe then checks; **the estate totals row carries `company_id = null`, so no cascade can ever reach it** and it is deleted by hand, scoped to `"date" = '1999-01-01' and company_id is null` so it can never take a row belonging to somebody. `job_runs` probe rows go **by the mark `counts ? 'migration_095_probe'`** — not by "recent and unfinished", because `scan_documents` and `audit_sections` open a row every five minutes and a recency sweep would have deleted a live one — and the probe now also asserts the table is **exactly the size it was before it ran**, which is what would catch a mark that matched a real sweep's row. **No existing row moves** |

```
git push origin main
```
> ### ⚡ 093, 094 AND 095 USED TO BORROW A CUSTOMER'S COMPANY FOR THEIR PROBES. ALL THREE CORRECTED 5 NOVEMBER 2026, BEFORE THE RUN.
>
> Both opened with `select id into co from public.companies limit 1` — on staging a fixture, on
> production **a real customer**. That was not free. Read out of `pg_trigger` on staging:
>
> ```
> CREATE TRIGGER document_scans_count_reading AFTER INSERT ON public.document_scans
>   FOR EACH ROW WHEN ((new.status IS DISTINCT FROM 'could_not_read'::text))
>   EXECUTE FUNCTION document_scans_count_reading()
> ```
>
> 093's probe scan is inserted with `status = 'gaps_found'`, which **is** distinct from
> `'could_not_read'`, so the trigger fired and `bump_usage_counter_for(co, 'files_read')` added one
> to that company's Dashboard counter. **And the probe's delete did not put it back**: all four
> triggers that touch `usage_counters` are AFTER INSERT or AFTER UPDATE, and there is no AFTER
> DELETE anywhere. That is migration 080's design, not a bug in it — `STATUS.md` calls these
> counters *"events, not inventory — never decremented, never derived from row counts"*. So a
> customer's **"files read" would have read one higher than the number of files they have, for
> ever, because of a migration's self-test.**
>
> **094 moved nothing**, because its run is born `'queued'` and both audit triggers want
> `status = 'done'`. It was changed with 093 anyway, so the borrowing pattern does not survive in
> one file to be copied out of again — and so that a later edit adding `status = 'done'` to that
> probe cannot quietly add an audit to a customer's Dashboard.
>
> **Both now do what 091 always did:** make their own probe company, write against it, delete it,
> and prove nothing outlived it — including the `usage_counters` row, which leaves by
> `usage_counters_company_id_fkey ON DELETE CASCADE`. `companies`' one AFTER INSERT trigger,
> `create_primary_site`, bumps no counter.
>
> **095 was the last one and is now the same shape** (5 November, after 093 and 094). Its probe moved
> no counter — `quality_reports` and `job_runs` carry **no trigger at all**, read from `pg_trigger` —
> and it was changed anyway, because a lone survivor of the old pattern is the one that gets copied
> next. Its teardown is the one worth reading: see its row in the table above.
>
> **AND THE OBVIOUS NEXT QUESTION, ASKED AND ANSWERED: TWENTY OLDER MIGRATIONS BORROW THE SAME WAY, AND NONE OF THEM CAN HAVE LEFT A PHANTOM.**
> `grep` finds the pattern in **013, 014, 027, 028, 029, 031, 032, 035, 040, 041, 042, 043, 044, 045,
> 046, 047, 048, 049, 050 and 051** — every one of them **before 080**, which is the migration that
> created the counter triggers in the first place. Their probes ran when no trigger existed, and 080
> then recomputed every counter from the rows: *"**IT SETS; IT DOES NOT ADD.** `files_read = (select
> count(*) …)`, never `files_read = files_read + …`"*, with the backfill's filters copied from the
> triggers' `WHEN` clauses word for word. So anything those probes could have done was overwritten by
> arithmetic over real rows. **After this change, no migration later than 080 borrows a company at
> all** — which is the property that has to hold, because a `db:reset` replays the whole chain and
> only a post-080 borrower would survive the backfill. They are left exactly as they are: all twenty
> are applied on production, and editing an applied migration changes nothing there.
>
> **Production never ran any of the three files, so production carries no phantom** — this was caught on the
> right side of the push. Staging ran the old 093 once, on 4 November; what that left is named in
> `docs/GAPS-PLAN.md` §8 and is the owner's to decide, because a never-decremented counter makes an
> ordinary deleted document look exactly the same as a probe.


Last. The deployment builds with 091–095 already on the database, which is the ordering the whole
box above is about. If the push is refused with 403, the section further up this file covers it.

### Step 3 — read production back, from the database and not the exit code

Four read-only statements in the production SQL editor. §3.7's rule applies to every one of them:
**SELECT only.**

```sql
-- 1. the chain. Expect 96 rows, the last being 095.
select count(*), max(version) from supabase_migrations.schema_migrations;

-- 2. the two words 091 added, read out of the catalog and not out of the file.
select conname, pg_get_constraintdef(oid) from pg_constraint
 where conname in ('ai_calls_task_check','topics_section_is_known','audit_findings_word_check','job_runs_job_check');

-- 3. the new table's grants — the only thing that must come back EMPTY for both roles.
select r.rolname, p.priv, has_table_privilege(r.rolname,'public.quality_reports',p.priv) as held
  from (values ('SELECT'),('INSERT'),('UPDATE'),('DELETE'),('TRUNCATE'),('REFERENCES'),('TRIGGER'),('MAINTAIN')) p(priv)
 cross join (values ('anon'),('authenticated')) r(rolname) order by 1,2;
-- every `held` must be FALSE. service_role's must be TRUE — a check that reports an absence has to
-- prove it can see a presence first (CLAUDE.md §9a).

-- 4. 092's column, and that no document was given a value.
select count(*) as docs, count(converted_url) as converted from public.documents;
```

### Step 4 — the free checks on production

**Against `https://compliboard.vercel.app`, signed in as the owner's own company.** Every one of
these is free: no model call happens on any of them. **The one thing that is NOT free is an image
upload**, and it is deliberately not in this list — see step 5.

| # | Where | The exact thing to see |
|---|---|---|
| 1 | `/documents?tab=ask` | The Documents chat draws its own tab with its own ask box. **Do not send a question** — an answer is a model call. What is free is that the tab exists and is the Documents one, not the workspace's |
| 2 | `/documents` | The list is **grouped by the day a file arrived**, with a day heading above each group, and a document's drawer opens with **one face and one size** in every card body and one line under the title (E4, E4a) |
| 3 | `/audits?tab=ask` | The Audits chat draws, same shape, own tab. Again **send nothing** |
| 4 | `/audits?tab=past` | A finished audit report opens. On a report that has one, a finding reads **"on file, gaps found"** — the fifth word 094 added. If no existing report carries it, that is correct and expected: the word is new and only a new audit can write it |
| 5 | `/compliance` | The shared chat still answers as the workspace: the page draws, the ask box is there, the conversation list loads. **Send nothing.** This is the regression check that Part A's lift did not break the section it lifted the code out of |
| 6 | `/calendar?tab=ask` | Same, for the Calendar's chat: the page draws and its conversations load. Part A step 1 replaced two hard-coded section literals that the Calendar was one of, so this is the other half of check 5 |
| 7 | `/compliance` → open a conversation with a summary → **Print** | The summary report prints: the print frame, the headings, no cut-off card. The browser's print preview is enough; nothing needs to be sent to a printer |
| 8 | `/account?tab=company` → **Delete for good** | The sheet opens, titled *"Delete the company for good"*, and the words read *"…every document, report, date, conversation and login, for everyone here. It cannot be undone. Download your data first."* **Then close it. Do not type the name.** That `quality_reports` is in the delete list is proved by `npm run check`'s check 2, which refuses to pass while any table carrying `company_id` is missing from it — not by deleting a company to find out |
| 9 | `/quality` **signed out** | **The page answers 200 and shows `Not found.`; the DATA route `/api/quality` answers 404.** *(Corrected 6 November 2026 — this row said the page was a 404 and it is not. `/quality` is statically prerendered, so Vercel serves a 9,929-byte shell whose only visible text is `CompliBoard Reading…`; it then fetches `/api/quality`, gets the 404, and renders exactly `Not found.` — `app/quality/page.tsx:53`. The served HTML contains no counter name, no count, no row id and not the words "Night Watch", checked by grep against the live site. `app/quality/page.tsx:9` says why this is the design: **"an unlinked page is not the security — `requireOwner` is."** Every other app page behaves the same way signed out.)* |
| 9a | `/api/quality` **signed out** | **404**, body exactly `{"error":"Not found."}` — **22 bytes**. Compare it with a route that genuinely does not exist, e.g. `/api/quality-does-not-exist`, which returns **10,003 bytes of Next's HTML 404 page**. Those are different failures, which is how you know the gate was reached rather than the route being absent (`CLAUDE.md` §9a: prove a check can see a presence) |
| 10 | `/quality` **signed in as the owner** | The Night Watch table draws, with the eleven counts and the cost and pulse lines. **On the morning of the push it will be empty or absent, and that is correct** — no row exists until the cron has run once |
| 11 | `/api/jobs/quality` in a browser, no header | **404.** A GET with no `Authorization: Bearer <CRON_SECRET>` is refused, exactly as the other seven jobs are |
| 12 | Vercel → the deployment → **Settings → Cron Jobs** | **Eight** entries, and `/api/jobs/quality` at `30 13 * * *` among them. The ceiling is 100 on Pro per vercel.com/docs/limits dated 2026-08-03 |
| 13 | `/documents`, the upload control | Its accept list now **offers** `.heic`, `.heif`, `.tif`, `.tiff` and `.bmp`, which it used to refuse politely. Reading the control is free; **using it is not** — step 5 |

### Step 5 — ONE paid check, and the photo rides with it

> ### ⚡ AN UPLOAD IS A PAID READING, BECAUSE THE SWEEP CLAIMS IT WITHOUT BEING ASKED.
>
> The brief asked for one image upload path among the free checks. **It cannot be free.**
> `app/api/jobs/scan-documents/route.ts:180` claims every document at `status = 'uploaded'` with
> `reading_since` null, every five minutes, and reads it — so a file put on production is read on
> `AI_MODEL_DOCUMENT_SCAN`, which is `claude-opus-5-5`, whether or not anybody presses anything.
> There is no way to upload a photograph on production and not pay for it. So it is folded into the
> one paid check instead of being claimed as free.

**Do this as the owner's own company, once.**

1. Make a folder with **two** files: one small template to audit, and **one iPhone `.heic`
   photograph** of anything with print on it.
2. Upload both. Watch the photo's row: it should show converted and then read — **not** the polite
   refusal that B1 shipped. That is `sharp` and `heic-decode` working inside Vercel.
3. Run **one template audit** on that folder, with as few sections as the template allows.
4. Read the report, then run `npm run cost` and read what it actually cost.

**What it should cost, estimated from the ledger on staging (read 5 November 2026, `ai_calls`):**

| What | Measured | On production (`claude-opus-5-5`) |
|---|---|---|
| A **three-section** template audit | **$1.0353**, 8 calls, 3 November, on `claude-opus-5-5` | **~$1.04.** This is a measured run, not an estimate |
| A **one-section** template audit | $0.0442, 2 calls, on `claude-haiku-4-5` | **~$0.26** — 2 calls at the `audit` task's Opus average of **$0.1278** (9 calls, 14 days, range $0.0233–$0.1826) |
| One photograph read | — | **~$0.15** — the `document_scan` task's Opus average of **$0.1469** (20 calls, 14 days, range $0.0853–$0.3783) |

**So the cheapest end-to-end exercise of the audit path, with the photo, is about $0.40**, and about
**$1.20** if the template runs three sections. Worst case on the ranges above is under **$1.60**.
**Keep the template to one section** and it is the cheaper line.

### Step 6 — the morning after: Night Watch's first email

**It should arrive at 05:30 Pacific on Friday 6 November 2026** — `30 13 * * *` is 13:30 UTC, which
is 05:30 PST in winter and 06:30 PDT in summer. It covers the whole of the previous **Pacific** day,
computed from `now()` in `America/Los_Angeles`, so it reads Thursday 5 November 00:00–24:00 Pacific
whatever hour it fires.

**What the first production report should contain:**

- **The window, in Pacific, with the date, as its first line.** If that line names a date you did
  not expect, the window is wrong and nothing below it can be trusted.
- A subject reading **`Night Watch · <date> · <n> things to look at`**, where `n` counts only the
  non-zero counters. **The cost line and the jobs' pulse never count toward `n`** — they are
  readings, not complaints, so a quiet night is `0 things to look at` and still carries both.
- **The jobs' pulse**, naming all eight jobs with when each last started and whether it left a row
  open. On the first morning `quality` itself appears here, and **it must not report itself as
  stuck**: both `job_runs` reads carry `.neq('id', run.id)`, which is the fix for the defect the
  first staging run found — it mailed *"quality · last started -1 min ago · 1 row left open"*,
  because `startJobRun` opens its row before any work and the newest `quality` row IS the run doing
  the reading.
- **A cost line for the previous Pacific day**, which on 6 November should include step 5's paid
  check and very little else.
- Whatever counts are genuinely non-zero. **A first report with findings in it is not a bad sign** —
  the counters read rows this release's code has only just started writing.

**What it must NOT contain:**

- **Any sign that it called a model.** It never does, and `npm run check`'s check 3 is what keeps
  that true: it computes the transitive import closure of every route and holds `PAID_COUNT` at
  **23**. `/api/jobs/quality` is not one of them. If a Night Watch email ever carries a cost of its
  own, that is the thing to stop for.
- **Any row id in the estate totals line.** The `company_id = null` row holds counts only;
  migration 095's `quality_reports_totals_hold_no_ids` CHECK refuses a totals row that carries ids,
  and it is probed in the migration.
- **The sandbox refusal.** It sends from `SANDBOX_FROM`, deliberately and with the reason written at
  the call: its only recipient is the Resend account's own address, which is the one address
  `onboarding@resend.dev` can reach. `sandboxSenderRefusal` guards the two senders that can reach a
  **customer**, and this is not one of them. So when S1 verifies the domain, this job follows along
  on the one-line change.
- **A second email.** One per day. `quality_reports` is unique on `(date, company_id)` with
  `nulls not distinct`, which is what makes the totals row's uniqueness hold too.

**If it does not arrive:** read `job_runs` for a `quality` row started after 13:30 UTC with
`finished_at` set, and check `QUALITY_EMAIL` is still set and visible on Vercel. Unset, the job
refuses to send and `requireOwner` closes `/quality` to everyone — which is the safe direction, and
is also silent.

### What the runtime needs for `sharp`, `heic-decode` and `bmp-ts` — read 5 November 2026

> ### NOTHING. NO BUILD STEP, NO SIZE PROBLEM, NO `next.config.ts` ENTRY — AND HERE IS WHERE I LOOKED.
>
> One line of it is not answerable from this repository; it was read off the dashboard on 5 November and is named as a dashboard fact all the same.

| Question | Answer | Read from |
|---|---|---|
| A native build step? | **No.** `sharp@0.34.5` ships prebuilt binaries as optional dependencies, and the lockfile carries the Linux ones: `@img/sharp-linux-x64@0.34.5` and `@img/sharp-libvips-linux-x64@1.2.4`, each `"os": ["linux"], "cpu": ["x64"], "optional": true`. Vercel's builder is linux-x64, so `npm ci` downloads them. No compiler, no `node-gyp`, and **`package.json` has no `postinstall`** | `package-lock.json:821` and `:1003`; `package.json` |
| `heic-decode` and `bmp-ts`? | **Neither is native.** `heic-decode@2.1.0` depends only on `libheif-js`, which is WASM plus JavaScript; `bmp-ts@1.0.9` has **no dependencies at all** and is pure JavaScript | each package's own `package.json` |
| A `serverExternalPackages` entry? | **Not needed.** `sharp` is on Next 16's built-in automatic opt-out list, so it is `require`d natively without being told to. `heic-decode` and `bmp-ts` are not on the list and do not need to be — they bundle, and `npm run build` compiles them (exit 0) | `node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/serverExternalPackages.md`; `next.config.ts`, which sets no options |
| A size limit? | **Clear by an order of magnitude.** The four packages install to **26 MB** here, 15 MB of which is libvips. Vercel's unzipped function limit is 250 MB | `du -sch` on `node_modules/{sharp,@img,heic-decode,libheif-js,bmp-ts}` |
| A Node version? | **Answered: the dashboard reads `24.x`** — Vercel → Settings → Build and Deployment → Node.js Version, read on **5 November 2026**, which clears the floor with room. **Node ≥ 20.9** is that floor — `next@16.2.6` declares `"node": ">=20.9.0"` and `sharp@0.34.5` declares `"^18.17.0 \|\| ^20.3.0 \|\| >=21.0.0"`; `heic-decode` wants `>=8.0.0` and `bmp-ts` declares none. **⚠ This repository pins nothing** — there is no `engines` block, no `.nvmrc` and no `.npmrc`. So the version that actually runs is **a dashboard setting with no representation here**, the same shape as the model variables (`CLAUDE.md` §3.4a). It is still the one line of this table **this repository cannot answer** — it has no representation here, so if it is ever load-bearing again, read the dashboard rather than this sentence | `package.json`, `node_modules/{next,sharp,heic-decode,bmp-ts}/package.json`, and the absence of the three pin files |
| Memory? | **Already answered and already right: Fluid compute on, 1 vCPU / 2 GB.** A 48-megapixel HEIC peaked at 1,036 MB and `lib/imageConvert.ts` refuses above `MAX_MEGAPIXELS = 50` | the Function memory section further down this file, read from the dashboard on 4 November 2026 |
| Does any route that converts an image lack a long `maxDuration`? | **No — all four have 800.** `/api/document-scan` and `/api/jobs/scan-documents` from `vercel.json`; `/api/chat` and `/api/document-draft` declare `export const maxDuration = 800` in the file | `vercel.json`; `app/api/chat/route.ts:116`; `app/api/document-draft/route.ts:31` |
| Can `sharp` reach the browser bundle? | **No.** `lib/acceptedFiles.ts` is imported by three client pages and only *mentions* `lib/imageConvert.ts` in comments — it does not import it. `import sharp` appears in `lib/imageConvert.ts` alone, which no client file reaches | `grep` for `imageConvert` in `lib/acceptedFiles.ts`; `tests/unit/clientImports.test.ts` |

---

# WHEN STRIPE LIVE MODE IS READY

*Everything in this section is **pending**. None of it has been done. Until all of it is, billing is
inert and the product says so.*

## A. The six dashboard steps, in order

**Every one of these has a sandbox twin that does NOT carry over.** Test and live are separate
object graphs: ids differ, and several of these objects carry a `livemode` flag of their own.
Nothing built for the step-20 card walk exists in live mode.

| # | In the Stripe dashboard, **with the Test-mode toggle OFF** | copy to |
|---|---|---|
| 1 | **Product** "CompliBoard", then a **recurring price, $199 / month, USD**. Note the `price_…` | `STRIPE_PRICE_ID` |
| 2 | **Webhook endpoint** → *Add endpoint* → `https://compliboard.vercel.app/api/stripe/webhook`. Reveal its signing secret | `STRIPE_WEBHOOK_SECRET` |
| 3 | **Subscribe that endpoint to exactly six events** — `checkout.session.completed`, `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.paid`, `invoice.payment_failed` | — |
| 4 | **Billing Portal → default configuration**, saved in live mode: update payment method, invoice history, cancel subscription | — |
| 5 | **Secret API key** (`sk_live_…`), Developers → API keys | `STRIPE_SECRET_KEY` |
| 6 | **Coupon** `FOUNDER100`, 100% off, **duration: forever**; then a **promotion code** on it with the customer-facing code `FOUNDER100` | — |

Items 3 and 4 are the two most easily skipped and the two that fail silently. **With no portal
configuration saved in live mode the portal 500s** — and the portal is "change the card", "see my
invoices" and "stop paying", all three. **A missing event type is a column that stops moving.**

> ### ⚡ ITEMS 2 AND 3 ARE THE PRECONDITION FOR §222, NOT JUST GOOD PRACTICE.
> A registered endpoint means Stripe retries for up to three days with backoff and emails you after
> repeated failure. Without one, the only delivery mechanism is a CLI process on one machine — which
> failed **three times in two days** on the owner's walk and twice left a paying customer reading
> "payment failed". §220's and §222's reconcile is sized for the residue that remains *after* items
> 2 and 3, not as a substitute for them.

> ### ⚡ AND ITEM 6 CARRIES A STANDING RULE: FOREVER COUPONS ONLY.
> §217 and §221. A coupon that zeroes only the **first** charge on a no-trial session collects no
> card, and month two has nothing to charge. The mirror can now *see* the difference
> (`discount_duration`) and the page has words for it — but the chain that catches a lapsed
> repeating discount has never been observed, so the rule stands.

## B. The three variables

Names only; **`docs/RELEASE.md`'s variable table above is the authoritative record of values**
(§136), and two of these are credentials that must never be read back into a document.

| Variable | Read by | Must be |
|---|---|---|
| `STRIPE_SECRET_KEY` | `lib/stripe.ts:65` `getStripe()` | `sk_live_…` on Vercel and nowhere else. **Sensitive, never visible.** Server-only — `tests/unit/clientImports.test.ts` holds `lib/stripe.ts` in the same forbidden list as `lib/auth.ts` |
| `STRIPE_PRICE_ID` | `lib/stripe.ts:71` `stripePriceId()` | the **live** `price_…`. ***Test and live price ids differ***, and this is the variable most easily carried across by mistake — a wrong one is a Checkout session for the wrong amount, the worst kind of silent bug here |
| `STRIPE_WEBHOOK_SECRET` | `lib/stripe.ts:77` `stripeWebhookSecret()` | the signing secret of the **live** endpoint. ***Not*** the laptop's CLI value |

`NEXT_PUBLIC_APP_URL` is already set and needs nothing. It is `NEXT_PUBLIC_*`, so it is inlined at
build time and must exist **before** the push that builds — it does.

> **A grep for `process.env.X` across the branch finds only `STRIPE_SECRET_KEY`.** The other two are
> read through `required(name)` with a dynamic index, so they are invisible to it. The real list is
> the `required(...)` call sites above. Worth remembering the next time a release's variables are
> assembled by grepping.

## C. What a customer sees if one of them is wrong

| state | what the customer sees | loud or silent? |
|---|---|---|
| `STRIPE_SECRET_KEY` unset | **Add a card** → *"Card payment is not set up on this server yet. Nothing was charged."* **Manage billing** → *"Card payment is not set up on this server yet."* | **Loud**, and the log names the variable |
| `STRIPE_PRICE_ID` unset | the same sentence, from the same button | **Loud**, named |
| `STRIPE_WEBHOOK_SECRET` unset | nothing — no customer is on that path. Stripe sees 500 and retries for days, then emails you | **Loud** in the log; 500 rather than 503 deliberately, so the retries happen |
| the reconcile's 503 | **nothing.** The page reads only `repaired` and draws the mirror regardless — correct behaviour, but a missing key is invisible on that one path | **⚠ silent** |
| `sk_test_…` while live | a Stripe page banded **TEST MODE**; the real card is refused. No money moves, and the product looks broken rather than says so | silent-ish |
| `sk_live_` + a **test** price id | *"We could not open the card page. Nothing was charged. Please try again."* — honest but **uninformative**, and the variable is not named, because a Stripe `No such price` is not a `StripeNotConfigured` | the weakest of the six |
| `STRIPE_WEBHOOK_SECRET` holding the sandbox value | the customer pays, Stripe takes the money, **the mirror never moves**, 400 *"Invalid signature."* ⚡ The one mercy: if the secret KEY is live, §220/§222's reconcile still heals it on the next Billing-tab load | silent to the customer, loud in Stripe |

**Nothing fails at build or deploy time in any of these cases** — `getStripe()` is lazy by design.


## Storage: the upload ceiling, and what no longer depends on it — Part C, 4 November 2026

**The `company-documents` bucket carries no limit of its own.** Read from the live schema:
`select id, public, file_size_limit, allowed_mime_types from storage.buckets` returns
`file_size_limit: null` for it, which means **the project-level limit governs** — a dashboard
setting, like the Fluid-compute reading below, with no representation in this repository.
Supabase's default is **50 MB**. **It still governs every upload**, which is the one place it has
ever mattered: a customer's 60 MB scanned permit is refused by Storage before anything of ours runs.

**What changed is that the BINDER does not depend on it.** The Part C map costed a server-built
PDF stored at `<company>/binders/<runId>.pdf`, and a realistic binder — twelve documents with two
40-page scans — measured about **25 MB**, close enough to 50 that the number had to be read before
building. **Decision 61 took the browser instead**: the binder is the report page printed, the
person saves the PDF themselves, and nothing is stored. So the ceiling is an upload question again
and not a release-day one. (The measured binders: Clackamas **1.36 MB over 19 pages**, Cascade DEQ
**2.96 MB over 27**.) If the server-built binder is ever wanted — `docs/GAPS-PLAN.md` §5b, R2b —
**the project's storage limit is the first thing to read off the dashboard.**

## Function memory — ANSWERED 4 November 2026, by reading the dashboard (GAPS-PLAN Part E step E1)

> ### ⚡ FLUID COMPUTE IS **ON**. EVERY FUNCTION GETS **1 vCPU AND 2 GB**, SET IN THE DASHBOARD.
>
> Read from the Vercel project's **Functions** section on **4 November 2026**: **Fluid compute: on ·
> Function CPU: Standard — 1 vCPU, 2 GB.** It applies to **every** function in the project, not to a
> named few, and it is a dashboard setting with no representation in this repository.

**So `vercel.json`'s `memory` line is gone, because Vercel was ignoring it.** Vercel's own reference:
*"Memory cannot be set in `vercel.json` with Fluid compute enabled. Instead set it in the Functions
section in your project dashboard sidebar."* B2 wrote `"memory": 2048` on the two reading routes on
3 November and could not confirm it; the answer is that it never did anything. **`maxDuration: 800`
on those two routes stays and is honoured either way** — that is the half of B2's block that was
always real.

```
"app/api/jobs/scan-documents/route.ts": { "maxDuration": 800 }
"app/api/document-scan/route.ts":       { "maxDuration": 800 }
```

**The number B2 needed is the number the dashboard already gives.** `heic-decode` allocates
`width * height * 4` and has no scaled decode, so a photograph's memory is the source photograph's:
a **48-megapixel HEIC measured a peak of 1,036 MB** on 3 November, and `lib/imageConvert.ts` refuses
above **50 megapixels** — a size the product deliberately accepts. 2 GB clears it with room for the
model call's own JSON. B2 asked for 2048 MB and, by a different route, has it.

> ### ⚠ IF THAT DIAL IS EVER LOWERED, THE PHOTO READING IS WHAT BREAKS FIRST.
>
> Nothing else in the product allocates anything like a gigabyte. Drop Function CPU below Standard
> and `/api/document-scan` and the five-minute sweep are killed **by the largest photograph a
> customer sends**, not by the smallest — so it fails for the person with the best camera, after
> the upload, and looks like a product that cannot read photographs. `lib/imageConvert.ts`'s
> `MAX_MEGAPIXELS = 50` is the ceiling that assumes 2 GB; **lower the dial and that constant has to
> come down with it, in the same change.**
>
> This is the same shape as the model variables (`CLAUDE.md` §3.4a): *what a function is allowed to
> use is a fact about a dashboard, not a fact this codebase contains.* **This file is the
> authoritative record of what Vercel holds.**

## D. The checks that wait for live mode

Numbered to follow the free checks in step 7 above.

| # | check |
|---|---|
| 12 | Checkout with a real card → the Stripe page is **live mode**, the charge succeeds, you land back on `?card=added`, and the tab reads `Active · Next payment <date> · <brand> ending <4>` |
| 13 | Read the mirror back: `subscription_status`, `current_period_end`, `card_brand`/`card_last4`, and **`next_charge_amount_cents = 19900`** |
| 14 | **The reconcile** — blank `stripe_subscription_id` with the service role, load Billing, confirm it repairs itself and files `reconcile.repaired` in `stripe_events` |
| 15 | **The grace** — change to a declining card in the portal and let the renewal fail. Confirm `invoice.payment_failed` arrives, `payment_failed_at` is written, the banner says *"We couldn't charge your card. We'll try again for 7 more days"*, and **access is still full** |
| 16 | **The recovery** — fix the card, confirm `invoice.paid` clears `payment_failed_at` and the banner goes |
| 17 | Stripe Dashboard → the endpoint's delivery log: **six event types, all 200.** An endpoint with retries pending is §222's failure in advance |
| 18 | `npm run check:live` → staging only, and read its **billing-mirror question** (§222 H). An empty list is evidence that deliveries are landing; a routinely non-empty one is the condition under which the periodic sweep §222 declined to build becomes the right thing |

**12–16 cost real money** — $199 a charge, refundable from the Stripe dashboard. Do them on a
company created for the purpose, not on CB-Test-3.
