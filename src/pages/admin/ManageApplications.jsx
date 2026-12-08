import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import { listAllApplications } from '../../services/applicationService';
import { listAllInternships } from '../../services/internshipService';
import { listAllUsers } from '../../services/userService';
import { formatDate } from '../../utils/dateUtils';
import { APPLICATION_STATUSES } from '../../utils/constants';

export default function ManageApplications() {
  const [rows, setRows] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    (async () => {
      const [applications, internships, users] = await Promise.all([
        listAllApplications(), listAllInternships(), listAllUsers(),
      ]);
      const merged = applications.map((a) => ({
        ...a,
        internship: internships.find((i) => i.id === a.internshipId),
        student: users.find((u) => u.id === a.studentId),
      })).sort((a, b) => new Date(b.appliedAt?.toDate ? b.appliedAt.toDate() : b.appliedAt) - new Date(a.appliedAt?.toDate ? a.appliedAt.toDate() : a.appliedAt));
      setRows(merged);
    })();
  }, []);

  if (!rows) return <Loader fullPage label="Loading applications…" />;

  const visible = rows.filter((r) => {
    if (statusFilter && r.status !== statusFilter) return false;
    const haystack = `${r.student?.fullName || ''} ${r.internship?.title || ''} ${r.internship?.companyName || ''}`.toLowerCase();
    if (search && !haystack.includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div>
      <h1 className="mb-0">All Applications</h1>
      <p style={{ marginBottom: 20 }}>Monitor every application submitted across the platform.</p>

      <div className="flex gap-sm" style={{ marginBottom: 20, flexWrap: 'wrap' }}>
        <div className="input-group" style={{ flex: 1, minWidth: 220 }}>
          <input className="input" placeholder="Search by student, internship or company…" value={search} onChange={(e) => setSearch(e.target.value)} />
          <span className="input-group-btn" style={{ pointerEvents: 'none' }}><Search size={16} /></span>
        </div>
        <select className="select" style={{ width: 200 }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All Statuses</option>
          {APPLICATION_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {visible.length === 0 ? (
        <EmptyState icon={Search} title="No applications match" message="Try a different search or filter." />
      ) : (
        <div className="card" style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 760 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                {['Student', 'Internship', 'Company', 'Applied On', 'Status'].map((h) => (
                  <th key={h} className="text-sm text-soft" style={{ textAlign: 'left', padding: '14px 18px', fontWeight: 700 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map((r) => (
                <tr key={r.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <td style={{ padding: '14px 18px', fontWeight: 600 }}>{r.student?.fullName || 'Unknown'}</td>
                  <td className="text-sm" style={{ padding: '14px 18px' }}>{r.internship?.title || '—'}</td>
                  <td className="text-sm" style={{ padding: '14px 18px' }}>{r.internship?.companyName || '—'}</td>
                  <td className="text-sm" style={{ padding: '14px 18px' }}>{formatDate(r.appliedAt)}</td>
                  <td style={{ padding: '14px 18px' }}><StatusBadge status={r.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
