import { Link } from 'react-router-dom';
import { ShieldCheck, X } from 'lucide-react';
import { useExperience } from '../context/ExperienceContext';

export default function AdminLookPreviewBar() {
  const { adminPreview, setAdminLookPreview } = useExperience();
  if (!adminPreview) return null;

  return (
    <aside
      aria-label="Admin preview notice"
      className="fixed inset-x-0 bottom-4 z-50 mx-auto flex w-[94%] max-w-2xl flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-xl border border-nhubx-glow-primary/35 bg-[#111113]/95 px-4 py-2.5 text-xs text-gray-200 shadow-2xl backdrop-blur-xl sm:text-sm"
    >
      <p className="flex min-w-0 items-center gap-2">
        <ShieldCheck size={16} aria-hidden="true" className="shrink-0 text-nhubx-glow-primary" />
        <span><strong className="font-semibold text-white">Admin preview</strong> · full new look, visible only to you.</span>
      </p>
      <div className="flex items-center gap-2">
        <Link to="/admin?tab=content" className="inline-flex min-h-8 items-center rounded-lg border border-white/15 px-3 font-semibold text-gray-200 hover:bg-white/5">
          Admin panel
        </Link>
        <button
          type="button"
          onClick={() => setAdminLookPreview(false)}
          className="inline-flex min-h-8 items-center gap-1.5 rounded-lg bg-nhubx-glow-primary px-3 font-bold text-black hover:bg-nhubx-glow-primary/85 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nhubx-glow-primary"
        >
          Exit preview <X size={14} aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}
