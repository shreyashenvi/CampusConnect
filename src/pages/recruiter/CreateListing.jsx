import { useNavigate } from 'react-router-dom';
import ListingForm from '../../components/internship/ListingForm';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { createInternship } from '../../services/internshipService';

export default function CreateListing() {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (data) => {
    try {
      await createInternship(user.id, { ...data, companyName: data.companyName || user.companyName });
      toast.success('Listing submitted for verification.');
      navigate('/recruiter/listings');
    } catch (err) {
      toast.error(err.message || 'Could not create the listing.');
    }
  };

  return (
    <div style={{ maxWidth: 760 }}>
      <h1 className="mb-0">Post a New Internship</h1>
      <p style={{ marginBottom: 24 }}>
        New listings are reviewed by an administrator before they receive a verified badge and appear highlighted to students.
      </p>
      <ListingForm initial={{ companyName: user.companyName }} onSubmit={handleSubmit} submitLabel="Submit for Verification" />
    </div>
  );
}
