import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import ListingForm from '../../components/internship/ListingForm';
import Loader from '../../components/common/Loader';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getInternshipById, updateInternship } from '../../services/internshipService';

export default function EditListing() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [listing, setListing] = useState(null);
  const [forbidden, setForbidden] = useState(false);

  useEffect(() => {
    getInternshipById(id).then((data) => {
      if (!data || data.recruiterId !== user.id) { setForbidden(true); return; }
      setListing(data);
    });
  }, [id, user.id]);

  if (forbidden) {
    return (
      <div className="text-center">
        <h2>Listing not found</h2>
        <p>This listing doesn&apos;t exist or doesn&apos;t belong to your account.</p>
        <Link to="/recruiter/listings" className="btn btn-outline">Back to My Listings</Link>
      </div>
    );
  }
  if (!listing) return <Loader fullPage />;

  const handleSubmit = async (data) => {
    try {
      // Verification status is intentionally untouched here — only an
      // administrator can change it (see firestore.rules).
      await updateInternship(id, data);
      toast.success('Listing updated.');
      navigate('/recruiter/listings');
    } catch (err) {
      toast.error(err.message || 'Could not update the listing.');
    }
  };

  return (
    <div style={{ maxWidth: 760 }}>
      <h1 className="mb-0">Edit Internship</h1>
      <p style={{ marginBottom: 24 }}>Updating an already-verified listing keeps its current verification status.</p>
      <ListingForm initial={listing} onSubmit={handleSubmit} submitLabel="Save Changes" />
    </div>
  );
}
