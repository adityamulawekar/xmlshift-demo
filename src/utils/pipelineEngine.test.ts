import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_DOCX_BYTES,
  createIdleStages,
  createRunStartStages,
  formatClockTimer,
  formatFileSize,
  generateDitaSourceXml,
  generateStageReportText,
  markStageCompleted,
  markStageInProgress,
  validateUploadFile,
} from './pipelineEngine';
import { SAMPLE_DOCUMENT } from '../data/sampleDocs';

test('validateUploadFile accepts .docx and rejects invalid formats or oversized files', () => {
  assert.equal(validateUploadFile({ name: 'implementation-brief.docx', size: 21012 }).valid, true);
  assert.equal(validateUploadFile({ name: 'UPPER.DOCX', size: 1024 }).valid, true);

  const pdf = validateUploadFile({ name: 'report.pdf', size: 4096 });
  assert.equal(pdf.valid, false);
  assert.equal(pdf.errorMessage, 'Accepted File Format: .docx only.');

  const huge = validateUploadFile({ name: 'huge.docx', size: MAX_DOCX_BYTES + 1 });
  assert.equal(huge.valid, false);
});

test('stage transitions produce exact labels and sublabels from screenshots', () => {
  const idle = createIdleStages();
  assert.equal(idle.length, 6);
  assert.equal(idle[0].label, 'Upload Files');
  assert.equal(idle[0].sublabel, 'In Progress');
  assert.equal(idle[1].sublabel, 'Pending');

  let stages = createRunStartStages();
  stages = markStageInProgress(stages, 'upload');
  assert.equal(stages[0].label, 'Uploaded!');
  assert.equal(stages[0].sublabel, 'In Progress');
  assert.equal(stages[0].reportReady, true);

  stages = markStageCompleted(stages, 'upload');
  assert.equal(stages[0].sublabel, 'Completed');

  stages = markStageCompleted(stages, 'preflight');
  assert.equal(stages[1].sublabel, 'Passed');

  stages = markStageCompleted(stages, 'transformation');
  assert.equal(stages[2].sublabel, 'Synthesized');

  stages = markStageCompleted(stages, 'postflight');
  assert.equal(stages[3].sublabel, 'Verified');

  stages = markStageCompleted(stages, 'enrichment');
  assert.equal(stages[4].sublabel, 'Enriched');

  stages = markStageCompleted(stages, 'completion');
  assert.equal(stages[5].label, 'Process Completed');
  assert.equal(stages[5].sublabel, 'Ready');
});

test('formatters and report/DITA generators work accurately', () => {
  assert.equal(formatFileSize(21012), '20.52 KB');
  assert.equal(formatClockTimer(2), '0:02');
  assert.equal(formatClockTimer(26), '0:26');

  const completed = markStageCompleted(createRunStartStages(), 'preflight');
  const report = generateStageReportText(SAMPLE_DOCUMENT, completed[1], []);
  assert.match(report, /Pre Flight Check Report/);
  assert.match(report, /implementation-brief\.docx/);

  const dita = generateDitaSourceXml(SAMPLE_DOCUMENT);
  assert.equal(dita.filename, 'implementation_brief.ditamap');
  assert.match(dita.content, /<!DOCTYPE map PUBLIC/);
});
