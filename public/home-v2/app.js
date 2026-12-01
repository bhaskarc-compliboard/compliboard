const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
$$('svg').forEach(svg => { svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('focusable', 'false'); });
const menu = $('#main-nav');
const menuToggle = $('.menu-toggle');
function closeMenu() {
  menu.classList.remove('is-open');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Open navigation');
}
menuToggle.addEventListener('click', () => {
  const open = menuToggle.getAttribute('aria-expanded') !== 'true';
  menu.classList.toggle('is-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
});
menu.addEventListener('click', event => { if (event.target.closest('a,button')) closeMenu(); });
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') { closeMenu(); menuToggle.focus(); }
});
let toastTimer;
function toast(message) {
  clearTimeout(toastTimer);
  $('#toast').textContent = message;
  $('#toast').hidden = false;
  toastTimer = setTimeout(() => { $('#toast').hidden = true; }, 5000);
}
function openDialog(dialog) {
  if (!dialog.open) dialog.showModal();
  document.body.classList.add('dialog-is-open');
}
$$('dialog').forEach(dialog => {
  $('[data-close]', dialog).addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => document.body.classList.remove('dialog-is-open'));
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
});
function updateChecklist() {
  const tasks = $$('.task-check');
  const completed = tasks.filter(input => input.checked).length;
  $('#checklist-count').textContent = `${completed} of ${tasks.length} steps complete`;
  $('#checklist-progress').max = tasks.length;
  $('#checklist-progress').value = completed;
  $('#checklist-progress').textContent = `${completed} of ${tasks.length}`;
}
$$('.task-check').forEach(input => input.addEventListener('change', updateChecklist));
updateChecklist();
$$('[data-confirm]').forEach(button => button.addEventListener('click', () => {
  $$('[data-confirm]').forEach(other => other.setAttribute('aria-pressed', String(other === button)));
  const result = $('#confirmation-result');
  result.hidden = false;
  result.textContent = button.dataset.confirm === 'yes'
    ? 'Confirmed for this example. You can change your answer.'
    : 'Flagged for correction. Confirm the current buildings before updating the plan.';
}));

