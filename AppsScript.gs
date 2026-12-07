// Paste this entire file into your Google Apps Script project and redeploy.
// Each participant produces 4 rows (Q2–Q5). Q1 is a trial and is not recorded.
// Each visualization type ('word-scale', 'written', 'full-size') gets its own sheet tab, created on first submission.
//
// SECURITY MODEL
// - Write-only: there is deliberately no doGet(). The web app accepts POSTs and
//   answers with a bare status — it never echoes stored data back.
// - Deploy as "Execute as: Me" + "Who has access: Anyone". The script then writes
//   with YOUR permissions, so the spreadsheet itself can stay private
//   (Share → General access → Restricted). Nobody needs access to the sheet to submit.
// - Duplicate Prolific IDs and incomplete payloads are rejected.

const VALID_TYPES     = ['word-scale', 'written', 'full-size'];
const QUESTIONS       = [2, 3, 4, 5];
const REGISTRY_SHEET  = '_submissions';   // hidden tab: one Prolific ID per row
const MAX_BODY_BYTES  = 50000;            // real payloads are ~2–5 KB
const MAX_TEXT_LENGTH = 5000;             // per free-text field

function doPost(e) {
  // Serialize submissions so two requests with the same ID can't both pass the duplicate check.
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return respond('busy');

  try {
    const raw = e && e.postData && e.postData.contents;
    if (!raw || raw.length > MAX_BODY_BYTES) return respond('rejected');

    let data;
    try { data = JSON.parse(raw); } catch (_) { return respond('rejected'); }

    if (!validatePayload(data)) return respond('rejected');

    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    const registry = getRegistry(spreadsheet);
    const pid = String(data.prolificId).trim();

    if (isDuplicate(registry, pid)) return respond('duplicate');

    writeRows(spreadsheet, data, pid);
    registry.appendRow([safe(pid), new Date()]);
    return respond('ok');
  } finally {
    lock.releaseLock();
  }
}

// Validation ---------------------------------------------------------------

function validatePayload(data) {
  if (!data || typeof data !== 'object') return false;
  if (!isNonEmptyString(data.prolificId) || !/^[A-Za-z0-9]{1,64}$/.test(data.prolificId.trim())) return false;
  if (VALID_TYPES.indexOf(data.type) === -1) return false;

  // TODO(human): reject payloads with missing fields.
  // Return false if any required field is absent/empty, true otherwise.
}

function isNonEmptyString(v) {
  return typeof v === 'string' && v.trim() !== '' && v.length <= MAX_TEXT_LENGTH;
}

function hasValue(v) {
  return v !== undefined && v !== null && String(v).trim() !== '';
}

// Registry / duplicates ----------------------------------------------------

function getRegistry(spreadsheet) {
  let sheet = spreadsheet.getSheetByName(REGISTRY_SHEET);
  if (!sheet) {
    sheet = spreadsheet.insertSheet(REGISTRY_SHEET);
    sheet.appendRow(['Prolific ID', 'Submitted At']);
    sheet.hideSheet();
  }
  return sheet;
}

function isDuplicate(registry, pid) {
  if (registry.getLastRow() < 2) return false;
  return registry
    .getRange(2, 1, registry.getLastRow() - 1, 1)
    .createTextFinder(pid)
    .matchEntireCell(true)
    .findNext() !== null;
}

// Writing ------------------------------------------------------------------

function writeRows(spreadsheet, data, pid) {
  const sheet = spreadsheet.getSheetByName(data.type) || spreadsheet.insertSheet(data.type);

  if (sheet.getLastRow() === 0) {
    sheet.appendRow([
      'Prolific ID', 'Participant Number', 'Type', 'Question Order', 'Gender', 'Age Group', 'Education', 'Paper Reading Frequency',
      'Question', 'Position',
      'Reading Answer', 'Reading Time',
      'Recall Answer',  'Recall Time',
      'Presentation', 'Confidence', 'Takeaways', 'Attention Check'
    ]);
  }

  const ATTENTION_CHECK_COLUMN = 18; // 'Attention Check' column above
  const bg = data.background || {};

  QUESTIONS.forEach(function (i, idx) {
    const first = idx === 0;
    const fb = (data.feedback && data.feedback[i]) || {};
    const readingTime = data.timings[i]       != null ? (data.timings[i]       / 1000).toFixed(1) + 's' : '';
    const recallTime  = data.recallTimings[i] != null ? (data.recallTimings[i] / 1000).toFixed(1) + 's' : '';

    sheet.appendRow([
      first ? pid                    : '',
      first ? data.participantNumber : '',
      first ? data.type              : '',
      first ? data.order             : '',
      first ? bg.gender              : '',
      first ? bg.age                 : '',
      first ? bg.education           : '',
      first ? bg.readingFrequency    : '',
      i,
      data.position[i],
      data.answers[i],
      readingTime,
      data.recallAnswers[i],
      recallTime,
      fb.presentation,
      fb.confidence,
      fb.takeaways,
      fb.attentionCheckAnswer,
    ].map(safe));

    if (fb.attentionCheckPassed !== undefined) {
      sheet.getRange(sheet.getLastRow(), ATTENTION_CHECK_COLUMN)
        .setBackground(fb.attentionCheckPassed ? '#93c47d' : '#e06666');
    }
  });

  sheet.appendRow([]); // blank separator row between participants
}

// Neutralize spreadsheet formula injection: a free-text answer like "=IMPORTXML(...)"
// would otherwise be executed by Sheets. A leading apostrophe forces plain text.
function safe(v) {
  if (v === undefined || v === null) return '';
  if (typeof v !== 'string') return v;
  const s = v.slice(0, MAX_TEXT_LENGTH);
  return /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
}

function respond(status) {
  return ContentService
    .createTextOutput(JSON.stringify({ status: status }))
    .setMimeType(ContentService.MimeType.JSON);
}
