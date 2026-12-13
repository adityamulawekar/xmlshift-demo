import { Play, RotateCcw } from 'lucide-react';
import { PipelinePhase } from '../types/migration';

interface TopNoticeBarProps {
  phase: PipelinePhase;
  onSimulateSample: () => void;
  onResetDemo: () => void;
}

export function TopNoticeBar({ phase, onSimulateSample, onResetDemo }: TopNoticeBarProps) {
  return (
    <div
      role="region"
      aria-label="Interactive frontend simulation"
      className="border-b border-[#E2E8F0] bg-[#F1F5F9] text-[#475569]"
    >
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-2 px-4 py-1.5 text-xs sm:px-8">
        <p className="font-medium text-[#475569]">
          Interactive Frontend Simulation <span aria-hidden="true">·</span> Sample Data
        </p>

        <div className="flex items-center gap-2">
          {phase === 'idle' && (
            <button
              type="button"
              onClick={onSimulateSample}
              className="inline-flex min-h-[32px] items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-white px-2.5 text-xs font-medium text-[#1E293B] transition-colors hover:bg-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] whitespace-nowrap"
            >
              <Play className="h-3 w-3 text-[#2563EB]" aria-hidden="true" />
              Run Sample (implementation-brief.docx)
            </button>
          )}
          <button
            type="button"
            onClick={onResetDemo}
            className="inline-flex min-h-[32px] items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-[#334155] transition-colors hover:bg-[#E2E8F0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#475569]" aria-hidden="true" />
            Reset Demo
          </button>
        </div>
      </div>
    </div>
  );
}
