import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import FormField from '../components/common/FormField';
import { isValidEmail } from '../utils/validators';
import { ROLES } from '../utils/constants';

const DASHBOARD_PATH = {
  [ROLES.STUDENT]: '/student/dashboard',
  [ROLES.RECRUITER]: '/recruiter/dashboard',
  [ROLES.ADMIN]: '/admin/dashboard',
};

const DEMO_ACCOUNTS = [
  { label: 'Student', email: 'student@demo.com' },
  { label: 'Recruiter', email: 'recruiter@demo.com' },
  { label: 'Admin', email: 'admin@demo.com' },
];

export default function LoginPage() {
  const { login, isDemoMode } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next = {};
    if (!isValidEmail(form.email)) next.email = 'Enter a valid email address.';
    if (!form.password) next.password = 'Password is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const profile = await login(form.email.trim(), form.password);
      toast.success(`Welcome back, ${profile.fullName || profile.companyName || 'there'}!`);
      navigate(location.state?.from || DASHBOARD_PATH[profile.role] || '/');
    } catch (err) {
      toast.error(err.message || 'Could not log in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page container" style={{ maxWidth: 440 }}>
      <div className="card card-pad">
        <h2 className="text-center">Welcome back</h2>
        <p className="text-center" style={{ marginBottom: 26 }}>Log in to continue to your dashboard.</p>

        {isDemoMode && (
          <div className="card-pad" style={{
            background: 'var(--color-secondary)', borderRadius: 'var(--radius-sm)', marginBottom: 22, padding: 14,
          }}
          >
            <p className="text-sm" style={{ fontWeight: 700, margin: '0 0 8px' }}>Demo mode — try an account</p>
            <div className="flex gap-sm" style={{ flexWrap: 'wrap' }}>
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setForm({ email: acc.email, password: 'demo1234' })}
                >
                  {acc.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <FormField label="Email" error={errors.email} required>
            <input
              type="email"
              className={`input${errors.email ? ' input-error' : ''}`}
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@college.edu"
            />
          </FormField>

          <FormField label="Password" error={errors.password} required>
            <div className="input-group">
              <input
                type={showPassword ? 'text' : 'password'}
                className={`input${errors.password ? ' input-error' : ''}`}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
              />
              <button type="button" className="input-group-btn" onClick={() => setShowPassword((s) => !s)} aria-label="Toggle password visibility">
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </FormField>

          <div className="flex-between" style={{ marginBottom: 18 }}>
            <span />
            <Link to="/forgot-password" className="text-sm" style={{ color: 'var(--color-primary-dark)', fontWeight: 600 }}>
              Forgot password?
            </Link>
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            <LogIn size={16} /> {submitting ? 'Logging in…' : 'Log In'}
          </button>
        </form>

        <p className="text-center text-sm" style={{ marginTop: 22 }}>
          Don&apos;t have an account? <Link to="/register" style={{ color: 'var(--color-primary-dark)', fontWeight: 700 }}>Sign up</Link>
        </p>
      </div>
    </div>
  );
}
