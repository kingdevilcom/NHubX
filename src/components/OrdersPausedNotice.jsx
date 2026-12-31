import { PauseCircle } from 'lucide-react';
import { useExperience } from '../context/ExperienceContext';
import { formatColomboDate } from '../siteStatus';

export default function OrdersPausedNotice({ className = '' }) {
  const { orders } = useExperience();
  if (orders.open) return null;
  return (
    <div role="note" className={`pause-notice flex flex-col gap-2 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5 text-left sm:flex-row sm:items-start sm:gap-4 ${className}`}>
      <span aria-hidden="true" className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-nhubx-glow-primary sm:flex">
        <PauseCircle size={18} />
      </span>
      <div>
        <p className="text-sm font-semibold text-white">New orders are paused</p>
        <p className="mt-1 text-sm leading-relaxed text-gray-400">
          We’re not taking new projects until {formatColomboDate(orders.reopenOn)}. You can still browse our projects, pricing and reviews in the meantime.
        </p>
      </div>
    </div>
  );
}
