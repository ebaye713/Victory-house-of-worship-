import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Clock, ExternalLink, MapPin, Phone, User } from 'lucide-react';
import {
  branchesData,
  buildBranchDirectionsUrl,
  isVerifiedBranchAddress,
  type ChurchBranch,
} from '../../data/branches';
import { SectionTopRule, SplitText } from '../motion/KineticText';
import { EDITORIAL_EASE, Reveal } from '../motion/MotionPrimitives';
import { BranchModal } from '../branches/BranchModal';

export function BranchesSection() {
  const [showBranches, setShowBranches] = useState(false);
  const [activeBranch, setActiveBranch] = useState<ChurchBranch | null>(null);

  return (
    <section
      id="branches"
      className="relative overflow-hidden bg-[#0A101D] px-5 py-14 text-[#F7F5F0] md:px-10 md:py-20"
    >
      <SectionTopRule tone="dark" className="absolute left-0 right-0 top-0" />

      <div className="mx-auto max-w-[1200px]">
        <Reveal>
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C9A45C]">
                One Family · Locations
              </p>
              <h2 className="mt-2 font-serif text-4xl font-medium md:text-5xl">
                <SplitText text="Our Branches" />
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#A8B0C2]">
                Main Church in Ikom and {branchesData.length - 1} fellowship{' '}
                {branchesData.length - 1 === 1 ? 'location' : 'locations'}. Click below
                to view addresses, service times, and directions.
              </p>
            </div>

            <button
              type="button"
              aria-expanded={showBranches}
              onClick={() => setShowBranches((prev) => !prev)}
              className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-full border border-[#C9A45C]/50 bg-[#0D1424] px-6 py-3 text-sm font-semibold text-[#E2C685] transition-colors hover:bg-[#C9A45C] hover:text-[#070B14]"
            >
              <span>{showBranches ? 'Hide Branches' : 'View Our Branches'}</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-300 ${
                  showBranches ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>
          </div>
        </Reveal>

        <AnimatePresence initial={false}>
          {showBranches && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.38, ease: EDITORIAL_EASE }}
              className="overflow-hidden"
            >
              <div className="mt-10 grid gap-5 md:grid-cols-3">
                {branchesData.map((branch) => {
                  const digits = branch.phone.replace(/[^\d+]/g, '');
                  const mapUrl = buildBranchDirectionsUrl(
                    isVerifiedBranchAddress(branch.address)
                      ? branch.address
                      : 'Ikom, Cross River State, Nigeria',
                  );

                  return (
                    <article
                      key={branch.id}
                      className={`flex h-full flex-col rounded-3xl border bg-[#0D1424]/88 p-6 ${
                        branch.isMain
                          ? 'border-[#C9A45C]/60'
                          : 'border-[#C9A45C]/20'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C9A45C]">
                          {branch.townCity}
                        </span>
                        {branch.isMain && (
                          <span className="rounded-full bg-[#C9A45C] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#070B14]">
                            Main Church
                          </span>
                        )}
                      </div>

                      <h3 className="mt-2 font-display text-lg font-bold leading-snug text-[#F7F5F0]">
                        {branch.name}
                      </h3>

                      <div className="mt-4 flex-1 space-y-2 text-xs text-[#A8B0C2]">
                        <p className="flex items-start gap-2">
                          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C9A45C]" />
                          <span>{branch.address}</span>
                        </p>
                        <p className="flex items-start gap-2">
                          <User className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C9A45C]" />
                          <span>{branch.pastorInCharge}</span>
                        </p>
                        <p className="flex items-start gap-2">
                          <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C9A45C]" />
                          <span>{branch.serviceTimes}</span>
                        </p>
                        <p className="flex items-start gap-2">
                          <Phone className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C9A45C]" />
                          <a
                            href={`tel:${digits}`}
                            className="tabular-nums underline hover:text-[#E2C685]"
                          >
                            {branch.phone}
                          </a>
                        </p>
                      </div>

                      <div className="mt-5 flex flex-wrap gap-2">
                        <a
                          href={mapUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#C9A45C] px-4 py-1.5 text-xs font-bold text-[#070B14] hover:bg-[#E2C685]"
                        >
                          <span>Directions</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                        <button
                          type="button"
                          onClick={() => setActiveBranch(branch)}
                          className="inline-flex min-h-[40px] items-center rounded-full border border-white/18 px-4 py-1.5 text-xs font-semibold text-white/85 hover:border-[#C9A45C]"
                        >
                          Details
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <BranchModal branch={activeBranch} onClose={() => setActiveBranch(null)} />
    </section>
  );
}
