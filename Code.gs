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
