import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCsv, auditSurvey } from '../scripts/import-survey.mjs';

test('preserves blanks, exact choices, free text and duplicate headers', () => {
  const audit = auditSurvey('Page,Page,Custom\r\nWant,,"A, B"\r\nMaybe,Not sure,"Line 1\nLine 2"\r\n');
  assert.equal(audit.status, 'unreviewed');
  assert.equal(audit.responseCount, 2);
  assert.equal(audit.questions[0].originalLabel, 'Page');
  assert.equal(audit.questions[1].originalLabel, 'Page');
  assert.notEqual(audit.questions[0].questionId, audit.questions[1].questionId);
  assert.deepEqual(audit.responses[0].answers.map(a => a.raw), ['Want', '', 'A, B']);
  assert.equal(audit.responses[0].answers[1].answered, false);
  assert.deepEqual(audit.responses[1].answers.map(a => a.raw), ['Maybe', 'Not sure', 'Line 1\nLine 2']);
});
test('preserves escaped quotes and UTF-8 BOM', () => {
  assert.deepEqual(parseCsv('\uFEFFName,Text\nOne,"He said ""hello"""\n'), [['Name','Text'],['One','He said "hello"']]);
});
test('rejects malformed and missing responses', () => {
  assert.throws(() => auditSurvey('Question\n'), /at least one/);
  assert.throws(() => auditSurvey('A,B\nx\n'), /columns/);
  assert.throws(() => parseCsv('A\n"unfinished'), /Unclosed/);
});
