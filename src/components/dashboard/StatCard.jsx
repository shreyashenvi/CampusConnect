export default function StatCard({ icon: Icon, label, value, tone = 'primary' }) {
  const tones = {
    primary: { bg: 'var(--color-secondary)', fg: 'var(--color-primary-dark)' },
    sage: { bg: '#EEF2EC', fg: 'var(--color-sage-dark)' },
    warning: { bg: 'var(--color-warning-bg)', fg: 'var(--color-warning)' },
    danger: { bg: 'var(--color-danger-bg)', fg: 'var(--color-danger)' },
  };
  const t = tones[tone] || tones.primary;

  return (
    <div className="card card-pad flex gap-md" style={{ alignItems: 'center' }}>
      <div style={{
        width: 46, height: 46, borderRadius: 13, background: t.bg, color: t.fg,
        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
      }}
      >
        <Icon size={21} />
      </div>
      <div>
        <p style={{ margin: 0, fontSize: '1.5rem', fontWeight: 700, fontFamily: 'var(--font-display)', color: 'var(--color-text)' }}>{value}</p>
        <p className="text-sm" style={{ margin: 0 }}>{label}</p>
      </div>
    </div>
  );
}
