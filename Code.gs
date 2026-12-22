function doGet(e) {
  const page = (e && e.parameter && e.parameter.page)
    ? e.parameter.page
    : "index";

  const allowedPages = [
    "index",
    "scan",
    "teacher",
    "reason",
    "admin",
    "complete"
  ];

  if (!allowedPages.includes(page)) {
    return HtmlService.createHtmlOutput("Page not found.");
  }

  const template = HtmlService.createTemplateFromFile(page);

  return template.evaluate()
    .setTitle("Student Attendance System");
}


// Allows HTML files to include other HTML files
function include(filename) {
  return HtmlService
    .createHtmlOutputFromFile(filename)
    .getContent();
}


const CHECK_IN_HEADERS = [
  "Timestamp",
  "Student ID",
  "Teacher",
  "Reason",
  "Explanation",
  "Status"
];

const STATUSES = ["Excused", "Unexcused"];


// Called from complete.html to add a check-in to the spreadsheet
function saveCheckIn(checkIn) {
  if (!STATUSES.includes(checkIn.status)) {
    throw new Error("Invalid status.");
  }

  const row = [
    new Date(),
    asText_(required_(checkIn.studentID, "student ID")),
    asText_(required_(checkIn.teacher, "teacher")),
    asText_(required_(checkIn.reason, "reason")),
    asText_(String(checkIn.otherReason || "").trim()),
    checkIn.status
  ];

  // Stops two check-ins from both creating the spreadsheet at the same time
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    getCheckInSheet_().appendRow(row);
  } finally {
    lock.releaseLock();
  }
}


// Uses the spreadsheet saved in Script Properties, creating it on first use.
// Names ending in "_" can't be called from the browser with google.script.run.
function getCheckInSheet_() {
  const props = PropertiesService.getScriptProperties();
  const sheetId = props.getProperty("SHEET_ID");

  if (sheetId) {
    return SpreadsheetApp.openById(sheetId).getSheets()[0];
  }

  const spreadsheet = SpreadsheetApp.create("FCPS Late Check-ins");
  const sheet = spreadsheet.getSheets()[0];
  sheet.appendRow(CHECK_IN_HEADERS);
  sheet.setFrozenRows(1);

  props.setProperty("SHEET_ID", spreadsheet.getId());
  return sheet;
}


function required_(value, name) {
  const text = String(value || "").trim();

  if (!text) {
    throw new Error("Missing " + name + ".");
  }

  return text;
}


// A leading apostrophe makes Sheets store the value as plain text, so typed
// input like "=IMPORTXML(...)" isn't run as a formula and IDs keep leading zeros
function asText_(value) {
  return value ? "'" + value : "";
}
