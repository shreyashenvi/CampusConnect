import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ExternalLink } from 'lucide-react';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import { useToast } from '../../context/ToastContext';
import { listAllReports, resolveReport } from '../../services/reportService';
import { listAllInternships, setVerificationStatus } from '../../services/internshipService';
import { listAllUsers } from '../../services/userService';
import { formatDate } from '../../utils/dateUtils';
import { VERIFICATION_STATUSES } from '../../utils/constants';

export default function ManageReports() {
  const toast = useToast();
  const [rows, setRows] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [target, setTarget] = useState(null);
  const [adminNote, setAdminNote] = useState('');

  const load = async () => {
    const [reports, internships, users] = await Promise.all([listAllReports(), listAllInternships(), listAllUsers()]);
    const merged = reports.map((r) => ({
      ...r,
      internship: internships.find((i) => i.id === r.internshipId),
      reporter: users.find((u) => u.id === r.reporterId),
    })).sort((a, b) => new Date(b.createdAt?.toDate ? b.createdAt.toDate() : b.createdAt) - new Date(a.createdAt?.toDate ? a.createdAt.toDate() : a.createdAt));
    setRows(merged);
  };

  useEffect(() => { load(); }, []);

  if (!rows) return <Loader fullPage label="Loading reports…" />;

  const visible = statusFilter ? rows.filter((r) => r.status === statusFilter) : rows;

  const handleResolve = async () => {
    await resolveReport(target.id, { adminNote: adminNote.trim(), status: 'Resolved' });
    toast.success('Report marked as resolved.');
    setTarget(null);
    setAdminNote('');
    load();
  };

  const handleRemoveListing = async () => {
    if (target.internship) {
      await setVerificationStatus(target.internship.id, VERIFICATION_STATUSES.REJECTED, 'Removed following a user report.');
    }
    await resolveReport(target.id, { adminNote: adminNote.trim() || 'Listing rejected following investigation.', status: 'Resolved' });
    toast.success('Listing rejected and report resolved.');
    setTarget(null);
    setAdminNote('');
    load();
  };

  return (
    <div>
      <h1 className="mb-0">Reports</h1>
      <p style={{ marginBottom: 20 }}>Investigate listings flagged by students and take appropriate action.</p>

      <select className="select" style={{ width: 200, marginBottom: 20 }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
        <option value="">All Statuses</option>
        <option value="Open">Open</option>
        <option value="Resolved">Resolved</option>
      </select>

      {visible.length === 0 ? (
        <EmptyState icon={ShieldAlert} title="No reports" message="Reported listings will appear here for investigation." />
      ) : (
        <div className="flex-col gap-md">
          {visible.map((r) => (
            <div key={r.id} className="card card-pad">
              <div className="flex-between" style={{ flexWrap: 'wrap', gap: 14, alignItems: 'flex-start' }}>
                <div style={{ flex: 1, minWidth: 220 }}>
                  <p style={{ margin: 0, fontWeight: 700 }}>{r.reason}</p>
                  <p className="text-sm text-soft" style={{ margin: '2px 0 8px' }}>
                    {r.internship ? (
                      <Link to={`/internships/${r.internship.id}`} className="flex gap-sm" style={{ alignItems: 'center', width: 'fit-content', color: 'var(--color-primary-dark)', fontWeight: 600 }}>
                        {r.internship.title} <ExternalLink size={12} />
                      </Link>
                    ) : 'Listing removed'}
                  </p>
                  <p className="text-sm" style={{ margin: '0 0 6px' }}>{r.explanation}</p>
                  <p className="text-sm text-soft" style={{ margin: 0 }}>
                    Reported by {r.reporter?.fullName || 'a student'} · {formatDate(r.createdAt)}
                  </p>
                  {r.adminNote && <p className="text-sm" style={{ marginTop: 8, color: 'var(--color-success)' }}><strong>Admin note:</strong> {r.adminNote}</p>}
                </div>
                <div className="flex-col gap-sm" style={{ alignItems: 'flex-end' }}>
                  <span className={`badge ${r.status === 'Resolved' ? 'badge-verified' : 'badge-pending'}`}>{r.status}</span>
                  {r.status === 'Open' && (
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => { setTarget(r); setAdminNote(''); }}>Investigate</button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {target && (
        <Modal title="Investigate Report" onClose={() => setTarget(null)} width={520}>
          <p className="text-sm"><strong>Reason:</strong> {target.reason}</p>
          <p className="text-sm" style={{ marginBottom: 14 }}>{target.explanation}</p>
          <label className="label">Admin Note</label>
          <textarea className="textarea" value={adminNote} onChange={(e) => setAdminNote(e.target.value)} placeholder="Describe the outcome of your investigation…" />
          <div className="flex gap-sm" style={{ marginTop: 16 }}>
            <button type="button" className="btn btn-outline btn-block" onClick={handleResolve}>Mark Resolved</button>
            <button type="button" className="btn btn-danger btn-block" onClick={handleRemoveListing}>Reject Listing & Resolve</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
