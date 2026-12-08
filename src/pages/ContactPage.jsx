import { useState } from 'react';
import { Mail, MapPin, Phone, Send } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import FormField from '../components/common/FormField';
import { required, isValidEmail } from '../utils/validators';

export default function ContactPage() {
  const toast = useToast();
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = {};
    if (required(form.name)) next.name = 'Name is required.';
    if (!isValidEmail(form.email)) next.email = 'Enter a valid email address.';
    if (required(form.message)) next.message = 'Please add a short message.';
    setErrors(next);
    if (Object.keys(next).length) return;

    // Demo mode: no email service is configured, so we don't pretend to send one.
    setSent(true);
    toast.success('Thanks for reaching out — this is a demo form.');
  };

  return (
    <div className="page container" style={{ maxWidth: 920 }}>
      <div className="text-center" style={{ marginBottom: 44 }}>
        <h1>Get in touch</h1>
        <p>Questions about CampusConnect? We&apos;d love to hear from you.</p>
      </div>

      <div className="grid grid-2" style={{ gap: 40, alignItems: 'flex-start' }}>
        <div className="flex-col gap-lg">
          <div className="flex gap-md">
            <Mail size={19} color="var(--color-primary-dark)" />
            <div>
              <p style={{ margin: 0, fontWeight: 700 }}>Email</p>
              <p className="text-sm mb-0">hello@campusconnect.edu</p>
            </div>
          </div>
          <div className="flex gap-md">
            <Phone size={19} color="var(--color-primary-dark)" />
            <div>
              <p style={{ margin: 0, fontWeight: 700 }}>Phone</p>
              <p className="text-sm mb-0">+91 90000 00000</p>
            </div>
          </div>
          <div className="flex gap-md">
            <MapPin size={19} color="var(--color-primary-dark)" />
            <div>
              <p style={{ margin: 0, fontWeight: 700 }}>Location</p>
              <p className="text-sm mb-0">Coimbatore, India</p>
            </div>
          </div>
        </div>

        <div className="card card-pad">
          {sent ? (
            <div className="card card-pad" style={{ background: 'var(--color-success-bg)' }}>
              <p className="text-sm mb-0">Your message has been recorded locally for this demo. Thanks for reaching out!</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              <FormField label="Your Name" error={errors.name} required>
                <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </FormField>
              <FormField label="Email" error={errors.email} required>
                <input type="email" className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </FormField>
              <FormField label="Message" error={errors.message} required>
                <textarea className="textarea" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
              </FormField>
              <button type="submit" className="btn btn-primary btn-block">
                <Send size={16} /> Send Message
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
