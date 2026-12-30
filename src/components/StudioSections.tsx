import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Check, Copy, Mail, Send } from 'lucide-react';
import { CRAFT_PILLARS, PROCESS_STEPS } from '../lib/studioData';
import { DEFAULT_DRIVE_FOLDER_URL } from '../lib/drive';
import { ResilientImage } from './ResilientImage';

interface StudioSectionsProps {
  driveFolderUrl?: string;
}

const PROJECT_FORMATS = [
  'Commercial Spot',
  'Brand Film',
  'Music Video',
  'Concept Trailer',
  'Social Reels',
] as const;

export const StudioSections: React.FC<StudioSectionsProps> = ({
  driveFolderUrl = DEFAULT_DRIVE_FOLDER_URL,
}) => {
  const [selectedFormat, setSelectedFormat] = useState<string>(PROJECT_FORMATS[0]);
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [timeline, setTimeline] = useState('2–4 Weeks');
  const [brief, setBrief] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const contactEmail = 'virajnarasinghe@gmail.com';

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contactEmail);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      setCopiedEmail(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !clientEmail.trim() || !brief.trim()) {
      setFormError('Please enter your name, email address, and a short project brief.');
      return;
    }
    setFormError(null);
    setSubmitted(true);
  };

  const mailtoHref = `mailto:${contactEmail}?subject=${encodeURIComponent(
    `AI Video Inquiry: ${selectedFormat} — ${clientName || 'New Client'}`
  )}&body=${encodeURIComponent(
    `Name: ${clientName}\nEmail: ${clientEmail}\nFormat: ${selectedFormat}\nTimeline: ${timeline}\n\nBrief:\n${brief}`
  )}`;

  return (
    <>
      {/* Capabilities Section */}
      <section
        id="capabilities"
        className="mx-auto max-w-[1360px] px-6 py-24 lg:px-10 lg:py-32"
      >
        <div className="flex flex-col justify-between gap-6 border-b border-zinc-900 pb-10 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#F2B705]">Capabilities</p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-zinc-100 sm:text-4xl lg:text-5xl">
              Cinema craft meets generative speed.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-zinc-400">
            End-to-end AI film direction engineered for brands, agencies, and
            artists who want theatrical visual impact without six-figure location
            overheads.
          </p>
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-3">
          {CRAFT_PILLARS.map((pillar, idx) => (
            <motion.article
              key={pillar.index}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.45,
                delay: idx * 0.08,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="group flex flex-col"
            >
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-zinc-900 bg-[#0E0E11]">
                <ResilientImage
                  src={pillar.image}
                  alt={pillar.imageAlt}
                  titleForFallback={pillar.title}
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              </div>

              <div className="mt-6 flex flex-1 flex-col">
                <div className="flex items-baseline gap-2.5">
                  <span className="font-mono text-sm font-medium text-[#F2B705] tabular-nums">
                    {pillar.index}
                  </span>
                  <h3 className="font-display text-xl font-semibold tracking-tight text-zinc-100">
                    {pillar.title}
                  </h3>
                </div>
                <p className="mt-1 text-xs text-zinc-500">{pillar.subtitle}</p>
                <p className="mt-4 flex-1 text-sm leading-relaxed text-zinc-400">
                  {pillar.description}
                </p>
                <p className="mt-5 border-t border-zinc-900 pt-4 text-xs text-zinc-400">
                  {pillar.deliverables}
                </p>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      {/* Production Process Section */}
      <section
        id="process"
        className="border-y border-zinc-900 bg-[#09090B]"
      >
        <div className="mx-auto max-w-[1360px] px-6 py-24 lg:px-10 lg:py-28">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#F2B705]">Production Workflow</p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-zinc-100 sm:text-4xl">
              From treatment to 4K master in twelve days.
            </h2>
          </div>

          <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {PROCESS_STEPS.map((item, idx) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: 0.4,
                  delay: idx * 0.06,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="flex flex-col border-t border-zinc-800 pt-6"
              >
                <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                  <span className="text-[#F2B705]">{item.step}</span>
                  <span className="text-zinc-500">{item.turnaround}</span>
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold text-zinc-100">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">
                  {item.detail}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact & Booking Section */}
      <section
        id="contact"
        className="mx-auto max-w-[1360px] px-6 py-24 lg:px-10 lg:py-32"
      >
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <p className="text-sm font-medium text-[#F2B705]">Commission a Film</p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-zinc-100 sm:text-4xl lg:text-5xl">
              Let&rsquo;s direct your next campaign.
            </h2>
            <p className="mt-5 max-w-md text-base leading-relaxed text-zinc-400">
              Share your creative goal, target launch window, and visual mood.
              You&rsquo;ll receive a tailored treatment outline and production
              quote within 24 hours.
            </p>

            <div className="mt-10 space-y-5 border-t border-zinc-900 pt-8">
              <div>
                <p className="text-xs text-zinc-500">Direct Studio Desk</p>
                <div className="mt-1.5 flex flex-wrap items-center gap-3">
                  <a
                    href={`mailto:${contactEmail}`}
                    className="font-display text-lg font-medium text-zinc-100 transition-colors hover:text-[#F2B705]"
                  >
                    {contactEmail}
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-zinc-700 hover:text-white"
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#F2B705]" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div>
                <p className="text-xs text-zinc-500">Deliverables & Availability</p>
                <p className="mt-1 text-sm text-zinc-300">
                  Worldwide remote production · 16:9 Cinema & 9:16 Social Masters · Commercial Rights Included
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-800/80 bg-[#0B0B0E] p-6 sm:p-8 lg:col-span-7">
            {submitted ? (
              <div className="py-8 text-center sm:py-12">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F2B705]/15 text-[#F2B705]">
                  <Check className="h-6 w-6" />
                </div>
                <h3 className="mt-5 font-display text-2xl font-semibold text-zinc-100">
                  Brief Prepared for Viraj
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-zinc-400">
                  Your {selectedFormat.toLowerCase()} inquiry is ready. Launch your
                  email client below to send it directly, or edit the brief.
                </p>
                <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                  <a
                    href={mailtoHref}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#F2B705] px-5 py-3 text-sm font-semibold text-[#050505] transition-colors hover:bg-[#f6c431]"
                  >
                    <Mail className="h-4 w-4" />
                    Send via Email App
                  </a>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 px-5 py-3 text-sm font-medium text-zinc-200 transition-colors hover:border-zinc-700 hover:bg-zinc-900"
                  >
                    Edit Brief
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                <div>
                  <label className="block text-xs font-medium text-zinc-400">
                    Project Format
                  </label>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {PROJECT_FORMATS.map((fmt) => (
                      <button
                        key={fmt}
                        type="button"
                        onClick={() => setSelectedFormat(fmt)}
                        className={`rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                          selectedFormat === fmt
                            ? 'bg-[#F2B705] text-[#050505]'
                            : 'border border-zinc-800 bg-[#121216] text-zinc-300 hover:border-zinc-700 hover:text-white'
                        }`}
                      >
                        {fmt}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="client-name"
                      className="block text-xs font-medium text-zinc-400"
                    >
                      Your Name
                    </label>
                    <input
                      id="client-name"
                      type="text"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="Alex Mercer"
                      className="mt-2 w-full rounded-lg border border-zinc-800 bg-[#050505] px-4 py-3 text-sm text-zinc-100 placeholder-zinc-600 transition-colors focus:border-[#F2B705] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="client-email"
                      className="block text-xs font-medium text-zinc-400"
                    >
                      Work Email
                    </label>
                    <input
                      id="client-email"
                      type="email"
                      value={clientEmail}
                      onChange={(e) => setClientEmail(e.target.value)}
                      placeholder="alex@studio.com"
                      className="mt-2 w-full rounded-lg border border-zinc-800 bg-[#050505] px-4 py-3 text-sm text-zinc-100 placeholder-zinc-600 transition-colors focus:border-[#F2B705] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="project-timeline"
                    className="block text-xs font-medium text-zinc-400"
                  >
                    Target Delivery Window
                  </label>
                  <select
                    id="project-timeline"
                    value={timeline}
                    onChange={(e) => setTimeline(e.target.value)}
                    className="mt-2 w-full rounded-lg border border-zinc-800 bg-[#050505] px-4 py-3 text-sm text-zinc-100 transition-colors focus:border-[#F2B705] focus:outline-none"
                  >
                    <option value="Under 2 Weeks (Rush)">Under 2 Weeks (Rush)</option>
                    <option value="2–4 Weeks">2–4 Weeks</option>
                    <option value="1–2 Months">1–2 Months</option>
                    <option value="Flexible / Exploring">Flexible / Exploring</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="project-brief"
                    className="block text-xs font-medium text-zinc-400"
                  >
                    Creative Brief
                  </label>
                  <textarea
                    id="project-brief"
                    rows={4}
                    value={brief}
                    onChange={(e) => setBrief(e.target.value)}
                    placeholder="Tell me about the concept, visual tone, duration, and where the video will launch..."
                    className="mt-2 w-full resize-none rounded-lg border border-zinc-800 bg-[#050505] px-4 py-3 text-sm text-zinc-100 placeholder-zinc-600 transition-colors focus:border-[#F2B705] focus:outline-none"
                  />
                </div>

                {formError && (
                  <p className="text-xs font-medium text-amber-400" role="alert">
                    {formError}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                  <p className="text-xs text-zinc-500">
                    Direct response within 24 hours.
                  </p>
                  <button
                    type="submit"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#F2B705] px-6 py-2.5 text-sm font-semibold text-[#050505] transition-all duration-150 hover:bg-[#f6c431] active:scale-[0.98]"
                  >
                    <Send className="h-4 w-4" />
                    Prepare Project Brief
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-zinc-900 bg-[#050505]">
        <div className="mx-auto flex max-w-[1360px] flex-col items-start justify-between gap-4 px-6 py-8 text-xs text-zinc-500 sm:flex-row sm:items-center lg:px-10">
          <p>© {new Date().getFullYear()} Viraj Narasinghe · AI Cinema & Generative Direction</p>
          <div className="flex flex-wrap items-center gap-6">
            <a href="#capabilities" className="transition-colors hover:text-zinc-200">
              Capabilities
            </a>
            <a href="#process" className="transition-colors hover:text-zinc-200">
              Process
            </a>
            <a href="#contact" className="transition-colors hover:text-zinc-200">
              Contact
            </a>
            <a
              href={driveFolderUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 transition-colors hover:text-[#F2B705]"
            >
              Google Drive Archive
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </footer>
    </>
  );
};
