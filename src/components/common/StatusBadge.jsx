import { STATUS_COLORS } from '../../utils/constants';

export default function StatusBadge({ status }) {
  return <span className={`badge ${STATUS_COLORS[status] || 'badge-neutral'}`}>{status}</span>;
}
