import { STAGE_DEFINITIONS } from '../data/sampleDocs';
import {
  ActiveDocument,
  LogEntry,
  StageKey,
  StageState,
  ValidationResult,
} from '../types/migration';

export const MAX_DOCX_BYTES = 2 * 1024 * 1024 * 1024; // 2 GB

export function validateUploadFile(file: { name: string; size: number }): ValidationResult {
  const trimmed = file.name.trim();
  const dotIdx = trimmed.lastIndexOf('.');
  const ext = dotIdx >= 0 ? trimmed.slice(dotIdx).toLowerCase() : '';

  if (ext !== '.docx') {
    return {
      valid: false,
      errorMessage: 'Accepted File Format: .docx only.',
    };
  }

  if (file.size <= 0) {
    return {
      valid: false,
      errorMessage: 'File is empty. Please choose a valid .docx file.',
    };
  }

  if (file.size > MAX_DOCX_BYTES) {
    return {
      valid: false,
      errorMessage: 'Max file size: 2GB.',
    };
  }

  return { valid: true };
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

export function formatClockTimer(totalSeconds: number): string {
  const whole = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(whole / 60);
  const secs = whole % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function formatLogTimestamp(date: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(
    date.getHours(),
  )}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

export function createIdleStages(): StageState[] {
  return STAGE_DEFINITIONS.map((def, idx) => ({
    key: def.key,
    index: def.index,
    label: def.idleLabel,
    sublabel: idx === 0 ? 'In Progress' : 'Pending',
    runningReportLabel: def.runningReportLabel,
    finalReportLabel: def.finalReportLabel,
    status: idx === 0 ? 'in_progress' : 'pending',
    reportReady: false,
  }));
}

export function createRunStartStages(): StageState[] {
  return STAGE_DEFINITIONS.map((def) => ({
    key: def.key,
    index: def.index,
    label: def.idleLabel,
    sublabel: 'Pending',
    runningReportLabel: def.runningReportLabel,
    finalReportLabel: def.finalReportLabel,
    status: 'pending',
    reportReady: false,
  }));
}

export function markStageInProgress(stages: StageState[], key: StageKey): StageState[] {
  return stages.map((st) => {
    if (st.key !== key) return st;
    if (key === 'upload') {
      return {
        ...st,
        label: 'Uploaded!',
        sublabel: 'In Progress',
        status: 'completed',
        reportReady: true,
      };
    }
    return {
      ...st,
      sublabel: 'In Progress',
      status: 'in_progress',
    };
  });
}

export function markStageCompleted(stages: StageState[], key: StageKey): StageState[] {
  const def = STAGE_DEFINITIONS.find((d) => d.key === key);
  return stages.map((st) => {
    if (st.key !== key || !def) return st;
    return {
      ...st,
      label: def.completedLabel,
      sublabel: def.completedSublabel,
      status: 'completed',
      reportReady: true,
    };
  });
}

export function generateStageReportText(
  doc: ActiveDocument,
  stage: StageState,
  logs: LogEntry[],
): string {
  const stageLogs = logs.filter((l) => l.stage === stage.key);
  const lines = [
    `XmlShift — Pipeline Execution Report`,
    `============================================================`,
    `Report:          ${stage.index}. ${stage.finalReportLabel}`,
    `Source File:     ${doc.filename} (${formatFileSize(doc.sizeBytes)})`,
    `Profile:         ${doc.destinationProfile}`,
    `Status:          ${stage.sublabel}`,
    ``,
    `Log Entries:`,
    `------------------------------------------------------------`,
    ...(stageLogs.length > 0
      ? stageLogs.map((l) => `${l.timestamp}  [${l.level}]  ${l.message}`)
      : ['Stage completed without errors.']),
  ];
  return lines.join('\n');
}

export function generateDitaSourceXml(doc: ActiveDocument): {
  filename: string;
  content: string;
} {
  const slug =
    doc.filename
      .replace(/\.docx$/i, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '') || 'implementation_brief';

  const content = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE map PUBLIC "-//OASIS//DTD DITA 1.3 Map//EN" "map.dtd">
<map id="map_${slug}" xml:lang="en-US">
  <title>${doc.filename.replace(/\.docx$/i, '')}</title>
  <topicmeta>
    <othermeta name="source-file" content="${doc.filename}"/>
    <othermeta name="destination-profile" content="${doc.destinationProfile}"/>
    <othermeta name="generated-topics" content="${doc.metrics.outputDita.topics}"/>
  </topicmeta>
  <topicref href="topics/c_overview.dita" navtitle="Overview" type="concept"/>
  <topicref href="topics/t_installation_guide.dita" navtitle="Installation Guide" type="task"/>
  <topicref href="topics/r_schema_reference.dita" navtitle="Schema Reference" type="reference"/>
</map>
`;
  return {
    filename: `${slug}.ditamap`,
    content,
  };
}