function showInfo(title, label, body) {
  $('#info-dialog-body').innerHTML = `<p class="eyebrow">${label}</p><h2 id="info-dialog-title">${title}</h2>${body}`;
  openDialog($('#info-dialog'));
}
const binderRows = [
  ['A1', 'Written food safety plan', 14],
  ['A2', 'Good manufacturing practices', 6],
  ['A3', 'Cleaning and sanitation procedures', 8],
  ['A4', 'Allergen control program', 6],
  ['B1', 'Employee food safety training', 12],
  ['B2', 'Pest control records, last 12 months', 10],
  ['B3', 'Temperature monitoring records', 8],
  ['B4', 'Traceability records', 8],
  ['C1', 'Product recall plan', 0],
  ['C2', 'Supplier approval records', 9],
  ['C3', 'Corrective action records', 8],
  ['C4', 'Internal audit records', 7],
];
const binderDocuments = {
  A1: ['HACCP-Plan.pdf', 'Illustrative supporting document. Revised March 2026 · 14 pages in the full example. This excerpt represents the written food safety plan supplied under request A1.'],
  A2: ['Good-Manufacturing-Practices.pdf', 'Illustrative supporting document. Procedures supplied under request A2 for review against the customer’s checklist.'],
  A3: ['Cleaning-and-Sanitation-Procedures.pdf', 'Illustrative supporting document. Cleaning procedures and responsibilities supplied under request A3.'],
  A4: ['Allergen-Control-Procedure.pdf', 'Illustrative supporting document. 2025 · 6 pages in the full example. Section 3 does not name who checks the labels. Add the confirmed responsible person to that section.'],
  B1: ['Food-Safety-Training-Records.pdf', 'Illustrative supporting document. Training records supplied under request B1 for the requested people and period.'],
  B2: ['Pest-Service-Log.pdf', 'Illustrative supporting document. The log ends 2 March 2026. Seven months are missing for this November example. Ask the vendor for the remaining records and retain this request while the gap is resolved.'],
  B3: ['Temperature-Monitoring-Records.pdf', 'Illustrative supporting document. Monitoring records supplied under request B3 for review against the requested period.'],
  B4: ['Traceability-Records.pdf', 'Illustrative supporting document. Traceability records supplied under request B4 for the customer’s review.'],
  C2: ['Supplier-Approval-Records.pdf', 'Illustrative supporting document. Supplier approval evidence supplied under request C2.'],
  C3: ['Corrective-Action-Records.pdf', 'Illustrative supporting document. Findings and follow-up evidence supplied under request C3.'],
  C4: ['Internal-Audit-Records.pdf', 'Illustrative supporting document. Internal review records supplied under request C4.'],
};
$('#binder-preview').addEventListener('click', () => {
  const sections = binderRows.map(row => {
    const doc = binderDocuments[row[0]];
    const evidence = doc ? `<div class="binder-evidence"><h4>${doc[0]}</h4><p>${doc[1]}</p><span class="source-note">Synthetic document content for this example.</span></div>` : '<div class="binder-evidence"><h4>Missing evidence · Product recall plan</h4><p>No product recall plan is on file. Request C1 stays in the binder and clearly shows the missing document. Add the plan and the binder updates.</p></div>';
    return `<details class="binder-requirement" data-binder-section><summary><span>${row[0]} · ${row[1]}</span><span>${!doc ? 'nothing on file' : '1 document · ' + row[2] + ' pages'}</span></summary>${evidence}</details>`;
  }).join('');
  showInfo('Each auditor line. Then its documents.', 'SUPPLIER AUDIT · ILLUSTRATIVE BINDER', `<p>12 customer requests. 11 supporting documents. 96 pages in the full illustrative binder. Request C1 is missing its product recall plan. Documents are grouped immediately after the request they answer.</p><p class="binder-print-note">Open a line to see its documents, or expand them all. Printing opens every supporting document automatically.</p><button class="text-button" id="expand-binder" aria-expanded="false">Expand all documents</button>${sections}<p class="prototype-notice">These are short synthetic excerpts, not the full 96-page example. The product binder includes the actual supporting documents after each customer request. A document can support more than one request when relevant.</p><button class="button" id="print-binder">Print with all documents open</button>`);
  $('#expand-binder').addEventListener('click', event => {
    const open = event.currentTarget.getAttribute('aria-expanded') !== 'true';
    $$('[data-binder-section]').forEach(section => { section.open = open; });
    event.currentTarget.setAttribute('aria-expanded', String(open));
    event.currentTarget.textContent = open ? 'Collapse all documents' : 'Expand all documents';
  });
  $('#print-binder').addEventListener('click', () => window.print());
});
let binderPrintState = [];
window.addEventListener('beforeprint', () => {
  binderPrintState = $$('[data-binder-section]').map(section => [section, section.open]);
  binderPrintState.forEach(([section]) => { section.open = true; });
});
window.addEventListener('afterprint', () => {
  binderPrintState.forEach(([section, open]) => { section.open = open; });
  binderPrintState = [];
});

