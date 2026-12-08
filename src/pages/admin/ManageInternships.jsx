import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Trash2, CheckCircle2, XCircle, ExternalLink } from 'lucide-react';
import VerificationBadge from '../../components/common/VerificationBadge';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { useToast } from '../../context/ToastContext';
import { listAllInternships, setVerificationStatus, deleteInternship } from '../../services/internshipService';
import { createNotification } from '../../services/notificationService';
import { formatDate } from '../../utils/dateUtils';
import { VERIFICATION_STATUSES } from '../../utils/constants';

export default function ManageInternships() {
  const toast = useToast();
  const [listings, setListings] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [reviewTarget, setReviewTarget] = useState(null);
  const [reviewNote, setReviewNote] = useState('');
  const [toDelete, setToDelete] = useState(null);

  const load = () => listAllInternships().then(setListings);
  useEffect(() => { load(); }, []);

  if (!listings) return <Loader fullPage label="Loading listings…" />;

  const visible = listings.filter((l) => {
    if (statusFilter && l.verificationStatus !== statusFilter) return false;
    if (search && !`${l.title} ${l.companyName}`.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const decide = async (status) => {
    await setVerificationStatus(reviewTarget.id, status, reviewNote.trim());
    await createNotification({
      userId: reviewTarget.recruiterId,
      type: 'status_update',
      message: `Your listing "${reviewTarget.title}" was ${status === VERIFICATION_STATUSES.VERIFIED ? 'verified' : 'rejected'}.`,
      internshipId: reviewTarget.id,
    });
    toast.success(`Listing ${status === VERIFICATION_STATUSES.VERIFIED ? 'verified' : 'rejected'}.`);
    setReviewTarget(null);
    setReviewNote('');
    load();
  };

  const handleDelete = async () => {
    await deleteInternship(toDelete.id);
    toast.success('Listing removed.');
    setToDelete(null);
    load();
  };

  return (
    <div>
      <h1 className="mb-0">Internship Listings</h1>
      <p style={{ marginBottom: 20 }}>Review, verify and moderate every listing on the platform.</p>

      <div className="flex gap-sm" style={{ marginBottom: 20, flexWrap: 'wrap' }}>
        <div className="input-group" style={{ flex: 1, minWidth: 220 }}>
          <input className="input" placeholder="Search by title or company…" value={search} onChange={(e) => setSearch(e.target.value)} />
          <span className="input-group-btn" style={{ pointerEvents: 'none' }}><Search size={16} /></span>
        </div>
        <select className="select" style={{ width: 200 }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All Statuses</option>
          <option value="pending">Pending Verification</option>
          <option value="verified">Verified</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {visible.length === 0 ? (
        <EmptyState icon={Search} title="No listings match" message="Try a different search or filter." />
      ) : (
        <div className="card" style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 820 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                {['Title', 'Company', 'Deadline', 'Status', ''].map((h) => (
                  <th key={h} className="text-sm text-soft" style={{ textAlign: 'left', padding: '14px 18px', fontWeight: 700 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map((l) => (
                <tr key={l.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <td style={{ padding: '14px 18px' }}>
                    <Link to={`/internships/${l.id}`} className="flex gap-sm" style={{ fontWeight: 600, alignItems: 'center', width: 'fit-content' }}>
                      {l.title} <ExternalLink size={12} />
                    </Link>
                  </td>
                  <td className="text-sm" style={{ padding: '14px 18px' }}>{l.companyName}</td>
                  <td className="text-sm" style={{ padding: '14px 18px' }}>{formatDate(l.deadline)}</td>
                  <td style={{ padding: '14px 18px' }}><VerificationBadge status={l.verificationStatus} /></td>
                  <td style={{ padding: '14px 18px' }}>
                    <div className="flex gap-sm">
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => { setReviewTarget(l); setReviewNote(l.reviewNote || ''); }}>Review</button>
                      <button type="button" className="btn btn-ghost btn-icon" title="Delete" onClick={() => setToDelete(l)}><Trash2 size={16} color="var(--color-danger)" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {reviewTarget && (
        <Modal title={`Review: ${reviewTarget.title}`} onClose={() => setReviewTarget(null)} width={520}>
          <p className="text-sm"><strong>Company:</strong> {reviewTarget.companyName}</p>
          <p className="text-sm"><strong>Eligibility:</strong> {reviewTarget.eligibility}</p>
          <p className="text-sm" style={{ marginBottom: 14 }}><strong>Current status:</strong> <VerificationBadge status={reviewTarget.verificationStatus} /></p>
          <label className="label">Internal Review Note</label>
          <textarea className="textarea" value={reviewNote} onChange={(e) => setReviewNote(e.target.value)} placeholder="Notes visible to the recruiter explaining the decision…" />
          <div className="flex gap-sm" style={{ marginTop: 16 }}>
            <button type="button" className="btn btn-primary btn-block" onClick={() => decide(VERIFICATION_STATUSES.VERIFIED)}>
              <CheckCircle2 size={16} /> Approve & Verify
            </button>
            <button type="button" className="btn btn-danger btn-block" onClick={() => decide(VERIFICATION_STATUSES.REJECTED)}>
              <XCircle size={16} /> Reject
            </button>
          </div>
        </Modal>
      )}

      {toDelete && (
        <ConfirmDialog
          title="Remove this listing?"
          message={`"${toDelete.title}" will be permanently removed from the platform.`}
          confirmLabel="Remove"
          danger
          onConfirm={handleDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </div>
  );
}
