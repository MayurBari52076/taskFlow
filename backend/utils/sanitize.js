// Lightweight sanitizer for user-entered free text (task titles/descriptions,
// subtask titles, chat messages). Not a substitute for output-encoding on the
// frontend, but stops obviously malicious payloads from being persisted.
function stripHtml(input) {
  if (typeof input !== 'string') return input;
  return input
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<[^>]*>/g, '')
    .trim();
}

module.exports = { stripHtml };
