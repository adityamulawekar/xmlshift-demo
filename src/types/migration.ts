export type NavTab = 'overview' | 'xmlshift' | 'contenthub' | 'topiceditor' | 'publisher';

export type PipelinePhase = 'idle' | 'running' | 'completed';

export type StageKey =
  | 'upload'
  | 'preflight'
  | 'transformation'
  | 'postflight'
  | 'enrichment'
  | 'completion';

export type StageStatus = 'pending' | 'in_progress' | 'completed';

export type LogLevel = 'INFO' | 'OK' | 'WARN' | 'ENRICH';

export interface StageDefinition {
  key: StageKey;
  index: number;
  idleLabel: string;
  completedLabel: string;
  completedSublabel: string;
  runningReportLabel: string;
  finalReportLabel: string;
  pillIcon: 'check' | 'search' | 'arrows' | 'flask' | 'sparkles';
  pillMessage: (filename: string) => string;
}

export interface StageState {
  key: StageKey;
  index: number;
  label: string;
  sublabel: string;
  runningReportLabel: string;
  finalReportLabel: string;
  status: StageStatus;
  reportReady: boolean;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  level: LogLevel;
  stage: StageKey;
  message: string;
}

export interface MigrationReportMetrics {
  inputSource: {
    h1: number;
    h2: number;
    h3: number;
    h4: number;
    h5: number;
    lists: number;
    paragraphs: number;
    tables: number;
    images: number;
  };
  outputDita: {
    topics: number;
    ditamaps: number;
    lists: number;
    tables: number;
    imageRefs: number;
  };
  validation: {
    elementValidationPct: number;
    attributeMappingPct: number;
    hrefResolutionPct: number;
    tablesValidated: number;
    tablesTotal: number;
  };
  generatedTopics: {
    ditaMaps: number;
    taskTopics: number;
    conceptTopics: number;
    referenceTopics: number;
  };
}

export interface ActiveDocument {
  filename: string;
  sizeBytes: number;
  destinationProfile: string;
  metrics: MigrationReportMetrics;
}

export interface ValidationResult {
  valid: boolean;
  errorMessage?: string;
}
