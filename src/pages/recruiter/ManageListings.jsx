import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, PlusCircle, Pencil, Trash2, Users } from 'lucide-react';
import VerificationBadge from '../../components/common/VerificationBadge';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { listInternshipsByRecruiter, deleteInternship } from '../../services/internshipService';
import { formatDate, formatStipend } from '../../utils/dateUtils';

export default function ManageListings() {
  const { user } = useAuth();
  const toast = useToast();
  const [listings, setListings] = useState(null);
  const [toDelete, setToDelete] = useState(null);

  const load = () => listInternshipsByRecruiter(user.id).then(setListings);
  useEffect(() => { load(); }, [user.id]);

  if (!listings) return <Loader fullPage label="Loading your listings…" />;

  const handleDelete = async () => {
    await deleteInternship(toDelete.id);
    toast.success('Listing deleted.');
    setToDelete(null);
    load();
  };

  return (
    <div>
      <div className="flex-between" style={{ marginBottom: 22, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="mb-0">My Listings</h1>
          <p>Manage every internship you&apos;ve posted.</p>
        </div>
        <Link to="/recruiter/listings/new" className="btn btn-primary">
          <PlusCircle size={16} /> Post Internship
        </Link>
      </div>

      {listings.length === 0 ? (
        <EmptyState icon={Building2} title="No listings yet" message="Post your first internship to get started." action={<Link to="/recruiter/listings/new" className="btn btn-primary btn-sm">Post Internship</Link>} />
      ) : (
        <div className="card" style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 760 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                {['Title', 'Stipend', 'Deadline', 'Status', ''].map((h) => (
                  <th key={h} className="text-sm text-soft" style={{ textAlign: 'left', padding: '14px 18px', fontWeight: 700 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {listings.map((l) => (
                <tr key={l.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <td style={{ padding: '14px 18px', fontWeight: 600 }}>{l.title}</td>
                  <td className="text-sm" style={{ padding: '14px 18px' }}>{formatStipend(l.stipend)}</td>
                  <td className="text-sm" style={{ padding: '14px 18px' }}>{formatDate(l.deadline)}</td>
                  <td style={{ padding: '14px 18px' }}>
                    <VerificationBadge status={l.verificationStatus} />
                    {l.verificationStatus === 'rejected' && l.reviewNote && (
                      <p className="text-sm" style={{ margin: '6px 0 0', color: 'var(--color-danger)', maxWidth: 220 }}>{l.reviewNote}</p>
                    )}
                  </td>
                  <td style={{ padding: '14px 18px' }}>
                    <div className="flex gap-sm">
                      <Link to={`/recruiter/applications?listing=${l.id}`} className="btn btn-ghost btn-icon" title="View applications"><Users size={16} /></Link>
                      <Link to={`/recruiter/listings/${l.id}/edit`} className="btn btn-ghost btn-icon" title="Edit"><Pencil size={16} /></Link>
                      <button type="button" className="btn btn-ghost btn-icon" title="Delete" onClick={() => setToDelete(l)}><Trash2 size={16} color="var(--color-danger)" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {toDelete && (
        <ConfirmDialog
          title="Delete this listing?"
          message={`"${toDelete.title}" will be permanently removed, including its link from any saved lists.`}
          confirmLabel="Delete"
          danger
          onConfirm={handleDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </div>
  );
}
