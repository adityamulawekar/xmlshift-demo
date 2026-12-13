import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Check,
  Clock,
  Download,
  FileSearch,
  FileText,
  FlaskConical,
  GitBranch,
  LayoutGrid,
  Loader2,
  Sparkles,
  Upload,
  XCircle,
} from 'lucide-react';
import {
  PIPELINE_TIMELINE,
  SAMPLE_DOCUMENT,
  STAGE_DEFINITIONS,
  createDocumentFromUpload,
} from './data/sampleDocs';
import {
  ActiveDocument,
  LogEntry,
  NavTab,
  PipelinePhase,
  StageKey,
  StageState,
  ValidationResult,
} from './types/migration';
import {
  createIdleStages,
  createRunStartStages,
  formatClockTimer,
  formatFileSize,
  formatLogTimestamp,
  generateDitaSourceXml,
  generateStageReportText,
  markStageCompleted,
  markStageInProgress,
  validateUploadFile,
} from './utils/pipelineEngine';
import { TopNoticeBar } from './components/TopNoticeBar';
import { Header } from './components/Header';
import { UploadStage } from './components/UploadStage';
import { PipelineStepper } from './components/PipelineStepper';
import { StageReportsCard } from './components/StageReportsCard';
import { ActivityLogPanel } from './components/ActivityLogPanel';
import { MigrationReportModal } from './components/MigrationReportModal';

