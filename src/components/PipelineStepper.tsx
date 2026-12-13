import {
  Check,
  FileText,
  ShieldCheck,
  Sparkles,
  Upload,
  Zap,
} from 'lucide-react';
import { PipelinePhase, StageKey, StageState } from '../types/migration';

interface PipelineStepperProps {
  stages: StageState[];
  phase: PipelinePhase;
}

const STAGE_ICONS: Record<StageKey, typeof Upload> = {
  upload: Upload,
  preflight: FileText,
  transformation: Zap,
  postflight: ShieldCheck,
  enrichment: Sparkles,
  completion: Check,
};

export function PipelineStepper({ stages, phase }: PipelineStepperProps) {
  const showTrack = phase !== 'idle';

  // Calculate how far emerald & blue track segments extend across the 5 intervals
  const completedCount = stages.filter((s) => s.status === 'completed').length;
  const activeIdx = stages.findIndex((s) => s.status === 'in_progress');

  return (
    <section
      aria-label="Migration pipeline stages"
      className="rounded-2xl border border-[#E2E8F0] bg-white px-5 py-7 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:px-8 sm:py-8"
    >
      <div className="relative">
        {/* Horizontal connecting bar on desktop matching Screenshots 2–6 */}
        {showTrack && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[22px] right-[8.33%] left-[8.33%] hidden h-[3px] rounded-full bg-[#E2E8F0] md:block"
          >
            {/* Solid emerald segment across completed stages */}
            {completedCount > 0 && (
              <div
                className="absolute top-0 left-0 h-full rounded-full bg-[#10B981] transition-all duration-300"
                style={{
                  width:
                    phase === 'completed'
                      ? '100%'
                      : `${Math.min(100, ((completedCount - 1) / (stages.length - 1)) * 100 + 8)}%`,
                }}
              />
            )}
            {/* Cobalt leading segment into active stage */}
            {phase === 'running' && activeIdx > 0 && (
              <div
                className="absolute top-0 h-full rounded-full bg-gradient-to-r from-[#10B981] to-[#2563EB] transition-all duration-300"
                style={{
                  left: `${Math.max(0, ((activeIdx - 1) / (stages.length - 1)) * 100)}%`,
                  width: `${(1 / (stages.length - 1)) * 100}%`,
                }}
              />
            )}
          </div>
        )}

        <ol className="relative grid grid-cols-2 gap-y-6 gap-x-4 sm:grid-cols-3 md:grid-cols-6 md:gap-2">
          {stages.map((stage) => {
            const BaseIcon = STAGE_ICONS[stage.key];
            const isCompleted = stage.status === 'completed';
            const isInProgress = stage.status === 'in_progress';

            let circleClasses = 'border border-[#E2E8F0] bg-[#F8FAFC] text-[#94A3B8]';
            let titleClasses = 'text-[#64748B] font-medium';
            let sublabelClasses = 'text-[#94A3B8]';
            let iconNode = <BaseIcon className="h-[18px] w-[18px]" aria-hidden="true" />;

            if (isCompleted) {
              circleClasses = 'bg-[#10B981] text-white shadow-[0_0_0_4px_#FFFFFF]';
              titleClasses =
                stage.key === 'completion'
                  ? 'text-[#047857] font-semibold'
                  : 'text-[#0F172A] font-semibold';
              sublabelClasses = 'text-[#059669] font-medium';
              iconNode = <Check className="h-5 w-5" strokeWidth={2.5} aria-hidden="true" />;
            } else if (isInProgress) {
              circleClasses =
                phase === 'idle'
                  ? 'bg-[#2563EB] text-white shadow-[0_6px_16px_rgba(37,99,235,0.28)]'
                  : 'bg-[#2563EB] text-white ring-4 ring-[#DBEAFE] shadow-[0_0_0_4px_#FFFFFF]';
              titleClasses =
                phase === 'idle'
                  ? 'text-[#0F172A] font-semibold'
                  : 'text-[#2563EB] font-semibold';
              sublabelClasses = 'text-[#2563EB] font-medium';
              iconNode = <BaseIcon className="h-[18px] w-[18px]" aria-hidden="true" />;
            }

            return (
              <li
                key={stage.key}
                aria-current={isInProgress ? 'step' : undefined}
                className="flex flex-col items-center text-center"
              >
                <div
                  className={`relative z-10 flex h-11 w-11 items-center justify-center rounded-full ${circleClasses}`}
                >
                  {iconNode}
                </div>
                <p className={`mt-3 text-[13px] leading-tight ${titleClasses}`}>{stage.label}</p>
                <p className={`mt-1 text-[11px] leading-tight ${sublabelClasses}`}>
                  {stage.sublabel}
                </p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