const fileReports = {
  plan: {file:'Hazardous Waste Contingency Plan',title:'The emergency coordinator needs updating.',finding:'In this illustrative plan, section 4 names a coordinator who has left. The current coordinator and contact details need to be recorded.',draft:'Name the current responsible role and confirmed contact details in section 4. Review the escalation instructions with that person.',steps:['Confirm the current emergency coordinator and alternate.','Update section 4 with the confirmed roles and contact details.','Review the revised plan with the people responsible.']},
  permit: {file:'Stormwater permit 1200-Z',title:'The permit copy is out of date.',finding:'The permit copy in this example is from the term that ended 30 June 2026. Check the current permit and notice of coverage to confirm the facility’s renewal status.',draft:'Record the confirmed expiration date, current renewal status, and responsible role in the permit review record.',steps:['Check the current permit and its expiration date.','Confirm the renewal process and any application already submitted.','Record the owner and the next preparation date.']},
  inspection: {file:'Scrubber inspection log',title:'Inspection records are on file.',finding:'Weekly entries against condition 3.1 are present in this illustrative log. Review their scope, dates, and open actions against the auditor’s request.',draft:'No corrective draft is proposed for this sample. Confirm the records cover the requested period before relying on them.',steps:['Confirm the period covered by the auditor’s request.','Review the weekly entries and outstanding follow-up.','Attach the relevant inspection records.']},
};
function checklistMarkup(steps) {
  return `<div class="report-checklist">${steps.map(step=>`<label><input type="checkbox"><span>${step}</span></label>`).join('')}</div>`;
}
$$('[data-report]').forEach(button=>button.addEventListener('click',()=>{
  const report=fileReports[button.dataset.report];
  showInfo('Your document report.', 'GAPS, DRAFT FIXES & NEXT STEPS', `<p class="report-filename">${report.file} · illustrative report</p><h3>${report.title}</h3><p>${report.finding}</p><div class="report-fix"><strong>Suggested fix for review</strong><p>${report.draft}</p></div><button class="button" id="report-to-checklist" aria-controls="report-tasks" aria-expanded="false">Create an executable checklist</button><div id="report-tasks" hidden><h3>Follow the fix, step by step.</h3>${checklistMarkup(report.steps)}</div>`);
  $('#report-to-checklist').addEventListener('click',event=>{
    $('#report-tasks').hidden=false;
    event.currentTarget.setAttribute('aria-expanded','true');
    event.currentTarget.textContent='Your checklist is ready below';
  });
}));
const planReviewGaps = [
  { finding: 'No way to account for everyone after an evacuation.', fix: 'Add a headcount step and who does it in section 4.', source: '1910.38(c)(4)', url: 'https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.38#1910.38(c)(4)' },
  { finding: 'The two contacts listed in the plan have left.', fix: 'Name the current contacts, or use job titles, in section 7.', source: '1910.38(c)(6)', url: 'https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.38#1910.38(c)(6)' },
  { finding: 'The plan uses “the bell” for both evacuation and sheltering.', fix: 'Define a distinct signal for each action so employees know what to do.', source: '1910.38(d)', url: 'https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.38#1910.38(d)' },
];
const planReviewSteps = [
  'Confirm the assembly location and the role responsible for employee accounting.',
  'Add the headcount procedure and how to report anyone missing in section 4.',
  'Confirm the current plan contacts and update section 7 with names or job titles.',
  'Confirm distinct signals for evacuation and sheltering, then update the alarm instructions.',
  'Review the revised plan and signals with the employees covered by it.',
];
$('#draft-checklist').addEventListener('click',()=>{
  showInfo('Let’s close all three gaps.', 'DOCUMENT REVIEW · EXECUTABLE CHECKLIST', `<p>Based on the three illustrative findings in Emergency-Action-Plan.pdf.</p>${checklistMarkup(planReviewSteps)}<p class="source-note">Official sources: ${planReviewGaps.map(g=>`<a class="inline-source" href="${g.url}" target="_blank" rel="noopener noreferrer">${g.source}</a>`).join(' · ')} · <a class="inline-source" href="https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.38#1910.38(f)" target="_blank" rel="noopener noreferrer">Employee review · 1910.38(f)</a></p><p class="prototype-notice">Illustrative steps for review. Ticks remain in this local page only.</p>`);
});
const planDraftSections = [
  ['Section 4 · Accounting for employees', 'After evacuation, employees report to [confirmed assembly location]. The [designated role] accounts for all employees and reports anyone missing to [designated emergency contact].'],
  ['Section 7 · Contacts for this plan', 'Employees can contact [current name or job title] at [confirmed contact details] for information about this plan and their responsibilities.'],
  ['Alarm instructions', 'When [confirmed evacuation signal] sounds, follow the evacuation procedure. When [confirmed distinct shelter signal] sounds, follow the sheltering procedure in this plan.'],
];
$('#plan-draft').addEventListener('click',()=>{
  showInfo('Suggested wording for your review.', 'EMERGENCY ACTION PLAN · DRAFT FIXES', `<p>Starting points for the three findings. Replace bracketed fields with confirmed site details and check that the wording matches your actual procedures.</p>${planDraftSections.map(([title,wording],i)=>`<section class="plan-draft-section"><h3>${title}</h3><p>${wording}</p><a class="inline-source" href="${planReviewGaps[i].url}" target="_blank" rel="noopener noreferrer">Official source · ${planReviewGaps[i].source}</a></section>`).join('')}`);
});
$('#plan-download').addEventListener('click',()=>{
  const report = ['EMERGENCY ACTION PLAN — ILLUSTRATIVE DOCUMENT REVIEW','Emergency-Action-Plan.pdf · 9 pages','Needs work · 3 gaps','',...planReviewGaps.flatMap((g,i)=>[`${i+1}. ${g.finding}`,`Suggested fix: ${g.fix}`,`Official source: ${g.url}`,'']),'FACT TO CONFIRM','The plan describes one building on page 1. Confirm before adopting changes.','','SUGGESTED WORDING FOR REVIEW',...planDraftSections.flatMap(([title,wording])=>[title,wording,'']),'NEXT STEPS',...planReviewSteps.map((step,i)=>`${i+1}. ${step}`),'','Synthetic example for homepage review. This download contains the sample review and suggested wording, not the original plan.'].join('\n');
  const url = URL.createObjectURL(new Blob([report],{type:'text/plain;charset=utf-8'}));
  const link = document.createElement('a');
  link.href = url; link.download = 'Emergency-Action-Plan-review.txt';
  document.body.appendChild(link); link.click(); link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
});
const calendarReports = {
  permit: {date:'2027-03-31', title:'Annual oversize permit, Georgia DOT', confirmed:true, origin:'GDOT-Annual-Permit-2026.pdf', excerpt:'Valid through 03/31/2027', finding:'The sample permit ends on March 31. Renewal evidence is not attached to this illustrative review.', steps:['Confirm the permit covers the planned vehicles, loads, and routes.','Review the renewal instructions and allow time before the permit expires.','Save the renewed permit and its confirmed validity dates.']},
  update: {date:'2027-03-31', title:'Biennial update, USDOT ending 13', confirmed:false, origin:'FMCSA biennial filing schedule', excerpt:'A final digit of 3 gives March; a next-to-last digit of 1 gives odd-numbered years.', finding:'The standard schedule gives March 31, 2027. FMCSA currently grants additional time for updates due on or after June 1, 2026 during the Motus transition. Check the current notice and registration record before treating this as a final deadline.', sources:[['FMCSA filing schedule','https://www.fmcsa.dot.gov/faq/how-do-you-complete-biennial-update'],['Current FMCSA transition notice','https://www.fmcsa.dot.gov/registration/temporary-suspension-biennial-update-requirement']], steps:['Confirm the USDOT number and latest qualifying update in the registration record.','Review the current FMCSA transition notice and any revised instructions.','Complete any required update and save the confirmation.']},
  query: {date:'2027-04-22', title:'Clearinghouse query, CDL drivers', confirmed:false, origin:'49 CFR 382.701(b) and sample query history', excerpt:'Last queries: 04/22/2026. Annual queries run on a rolling 12-month basis.', finding:'April 22 is based on the sample last-query dates; it is not a universal annual filing date. Confirm the latest query for each covered CDL driver and the necessary consent.', sources:[['FMCSA Clearinghouse query guidance','https://clearinghouse.fmcsa.dot.gov/Learn/News/Item/purchase-query-plan'],['Current query and consent FAQs','https://clearinghouse.fmcsa.dot.gov/FAQ/Topics/clearing-house,queries-and-consent-requests']], steps:['Check the latest qualifying query date for each covered CDL driver.','Confirm the appropriate query type and required consent.','Complete the required queries on time and retain the records.']},
  ifta: {date:'2027-04-30', title:'IFTA return, first quarter', confirmed:true, origin:'Georgia Department of Revenue · IFTA due dates', excerpt:'1ST QTR 2027 — 4/30/2027', finding:'The published Georgia deadline for the first-quarter 2027 IFTA return is April 30. This example assumes a Georgia-based IFTA licensee.', sources:[['Georgia DOR · 2027 IFTA due dates','https://dor.georgia.gov/ifta-due-dates'],['Georgia DOR · filing instructions','https://dor.georgia.gov/how-file-ifta-quarterly-fuel-tax-return']], steps:['Gather the quarter’s mileage and fuel records.','Reconcile the information and prepare the return.','File and pay any amount due by the applicable deadline; save confirmation.']},
  medical: {date:'2027-05-15', title:'Driver medical certificate expires', confirmed:true, origin:'Driver-Medical-Card.pdf', excerpt:'Expires 05/15/2027', finding:'The illustrative certificate lists May 15. The follow-up appointment and updated qualification evidence are not shown in this sample report.', steps:['Confirm the current medical qualification record and any newer certificate.','Arrange the medical examination before the current qualification expires.','Confirm the updated record before assigning driving after expiration.']},
  plates: {date:'2027-05-31', title:'Apportioned plates expire, 6 trucks', confirmed:false, origin:'Cab-Cards-2027.pdf', excerpt:'Expiration 05/31/2027', finding:'The sample cab cards list May 31 for six trucks. Confirm that each card is current and that these are all the vehicles covered by this renewal.', steps:['Check the current cab card and expiration for each of the six trucks.','Confirm the registration renewal process and any earlier preparation dates.','Complete the renewal and retain the updated cab cards.']},
};
function calendarDateLabel(date) {
  return new Date(date+'T00:00:00Z').toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric',timeZone:'UTC'});
}
$$('[data-calendar-report]').forEach(button=>button.addEventListener('click',()=>{
  const report=calendarReports[button.dataset.calendarReport];
  const sources=(report.sources||[]).map(([label,url])=>`<p><a class="inline-source" href="${url}" target="_blank" rel="noopener noreferrer">${label}</a></p>`).join('');
  showInfo(report.title,'CALENDAR ITEM · ILLUSTRATIVE REPORT',`<p class="calendar-report-status">${calendarDateLabel(report.date)} · ${report.confirmed?'date confirmed in this example':'date not confirmed'}</p><div class="calendar-report-origin"><strong>${report.origin}</strong><p>${report.excerpt}</p></div><h3>Here’s where you stand.</h3><p>${report.finding}</p>${sources}<h3>What to do next</h3>${checklistMarkup(report.steps)}<p class="prototype-notice">Synthetic report for this calendar example. “Confirmed” describes the date, not completion of the work. Check the current records before acting.</p>`);
}));
function escapeCalendarText(value) {
  return value.replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,');
}
function foldCalendarLine(line) {
  const encoder=new TextEncoder();let part='',bytes=0;const folded=[];
  for(const character of line){const length=encoder.encode(character).length;if(bytes+length>75){folded.push(part);part=' ';bytes=1;}part+=character;bytes+=length;}
  folded.push(part);return folded.join('\r\n');
}
$('#save-reminder').addEventListener('click',()=>{
  const events=Object.entries(calendarReports).flatMap(([id,report])=>{
    const start=report.date.replaceAll('-','');const nextDay=new Date(report.date+'T00:00:00Z');nextDay.setUTCDate(nextDay.getUTCDate()+1);const end=nextDay.toISOString().slice(0,10).replaceAll('-','');
    const summary=`Sample${report.confirmed?'':' - not confirmed'}: ${report.title}`;
    const description=`${report.origin}. ${report.excerpt}. ${report.finding} Synthetic example only; confirm before use.`;
    return ['BEGIN:VEVENT',`UID:sample-${id}-${start}@localhost`,`DTSTAMP:${new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z')}`,`DTSTART;VALUE=DATE:${start}`,`DTEND;VALUE=DATE:${end}`,`SUMMARY:${escapeCalendarText(summary)}`,`DESCRIPTION:${escapeCalendarText(description)}`,'END:VEVENT'];
  });
  const calendar=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Local Calendar Example//EN','CALSCALE:GREGORIAN',...events,'END:VCALENDAR',''].map(foldCalendarLine).join('\r\n');
  const url=URL.createObjectURL(new Blob([calendar],{type:'text/calendar;charset=utf-8'}));const link=document.createElement('a');link.href=url;link.download='sample-compliance-dates.ics';document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  toast('Six sample dates downloaded together. Import the file into your calendar; unconfirmed dates stay labeled.');
});

