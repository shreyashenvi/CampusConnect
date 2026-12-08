import { BadgeCheck, Clock, XCircle } from 'lucide-react';

export default function VerificationBadge({ status, size = 'md' }) {
  const config = {
    verified: { label: 'Verified', cls: 'badge-verified', Icon: BadgeCheck },
    pending: { label: 'Pending Verification', cls: 'badge-pending', Icon: Clock },
    rejected: { label: 'Rejected', cls: 'badge-rejected', Icon: XCircle },
  }[status] || { label: status, cls: 'badge-neutral', Icon: Clock };

  const { label, cls, Icon } = config;
  return (
    <span className={`badge ${cls}`} title={label}>
      <Icon size={size === 'sm' ? 12 : 13} />
      {label}
    </span>
  );
}
