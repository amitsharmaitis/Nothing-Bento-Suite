import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, FileCode2, Search } from 'lucide-react';
import { ALL_ANDROID_FILES, AndroidSourceFile } from '../androidProject';

interface AndroidSourceViewProps {
  onDownloadZip: () => void;
  isExporting: boolean;
}

const CATEGORIES: Array<'All' | AndroidSourceFile['category']> = [
  'All',
  'Manifest & Gradle',
  'Shared Data',
  'Theme & UI',
  'Mode A Launcher',
  'Mode B Widgets',
  'Resources & XML',
];

export const AndroidSourceView: React.FC<AndroidSourceViewProps> = ({
  onDownloadZip,
  isExporting,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | AndroidSourceFile['category']>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activePath, setActivePath] = useState<string>('app/src/main/AndroidManifest.xml');
  const [copied, setCopied] = useState(false);

  const filteredFiles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALL_ANDROID_FILES.filter((file) => {
      const catMatch = selectedCategory === 'All' || file.category === selectedCategory;
      const queryMatch =
        !q ||
        file.path.toLowerCase().includes(q) ||
        file.summary.toLowerCase().includes(q);
      return catMatch && queryMatch;
    });
  }, [selectedCategory, searchQuery]);

  const activeFile =
    ALL_ANDROID_FILES.find((f) => f.path === activePath) ?? filteredFiles[0] ?? ALL_ANDROID_FILES[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2A2C30] pb-4">
        <div>
          <h2 className="font-[var(--font-display)] text-xl font-semibold text-white">
            Android Studio Project Source ({ALL_ANDROID_FILES.length} files)
          </h2>
          <p className="text-sm text-[#A1A1AA] mt-1">
            Kotlin + Jetpack Compose + Jetpack Glance AppWidgets · minSdk 34 · targetSdk 35 · Nothing Phone 3a Lite
          </p>
        </div>
        <button
          type="button"
          onClick={onDownloadZip}
          disabled={isExporting}
          className="px-4 py-2 rounded-xl bg-[#D71921] text-white text-xs font-medium flex items-center gap-2 hover:bg-[#b9151c] transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4" />
          <span>{isExporting ? 'Building ZIP...' : 'Export Android Studio ZIP'}</span>
        </button>
      </div>

      {/* Category Filter Bar */}
      <div className="flex flex-wrap items-center gap-1.5">
        {CATEGORIES.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => setSelectedCategory(category)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              selectedCategory === category
                ? 'bg-white text-[#0F0F10]'
                : 'bg-[#1B1C1E] text-[#A1A1AA] border border-[#2A2C30] hover:text-white'
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* File Tree */}
        <div className="lg:col-span-4 rounded-2xl bg-[#1B1C1E] border border-[#2A2C30] p-4 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#A1A1AA] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter Kotlin / XML files..."
              aria-label="Filter Android source files"
              className="w-full rounded-xl bg-[#0F0F10] border border-[#2A2C30] pl-9 pr-3 py-2 text-xs text-white placeholder:text-[#71717A] focus:outline-none focus:border-[#D71921]"
            />
          </div>

          <div className="max-h-[560px] overflow-y-auto space-y-1 pr-1">
            {filteredFiles.map((file) => {
              const isSelected = activeFile.path === file.path;
              const shortName = file.path.split('/').pop() ?? file.path;
              return (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => setActivePath(file.path)}
                  className={`w-full text-left rounded-xl px-3 py-2.5 transition-colors flex items-start gap-2.5 ${
                    isSelected
                      ? 'bg-[#0F0F10] border border-[#D71921]/70 text-white'
                      : 'border border-transparent hover:bg-[#0F0F10]/60 text-[#D4D4D8]'
                  }`}
                >
                  <FileCode2 className="w-4 h-4 mt-0.5 text-[#A1A1AA] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-medium truncate">{shortName}</div>
                    <div className="text-[11px] text-[#71717A] truncate">{file.path}</div>
                  </div>
                </button>
              );
            })}
            {filteredFiles.length === 0 && (
              <p className="text-xs text-[#71717A] text-center py-6">No matching files found.</p>
            )}
          </div>
        </div>

        {/* Code Viewer */}
        <div className="lg:col-span-8 rounded-2xl bg-[#1B1C1E] border border-[#2A2C30] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#2A2C30] flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="font-mono text-xs text-white truncate">{activeFile.path}</div>
              <div className="text-xs text-[#A1A1AA] mt-0.5">{activeFile.summary}</div>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="px-3 py-1.5 rounded-lg bg-[#0F0F10] border border-[#2A2C30] text-xs font-medium text-white flex items-center gap-1.5 hover:border-white/30 whitespace-nowrap shrink-0"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#D71921]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy File'}</span>
            </button>
          </div>
          <pre className="p-5 text-[12.5px] leading-relaxed font-mono text-[#E4E4E7] overflow-x-auto max-h-[600px] overflow-y-auto bg-[#0F0F10] tabular-nums">
            <code>{activeFile.content}</code>
          </pre>
        </div>
      </div>
    </div>
  );
};
