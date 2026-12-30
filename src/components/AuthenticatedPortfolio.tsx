import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { User } from 'firebase/auth';
import {
  Play,
  RefreshCw,
  FolderOpen,
  ExternalLink,
  Code2,
  LogOut,
  AlertCircle,
  Film,
  ArrowUpRight,
  RotateCcw,
} from 'lucide-react';
import {
  DEFAULT_DRIVE_FOLDER_ID,
  DEFAULT_DRIVE_FOLDER_URL,
  DriveAuthError,
  DriveFolderResult,
  DriveVideoFile,
  extractDriveFolderId,
  fetchDriveFolderVideos,
  formatDateShort,
  formatDuration,
  formatTotalRuntime,
  getResolutionLabel,
} from '../lib/drive';
import { STUDIO_ASSETS } from '../lib/studioData';
import { MarqueeRibbon } from './MarqueeRibbon';
import { ResilientImage } from './ResilientImage';
import { VideoLightbox } from './VideoLightbox';
import { GoogleSitesModal } from './GoogleSitesModal';
import { StudioSections } from './StudioSections';

interface AuthenticatedPortfolioProps {
  user: User;
  accessToken: string;
  onLogout: () => void;
  onAuthExpired: (reason?: string) => void;
}

type SortKey = 'newest' | 'duration' | 'title';

