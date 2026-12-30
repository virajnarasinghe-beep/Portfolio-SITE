import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Copy, Check, ExternalLink } from 'lucide-react';

interface GoogleSitesModalProps {
  isOpen: boolean;
  folderId: string;
  folderUrl: string;
  onClose: () => void;
}

export const GoogleSitesModal: React.FC<GoogleSitesModalProps> = ({
  isOpen,
  folderId,
  folderUrl,
  onClose,
}) => {
  const [tab, setTab] = useState<'portfolio' | 'drive'>('portfolio');
  const [copied, setCopied] = useState(false);

  const liveOrigin =
    typeof window !== 'undefined' ? window.location.origin : 'https://your-portfolio-url';

  const portfolioEmbedCode = `<iframe
  src="${liveOrigin}"
  title="Viraj Narasinghe — AI Cinema Portfolio"
  style="width: 100%; height: 920px; border: 0; border-radius: 12px; background: #050505;"
  allow="autoplay; fullscreen"
  allowfullscreen
></iframe>`;

  const driveGridEmbedCode = `<iframe
  src="https://drive.google.com/embeddedfolderview?id=${folderId}#grid"
  title="AI Video Showreel Folder"
  style="width: 100%; height: 680px; border: 0; border-radius: 12px; background: #050505;"
  allowfullscreen
></iframe>`;

  const activeCode = tab === 'portfolio' ? portfolioEmbedCode : driveGridEmbedCode;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#050505]/90 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="Google Sites Embed Instructions"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 6 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-2xl border border-zinc-800 bg-[#0D0D10] p-6 shadow-2xl sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#F2B705]">
                  Google Sites Integration
                </p>
                <h2 className="mt-1 font-display text-2xl font-semibold text-zinc-100">
                  Embed Your Portfolio in Google Sites
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-800 text-zinc-400 transition-colors hover:border-zinc-700 hover:text-white"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-zinc-400">
              Publish this app or drop the code snippet directly into your Google
              Sites canvas so potential clients can explore your animated AI video
              showcase seamlessly.
            </p>

            {/* Segmented Mode Selector */}
            <div className="mt-6 inline-flex rounded-lg border border-zinc-800 bg-[#141418] p-1">
              <button
                type="button"
                onClick={() => {
                  setTab('portfolio');
                  setCopied(false);
                }}
                className={`rounded-md px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                  tab === 'portfolio'
                    ? 'bg-[#F2B705] text-[#050505]'
                    : 'text-zinc-400 hover:text-zinc-100'
                }`}
              >
                Animated Portfolio Embed
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('drive');
                  setCopied(false);
                }}
                className={`rounded-md px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                  tab === 'drive'
                    ? 'bg-[#F2B705] text-[#050505]'
                    : 'text-zinc-400 hover:text-zinc-100'
                }`}
              >
                Native Drive Grid Embed
              </button>
            </div>

            {/* Code Block */}
            <div className="mt-4 overflow-hidden rounded-xl border border-zinc-800 bg-[#050505]">
              <div className="flex items-center justify-between border-b border-zinc-900 px-4 py-2.5">
                <span className="font-mono text-xs text-zinc-500">
                  {tab === 'portfolio' ? 'google-sites-portfolio.html' : 'drive-folder-embed.html'}
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 rounded-md bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-zinc-800"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#F2B705]" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy Code
                    </>
                  )}
                </button>
              </div>
              <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-zinc-300">
                <code>{activeCode}</code>
              </pre>
            </div>

            {/* Quick 3-Step Guide */}
            <div className="mt-6 grid gap-4 border-t border-zinc-900 pt-5 sm:grid-cols-3">
              <div>
                <p className="font-mono text-xs text-[#F2B705]">01.</p>
                <p className="mt-1 text-sm font-medium text-zinc-200">Open Google Sites</p>
                <p className="mt-0.5 text-xs text-zinc-500">
                  Choose Insert → Embed → Embed code in the right sidebar.
                </p>
              </div>
              <div>
                <p className="font-mono text-xs text-[#F2B705]">02.</p>
                <p className="mt-1 text-sm font-medium text-zinc-200">Paste & Resize</p>
                <p className="mt-0.5 text-xs text-zinc-500">
                  Paste the snippet above and drag the frame edge-to-edge.
                </p>
              </div>
              <div>
                <p className="font-mono text-xs text-[#F2B705]">03.</p>
                <p className="mt-1 text-sm font-medium text-zinc-200">Verify Sharing</p>
                <p className="mt-0.5 text-xs text-zinc-500">
                  Keep your Drive folder set to &ldquo;Anyone with the link can view&rdquo;.
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-900 pt-5">
              <a
                href={folderUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 transition-colors hover:text-[#F2B705]"
              >
                Check Drive folder sharing settings
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg bg-zinc-100 px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-white"
              >
                Done
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
