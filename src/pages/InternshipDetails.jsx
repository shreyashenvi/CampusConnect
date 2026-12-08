import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  MapPin, Clock, Wallet, Calendar, Briefcase, Bookmark, BookmarkCheck, Flag, Info, ArrowLeft,
} from 'lucide-react';
import VerificationBadge from '../components/common/VerificationBadge';
import SkillChips from '../components/common/SkillChips';
import Loader from '../components/common/Loader';
import Modal from '../components/common/Modal';
import FormField from '../components/common/FormField';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getInternshipById } from '../services/internshipService';
import { applyToInternship, hasApplied } from '../services/applicationService';
import { isInternshipSaved, saveInternship, unsaveInternship } from '../services/savedService';
import { createReport } from '../services/reportService';
import { createNotification } from '../services/notificationService';
import { formatDate, formatStipend, deadlineLabel, isDeadlineExpired } from '../utils/dateUtils';
import { ROLES } from '../utils/constants';
import { REPORT_REASONS } from '../data/sampleData';

export default function InternshipDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const toast = useToast();

  const [internship, setInternship] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [saved, setSaved] = useState(false);
  const [applied, setApplied] = useState(false);
  const [showApply, setShowApply] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [applyForm, setApplyForm] = useState({ resumeUrl: '', coverLetter: '' });
  const [reportForm, setReportForm] = useState({ reason: REPORT_REASONS[0], explanation: '' });
  const [submitting, setSubmitting] = useState(false);

  const isStudent = user?.role === ROLES.STUDENT;

  useEffect(() => {
    let active = true;
    getInternshipById(id).then(async (data) => {
      if (!active) return;
      if (!data) { setNotFound(true); return; }
      setInternship(data);
      if (isStudent) {
        const [savedRecord, appliedAlready] = await Promise.all([
          isInternshipSaved(user.id, id),
          hasApplied(user.id, id),
        ]);
        setSaved(Boolean(savedRecord));
        setApplied(appliedAlready);
        setApplyForm({ resumeUrl: user.resumeUrl || '', coverLetter: '' });
      }
    });
    return () => { active = false; };
  }, [id, user?.id]);

  if (notFound) {
    return (
      <div className="page container text-center">
        <h2>Internship not found</h2>
        <Link to="/internships" className="btn btn-outline">Back to listings</Link>
      </div>
    );
  }

  if (!internship) return <div className="page container"><Loader fullPage /></div>;

  const expired = isDeadlineExpired(internship.deadline);

  const requireStudentLogin = () => {
    toast.info('Log in as a student to continue.');
    navigate('/login', { state: { from: `/internships/${id}` } });
  };

  const handleToggleSave = async () => {
    if (!user) return requireStudentLogin();
    if (!isStudent) return toast.info('Only students can save internships.');
    if (saved) {
      await unsaveInternship(user.id, id);
      setSaved(false);
      toast.info('Removed from saved internships.');
    } else {
      await saveInternship(user.id, id);
      setSaved(true);
      toast.success('Saved! Find it under Saved Internships.');
    }
  };

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    if (!applyForm.resumeUrl.trim()) { toast.error('Please provide your resume URL.'); return; }
    setSubmitting(true);
    try {
      await applyToInternship({
        studentId: user.id,
        internshipId: id,
        recruiterId: internship.recruiterId,
        resumeUrl: applyForm.resumeUrl.trim(),
        coverLetter: applyForm.coverLetter.trim(),
      });
      await createNotification({
        userId: internship.recruiterId,
        type: 'new_application',
        message: `${user.fullName} applied to "${internship.title}".`,
        internshipId: id,
      });
      setApplied(true);
      setShowApply(false);
      toast.success('Application submitted! Track it from My Applications.');
    } catch (err) {
      toast.error(err.message || 'Could not submit your application.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    if (!reportForm.explanation.trim()) { toast.error('Please add a short explanation.'); return; }
    setSubmitting(true);
    try {
      await createReport({
        reporterId: user.id,
        internshipId: id,
        reason: reportForm.reason,
        explanation: reportForm.explanation.trim(),
      });
      setShowReport(false);
      setReportForm({ reason: REPORT_REASONS[0], explanation: '' });
      toast.success('Report submitted. Our admin team will review it.');
    } catch (err) {
      toast.error(err.message || 'Could not submit your report.');
    } finally {
      setSubmitting(false);
    }
  };

  const initials = internship.companyName.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();

  return (
    <div className="page container" style={{ maxWidth: 940 }}>
      <Link to="/internships" className="text-sm flex gap-sm" style={{ color: 'var(--color-text-soft)', marginBottom: 20, alignItems: 'center' }}>
        <ArrowLeft size={15} /> Back to listings
      </Link>

      <div className="grid" style={{ gridTemplateColumns: '2fr 1fr', gap: 28 }}>
        <div>
          <div className="card card-pad" style={{ marginBottom: 20 }}>
            <div className="flex gap-md" style={{ alignItems: 'flex-start', marginBottom: 10 }}>
              <div className="avatar" style={{ width: 54, height: 54, fontSize: '1.1rem' }}>{initials}</div>
              <div style={{ flex: 1 }}>
                <div className="flex-between" style={{ alignItems: 'flex-start', gap: 10 }}>
                  <div>
                    <h1 style={{ fontSize: '1.6rem', marginBottom: 2 }}>{internship.title}</h1>
                    <p style={{ fontWeight: 700, color: 'var(--color-text)', margin: 0 }}>{internship.companyName}</p>
                  </div>
                  <VerificationBadge status={internship.verificationStatus} />
                </div>
              </div>
            </div>

            <div className="grid grid-4 text-sm" style={{ marginTop: 18, gap: 16 }}>
              <div className="flex gap-sm" style={{ alignItems: 'center' }}><MapPin size={15} /> {internship.location}</div>
              <div className="flex gap-sm" style={{ alignItems: 'center' }}><Briefcase size={15} /> {internship.workMode}</div>
              <div className="flex gap-sm" style={{ alignItems: 'center' }}><Wallet size={15} /> {formatStipend(internship.stipend)}</div>
              <div className="flex gap-sm" style={{ alignItems: 'center' }}><Clock size={15} /> {internship.duration}</div>
            </div>
          </div>

          <div className="card card-pad" style={{ marginBottom: 20 }}>
            <h3>Description</h3>
            <p>{internship.description}</p>

            <h3>Responsibilities</h3>
            <ul style={{ listStyle: 'disc', paddingLeft: 20 }}>
              {(internship.responsibilities || []).map((r) => (
                <li key={r} className="text-sm" style={{ marginBottom: 6, color: 'var(--color-text-soft)' }}>{r}</li>
              ))}
            </ul>

            <h3>Required Skills</h3>
            <SkillChips skills={internship.skills} />

            <h3 style={{ marginTop: 20 }}>Eligibility</h3>
            <p className="text-sm">{internship.eligibility}</p>

            <h3>Educational Qualification</h3>
            <p className="mb-0 text-sm">{internship.qualification}</p>
          </div>

          {internship.verificationStatus === 'verified' && (
            <div className="card card-pad flex gap-sm" style={{ background: 'var(--color-success-bg)', alignItems: 'flex-start' }}>
              <Info size={16} color="var(--color-success)" style={{ flexShrink: 0, marginTop: 2 }} />
              <p className="text-sm mb-0" style={{ color: 'var(--color-text)' }}>
                A verification badge means the listing has passed the website&apos;s review process. Users should
                still exercise care before sharing personal information.
              </p>
            </div>
          )}
        </div>

        <div>
          <div className="card card-pad" style={{ position: 'sticky', top: 100 }}>
            <div className="flex-between text-sm" style={{ marginBottom: 10 }}>
              <span className="text-soft flex gap-sm" style={{ alignItems: 'center' }}><Calendar size={14} /> Start Date</span>
              <strong>{formatDate(internship.startDate)}</strong>
            </div>
            <div className="flex-between text-sm" style={{ marginBottom: 16 }}>
              <span className="text-soft flex gap-sm" style={{ alignItems: 'center' }}><Calendar size={14} /> Deadline</span>
              <strong style={{ color: expired ? 'var(--color-danger)' : 'var(--color-text)' }}>{formatDate(internship.deadline)}</strong>
            </div>
            <p className="text-sm" style={{
              textAlign: 'center', fontWeight: 700, marginBottom: 18,
              color: expired ? 'var(--color-danger)' : 'var(--color-warning)',
            }}
            >
              {deadlineLabel(internship.deadline)}
            </p>

            {applied ? (
              <button type="button" className="btn btn-block" disabled style={{ background: 'var(--color-success-bg)', color: 'var(--color-success)' }}>
                Application Submitted
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-primary btn-block"
                disabled={expired}
                onClick={() => (user ? setShowApply(true) : requireStudentLogin())}
              >
                {expired ? 'Applications Closed' : 'Apply Now'}
              </button>
            )}

            <button type="button" className="btn btn-outline btn-block" style={{ marginTop: 10 }} onClick={handleToggleSave}>
              {saved ? <BookmarkCheck size={16} /> : <Bookmark size={16} />} {saved ? 'Saved' : 'Save Internship'}
            </button>

            <button
              type="button"
              className="btn btn-ghost btn-block"
              style={{ marginTop: 10, color: 'var(--color-danger)' }}
              onClick={() => (user ? setShowReport(true) : requireStudentLogin())}
            >
              <Flag size={15} /> Report Listing
            </button>
          </div>
        </div>
      </div>

      {showApply && (
        <Modal title={`Apply to ${internship.title}`} onClose={() => setShowApply(false)}>
          <form onSubmit={handleApplySubmit}>
            <FormField label="Resume URL" required hint="Link to your resume (Google Drive, Dropbox, portfolio, etc.)">
              <input
                className="input"
                value={applyForm.resumeUrl}
                onChange={(e) => setApplyForm({ ...applyForm, resumeUrl: e.target.value })}
                placeholder="https://"
              />
            </FormField>
            <FormField label="Cover Letter" hint="A short note on why you're a good fit (optional)">
              <textarea
                className="textarea"
                value={applyForm.coverLetter}
                onChange={(e) => setApplyForm({ ...applyForm, coverLetter: e.target.value })}
              />
            </FormField>
            <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
              {submitting ? 'Submitting…' : 'Submit Application'}
            </button>
          </form>
        </Modal>
      )}

      {showReport && (
        <Modal title="Report this listing" onClose={() => setShowReport(false)}>
          <form onSubmit={handleReportSubmit}>
            <FormField label="Reason" required>
              <select className="select" value={reportForm.reason} onChange={(e) => setReportForm({ ...reportForm, reason: e.target.value })}>
                {REPORT_REASONS.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </FormField>
            <FormField label="Additional Explanation" required>
              <textarea
                className="textarea"
                value={reportForm.explanation}
                onChange={(e) => setReportForm({ ...reportForm, explanation: e.target.value })}
                placeholder="Tell us what seems wrong with this listing…"
              />
            </FormField>
            <button type="submit" className="btn btn-danger btn-block" disabled={submitting}>
              {submitting ? 'Submitting…' : 'Submit Report'}
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
}