$('#research-make-checklist').addEventListener('click', () => {
  const section = $('#checklist');
  section.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  const title = $('#checklist-title');
  title.setAttribute('tabindex', '-1');
  title.focus({ preventScroll: true });
});
$('#delivery-how-toggle').addEventListener('click', event => {
  const expanded = event.currentTarget.getAttribute('aria-expanded') !== 'true';
  event.currentTarget.setAttribute('aria-expanded', String(expanded));
  $('#truck-marking-help').hidden = !expanded;
});
$('#research-summarise').addEventListener('click', () => {
  showInfo('Your conversation, summarised.', 'TRANSPORTATION RESEARCH · SUMMARY', '<p>You’re an Ohio wholesaler planning deliveries into Indiana with your own nonhazardous goods, using a box truck without a trailer. After being asked for its GVWR, you confirmed 16,000 lb.</p><p>The answer covers USDOT and annual UCR registration; driver qualifications, DOT medical certificates, and qualification files; vehicle registration and insurance; inspections, cargo securement, and driver-hours requirements.</p><p>Transporting only your own goods generally does not require federal for-hire operating authority, or an MC number.</p>' + $('.research-source-panel').outerHTML);
});

$('#hr-research').addEventListener('click',()=>{
  showInfo('Why the handbook wording needs updating.', 'HR RESEARCH · KENTUCKY EXAMPLE', `<p>The sample assumes a Kentucky employee with a regular payday every two weeks and a handbook that allows up to 30 days for final pay.</p><h3>The rule</h3><p>KRS 337.055 requires earned wages to be paid by the later of the next normal pay period following departure or 14 days after departure. It applies to both dismissal and voluntary leaving.</p><p>With this example’s two-week pay cycle, a blanket 30-day policy can allow payment beyond that deadline.</p><p><a class="inline-source" href="https://apps.legislature.ky.gov/law/statutes/statute.aspx?id=32050" target="_blank" rel="noopener noreferrer">Read KRS 337.055 · Kentucky Legislature</a></p><h3>Before using the draft</h3><p>Confirm the applicable jurisdiction, departure date, normal pay schedule, and any other relevant requirements, then have the proposed wording reviewed.</p><p class="prototype-notice">This is a sourced illustrative explanation. No live research request is sent.</p>`);
});
