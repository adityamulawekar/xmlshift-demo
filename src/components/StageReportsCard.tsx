import { Download, FileSpreadsheet } from 'lucide-react';
import { StageState } from '../types/migration';

interface StageReportsCardProps {
  stages: StageState[];
  isComplete: boolean;
  onDownloadStage: (stage: StageState) => void;
  onDownloadAll?: () => void;
}

export function StageReportsCard({
  stages,
  isComplete,
  onDownloadStage,
  onDownloadAll,
}: StageReportsCardProps) {
  const readyStages = stages.filter((s) => s.reportReady);

  const countText =
    readyStages.length === 1
      ? ''
      : readyStages.length === 2
        ? '2 artifact(s) ready'
        : readyStages.length === 3
          ? '3 artifact archives generated'
          : `${readyStages.length} Artifacts Available`;

  return (
    <section
      aria-labelledby="pipeline-reports-heading"
      className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] px-5 py-4">
        <div className="flex items-center gap-2">
          {isComplete && (
            <FileSpreadsheet className="h-4 w-4 text-[#475569]" aria-hidden="true" />
          )}
          <h2
            id="pipeline-reports-heading"
            className="text-xs font-bold tracking-wider text-[#1E293B] uppercase"
          >
            PIPELINE EXECUTION REPORTS
          </h2>
        </div>

        {isComplete && onDownloadAll ? (
          <button
            type="button"
            onClick={onDownloadAll}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Download All
          </button>
        ) : countText ? (
          <span className="text-xs text-[#64748B]">{countText}</span>
        ) : null}
      </div>

      <ol className="divide-y divide-[#F1F5F9]">
        {readyStages.map((stage) => {
          const rowTitle = isComplete ? stage.finalReportLabel : stage.runningReportLabel;
          const useBlueDownload = isComplete || readyStages.length >= 4;
          return (
            <li
              key={stage.key}
              className="flex items-center justify-between gap-4 px-5 py-3.5"
            >
              <div className="flex min-w-0 items-center gap-4 text-[13px] text-[#1E293B]">
                <span className="w-4 shrink-0 font-semibold tabular-nums text-[#64748B]">
                  {stage.index}.
                </span>
                <span className="truncate font-medium">{rowTitle}</span>
              </div>

              <button
                type="button"
                onClick={() => onDownloadStage(stage)}
                aria-label={`Download ${rowTitle}`}
                className={`inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg border px-3.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] whitespace-nowrap ${
                  useBlueDownload
                    ? 'border-[#DBEAFE] bg-[#EFF6FF]/60 text-[#2563EB] hover:bg-[#DBEAFE]'
                    : 'border-[#E2E8F0] bg-white text-[#334155] hover:bg-[#F8FAFC]'
                }`}
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Download
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
