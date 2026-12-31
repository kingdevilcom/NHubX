import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ExternalLink, X } from 'lucide-react';
import { useAdminLookPreview } from '../adminPreview';
import { useExperience } from '../context/ExperienceContext';
import { saveExperienceSettings } from '../firebase';
import { formatColomboDate, lookDrops, normalizeExperienceSettings, resolveExperience } from '../siteStatus';

const lookModes = [
  ['auto', 'Automatic — one drop a month'],
  ['legacy', 'Hold — keep the current look'],
  ['final', 'Publish — full new look now'],
  ...lookDrops.map((drop) => [`drop-${drop.id}`, `Pin drop ${drop.id} — ${drop.label}`]),
];

export default function AdminExperienceSettings({ fieldClass }) {
  const { settings } = useExperience();
  const [lookPreview, setLookPreview] = useAdminLookPreview();
  const navigate = useNavigate();
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const value = draft ?? settings;
  const effective = resolveExperience(new Date(), value);
  const update = (field, next) => { setDraft({ ...value, [field]: next }); setNotice(''); };

  const publish = async (event) => {
    event.preventDefault();
    setSaving(true);
    setNotice('');
    try {
      await saveExperienceSettings(normalizeExperienceSettings(value));
      setDraft(null);
      setNotice('Experience settings published.');
    } catch (error) {
      setNotice('Unable to publish experience settings. ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={publish} className="glass rounded-2xl border border-white/10 p-6 space-y-5">
      <div>
        <h3 className="text-xl font-bold">Orders and new look</h3>
        <p className="mt-1 text-sm text-gray-300">Control the order pause and the monthly new-look drops. Dates use Sri Lanka time.</p>
      </div>

      <fieldset className="space-y-3">
        <legend className="text-sm font-semibold">New orders</legend>
        <label className="block">
          <span className="mb-2 block text-sm text-gray-300">Order intake</span>
          <select value={value.orderMode} onChange={(event) => update('orderMode', event.target.value)} disabled={saving} className={fieldClass + ' [&>option]:bg-nhubx-bg-secondary'}>
            <option value="auto">Automatic — paused until the reopen date</option>
            <option value="open">Open — accept new orders now</option>
            <option value="paused">Paused — keep orders closed</option>
          </select>
        </label>
        <label className="block">
          <span className="mb-2 block text-sm text-gray-300">Reopen date</span>
          <input type="date" value={value.reopenOn} onChange={(event) => update('reopenOn', event.target.value)} disabled={saving || value.orderMode !== 'auto'} className={fieldClass + ' [color-scheme:dark]'} />
        </label>
        <p className="text-sm text-gray-300">
          {effective.orders.open
            ? 'New orders are open right now.'
            : `New orders are paused until ${formatColomboDate(effective.orders.reopenOn)} (${effective.orders.daysLeft} ${effective.orders.daysLeft === 1 ? 'day' : 'days'} left).`}
        </p>
      </fieldset>

      <fieldset className="space-y-3 border-t border-white/10 pt-5">
        <legend className="text-sm font-semibold">New look roll-out</legend>
        <label className="block">
          <span className="mb-2 block text-sm text-gray-300">Look schedule</span>
          <select value={value.lookMode} onChange={(event) => update('lookMode', event.target.value)} disabled={saving} className={fieldClass + ' [&>option]:bg-nhubx-bg-secondary'}>
            {lookModes.map(([mode, label]) => <option key={mode} value={mode}>{label}</option>)}
          </select>
        </label>
        <ul className="space-y-1 text-sm text-gray-300">
          {lookDrops.map((drop) => (
            <li key={drop.id} className="flex flex-wrap justify-between gap-x-3">
              <span>Drop {drop.id} · {drop.label}</span>
              <span className="text-gray-500">{formatColomboDate(drop.liveFrom, { short: true })}</span>
            </li>
          ))}
        </ul>
        <p className="text-sm text-gray-300">
          {effective.look.finale
            ? 'The full new look is live.'
            : `Drop ${Math.min(effective.look.level + 1, lookDrops.length)} is next${effective.look.nextDrop ? ` on ${formatColomboDate(effective.look.nextDrop.liveFrom)}` : ''}. ${effective.look.level} of ${effective.look.total} drops are live.`}
        </p>
      </fieldset>

      <div className="space-y-3 border-t border-white/10 pt-5">
        <h4 className="text-sm font-semibold">Admin preview</h4>
        <p className="text-sm text-gray-300">
          Open the full new website privately. Only your signed-in admin account sees this look; visitors keep the published schedule.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => { setLookPreview(true); navigate('/'); }}
            className="inline-flex items-center gap-2 rounded-xl border border-nhubx-glow-primary/40 bg-nhubx-glow-primary/10 px-4 py-2.5 text-sm font-semibold text-nhubx-glow-primary hover:bg-nhubx-glow-primary/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-nhubx-glow-primary"
          >
            <ExternalLink size={16} aria-hidden="true" /> View full new website
          </button>
          {lookPreview && (
            <button type="button" onClick={() => setLookPreview(false)} className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-2.5 text-sm font-semibold text-gray-200 hover:bg-white/5">
              <X size={16} aria-hidden="true" /> Stop preview
            </button>
          )}
        </div>
        <p className="text-sm text-gray-300">
          {lookPreview
            ? 'Preview is on for your account only. Visitors still see the published look.'
            : 'Preview is off. You and visitors see the published look.'}
        </p>
      </div>

      <button type="submit" disabled={saving || !draft} className="rounded-xl bg-nhubx-glow-primary hover:bg-nhubx-glow-primary/80 disabled:opacity-50 px-5 py-3 font-bold">
        {saving ? 'Publishing…' : 'Publish experience settings'}
      </button>
      <p role="status" className="text-sm text-gray-300">{notice}</p>
    </form>
  );
}
