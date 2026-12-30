import React from 'react';
import { motion } from 'motion/react';
import { AlertCircle, ArrowDown } from 'lucide-react';
import { STUDIO_ASSETS } from '../lib/studioData';
import { DEFAULT_DRIVE_FOLDER_URL } from '../lib/drive';
import { GoogleSignInButton } from './GoogleSignInButton';
import { MarqueeRibbon } from './MarqueeRibbon';
import { ResilientImage } from './ResilientImage';
import { StudioSections } from './StudioSections';

interface SignedOutLandingProps {
  onSignIn: () => void;
  isSigningIn: boolean;
  notice: string | null;
}

export const SignedOutLanding: React.FC<SignedOutLandingProps> = ({
  onSignIn,
  isSigningIn,
  notice,
}) => {
  return (
    <main id="top">
      {/* Split-Screen Editorial Hero */}
      <section
        id="overview"
        className="mx-auto max-w-[1360px] px-6 pt-10 pb-14 lg:px-10 lg:pt-16 lg:pb-20"
      >
        <div className="grid gap-10 lg:grid-cols-12 lg:items-stretch lg:gap-12">
          {/* Left Column: Director Positioning & Connect Action */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between lg:col-span-6 lg:py-4"
          >
            <div>
              <p className="text-sm font-medium text-[#F2B705]">
                AI Film Direction · Generative Cinema
              </p>

              <h1
                className="mt-4 font-display font-semibold tracking-tight text-zinc-100 leading-[1.05]"
                style={{ fontSize: 'clamp(2.5rem, 4.3vw, 4.15rem)' }}
              >
                Cinema directed at the speed of imagination.
              </h1>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-zinc-400">
                Sign in with Google to connect your Google Drive showreel folder
                and screen your AI commercials, concept trailers, and visual
                experiments in an animated client showcase.
              </p>

              <div className="mt-9 flex flex-col items-start gap-4">
                <div className="flex flex-wrap items-center gap-4">
                  <GoogleSignInButton
                    onClick={onSignIn}
                    isLoading={isSigningIn}
                    label="Sign in with Google"
                  />
                  <a
                    href="#capabilities"
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-zinc-800 px-5 text-sm font-medium text-zinc-300 transition-colors duration-150 hover:border-zinc-700 hover:text-white whitespace-nowrap"
                  >
                    Explore Craft
                    <ArrowDown className="h-4 w-4 text-zinc-500" />
                  </a>
                </div>

                {notice && (
                  <div
                    role="alert"
                    className="flex max-w-lg items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs leading-relaxed text-amber-200"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                    <span>{notice}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-10 border-t border-zinc-900 pt-6">
              <p className="text-xs leading-relaxed text-zinc-500">
                Connects read-only to{' '}
                <span className="text-zinc-300">Google Drive</span> · Loads
                live videos directly from your shared portfolio folder without
                duplicating files.
              </p>
            </div>
          </motion.div>

          {/* Right Column: Full-Height Editorial Screening Frame */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-zinc-800/80 bg-[#0D0D10] lg:aspect-auto lg:h-full lg:min-h-[480px]">
              <ResilientImage
                src={STUDIO_ASSETS.heroCinema}
                alt="Minimalist obsidian screening room with warm golden cinema projection beam"
                titleForFallback="AI Cinema Screening Room"
                className="h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                <p className="font-mono text-xs text-[#F2B705]">
                  Google Drive Connected Screening Room
                </p>
                <p className="mt-1.5 font-display text-xl font-semibold text-zinc-100 sm:text-2xl">
                  Stream your live Drive reels in fullscreen HD.
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Full-Width Key Specs Strip (Below Hero Split) */}
        <div className="mt-10 grid grid-cols-2 gap-6 border-t border-zinc-900 pt-8 lg:grid-cols-4">
          <div>
            <p className="text-xs text-zinc-500">Video Source</p>
            <p className="mt-1 font-display text-lg font-semibold text-zinc-100">
              Google Drive Live Sync
            </p>
          </div>
          <div>
            <p className="text-xs text-zinc-500">Master Formats</p>
            <p className="mt-1 font-display text-lg font-semibold text-zinc-100">
              4K Widescreen & 9:16
            </p>
          </div>
          <div>
            <p className="text-xs text-zinc-500">Screening Experience</p>
            <p className="mt-1 font-display text-lg font-semibold text-zinc-100">
              Cinema Lightbox Player
            </p>
          </div>
          <div>
            <p className="text-xs text-zinc-500">Site Publishing</p>
            <p className="mt-1 font-display text-lg font-semibold text-zinc-100">
              Google Sites Embed Ready
            </p>
          </div>
        </div>
      </section>

      <MarqueeRibbon />
      <StudioSections driveFolderUrl={DEFAULT_DRIVE_FOLDER_URL} />
    </main>
  );
};
