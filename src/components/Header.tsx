import {
  ChevronDown,
  FileOutput,
  FileText,
  Folder,
  LayoutGrid,
  SquarePen,
} from 'lucide-react';
import { NavTab } from '../types/migration';

interface HeaderProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
}

const NAV_ITEMS: Array<{
  id: NavTab;
  label: string;
  icon: typeof LayoutGrid;
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  { id: 'xmlshift', label: 'XmlShift', icon: Folder },
  { id: 'contenthub', label: 'ContentHub', icon: FileText },
  { id: 'topiceditor', label: 'TopicEditor', icon: SquarePen },
  { id: 'publisher', label: 'Publisher', icon: FileOutput },
];

export function Header({ activeTab, onSelectTab }: HeaderProps) {
  return (
    <header className="border-b border-[#E2E8F0] bg-white">
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-x-6 px-4 sm:px-8">
        {/* Brand Wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('xmlshift')}
          className="flex min-h-[58px] items-center text-[20px] font-bold tracking-tight text-[#0F172A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] whitespace-nowrap shrink-0"
          aria-label="XmlShift"
        >
          <span>Xml</span>
          <span className="text-[#2563EB]">Shift</span>
        </button>

        {/* Exact 5 Navigation Tabs from Screenshots */}
        <nav
          aria-label="Primary"
          className="order-3 flex w-full items-center justify-start gap-1 overflow-x-auto border-t border-[#E2E8F0] md:order-2 md:w-auto md:justify-center md:gap-2 md:border-t-0"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onSelectTab(item.id)}
                className={`relative inline-flex min-h-[48px] items-center gap-2 px-3.5 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#2563EB] whitespace-nowrap shrink-0 md:min-h-[58px] ${
                  isActive
                    ? 'bg-[#EFF6FF]/40 text-[#2563EB]'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive ? 'text-[#2563EB]' : 'text-[#94A3B8]'
                  }`}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-[#2563EB]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* User Profile matching Screenshots */}
        <div className="order-2 flex items-center gap-2.5 py-2 md:order-3 shrink-0">
          <div
            aria-hidden="true"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#DBEAFE] text-xs font-semibold text-[#1D4ED8]"
          >
            RD
          </div>
          <span className="hidden text-[13px] font-medium text-[#1E293B] sm:inline whitespace-nowrap">
            Rohan Deshmukh
          </span>
          <ChevronDown
            className="hidden h-3.5 w-3.5 text-[#64748B] sm:inline"
            aria-hidden="true"
          />
        </div>
      </div>
    </header>
  );
}