function triggerDownload(filename: string, content: string, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('xmlshift');
  const [phase, setPhase] = useState<PipelinePhase>('idle');
  const [activeDoc, setActiveDoc] = useState<ActiveDocument | null>(null);
  const [validationError, setValidationError] = useState<ValidationResult | null>(null);

  const [stages, setStages] = useState<StageState[]>(() => createIdleStages());
  const [currentStageKey, setCurrentStageKey] = useState<StageKey | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [completedTimestamp, setCompletedTimestamp] = useState<string>('');
  const [dashboardOpen, setDashboardOpen] = useState<boolean>(false);
  const [githubSynced, setGithubSynced] = useState<boolean>(true);
  const [committingGitHub, setCommittingGitHub] = useState<boolean>(false);

  const timersRef = useRef<number[]>([]);
  const clockRef = useRef<number | null>(null);
  const startMsRef = useRef<number>(0);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
    if (clockRef.current !== null) {
      window.clearInterval(clockRef.current);
      clockRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const startMigration = useCallback(
    (doc: ActiveDocument) => {
      clearTimers();
      setActiveTab('xmlshift');
      setValidationError(null);
      setActiveDoc(doc);
      setPhase('running');
      setStages(createRunStartStages());
      setCurrentStageKey('upload');
      setLogs([]);
      setElapsedSeconds(0);
      setDashboardOpen(false);
      setGithubSynced(true);
      setCommittingGitHub(false);

      const startMs = Date.now();
      startMsRef.current = startMs;
      clockRef.current = window.setInterval(() => {
        setElapsedSeconds(Math.floor((Date.now() - startMsRef.current) / 1000));
      }, 250);

      const sizeLabel = formatFileSize(doc.sizeBytes);
      let cumulative = 0;

      PIPELINE_TIMELINE.forEach((step) => {
        const startDelay = cumulative;
        const endDelay = cumulative + step.durationMs;

        const tStart = window.setTimeout(() => {
          setCurrentStageKey(step.stage);
          setStages((prev) => markStageInProgress(prev, step.stage));
        }, startDelay);
        timersRef.current.push(tStart);

        step.logs.forEach((logItem) => {
          const logDelay = startDelay + Math.round(step.durationMs * logItem.offsetRatio);
          const tLog = window.setTimeout(() => {
            setLogs((prev) => [
              ...prev,
              {
                id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                timestamp: formatLogTimestamp(),
                level: logItem.level,
                stage: step.stage,
                message: logItem.message(doc.filename, sizeLabel),
              },
            ]);
          }, logDelay);
          timersRef.current.push(tLog);
        });

        const tEnd = window.setTimeout(() => {
          setStages((prev) => markStageCompleted(prev, step.stage));
        }, endDelay);
        timersRef.current.push(tEnd);

        cumulative = endDelay;
      });

      const tDone = window.setTimeout(() => {
        clearTimers();
        const total = Math.max(1, Math.round((Date.now() - startMsRef.current) / 1000));
        setElapsedSeconds(total);
        setCompletedTimestamp(
          new Date().toLocaleString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          }),
        );
        setCurrentStageKey(null);
        setPhase('completed');
      }, cumulative + 50);
      timersRef.current.push(tDone);
    },
    [clearTimers],
  );

  const handleFileSelected = (file: { name: string; size: number }) => {
    const check = validateUploadFile(file);
    if (!check.valid) {
      setValidationError(check);
      return;
    }
    const doc = createDocumentFromUpload(file);
    startMigration(doc);
  };

  const handleReset = () => {
    clearTimers();
    setActiveTab('xmlshift');
    setPhase('idle');
    setActiveDoc(null);
    setValidationError(null);
    setStages(createIdleStages());
    setCurrentStageKey(null);
    setLogs([]);
    setElapsedSeconds(0);
    setDashboardOpen(false);
    setGithubSynced(true);
    setCommittingGitHub(false);
  };

  const handleDownloadStageReport = (stage: StageState) => {
    if (!activeDoc) return;
    const text = generateStageReportText(activeDoc, stage, logs);
    const slug = activeDoc.filename.replace(/\.docx$/i, '').replace(/[^a-zA-Z0-9_-]+/g, '_');
    triggerDownload(`${slug}_${stage.index}_${stage.key}_report.txt`, text);
  };

  const handleDownloadAllReports = () => {
    if (!activeDoc) return;
    const combined = stages
      .filter((s) => s.reportReady)
      .map((s) => generateStageReportText(activeDoc, s, logs))
      .join('\n\n\n');
    const slug = activeDoc.filename.replace(/\.docx$/i, '').replace(/[^a-zA-Z0-9_-]+/g, '_');
    triggerDownload(`${slug}_all_reports.txt`, combined);
  };

  const handleDownloadDitaSource = () => {
    if (!activeDoc) return;
    const pkg = generateDitaSourceXml(activeDoc);
    triggerDownload(pkg.filename, pkg.content, 'application/xml;charset=utf-8');
  };

  const handleCommitGitHub = () => {
    setCommittingGitHub(true);
    setGithubSynced(false);
    window.setTimeout(() => {
      setCommittingGitHub(false);
      setGithubSynced(true);
    }, 600);
  };

  const activeDef = STAGE_DEFINITIONS.find((d) => d.key === currentStageKey);

  const renderStatusPillIcon = () => {
    if (!activeDef) return null;
    if (activeDef.pillIcon === 'check') {
      return (
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#10B981] text-white">
          <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
        </span>
      );
    }
    if (activeDef.pillIcon === 'search') {
      return (
        <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#EFF6FF] text-[#2563EB]">
          <FileSearch className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      );
    }
    if (activeDef.pillIcon === 'arrows') {
      return (
        <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#EFF6FF] text-[#2563EB]">
          <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      );
    }
    if (activeDef.pillIcon === 'flask') {
      return (
        <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#EFF6FF] text-[#2563EB]">
          <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      );
    }
    return (
      <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#EFF6FF] text-[#2563EB]">
        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
      </span>
    );
  };

  const showActivityLog =
    phase === 'running' &&
    logs.length > 0 &&
    currentStageKey !== 'upload';

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <TopNoticeBar
        phase={phase}
        onSimulateSample={() => startMigration(SAMPLE_DOCUMENT)}
        onResetDemo={handleReset}
      />
      <Header activeTab={activeTab} onSelectTab={() => setActiveTab('xmlshift')} />

      <main className="mx-auto max-w-[1280px] px-4 py-7 sm:px-8 sm:py-8">
        {/* SCREEN 1: Idle Upload View (image_597ec712.png) */}
        {phase === 'idle' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-[28px] font-bold tracking-tight text-[#0F172A]">XmlShift</h1>
              <p className="mt-1 text-sm text-[#64748B]">Migrate documents efficiently</p>
              <p className="mt-5 text-xs font-bold tracking-wider text-[#334155] uppercase">
                DOCX TO DITA
              </p>
            </div>

            <UploadStage
              validationError={validationError}
              onFileSelected={handleFileSelected}
            />

            <PipelineStepper stages={stages} phase="idle" />
          </div>
        )}

        {/* SCREENS 2–5: Running Pipeline View */}
        {phase === 'running' && activeDoc && (
          <div className="space-y-5">
            {/* Header row matching Screenshots 2–5 */}
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="text-[24px] font-bold tracking-tight text-[#0F172A]">
                  DOCX to DITA
                </h1>
                <p className="mt-0.5 text-sm text-[#64748B]">Click to upload or drag and drop</p>
              </div>

              <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2 text-xs font-medium text-[#DC2626]">
                <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  Accepted File Format: <strong className="font-semibold">.docx</strong> only.
                </span>
              </div>
            </div>

            {/* Active File Bar */}
            <section
              aria-label="Active file"
              className="flex flex-col gap-3 rounded-2xl border border-[#E2E8F0] bg-white px-5 py-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
                  <FileText className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="truncate text-sm font-bold text-[#0F172A]">
                      {activeDoc.filename}
                    </span>
                    <span className="rounded bg-[#F1F5F9] px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-[#475569]">
                      DOCX
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-[#64748B]">
                    Destination profile: {activeDoc.destinationProfile}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <span className="inline-flex items-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs text-[#64748B] tabular-nums">
                  {currentStageKey === 'upload' ? 'Max file size: 2GB ' : 'Size: '}
                  <strong className="ml-1 font-semibold text-[#0F172A]">
                    {formatFileSize(activeDoc.sizeBytes)}
                  </strong>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-1.5 text-xs font-semibold text-[#2563EB] tabular-nums">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  <span>Processing for {formatClockTimer(elapsedSeconds)}..</span>
                </span>
              </div>
            </section>

            {/* Centered Stage Activity Pill matching Screenshots 2–5 */}
            {activeDef && (
              <div aria-live="polite" className="flex justify-center py-0.5">
                <div className="inline-flex items-center gap-2.5 rounded-full border border-[#E2E8F0] bg-white px-5 py-2 text-[13px] font-semibold text-[#0F172A] shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                  {renderStatusPillIcon()}
                  <span>{activeDef.pillMessage(activeDoc.filename)}</span>
                </div>
              </div>
            )}

            {/* 6-Stage Stepper */}
            <PipelineStepper stages={stages} phase="running" />

            {/* Progressive Pipeline Execution Reports */}
            <StageReportsCard
              stages={stages}
              isComplete={false}
              onDownloadStage={handleDownloadStageReport}
            />

            {/* Collapsible Activity Log (Screenshots 3–5) */}
            {showActivityLog && <ActivityLogPanel entries={logs} />}
          </div>
        )}

        {/* SCREEN 6: Process Completed View (image_cd9ef844.png) */}
        {phase === 'completed' && activeDoc && (
          <div className="space-y-5">
            {/* Header row with Conversion Complete pill + Convert New Document button */}
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-[24px] font-bold tracking-tight text-[#0F172A]">
                    DOCX to DITA
                  </h1>
                  <span className="rounded-full bg-[#D1FAE5] px-2.5 py-0.5 text-[11px] font-semibold text-[#047857]">
                    Conversion Complete
                  </span>
                </div>
                <p className="mt-1 font-mono text-xs text-[#64748B]">{activeDoc.filename}</p>
              </div>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#2563EB] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] whitespace-nowrap"
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                Convert New Document
              </button>
            </div>

            {/* Completed File Summary Card */}
            <section
              aria-label="Converted file summary"
              className="flex flex-col gap-3 rounded-2xl border border-[#E2E8F0] bg-white px-5 py-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
                  <FileText className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="truncate text-sm font-bold text-[#0F172A]">
                      {activeDoc.filename}
                    </span>
                    <span className="rounded bg-[#F1F5F9] px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-[#475569]">
                      DOCX
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-[#64748B]">
                    Destination profile: {activeDoc.destinationProfile}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <span className="inline-flex items-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs text-[#64748B] tabular-nums">
                  Size:{' '}
                  <strong className="ml-1 font-semibold text-[#0F172A]">
                    {formatFileSize(activeDoc.sizeBytes)}
                  </strong>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs text-[#64748B] tabular-nums">
                  <Clock className="h-3.5 w-3.5 text-[#64748B]" aria-hidden="true" />
                  <span>
                    Total process time:{' '}
                    <strong className="font-semibold text-[#0F172A]">
                      {formatClockTimer(elapsedSeconds)}
                    </strong>
                  </span>
                </span>
              </div>
            </section>

            {/* Green Success Banner */}
            <div
              role="status"
              className="flex items-center gap-3 rounded-2xl border border-[#A7F3D0] bg-[#ECFDF5] px-5 py-3.5 text-sm text-[#065F46]"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#10B981] text-white">
                <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
              </span>
              <p className="text-[13px]">
                <strong className="font-bold text-[#064E3B]">Success:</strong> The converted files
                and validation reports are ready for download.
              </p>
            </div>

            {/* Completed 6-Stage Stepper */}
            <PipelineStepper stages={stages} phase="completed" />

            {/* Two-Column Bottom Split matching Screenshot 6 */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <StageReportsCard
                  stages={stages}
                  isComplete
                  onDownloadStage={handleDownloadStageReport}
                  onDownloadAll={handleDownloadAllReports}
                />
              </div>

              <aside
                aria-labelledby="next-actions-title"
                className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] lg:col-span-4"
              >
                <div>
                  <h2
                    id="next-actions-title"
                    className="text-xs font-bold tracking-wider text-[#1E293B] uppercase"
                  >
                    NEXT ACTIONS
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#64748B]">
                    Export structured archive or synchronize directly with content repository
                  </p>

                  <div className="mt-5 space-y-2.5">
                    <button
                      type="button"
                      onClick={handleDownloadDitaSource}
                      className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                      Download DITA Source
                    </button>

                    <button
                      type="button"
                      onClick={() => setDashboardOpen(true)}
                      className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-4 text-xs font-semibold text-[#1E293B] transition-colors hover:bg-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                    >
                      <LayoutGrid className="h-4 w-4 text-[#475569]" aria-hidden="true" />
                      View Dashboard
                    </button>

                    <button
                      type="button"
                      onClick={handleCommitGitHub}
                      disabled={committingGitHub}
                      className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-4 text-xs font-semibold text-[#1E293B] transition-colors hover:bg-[#F8FAFC] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                    >
                      <GitBranch className="h-4 w-4 text-[#475569]" aria-hidden="true" />
                      {committingGitHub ? 'Committing to GitHub...' : 'Commit to GitHub'}
                    </button>
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[#F1F5F9] pt-4 text-xs">
                  <span className="text-[#64748B]">Target repo: docs-main</span>
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#059669]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" aria-hidden="true" />
                    {committingGitHub ? 'Syncing...' : githubSynced ? 'Synced' : 'Ready'}
                  </span>
                </div>
              </aside>
            </div>
          </div>
        )}
      </main>

      {/* SCREEN 7: Dashboard - Migration Report Modal */}
      {activeDoc && (
        <MigrationReportModal
          isOpen={dashboardOpen}
          doc={activeDoc}
          completedTimestamp={completedTimestamp || 'October 24, 2023 at 14:30 PM'}
          onClose={() => setDashboardOpen(false)}
          onDownloadPackage={handleDownloadDitaSource}
        />
      )}
    </div>
  );
}
