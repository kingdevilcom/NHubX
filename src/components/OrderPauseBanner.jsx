import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useExperience } from '../context/ExperienceContext';
import { formatColomboDate } from '../siteStatus';

export default function OrderPauseBanner() {
  const { orders, look, isLive } = useExperience();
  if (orders.open) return null;
  const reopen = formatColomboDate(orders.reopenOn, { short: true });
  const nextDrop = look.nextDrop;

  return (
    <aside
      aria-label="Order pause announcement"
      className={`pause-banner pointer-events-auto flex w-[96%] max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-0.5 rounded-xl border border-white/[0.08] bg-black/70 px-3 py-1 text-[11px] leading-snug text-gray-300 backdrop-blur-2xl sm:w-[94%] sm:px-4 sm:py-1.5 sm:text-xs md:w-[92%]${isLive('chrome') ? ' look-next' : ''}`}
    >
      <p className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
        <span aria-hidden="true" className="relative flex h-2 w-2 shrink-0">
          <span className="absolute inline-flex h-full w-full rounded-full bg-nhubx-glow-primary/60 motion-safe:animate-ping" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-nhubx-glow-primary" />
        </span>
        <span className="sm:hidden">Orders paused until {reopen}</span>
        <span className="hidden sm:inline"><strong className="font-semibold text-white">New orders paused</strong> until {reopen}</span>
        {!look.finale && (
          <span className="hidden text-gray-400 lg:inline">
            · New look roll-out {look.level} of {look.total} live{nextDrop ? ` · next drop ${formatColomboDate(nextDrop.liveFrom, { short: true })}` : ''}
          </span>
        )}
      </p>
      <Link to="/projects" className="inline-flex min-h-8 items-center gap-1 font-semibold text-nhubx-glow-primary hover:underline">
        <span className="hidden sm:inline">Browse&nbsp;</span>projects
        <ArrowRight size={13} aria-hidden="true" />
      </Link>
    </aside>
  );
}
