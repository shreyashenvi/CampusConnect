import { useState } from 'react';
import { Save } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import FormField from '../../components/common/FormField';
import { updateUserProfile } from '../../services/userService';
import { isValidPhone, isValidUrl, required } from '../../utils/validators';

export default function CompanyProfile() {
  const { user, refreshUser } = useAuth();
  const toast = useToast();

  const [form, setForm] = useState({
    fullName: user.fullName || '',
    phone: user.phone || '',
    companyName: user.companyName || '',
    companyWebsite: user.companyWebsite || '',
    companyDescription: user.companyDescription || '',
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    const next = {};
    if (required(form.fullName)) next.fullName = 'Contact name is required.';
    if (!isValidPhone(form.phone)) next.phone = 'Enter a valid phone number.';
    if (required(form.companyName)) next.companyName = 'Company name is required.';
    if (!isValidUrl(form.companyWebsite)) next.companyWebsite = 'Enter a valid URL (or leave blank).';
    setErrors(next);
    if (Object.keys(next).length) return;

    setSaving(true);
    try {
      await updateUserProfile(user.id, form);
      refreshUser(form);
      toast.success('Company profile updated.');
    } catch (err) {
      toast.error(err.message || 'Could not save your profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ maxWidth: 640 }}>
      <h1 className="mb-0">Company Profile</h1>
      <p style={{ marginBottom: 24 }}>This information helps students recognize and trust your listings.</p>

      <form onSubmit={handleSave} className="card card-pad">
        <FormField label="Contact Person Name" error={errors.fullName} required>
          <input className="input" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
        </FormField>
        <div className="grid grid-2">
          <FormField label="Company Name" error={errors.companyName} required>
            <input className="input" value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} />
          </FormField>
          <FormField label="Phone Number" error={errors.phone} required>
            <input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </FormField>
        </div>
        <FormField label="Company Website" error={errors.companyWebsite} hint="Optional">
          <input className="input" value={form.companyWebsite} onChange={(e) => setForm({ ...form, companyWebsite: e.target.value })} placeholder="https://" />
        </FormField>
        <FormField label="Email">
          <input className="input" value={user.email} disabled style={{ opacity: 0.7 }} />
        </FormField>
        <FormField label="Company Description">
          <textarea className="textarea" value={form.companyDescription} onChange={(e) => setForm({ ...form, companyDescription: e.target.value })} />
        </FormField>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          <Save size={16} /> {saving ? 'Saving…' : 'Save Profile'}
        </button>
      </form>
    </div>
  );
}
