import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, UserPlus, GraduationCap, Building2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import FormField from '../components/common/FormField';
import { isValidEmail, isValidPhone, passwordStrengthError, required, isValidUrl } from '../utils/validators';
import { ROLES } from '../utils/constants';

const STUDENT_DEFAULTS = {
  fullName: '', phone: '', college: '', department: '', yearOfStudy: '1st Year', graduationYear: '',
};
const RECRUITER_DEFAULTS = {
  fullName: '', phone: '', companyName: '', companyWebsite: '',
};

export default function RegisterPage() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [role, setRole] = useState(ROLES.STUDENT);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [student, setStudent] = useState(STUDENT_DEFAULTS);
  const [recruiter, setRecruiter] = useState(RECRUITER_DEFAULTS);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next = {};
    if (!isValidEmail(email)) next.email = 'Enter a valid email address.';
    const pwErr = passwordStrengthError(password);
    if (pwErr) next.password = pwErr;
    if (password !== confirmPassword) next.confirmPassword = 'Passwords do not match.';

    if (role === ROLES.STUDENT) {
      if (required(student.fullName)) next.fullName = 'Full name is required.';
      if (!isValidPhone(student.phone)) next.phone = 'Enter a valid phone number.';
      if (required(student.college)) next.college = 'College name is required.';
      if (required(student.department)) next.department = 'Department is required.';
      if (required(student.graduationYear)) next.graduationYear = 'Graduation year is required.';
    } else {
      if (required(recruiter.fullName)) next.fullName = 'Contact name is required.';
      if (!isValidPhone(recruiter.phone)) next.phone = 'Enter a valid phone number.';
      if (required(recruiter.companyName)) next.companyName = 'Company name is required.';
      if (!isValidUrl(recruiter.companyWebsite)) next.companyWebsite = 'Enter a valid URL (or leave blank).';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const profile = role === ROLES.STUDENT
        ? { ...student, skills: [], interests: [], preferredLocation: '', preferredWorkMode: '', resumeUrl: '', bio: '' }
        : { ...recruiter, companyDescription: '' };
      await register(role, email.trim(), password, profile);
      toast.success('Account created! Welcome to CampusConnect.');
      navigate(role === ROLES.STUDENT ? '/student/dashboard' : '/recruiter/dashboard');
    } catch (err) {
      toast.error(err.message || 'Could not create your account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page container" style={{ maxWidth: 560 }}>
      <div className="card card-pad">
        <h2 className="text-center">Create your account</h2>
        <p className="text-center" style={{ marginBottom: 22 }}>Join CampusConnect as a student or a recruiter.</p>

        <div className="grid grid-2" style={{ gap: 12, marginBottom: 26 }}>
          <button
            type="button"
            onClick={() => setRole(ROLES.STUDENT)}
            className="card card-pad"
            style={{
              cursor: 'pointer', textAlign: 'left', borderColor: role === ROLES.STUDENT ? 'var(--color-primary)' : undefined,
              background: role === ROLES.STUDENT ? 'var(--color-secondary)' : undefined,
            }}
          >
            <GraduationCap size={20} color="var(--color-primary-dark)" />
            <p style={{ margin: '8px 0 0', fontWeight: 700 }}>Student</p>
            <p className="text-sm mb-0">Discover & apply to internships</p>
          </button>
          <button
            type="button"
            onClick={() => setRole(ROLES.RECRUITER)}
            className="card card-pad"
            style={{
              cursor: 'pointer', textAlign: 'left', borderColor: role === ROLES.RECRUITER ? 'var(--color-primary)' : undefined,
              background: role === ROLES.RECRUITER ? 'var(--color-secondary)' : undefined,
            }}
          >
            <Building2 size={20} color="var(--color-primary-dark)" />
            <p style={{ margin: '8px 0 0', fontWeight: 700 }}>Recruiter</p>
            <p className="text-sm mb-0">Post & manage internships</p>
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {role === ROLES.STUDENT ? (
            <>
              <FormField label="Full Name" error={errors.fullName} required>
                <input className="input" value={student.fullName} onChange={(e) => setStudent({ ...student, fullName: e.target.value })} />
              </FormField>
              <div className="grid grid-2">
                <FormField label="Phone Number" error={errors.phone} required>
                  <input className="input" value={student.phone} onChange={(e) => setStudent({ ...student, phone: e.target.value })} />
                </FormField>
                <FormField label="Graduation Year" error={errors.graduationYear} required>
                  <input className="input" value={student.graduationYear} onChange={(e) => setStudent({ ...student, graduationYear: e.target.value })} placeholder="2027" />
                </FormField>
              </div>
              <FormField label="College Name" error={errors.college} required>
                <input className="input" value={student.college} onChange={(e) => setStudent({ ...student, college: e.target.value })} />
              </FormField>
              <div className="grid grid-2">
                <FormField label="Department" error={errors.department} required>
                  <input className="input" value={student.department} onChange={(e) => setStudent({ ...student, department: e.target.value })} placeholder="Computer Science" />
                </FormField>
                <FormField label="Year of Study" required>
                  <select className="select" value={student.yearOfStudy} onChange={(e) => setStudent({ ...student, yearOfStudy: e.target.value })}>
                    {['1st Year', '2nd Year', '3rd Year', 'Final Year'].map((y) => <option key={y}>{y}</option>)}
                  </select>
                </FormField>
              </div>
            </>
          ) : (
            <>
              <FormField label="Contact Person Name" error={errors.fullName} required>
                <input className="input" value={recruiter.fullName} onChange={(e) => setRecruiter({ ...recruiter, fullName: e.target.value })} />
              </FormField>
              <div className="grid grid-2">
                <FormField label="Company Name" error={errors.companyName} required>
                  <input className="input" value={recruiter.companyName} onChange={(e) => setRecruiter({ ...recruiter, companyName: e.target.value })} />
                </FormField>
                <FormField label="Phone Number" error={errors.phone} required>
                  <input className="input" value={recruiter.phone} onChange={(e) => setRecruiter({ ...recruiter, phone: e.target.value })} />
                </FormField>
              </div>
              <FormField label="Company Website" error={errors.companyWebsite} hint="Optional">
                <input className="input" value={recruiter.companyWebsite} onChange={(e) => setRecruiter({ ...recruiter, companyWebsite: e.target.value })} placeholder="https://" />
              </FormField>
            </>
          )}

          <FormField label="Email" error={errors.email} required>
            <input type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
          </FormField>

          <div className="grid grid-2">
            <FormField label="Password" error={errors.password} required>
              <div className="input-group">
                <input type={showPassword ? 'text' : 'password'} className="input" value={password} onChange={(e) => setPassword(e.target.value)} />
                <button type="button" className="input-group-btn" onClick={() => setShowPassword((s) => !s)} aria-label="Toggle password visibility">
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </FormField>
            <FormField label="Confirm Password" error={errors.confirmPassword} required>
              <input type={showPassword ? 'text' : 'password'} className="input" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
            </FormField>
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={submitting} style={{ marginTop: 8 }}>
            <UserPlus size={16} /> {submitting ? 'Creating account…' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-sm" style={{ marginTop: 20 }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--color-primary-dark)', fontWeight: 700 }}>Log in</Link>
        </p>
      </div>
    </div>
  );
}
