import React, { useRef, useState } from 'react';
import { Upload, XCircle } from 'lucide-react';
import { ValidationResult } from '../types/migration';

interface UploadStageProps {
  validationError: ValidationResult | null;
  onFileSelected: (file: { name: string; size: number }) => void;
}

export function UploadStage({ validationError, onFileSelected }: UploadStageProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const f = files[0];
    onFileSelected({ name: f.name, size: f.size });
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  return (
    <section
      aria-labelledby="upload-input-label"
      className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-7"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <label
          id="upload-input-label"
          htmlFor="docx-file-input"
          className="text-sm font-medium text-[#1E293B]"
        >
          Upload input source file <span className="text-[#EF4444]">*</span>
        </label>

        {validationError && !validationError.valid && (
          <div
            role="alert"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-1.5 text-xs font-medium text-[#DC2626]"
          >
            <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{validationError.errorMessage}</span>
          </div>
        )}
      </div>

      {/* Sibling sr-only file input avoids nested interactive controls */}
      <input
        ref={inputRef}
        id="docx-file-input"
        type="file"
        className="sr-only"
        onChange={(e) => handleFiles(e.target.files)}
      />

      <button
        type="button"
        aria-label="Click to upload or drag and drop a .docx file"
        onClick={() => inputRef.current?.click()}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`group flex min-h-[270px] w-full flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-12 text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${
          isDragging
            ? 'border-[#2563EB] bg-[#EFF6FF]/60'
            : 'border-[#CBD5E1] bg-[#F8FAFC]/40 hover:border-[#2563EB] hover:bg-[#F8FAFC]'
        }`}
      >
        <span
          className={`mb-4 flex h-14 w-14 items-center justify-center rounded-full transition-colors ${
            isDragging
              ? 'bg-[#2563EB] text-white'
              : 'bg-[#EFF6FF] text-[#2563EB] group-hover:bg-[#DBEAFE]'
          }`}
        >
          <Upload className="h-6 w-6" aria-hidden="true" />
        </span>

        <span className="text-[15px] font-semibold text-[#0F172A]">
          Click to upload or drag and drop
        </span>
        <span className="mt-2 text-xs text-[#94A3B8]">
          Accepted File Format: <strong className="font-semibold text-[#475569]">.docx</strong> only.
        </span>
        <span className="mt-1 text-xs text-[#94A3B8]">Max file size: 2GB</span>
      </button>
    </section>
  );
}
