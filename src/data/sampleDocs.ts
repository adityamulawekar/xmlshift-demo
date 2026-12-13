import { ActiveDocument, LogLevel, StageDefinition, StageKey } from '../types/migration';

export const STAGE_DEFINITIONS: StageDefinition[] = [
  {
    key: 'upload',
    index: 1,
    idleLabel: 'Upload Files',
    completedLabel: 'Uploaded!',
    completedSublabel: 'Completed',
    runningReportLabel: 'File Upload',
    finalReportLabel: 'Upload Validation Log',
    pillIcon: 'check',
    pillMessage: () => 'Upload Files',
  },
  {
    key: 'preflight',
    index: 2,
    idleLabel: 'Pre-Flight Check',
    completedLabel: 'Pre-Flight Check',
    completedSublabel: 'Passed',
    runningReportLabel: 'Pre-Flight Check',
    finalReportLabel: 'Pre Flight Check Report',
    pillIcon: 'search',
    pillMessage: (filename) => `Validating source structure for ${filename}.`,
  },
  {
    key: 'transformation',
    index: 3,
    idleLabel: 'Transformation',
    completedLabel: 'Transformation',
    completedSublabel: 'Synthesized',
    runningReportLabel: 'Transformation',
    finalReportLabel: 'Transformation Mapping Log',
    pillIcon: 'arrows',
    pillMessage: () => 'Mapping source content to DITA-compliant structures.',
  },
  {
    key: 'postflight',
    index: 4,
    idleLabel: 'Post-Flight Check',
    completedLabel: 'Post-Flight Check',
    completedSublabel: 'Verified',
    runningReportLabel: 'Post-Flight Check',
    finalReportLabel: 'Post Flight Check Report',
    pillIcon: 'flask',
    pillMessage: () => 'Detecting and correcting structural validation issues.',
  },
  {
    key: 'enrichment',
    index: 5,
    idleLabel: 'Enrichment',
    completedLabel: 'Enrichment',
    completedSublabel: 'Enriched',
    runningReportLabel: 'Enrichment',
    finalReportLabel: 'Enrichment & Semantic Metadata Log',
    pillIcon: 'sparkles',
    pillMessage: (filename) => `Resolving identified issues in ${filename}`,
  },
  {
    key: 'completion',
    index: 6,
    idleLabel: 'Process Completion',
    completedLabel: 'Process Completed',
    completedSublabel: 'Ready',
    runningReportLabel: 'Process Completion',
    finalReportLabel: 'Final Summary & Validation Metrics',
    pillIcon: 'check',
    pillMessage: () => 'Finalizing package and validation reports.',
  },
];

export const SAMPLE_DOCUMENT: ActiveDocument = {
  filename: 'implementation-brief.docx',
  sizeBytes: 21012, // 20.52 KB exact match to screenshots
  destinationProfile: 'DITA 1.3 Technical Content (Topic/Task)',
  metrics: {
    inputSource: {
      h1: 3,
      h2: 7,
      h3: 10,
      h4: 5,
      h5: 2,
      lists: 42,
      paragraphs: 450,
      tables: 8,
      images: 25,
    },
    outputDita: {
      topics: 55,
      ditamaps: 2,
      lists: 42,
      tables: 8,
      imageRefs: 25,
    },
    validation: {
      elementValidationPct: 98,
      attributeMappingPct: 95,
      hrefResolutionPct: 100,
      tablesValidated: 8,
      tablesTotal: 8,
    },
    generatedTopics: {
      ditaMaps: 2,
      taskTopics: 10,
      conceptTopics: 20,
      referenceTopics: 15,
    },
  },
};

export interface StageTimelineStep {
  stage: StageKey;
  durationMs: number;
  logs: Array<{
    offsetRatio: number;
    level: LogLevel;
    message: (filename: string, sizeLabel: string) => string;
  }>;
}

export const PIPELINE_TIMELINE: StageTimelineStep[] = [
  {
    stage: 'upload',
    durationMs: 1100,
    logs: [
      {
        offsetRatio: 0.35,
        level: 'INFO',
        message: (filename, sizeLabel) =>
          `Source document '${filename}' verified (${sizeLabel}).`,
      },
    ],
  },
  {
    stage: 'preflight',
    durationMs: 1400,
    logs: [
      {
        offsetRatio: 0.25,
        level: 'INFO',
        message: () => 'Running DITA schema validation (DTD 1.3 strict)',
      },
      {
        offsetRatio: 0.75,
        level: 'OK',
        message: () => 'Namespace declarations resolved',
      },
    ],
  },
  {
    stage: 'transformation',
    durationMs: 1800,
    logs: [
      {
        offsetRatio: 0.2,
        level: 'INFO',
        message: () => 'Applying conref resolution for shared content blocks',
      },
      {
        offsetRatio: 0.5,
        level: 'OK',
        message: () => '15 conref targets resolved',
      },
      {
        offsetRatio: 0.8,
        level: 'OK',
        message: () => 'Structural parsing completed. 14 sections, 3 tables mapped.',
      },
    ],
  },
  {
    stage: 'postflight',
    durationMs: 1800,
    logs: [
      {
        offsetRatio: 0.18,
        level: 'INFO',
        message: () => 'Cross-reference link audit in progress',
      },
      {
        offsetRatio: 0.45,
        level: 'OK',
        message: () => '26 internal links validated',
      },
      {
        offsetRatio: 0.7,
        level: 'WARN',
        message: () => '2 external URLs returned 404 – flagging for review',
      },
      {
        offsetRatio: 0.9,
        level: 'OK',
        message: () => "Section 4/12 converted: 'Installation Guide'",
      },
    ],
  },
  {
    stage: 'enrichment',
    durationMs: 1600,
    logs: [
      {
        offsetRatio: 0.25,
        level: 'INFO',
        message: () => 'Post-flight validation: 2 untyped paragraph tags marked for semantic enrichment.',
      },
      {
        offsetRatio: 0.75,
        level: 'ENRICH',
        message: (filename) =>
          `Resolving identified issues in ${filename}... injecting <concept> metadata.`,
      },
    ],
  },
  {
    stage: 'completion',
    durationMs: 600,
    logs: [
      {
        offsetRatio: 0.4,
        level: 'OK',
        message: () => 'Post-flight validation complete – 0 errors, 1 warning',
      },
    ],
  },
];

export function createDocumentFromUpload(file: { name: string; size: number }): ActiveDocument {
  return {
    ...SAMPLE_DOCUMENT,
    filename: file.name,
    sizeBytes: file.size || SAMPLE_DOCUMENT.sizeBytes,
  };
}
