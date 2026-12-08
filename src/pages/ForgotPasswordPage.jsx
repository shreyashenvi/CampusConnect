import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft } from 'lucide-react';
import { sendPasswordReset } from '../services/authService';
import { useToast } from '../context/ToastContext';
import FormField from '../components/common/FormField';
import { isValidEmail } from '../utils/validators';

export default function ForgotPasswordPage() {
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isValidEmail(email)) { setError('Enter a valid email address.'); return; }
    setError('');
    setSubmitting(true);
    try {
      const res = await sendPasswordReset(email.trim());
      setResult(res);
      if (res.mode === 'firebase') toast.success('Password reset email sent.');
    } catch (err) {
      toast.error(err.message || 'Could not process your request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page container" style={{ maxWidth: 440 }}>
      <div className="card card-pad">
        <h2 className="text-center">Reset your password</h2>
        <p className="text-center" style={{ marginBottom: 26 }}>
          Enter your account email and we&apos;ll help you get back in.
        </p>

        {result ? (
          <div className="card card-pad" style={{ background: result.sent ? 'var(--color-success-bg)' : 'var(--color-warning-bg)' }}>
            <p className="text-sm" style={{ margin: 0 }}>
              {result.sent ? 'Check your inbox for a password reset link.' : result.message}
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            <FormField label="Email" error={error} required>
              <div className="input-group">
                <input type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@college.edu" />
                <span className="input-group-btn" style={{ pointerEvents: 'none' }}><Mail size={16} /></span>
              </div>
            </FormField>
            <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
              {submitting ? 'Sending…' : 'Send Reset Instructions'}
            </button>
          </form>
        )}

        <Link to="/login" className="text-sm flex gap-sm" style={{ justifyContent: 'center', marginTop: 20, color: 'var(--color-primary-dark)', fontWeight: 600 }}>
          <ArrowLeft size={15} /> Back to login
        </Link>
      </div>
    </div>
  );
}
