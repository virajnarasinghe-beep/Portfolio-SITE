import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Loader2,
  AlertCircle,
  Film,
  Tv,
} from 'lucide-react';
import {
  DriveAuthError,
  DriveVideoFile,
  fetchAuthenticatedVideoBlob,
  formatDateShort,
  formatDuration,
  formatFileSize,
  getResolutionLabel,
} from '../lib/drive';

interface VideoLightboxProps {
  videos: DriveVideoFile[];
  activeIndex: number | null;
  accessToken: string | null;
  onClose: () => void;
  onSelectIndex: (index: number) => void;
  onAuthExpired: () => void;
}

type PlaybackMode = 'drive' | 'direct';

export const VideoLightbox: React.FC<VideoLightboxProps> = ({
  videos,
  activeIndex,
  accessToken,
  onClose,
  onSelectIndex,
  onAuthExpired,
}) => {
  const isOpen = activeIndex !== null && videos[activeIndex] !== undefined;
  const video = isOpen ? videos[activeIndex] : null;

  const [mode, setMode] = useState<PlaybackMode>('drive');
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [loadingBlob, setLoadingBlob] = useState(false);
  const [blobError, setBlobError] = useState<string | null>(null);

  const canGoPrev = activeIndex !== null && activeIndex > 0;
  const canGoNext = activeIndex !== null && activeIndex < videos.length - 1;

  // Reset playback state when switching videos
  useEffect(() => {
    setMode('drive');
    setBlobError(null);
    setLoadingBlob(false);
    setBlobUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
  }, [video?.id]);

  // Keyboard navigation + body scroll lock
  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft' && canGoPrev && activeIndex !== null) {
        onSelectIndex(activeIndex - 1);
      } else if (e.key === 'ArrowRight' && canGoNext && activeIndex !== null) {
        onSelectIndex(activeIndex + 1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, activeIndex, canGoPrev, canGoNext, onClose, onSelectIndex]);

  // Fetch authenticated video stream when Direct mode is chosen
  useEffect(() => {
    if (!isOpen || !video || mode !== 'direct' || !accessToken) return;
    if (blobUrl) return;

    const controller = new AbortController();
    let createdUrl: string | null = null;

    setLoadingBlob(true);
    setBlobError(null);

    fetchAuthenticatedVideoBlob(accessToken, video.id, controller.signal)
      .then((url) => {
        createdUrl = url;
        setBlobUrl(url);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        if (err instanceof DriveAuthError) {
          onAuthExpired();
          onClose();
          return;
        }
        setBlobError(
          err instanceof Error
            ? err.message
            : 'Unable to load direct stream. Switch back to Drive Player.'
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoadingBlob(false);
        }
      });

    return () => {
      controller.abort();
      if (createdUrl) {
        URL.revokeObjectURL(createdUrl);
      }
    };
  }, [isOpen, video, mode, accessToken, blobUrl, onAuthExpired, onClose]);

  return (
    <AnimatePresence>
      {isOpen && video && activeIndex !== null && (
        <motion.div
          key="video-lightbox-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#050505]/95 p-4 backdrop-blur-md sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={`Playing ${video.title}`}
          onClick={onClose}
        >
          <motion.div
            key={video.id}
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-[#0B0B0D] shadow-2xl"
          >
            {/* Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-900 px-5 py-4 sm:px-6">
              <div className="min-w-0 flex-1">
                <p className="font-mono text-xs text-zinc-500 tabular-nums">
                  Film {String(activeIndex + 1).padStart(2, '0')} /{' '}
                  {String(videos.length).padStart(2, '0')}
                  {video.category ? ` · ${video.category}` : ''}
                </p>
                <h2 className="truncate font-display text-lg font-semibold text-zinc-100 sm:text-xl">
                  {video.title}
                </h2>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                {/* Playback Engine Segmented Switch */}
                <div
                  className="inline-flex items-center rounded-lg border border-zinc-800 bg-[#121215] p-1"
                  role="group"
                  aria-label="Video player engine"
                >
                  <button
                    type="button"
                    onClick={() => setMode('drive')}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                      mode === 'drive'
                        ? 'bg-[#F2B705] text-[#050505]'
                        : 'text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    <Tv className="h-3.5 w-3.5" />
                    Drive Player
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('direct')}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                      mode === 'direct'
                        ? 'bg-[#F2B705] text-[#050505]'
                        : 'text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    <Film className="h-3.5 w-3.5" />
                    Direct HD
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-800 text-zinc-300 transition-colors hover:border-zinc-700 hover:bg-zinc-900 hover:text-white"
                  aria-label="Close video player"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Screening Stage */}
            <div className="relative flex aspect-video w-full items-center justify-center bg-black">
              {mode === 'drive' ? (
                <iframe
                  key={`embed-${video.id}`}
                  src={video.previewEmbedUrl}
                  title={video.title}
                  allow="autoplay; fullscreen; encrypted-media"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              ) : loadingBlob ? (
                <div className="flex flex-col items-center gap-3 px-6 text-center">
                  <Loader2 className="h-8 w-8 animate-spin text-[#F2B705]" />
                  <p className="text-sm font-medium text-zinc-200">
                    Buffering direct HD stream from Google Drive...
                  </p>
                  <p className="text-xs text-zinc-500">
                    Large 4K files may take a moment, or switch to Drive Player for instant adaptive streaming.
                  </p>
                </div>
              ) : blobError ? (
                <div className="flex max-w-md flex-col items-center gap-3 px-6 text-center">
                  <AlertCircle className="h-7 w-7 text-amber-400" />
                  <p className="text-sm text-zinc-200">{blobError}</p>
                  <button
                    type="button"
                    onClick={() => setMode('drive')}
                    className="rounded-lg bg-[#F2B705] px-4 py-2 text-xs font-semibold text-[#050505]"
                  >
                    Use Drive Player
                  </button>
                </div>
              ) : blobUrl ? (
                <video
                  key={`direct-${video.id}`}
                  src={blobUrl}
                  controls
                  autoPlay
                  playsInline
                  className="h-full w-full bg-black object-contain"
                />
              ) : null}
            </div>

            {/* Metadata & Reel Navigation Footer */}
            <div className="flex flex-col justify-between gap-4 border-t border-zinc-900 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-zinc-400 tabular-nums">
                  <span>{getResolutionLabel(video.width, video.height)}</span>
                  {video.durationMillis ? (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{formatDuration(video.durationMillis)}</span>
                    </>
                  ) : null}
                  {video.size ? (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{formatFileSize(video.size)}</span>
                    </>
                  ) : null}
                  {video.modifiedTime ? (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{formatDateShort(video.modifiedTime)}</span>
                    </>
                  ) : null}
                </div>
                {video.description && (
                  <p className="max-w-2xl text-sm text-zinc-400 line-clamp-2">
                    {video.description}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={!canGoPrev}
                  onClick={() => canGoPrev && onSelectIndex(activeIndex - 1)}
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-zinc-800 px-3.5 text-xs font-medium text-zinc-200 transition-colors hover:border-zinc-700 hover:bg-zinc-900 disabled:cursor-not-allowed disabled:opacity-35 whitespace-nowrap"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Prev
                </button>
                <button
                  type="button"
                  disabled={!canGoNext}
                  onClick={() => canGoNext && onSelectIndex(activeIndex + 1)}
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-zinc-800 px-3.5 text-xs font-medium text-zinc-200 transition-colors hover:border-zinc-700 hover:bg-zinc-900 disabled:cursor-not-allowed disabled:opacity-35 whitespace-nowrap"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </button>
                {video.webViewLink && (
                  <a
                    href={video.webViewLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-zinc-800 px-3.5 text-xs font-medium text-zinc-200 transition-colors hover:border-[#F2B705]/60 hover:text-[#F2B705] whitespace-nowrap"
                  >
                    Open in Drive
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
