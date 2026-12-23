import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

/** RFC 4180-style quoted CSV parser. Preserves original cell strings and blank answers. */
export function parseCsv(input) {
  const rows = []; let row = []; let cell = ''; let quoted = false;
  const text = input.replace(/^\uFEFF/, '');
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') {
      if (cell !== '') throw new Error(`Unexpected quote at character ${i}`);
      quoted = true;
    } else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); rows.push(row); row = []; cell = '';
    } else cell += c;
  }
  if (quoted) throw new Error('Unclosed quoted CSV field');
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

export function auditSurvey(csv) {
  const rows = parseCsv(csv);
  if (rows.length < 2) throw new Error('CSV must include headers and at least one response row');
  const headers = rows[0];
  if (!headers.length || headers.some(h => h === '')) throw new Error('Missing question label in CSV header');
  for (const [index, row] of rows.entries()) if (row.length !== headers.length) throw new Error(`Row ${index + 1} has ${row.length} columns, expected ${headers.length}`);
  // Exact labels are retained, even when duplicate. Index-based IDs avoid accidental merging.
  return {
    schemaVersion: 1,
    source: 'Google Forms CSV export',
    status: 'unreviewed',
    questionCount: headers.length,
    responseCount: rows.length - 1,
    questions: headers.map((label, index) => ({ questionId: `q${String(index + 1).padStart(4, '0')}`, originalLabel: label })),
    responses: rows.slice(1).map((row, index) => ({ responseId: `r${String(index + 1).padStart(4, '0')}`, answers: row.map((raw, column) => ({ questionId: `q${String(column + 1).padStart(4, '0')}`, raw, answered: raw !== '' })) })),
    warnings: ['Not an approval file. Blank cells remain unanswered; do not enable modules without manual survey mapping and review.']
  };
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname)) {
  const [, , input, output] = process.argv;
  if (!input || !output) { console.error('Usage: node scripts/import-survey.mjs <private-export.csv> <private-audit.json>'); process.exitCode = 2; }
  else {
    try {
      const audit = auditSurvey(readFileSync(input, 'utf8'));
      writeFileSync(output, JSON.stringify(audit, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
      console.log(`Saved unreviewed audit: ${audit.responseCount} response(s), ${audit.questionCount} question(s). No modules enabled.`);
    } catch (error) { console.error(error.message); process.exitCode = 1; }
  }
}