export const AuthenticatedPortfolio: React.FC<AuthenticatedPortfolioProps> = ({
  user,
  accessToken,
  onLogout,
  onAuthExpired,
}) => {
  const [folderId, setFolderId] = useState<string>(DEFAULT_DRIVE_FOLDER_ID);
  const [folderInput, setFolderInput] = useState<string>(DEFAULT_DRIVE_FOLDER_URL);
  const [showFolderEditor, setShowFolderEditor] = useState(false);
  const [folderInputError, setFolderInputError] = useState<string | null>(null);

  const [driveData, setDriveData] = useState<DriveFolderResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortKey>('newest');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [isSitesModalOpen, setIsSitesModalOpen] = useState<boolean>(false);

  const loadVideos = useCallback(
    async (targetFolderId: string) => {
      setIsLoading(true);
      setLoadError(null);
      try {
        const result = await fetchDriveFolderVideos(accessToken, targetFolderId);
        setDriveData(result);
        setActiveFilter('all');
      } catch (err: unknown) {
        if (err instanceof DriveAuthError) {
          onAuthExpired(err.message);
          return;
        }
        setLoadError(
          err instanceof Error
            ? err.message
            : 'Unable to load videos from this Google Drive folder.'
        );
      } finally {
        setIsLoading(false);
      }
    },
    [accessToken, onAuthExpired]
  );

  useEffect(() => {
    loadVideos(folderId);
  }, [folderId, loadVideos]);

  const videos = driveData?.videos ?? [];
  const categories = driveData?.categories ?? [];

  const filterTabs = useMemo(() => {
    const tabs: { id: string; label: string }[] = [
      { id: 'all', label: `All Films (${videos.length})` },
    ];
    if (categories.length > 0) {
      categories.forEach((cat) => {
        tabs.push({ id: `cat:${cat}`, label: cat });
      });
    }
    const landscapeCount = videos.filter((v) => v.orientation === 'landscape').length;
    const verticalCount = videos.filter((v) => v.orientation === 'vertical').length;
    if (landscapeCount > 0 && verticalCount > 0) {
      tabs.push({ id: 'orient:landscape', label: 'Widescreen 16:9' });
      tabs.push({ id: 'orient:vertical', label: 'Vertical 9:16' });
    }
    return tabs;
  }, [videos, categories]);

  const filteredVideos = useMemo(() => {
    let list = [...videos];

    if (activeFilter.startsWith('cat:')) {
      const cat = activeFilter.slice(4);
      list = list.filter((v) => v.category === cat);
    } else if (activeFilter === 'orient:landscape') {
      list = list.filter((v) => v.orientation === 'landscape');
    } else if (activeFilter === 'orient:vertical') {
      list = list.filter((v) => v.orientation === 'vertical');
    }

    if (sortBy === 'duration') {
      list.sort((a, b) => (b.durationMillis ?? 0) - (a.durationMillis ?? 0));
    } else if (sortBy === 'title') {
      list.sort((a, b) => a.title.localeCompare(b.title));
    } else {
      list.sort((a, b) =>
        (b.modifiedTime ?? '').localeCompare(a.modifiedTime ?? '')
      );
    }

    return list;
  }, [videos, activeFilter, sortBy]);

  const featuredVideo: DriveVideoFile | null = videos[0] ?? null;

  const peakResolution = useMemo(() => {
    if (videos.length === 0) return '—';
    let bestWidth = 0;
    let bestHeight = 0;
    videos.forEach((v) => {
      if ((v.width ?? 0) * (v.height ?? 0) > bestWidth * bestHeight) {
        bestWidth = v.width ?? 0;
        bestHeight = v.height ?? 0;
      }
    });
    return bestWidth > 0 ? getResolutionLabel(bestWidth, bestHeight) : 'HD Video';
  }, [videos]);

  const handleApplyFolder = (e: React.FormEvent) => {
    e.preventDefault();
    const extracted = extractDriveFolderId(folderInput);
    if (!extracted) {
      setFolderInputError(
        'Enter a valid Google Drive folder URL or folder ID.'
      );
      return;
    }
    setFolderInputError(null);
    setShowFolderEditor(false);
    if (extracted === folderId) {
      loadVideos(extracted);
    } else {
      setFolderId(extracted);
    }
  };

  const handleResetDefaultFolder = () => {
    setFolderInput(DEFAULT_DRIVE_FOLDER_URL);
    setFolderInputError(null);
    setShowFolderEditor(false);
    if (folderId === DEFAULT_DRIVE_FOLDER_ID) {
      loadVideos(DEFAULT_DRIVE_FOLDER_ID);
    } else {
      setFolderId(DEFAULT_DRIVE_FOLDER_ID);
    }
  };

  const openFeaturedInLightbox = () => {
    if (!featuredVideo) return;
    const idx = filteredVideos.findIndex((v) => v.id === featuredVideo.id);
    if (idx >= 0) {
      setLightboxIndex(idx);
    } else {
      setActiveFilter('all');
      setLightboxIndex(0);
    }
  };

  const activeFolderUrl =
    driveData?.folderUrl || `https://drive.google.com/drive/folders/${folderId}`;

  return (
    <main id="top">
      {/* Split-Screen Editorial Hero */}
      <section className="mx-auto max-w-[1360px] px-6 pt-10 pb-14 lg:px-10 lg:pt-16 lg:pb-20">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-stretch lg:gap-12">
          {/* Left Column */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between lg:col-span-6 lg:py-4"
          >
            <div>
              <p className="text-sm font-medium text-[#F2B705]">
                AI Film Director · {driveData?.folderName || 'Google Drive Showreel'}
              </p>

              <h1
                className="mt-4 font-display font-semibold tracking-tight text-zinc-100 leading-[1.05]"
                style={{ fontSize: 'clamp(2.5rem, 4.3vw, 4.2rem)' }}
              >
                Generative films built to captivate clients.
              </h1>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-zinc-400">
                Directing commercial spots, cinematic brand worlds, and
                high-impact visual reels crafted with next-generation AI video
                workflows—streamed live from Google Drive.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-4">
                {featuredVideo ? (
                  <button
                    type="button"
                    onClick={openFeaturedInLightbox}
                    className="inline-flex min-h-[46px] items-center gap-2.5 rounded-lg bg-[#F2B705] px-6 py-3 text-sm font-semibold text-[#050505] whitespace-nowrap transition-all duration-150 hover:bg-[#f6c431] active:scale-[0.98]"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    Play Featured Film
                  </button>
                ) : (
                  <a
                    href="#work"
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#F2B705] px-6 py-3 text-sm font-semibold text-[#050505] whitespace-nowrap transition-all duration-150 hover:bg-[#f6c431]"
                  >
                    Browse Showreel
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => setIsSitesModalOpen(true)}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-zinc-800 px-5 py-3 text-sm font-medium text-zinc-200 whitespace-nowrap transition-colors duration-150 hover:border-zinc-700 hover:bg-zinc-900 hover:text-white"
                >
                  <Code2 className="h-4 w-4 text-[#F2B705]" />
                  Google Sites Embed
                </button>
              </div>
            </div>

            <div className="mt-10 border-t border-zinc-900 pt-6">
              <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                <span>Signed in as {user.email || user.displayName}</span>
                <span aria-hidden="true">·</span>
                <a
                  href={activeFolderUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-zinc-300 transition-colors hover:text-[#F2B705]"
                >
                  Open Drive Folder
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Live Featured Film Frame */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            {isLoading ? (
              <div className="relative flex aspect-[16/10] w-full animate-pulse flex-col justify-end overflow-hidden rounded-2xl border border-zinc-900 bg-[#0E0E12] p-8 lg:aspect-auto lg:h-full lg:min-h-[460px]">
                <div className="h-3 w-28 rounded bg-zinc-800" />
                <div className="mt-3 h-7 w-64 rounded bg-zinc-800" />
              </div>
            ) : featuredVideo ? (
              <button
                type="button"
                onClick={openFeaturedInLightbox}
                className="group relative block aspect-[16/10] w-full overflow-hidden rounded-2xl border border-zinc-800/80 bg-[#0D0D10] text-left lg:aspect-auto lg:h-full lg:min-h-[460px]"
                aria-label={`Play featured film ${featuredVideo.title}`}
              >
                <ResilientImage
                  src={featuredVideo.highResThumbnail}
                  fallbackSrc={featuredVideo.thumbnailLink}
                  alt={featuredVideo.title}
                  titleForFallback={featuredVideo.title}
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/15" />

                {/* Center Play Trigger */}
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#F2B705] text-[#050505] shadow-xl transition-transform duration-200 ease-out group-hover:scale-110">
                    <Play className="ml-0.5 h-6 w-6 fill-current" />
                  </span>
                </div>

                <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#F2B705] tabular-nums">
                    <span>Featured Screening</span>
                    {featuredVideo.durationMillis ? (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{formatDuration(featuredVideo.durationMillis)}</span>
                      </>
                    ) : null}
                    <span aria-hidden="true">·</span>
                    <span>
                      {getResolutionLabel(featuredVideo.width, featuredVideo.height)}
                    </span>
                  </div>
                  <h2 className="mt-1.5 font-display text-xl font-semibold text-zinc-100 sm:text-2xl">
                    {featuredVideo.title}
                  </h2>
                </div>
              </button>
            ) : (
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-zinc-800/80 bg-[#0D0D10] lg:aspect-auto lg:h-full lg:min-h-[460px]">
                <ResilientImage
                  src={STUDIO_ASSETS.heroCinema}
                  alt="AI Cinema screening room"
                  titleForFallback="AI Cinema Screening Room"
                  className="h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                  <p className="font-mono text-xs text-[#F2B705]">Drive Ready</p>
                  <p className="mt-1.5 font-display text-xl font-semibold text-zinc-100">
                    Add videos to your connected Drive folder to feature them here.
                  </p>
                </div>
              </div>
            )}
          </motion.div>
        </div>

        {/* Full-Width Real Drive Stats Row (Below Split) */}
        <div className="mt-10 grid grid-cols-2 gap-6 border-t border-zinc-900 pt-8 lg:grid-cols-4">
          <div>
            <p className="text-xs text-zinc-500">Films Loaded</p>
            <p className="mt-1 font-display text-2xl font-semibold text-zinc-100 tabular-nums">
              {isLoading ? '—' : videos.length}
            </p>
          </div>
          <div>
            <p className="text-xs text-zinc-500">Total Reel Runtime</p>
            <p className="mt-1 font-mono text-2xl font-medium text-zinc-100 tabular-nums">
              {isLoading ? '--:--' : formatTotalRuntime(videos)}
            </p>
          </div>
          <div>
            <p className="text-xs text-zinc-500">Peak Resolution</p>
            <p className="mt-1 font-display text-2xl font-semibold text-zinc-100 tabular-nums">
              {isLoading ? '—' : peakResolution}
            </p>
          </div>
          <div>
            <p className="text-xs text-zinc-500">Source Library</p>
            <p className="mt-1 truncate font-display text-lg font-semibold text-zinc-100">
              {driveData?.folderName || 'Google Drive'}
            </p>
          </div>
        </div>
      </section>

      <MarqueeRibbon />

      {/* Selected Works — Live Google Drive Bento Grid */}
      <section
        id="work"
        className="mx-auto max-w-[1360px] px-6 py-20 lg:px-10 lg:py-28"
      >
        {/* Header & Drive Workspace Toolbar */}
        <div className="flex flex-col justify-between gap-6 border-b border-zinc-900 pb-8 lg:flex-row lg:items-end">
          <div>
            <p className="text-sm font-medium text-[#F2B705]">Selected Works</p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-zinc-100 sm:text-4xl lg:text-5xl">
              AI Video Showreel
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowFolderEditor((prev) => !prev)}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-zinc-800 bg-[#0D0D10] px-3.5 text-xs font-medium text-zinc-200 whitespace-nowrap transition-colors hover:border-zinc-700 hover:text-white"
            >
              <FolderOpen className="h-3.5 w-3.5 text-[#F2B705]" />
              Switch Folder
            </button>

            <button
              type="button"
              onClick={() => loadVideos(folderId)}
              disabled={isLoading}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-zinc-800 bg-[#0D0D10] px-3.5 text-xs font-medium text-zinc-200 whitespace-nowrap transition-colors hover:border-zinc-700 hover:text-white disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin text-[#F2B705]' : ''}`}
              />
              Refresh
            </button>

            <button
              type="button"
              onClick={() => setIsSitesModalOpen(true)}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-zinc-800 bg-[#0D0D10] px-3.5 text-xs font-medium text-zinc-200 whitespace-nowrap transition-colors hover:border-zinc-700 hover:text-white"
            >
              <Code2 className="h-3.5 w-3.5 text-[#F2B705]" />
              Google Sites
            </button>

            <button
              type="button"
              onClick={onLogout}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-zinc-800 bg-[#0D0D10] px-3.5 text-xs font-medium text-zinc-400 whitespace-nowrap transition-colors hover:border-zinc-700 hover:text-zinc-100"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </button>
          </div>
        </div>

        {/* Collapsible Drive Folder Link Switcher */}
        {showFolderEditor && (
          <form
            onSubmit={handleApplyFolder}
            className="mt-6 rounded-2xl border border-zinc-800 bg-[#0B0B0E] p-5"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex-1">
                <label
                  htmlFor="drive-folder-url"
                  className="block text-xs font-medium text-zinc-400"
                >
                  Google Drive Folder URL or ID
                </label>
                <input
                  id="drive-folder-url"
                  type="text"
                  value={folderInput}
                  onChange={(e) => setFolderInput(e.target.value)}
                  placeholder="https://drive.google.com/drive/folders/..."
                  className="mt-1.5 w-full rounded-lg border border-zinc-800 bg-[#050505] px-4 py-2.5 font-mono text-xs text-zinc-100 placeholder-zinc-600 focus:border-[#F2B705] focus:outline-none"
                />
              </div>
              <div className="flex items-center gap-2 sm:self-end">
                <button
                  type="submit"
                  className="min-h-[40px] rounded-lg bg-[#F2B705] px-4 text-xs font-semibold text-[#050505] whitespace-nowrap transition-colors hover:bg-[#f6c431]"
                >
                  Load Folder
                </button>
                {folderId !== DEFAULT_DRIVE_FOLDER_ID && (
                  <button
                    type="button"
                    onClick={handleResetDefaultFolder}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-zinc-800 px-3.5 text-xs font-medium text-zinc-300 whitespace-nowrap hover:border-zinc-700 hover:text-white"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Default
                  </button>
                )}
              </div>
            </div>
            {folderInputError && (
              <p className="mt-2 text-xs text-amber-400">{folderInputError}</p>
            )}
          </form>
        )}

        {/* Filter & Sort Controls (Interactive Functional Controls) */}
        {!isLoading && !loadError && videos.length > 0 && (
          <div className="mt-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div
              className="flex flex-wrap items-center gap-1.5 rounded-xl border border-zinc-900 bg-[#0B0B0E] p-1"
              role="tablist"
              aria-label="Filter videos"
            >
              {filterTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeFilter === tab.id}
                  onClick={() => setActiveFilter(tab.id)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                    activeFilter === tab.id
                      ? 'bg-[#F2B705] text-[#050505]'
                      : 'text-zinc-400 hover:text-zinc-100'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2.5 self-start sm:self-auto">
              <label
                htmlFor="video-sort"
                className="text-xs text-zinc-500 whitespace-nowrap"
              >
                Sort by
              </label>
              <select
                id="video-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortKey)}
                className="rounded-lg border border-zinc-800 bg-[#0D0D10] px-3 py-2 text-xs font-medium text-zinc-200 focus:border-[#F2B705] focus:outline-none"
              >
                <option value="newest">Newest Updated</option>
                <option value="duration">Longest Runtime</option>
                <option value="title">Title A–Z</option>
              </select>
            </div>
          </div>
        )}

        {/* Content States: Loading Skeletons / Error / Empty / Live Bento Grid */}
        {isLoading ? (
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2, 3, 4].map((slot) => (
              <div
                key={slot}
                className={`animate-pulse overflow-hidden rounded-2xl border border-zinc-900 bg-[#0B0B0E] ${
                  slot === 0 ? 'md:col-span-2 lg:row-span-2' : ''
                }`}
              >
                <div
                  className={
                    slot === 0 ? 'aspect-[16/10] w-full bg-zinc-900/70 lg:h-full lg:min-h-[420px]' : 'aspect-video w-full bg-zinc-900/70'
                  }
                />
                <div className="space-y-2.5 p-5">
                  <div className="h-3 w-28 rounded bg-zinc-800" />
                  <div className="h-5 w-3/4 rounded bg-zinc-800" />
                </div>
              </div>
            ))}
          </div>
        ) : loadError ? (
          <div
            role="alert"
            className="mt-10 flex flex-col items-start justify-between gap-6 rounded-2xl border border-amber-500/25 bg-[#0E0C08] p-8 sm:flex-row sm:items-center"
          >
            <div className="flex items-start gap-4">
              <AlertCircle className="mt-0.5 h-6 w-6 shrink-0 text-amber-400" />
              <div>
                <h3 className="font-display text-lg font-semibold text-zinc-100">
                  Unable to load videos from Google Drive
                </h3>
                <p className="mt-1 max-w-xl text-sm text-zinc-400">{loadError}</p>
                <p className="mt-2 font-mono text-xs text-zinc-500">
                  Folder ID: {folderId}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => loadVideos(folderId)}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#F2B705] px-4 text-xs font-semibold text-[#050505]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Try Again
              </button>
              <button
                type="button"
                onClick={() => setShowFolderEditor(true)}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-zinc-800 px-4 text-xs font-medium text-zinc-200 hover:border-zinc-700"
              >
                Change Folder
              </button>
            </div>
          </div>
        ) : videos.length === 0 ? (
          <div className="mt-10 flex flex-col items-center rounded-2xl border border-zinc-900 bg-[#0A0A0D] px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-zinc-800 bg-[#121216] text-[#F2B705]">
              <Film className="h-5 w-5" />
            </div>
            <h3 className="mt-5 font-display text-2xl font-semibold text-zinc-100">
              No video files found in this Drive folder
            </h3>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-zinc-400">
              Upload your AI video files (.mp4, .mov, .webm) into the linked
              Google Drive folder, then click Refresh to screen them here
              automatically.
            </p>
            <p className="mt-3 font-mono text-xs text-zinc-500">
              Folder ID: {folderId}
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <a
                href={activeFolderUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#F2B705] px-5 text-sm font-semibold text-[#050505] transition-colors hover:bg-[#f6c431]"
              >
                Open Folder in Drive
                <ExternalLink className="h-4 w-4" />
              </a>
              <button
                type="button"
                onClick={() => loadVideos(folderId)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-zinc-800 px-5 text-sm font-medium text-zinc-200 transition-colors hover:border-zinc-700 hover:bg-zinc-900"
              >
                <RefreshCw className="h-4 w-4" />
                Refresh Library
              </button>
              <button
                type="button"
                onClick={() => setShowFolderEditor(true)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-zinc-800 px-5 text-sm font-medium text-zinc-300 transition-colors hover:border-zinc-700 hover:bg-zinc-900"
              >
                Use Another Folder
              </button>
            </div>
          </div>
        ) : filteredVideos.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-zinc-900 bg-[#0A0A0D] px-6 py-12 text-center">
            <p className="text-sm text-zinc-400">
              No films match the selected filter.
            </p>
            <button
              type="button"
              onClick={() => setActiveFilter('all')}
              className="mt-4 rounded-lg border border-zinc-800 px-4 py-2 text-xs font-medium text-zinc-200 hover:border-zinc-700"
            >
              Show All Films
            </button>
          </div>
        ) : (
          /* Media-First Dynamic Bento Grid */
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredVideos.map((video, idx) => {
              const isLeadFeature =
                idx === 0 && activeFilter === 'all' && filteredVideos.length >= 3;

              return (
                <motion.article
                  key={video.id}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.4,
                    delay: Math.min(idx * 0.05, 0.35),
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className={isLeadFeature ? 'md:col-span-2 lg:row-span-2' : ''}
                >
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    className={`group relative flex h-full w-full flex-col overflow-hidden rounded-2xl border border-zinc-900 bg-[#0B0B0E] text-left transition-colors duration-200 hover:border-zinc-700 ${
                      isLeadFeature ? 'min-h-[380px] lg:min-h-[520px]' : ''
                    }`}
                  >
                    {/* Video Poster Frame */}
                    <div
                      className={`relative w-full overflow-hidden bg-[#101014] ${
                        isLeadFeature ? 'flex-1 min-h-[280px]' : 'aspect-video'
                      }`}
                    >
                      <ResilientImage
                        src={video.highResThumbnail}
                        fallbackSrc={video.thumbnailLink}
                        alt={video.title}
                        titleForFallback={video.title}
                        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

                      {/* Centered Play Affordance */}
                      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                        <span
                          className={`flex items-center justify-center rounded-full bg-[#F2B705] text-[#050505] shadow-lg transition-all duration-200 ease-out ${
                            isLeadFeature
                              ? 'h-16 w-16 opacity-95 group-hover:scale-110'
                              : 'h-12 w-12 opacity-90 group-hover:scale-110 group-hover:opacity-100'
                          }`}
                        >
                          <Play
                            className={`ml-0.5 fill-current ${
                              isLeadFeature ? 'h-6 w-6' : 'h-4 w-4'
                            }`}
                          />
                        </span>
                      </div>

                      {/* Subtle Timecode Corner Text (Unboxed) */}
                      {video.durationMillis ? (
                        <span className="pointer-events-none absolute right-4 bottom-3.5 font-mono text-xs font-medium text-zinc-100 drop-shadow tabular-nums">
                          {formatDuration(video.durationMillis)}
                        </span>
                      ) : null}
                    </div>

                    {/* Clean Unboxed Film Metadata */}
                    <div className="p-5 sm:p-6">
                      <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-zinc-500 tabular-nums">
                        <span className="text-[#F2B705]">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{getResolutionLabel(video.width, video.height)}</span>
                        {video.category && video.category !== 'Featured' && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{video.category}</span>
                          </>
                        )}
                        {video.modifiedTime && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{formatDateShort(video.modifiedTime)}</span>
                          </>
                        )}
                      </div>

                      <h3
                        className={`mt-2 font-display font-semibold tracking-tight text-zinc-100 transition-colors duration-150 group-hover:text-[#F2B705] ${
                          isLeadFeature
                            ? 'text-xl sm:text-2xl'
                            : 'text-lg line-clamp-1'
                        }`}
                      >
                        {video.title}
                      </h3>

                      {video.description && (
                        <p className="mt-1.5 text-sm text-zinc-400 line-clamp-2">
                          {video.description}
                        </p>
                      )}
                    </div>
                  </button>
                </motion.article>
              );
            })}
          </div>
        )}
      </section>

      <StudioSections driveFolderUrl={activeFolderUrl} />

      <VideoLightbox
        videos={filteredVideos}
        activeIndex={lightboxIndex}
        accessToken={accessToken}
        onClose={() => setLightboxIndex(null)}
        onSelectIndex={(idx) => setLightboxIndex(idx)}
        onAuthExpired={() => onAuthExpired()}
      />

      <GoogleSitesModal
        isOpen={isSitesModalOpen}
        folderId={folderId}
        folderUrl={activeFolderUrl}
        onClose={() => setIsSitesModalOpen(false)}
      />
    </main>
  );
};
