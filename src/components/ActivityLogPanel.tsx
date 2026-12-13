import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { LogEntry } from '../types/migration';

interface ActivityLogPanelProps {
  entries: LogEntry[];
}

export function ActivityLogPanel({ entries }: ActivityLogPanelProps) {
  const [expanded, setExpanded] = useState(true);

  return (
    <section
      aria-labelledby="activity-log-title"
      className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
    >
      <div className="flex items-center justify-between gap-3 border-b border-[#F1F5F9] px-5 py-3.5">
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((prev) => !prev)}
          className="inline-flex items-center gap-2 text-left text-[13px] font-semibold text-[#0F172A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
        >
          {expanded ? (
            <ChevronDown className="h-4 w-4 text-[#64748B]" aria-hidden="true" />
          ) : (
            <ChevronUp className="h-4 w-4 text-[#64748B]" aria-hidden="true" />
          )}
          <span id="activity-log-title">Activity Log</span>
        </button>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-[#059669]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" aria-hidden="true" />
          LIVE
        </span>
      </div>

      {expanded && (
        <div
          role="log"
          aria-live="polite"
          className="divide-y divide-[#F8FAFC] px-5 py-2 font-mono text-xs leading-relaxed"
        >
          {entries.map((entry) => {
            const isWarn = entry.level === 'WARN';
            const badgeStyle =
              entry.level === 'OK'
                ? 'bg-[#ECFDF5] text-[#059669]'
                : entry.level === 'WARN'
                  ? 'bg-[#FEF3C7] text-[#B45309]'
                  : entry.level === 'ENRICH'
                    ? 'bg-[#F3E8FF] text-[#7E22CE]'
                    : 'bg-[#EFF6FF] text-[#2563EB]';

            return (
              <div
                key={entry.id}
                className={`-mx-5 flex flex-wrap items-baseline gap-x-3 gap-y-1 px-5 py-2 ${
                  isWarn ? 'bg-[#FFFBEB]' : ''
                }`}
              >
                <time className="shrink-0 tabular-nums text-[#64748B]">{entry.timestamp}</time>
                <span
                  className={`inline-block shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold tracking-wider ${badgeStyle}`}
                >
                  {entry.level === 'ENRICH' ? 'ENRICH:' : entry.level}
                </span>
                <span
                  className={`min-w-0 flex-1 break-words ${
                    isWarn ? 'font-medium text-[#92400E]' : 'text-[#334155]'
                  }`}
                >
                  {entry.message}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
