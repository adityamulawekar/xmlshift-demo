import { useEffect } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Download,
  FileCode2,
  FileText,
  Image,
  LayoutGrid,
  Link2,
  List,
  Pilcrow,
  Table2,
  X,
} from 'lucide-react';
import { ActiveDocument } from '../types/migration';

interface MigrationReportModalProps {
  isOpen: boolean;
  doc: ActiveDocument;
  completedTimestamp: string;
  onClose: () => void;
  onDownloadPackage: () => void;
}

export function MigrationReportModal({
  isOpen,
  doc,
  completedTimestamp,
  onClose,
  onDownloadPackage,
}: MigrationReportModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const { inputSource, outputDita, validation, generatedTopics } = doc.metrics;

  const inputTiles = [
    { top: 'H1', value: inputSource.h1, label: 'H1 Headings' },
    { top: 'H2', value: inputSource.h2, label: 'H2 Headings' },
    { top: 'H3', value: inputSource.h3, label: 'H3 Headings' },
    { top: 'H4', value: inputSource.h4, label: 'H4 Headings' },
    { top: 'H5', value: inputSource.h5, label: 'H5 Headings' },
    { icon: List, value: inputSource.lists, label: 'Lists' },
    { icon: Pilcrow, value: inputSource.paragraphs, label: 'Paragraphs' },
    { icon: Table2, value: inputSource.tables, label: 'Tables' },
    { icon: Image, value: inputSource.images, label: 'Images' },
  ];

  const outputTiles = [
    {
      icon: FileText,
      iconBg: 'bg-[#EFF6FF] text-[#2563EB]',
      value: outputDita.topics,
      label: 'DITA Topics',
    },
    {
      icon: BookOpen,
      iconBg: 'bg-[#EEF2FF] text-[#4F46E5]',
      value: outputDita.ditamaps,
      label: 'DITAMAPS',
    },
    {
      icon: List,
      iconBg: 'bg-[#ECFDF5] text-[#059669]',
      value: outputDita.lists,
      label: 'DITA Lists',
    },
    {
      icon: Table2,
      iconBg: 'bg-[#FFFBEB] text-[#D97706]',
      value: outputDita.tables,
      label: 'CALS/SimpleTable',
    },
    {
      icon: Image,
      iconBg: 'bg-[#F0F9FF] text-[#0284C7]',
      value: outputDita.imageRefs,
      label: 'Image References',
    },
  ];

  const validationRows = [
    {
      label: 'Element Validation',
      pct: validation.elementValidationPct,
      right: `${validation.elementValidationPct}% Success`,
    },
    {
      label: 'Attribute Mapping',
      pct: validation.attributeMappingPct,
      right: `${validation.attributeMappingPct}% Success`,
    },
    {
      label: 'HREF/Link Resolution',
      pct: validation.hrefResolutionPct,
      right: `${validation.hrefResolutionPct}% Success`,
    },
    {
      label: 'Table Resolution',
      pct: 100,
      right: `${validation.tablesValidated}/${validation.tablesTotal} Validated`,
    },
  ];

  const topicRows = [
    { icon: LayoutGrid, label: 'DITA Maps', count: generatedTopics.ditaMaps, pct: 25 },
    { icon: CheckCircle2, label: 'Task Topics', count: generatedTopics.taskTopics, pct: 50 },
    { icon: FileCode2, label: 'Concept Topics', count: generatedTopics.conceptTopics, pct: 80 },
    { icon: Link2, label: 'Reference Topics', count: generatedTopics.referenceTopics, pct: 65 },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="dashboard-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-[820px] flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 px-6 pt-6 pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 id="dashboard-modal-title" className="text-[19px] font-bold text-[#0F172A]">
                Dashboard - Migration Report
              </h2>
              <span className="rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-[11px] font-semibold text-[#059669]">
                Completed
              </span>
            </div>
            <p className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-[#64748B]">
              <Clock className="h-3.5 w-3.5 text-[#94A3B8]" aria-hidden="true" />
              <span>Process completed on {completedTimestamp}</span>
              <span aria-hidden="true">•</span>
              <span>
                Target:{' '}
                <strong className="font-semibold text-[#334155]">{doc.filename}</strong>
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Dashboard - Migration Report"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-5 overflow-y-auto px-6 pb-5">
          {/* Top 2-Column Split: Input Source & Output DITA Components */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* Input Source */}
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
              <div className="mb-3.5 flex items-center gap-2">
                <FileText className="h-4 w-4 text-[#64748B]" aria-hidden="true" />
                <h3 className="text-xs font-bold text-[#0F172A]">
                  Input Source{' '}
                  <span className="font-normal text-[#64748B]">(Original Elements)</span>
                </h3>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                {inputTiles.map((tile) => {
                  const Icon = tile.icon;
                  return (
                    <div
                      key={tile.label}
                      className="flex flex-col items-center justify-center rounded-xl border border-[#F1F5F9] bg-[#F8FAFC] px-2 py-3 text-center"
                    >
                      {tile.top ? (
                        <span className="text-[10px] font-semibold text-[#64748B]">{tile.top}</span>
                      ) : Icon ? (
                        <Icon className="h-3.5 w-3.5 text-[#64748B]" aria-hidden="true" />
                      ) : null}
                      <span className="mt-1 text-base font-bold tabular-nums text-[#0F172A]">
                        {tile.value}
                      </span>
                      <span className="mt-0.5 text-[10px] text-[#94A3B8]">{tile.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Output DITA Components */}
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
              <div className="mb-3.5 flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
                <h3 className="text-xs font-bold text-[#0F172A]">Output DITA Components</h3>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {outputTiles.map((tile) => {
                  const Icon = tile.icon;
                  return (
                    <div
                      key={tile.label}
                      className="flex items-center gap-3 rounded-xl border border-[#F1F5F9] bg-[#F8FAFC] px-3 py-3.5"
                    >
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${tile.iconBg}`}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-base font-bold leading-tight tabular-nums text-[#0F172A]">
                          {tile.value}
                        </p>
                        <p className="truncate text-[10px] text-[#64748B]">{tile.label}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Bottom Card: Validation & Topic Handling Status */}
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
            <div className="mb-4 flex items-center gap-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#ECFDF5] text-[#059669]">
                <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
              </span>
              <h3 className="text-[13px] font-bold text-[#0F172A]">
                Validation &amp; Topic Handling Status
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {/* Validation Metrics */}
              <div className="space-y-3.5">
                <p className="text-[10px] font-bold tracking-wider text-[#94A3B8] uppercase">
                  VALIDATION METRICS
                </p>
                {validationRows.map((row) => (
                  <div key={row.label}>
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="font-medium text-[#334155]">{row.label}</span>
                      <span className="font-semibold tabular-nums text-[#059669]">{row.right}</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-[#E2E8F0]">
                      <div
                        className="h-full rounded-full bg-[#10B981]"
                        style={{ width: `${row.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Generated Topic Types */}
              <div className="space-y-3.5">
                <p className="text-[10px] font-bold tracking-wider text-[#94A3B8] uppercase">
                  GENERATED TOPIC TYPES
                </p>
                {topicRows.map((row) => {
                  const Icon = row.icon;
                  return (
                    <div key={row.label} className="flex items-center gap-2.5">
                      <Icon className="h-3.5 w-3.5 shrink-0 text-[#64748B]" aria-hidden="true" />
                      <div className="flex-1">
                        <div className="mb-1.5 flex items-center justify-between text-xs">
                          <span className="font-medium text-[#334155]">{row.label}</span>
                          <span className="font-bold tabular-nums text-[#0F172A]">{row.count}</span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-[#E2E8F0]">
                          <div
                            className="h-full rounded-full bg-[#334155]"
                            style={{ width: `${row.pct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F1F5F9] px-6 py-4">
          <p className="flex items-center gap-1.5 text-xs text-[#64748B]">
            <Check className="h-3.5 w-3.5 text-[#10B981]" strokeWidth={2.5} aria-hidden="true" />
            <span>All schema constraints satisfied for OASIS DITA 1.3 standard</span>
          </p>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[38px] rounded-lg px-3 text-xs font-semibold text-[#334155] transition-colors hover:bg-[#F1F5F9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
            >
              Close
            </button>
            <button
              type="button"
              onClick={onDownloadPackage}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download Package
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
