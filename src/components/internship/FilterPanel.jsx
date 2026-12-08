import { Search, X, SlidersHorizontal } from 'lucide-react';
import { DOMAINS, WORK_MODES, DURATIONS } from '../../data/sampleData';

const SORTS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'deadline', label: 'Deadline (soonest)' },
  { value: 'stipend-high', label: 'Stipend (high to low)' },
  { value: 'stipend-low', label: 'Stipend (low to high)' },
];

const DEFAULTS = {
  search: '', domain: '', location: '', workMode: '', duration: '', minStipend: '', sortBy: 'newest',
};

export default function FilterPanel({ filters, onChange, resultsCount }) {
  const update = (patch) => onChange({ ...filters, ...patch });
  const clearAll = () => onChange(DEFAULTS);

  const activeCount = Object.entries(filters).filter(([k, v]) => k !== 'sortBy' && v).length;

  return (
    <div className="card card-pad" style={{ marginBottom: 26 }}>
      <div className="flex gap-sm" style={{ marginBottom: 16 }}>
        <div className="input-group" style={{ flex: 1 }}>
          <input
            className="input"
            placeholder="Search by internship title or company…"
            value={filters.search}
            onChange={(e) => update({ search: e.target.value })}
          />
          <span className="input-group-btn" style={{ pointerEvents: 'none' }}><Search size={17} /></span>
        </div>
      </div>

      <div className="grid grid-4" style={{ gap: 14, marginBottom: 6 }}>
        <select className="select" value={filters.domain} onChange={(e) => update({ domain: e.target.value })}>
          <option value="">All Domains</option>
          {DOMAINS.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>

        <select className="select" value={filters.workMode} onChange={(e) => update({ workMode: e.target.value })}>
          <option value="">Any Work Mode</option>
          {WORK_MODES.map((w) => <option key={w} value={w}>{w}</option>)}
        </select>

        <select className="select" value={filters.duration} onChange={(e) => update({ duration: e.target.value })}>
          <option value="">Any Duration</option>
          {DURATIONS.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>

        <input
          className="input"
          placeholder="Location"
          value={filters.location}
          onChange={(e) => update({ location: e.target.value })}
        />
      </div>

      <div className="grid grid-4" style={{ gap: 14, marginTop: 14 }}>
        <input
          className="input"
          type="number"
          min="0"
          placeholder="Min. stipend (₹/month)"
          value={filters.minStipend}
          onChange={(e) => update({ minStipend: e.target.value })}
        />
        <select className="select" value={filters.sortBy} onChange={(e) => update({ sortBy: e.target.value })}>
          {SORTS.map((s) => <option key={s.value} value={s.value}>Sort: {s.label}</option>)}
        </select>
        <div className="flex gap-sm" style={{ gridColumn: 'span 2', alignItems: 'center' }}>
          <span className="text-sm text-soft flex gap-sm" style={{ alignItems: 'center' }}>
            <SlidersHorizontal size={14} /> {resultsCount} result{resultsCount === 1 ? '' : 's'}
            {activeCount > 0 && ` · ${activeCount} filter${activeCount === 1 ? '' : 's'} applied`}
          </span>
          {activeCount > 0 && (
            <button type="button" onClick={clearAll} className="btn btn-ghost btn-sm" style={{ marginLeft: 'auto' }}>
              <X size={14} /> Clear filters
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export { DEFAULTS as DEFAULT_FILTERS };
