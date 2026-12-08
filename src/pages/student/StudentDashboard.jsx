import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase, FileText, BadgeCheck, Bookmark, AlertTriangle, Sparkles, Clock,
} from 'lucide-react';
import StatCard from '../../components/dashboard/StatCard';
import InternshipCard from '../../components/internship/InternshipCard';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import { useAuth } from '../../context/AuthContext';
import { listAllInternships, recommendInternships } from '../../services/internshipService';
import { listApplicationsByStudent } from '../../services/applicationService';
import { listSavedByStudent } from '../../services/savedService';
import { computeDeadlineReminders } from '../../services/notificationService';
import { deadlineLabel, formatDate } from '../../utils/dateUtils';
import { VERIFICATION_STATUSES } from '../../utils/constants';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);

  useEffect(() => {
    let active = true;
    (async () => {
      const [internships, applications, saved] = await Promise.all([
        listAllInternships(),
        listApplicationsByStudent(user.id),
        listSavedByStudent(user.id),
      ]);
      if (!active) return;
      setData({ internships, applications, saved });
    })();
    return () => { active = false; };
  }, [user.id]);

  if (!data) return <Loader fullPage label="Loading your dashboard…" />;

  const verified = data.internships.filter((i) => i.verificationStatus === VERIFICATION_STATUSES.VERIFIED);
  const savedInternships = data.saved
    .map((s) => data.internships.find((i) => i.id === s.internshipId))
    .filter(Boolean);
  const reminders = computeDeadlineReminders(savedInternships, 3);
  const recommended = recommendInternships(data.internships, user.skills || [], 3);
  const recent = [...verified].sort((a, b) => new Date(b.createdAt?.toDate ? b.createdAt.toDate() : b.createdAt) - new Date(a.createdAt?.toDate ? a.createdAt.toDate() : a.createdAt)).slice(0, 3);

  return (
    <div>
      <h1 style={{ marginBottom: 4 }}>Welcome back, {user.fullName.split(' ')[0]} 👋</h1>
      <p style={{ marginBottom: 28 }}>
        {user.department} · {user.college} · {user.yearOfStudy}
      </p>

      <div className="grid grid-4" style={{ marginBottom: 32 }}>
        <StatCard icon={Briefcase} label="Available Internships" value={verified.length} />
        <StatCard icon={FileText} label="Total Applications" value={data.applications.length} tone="sage" />
        <StatCard icon={BadgeCheck} label="Shortlisted" value={data.applications.filter((a) => a.status === 'Shortlisted' || a.status === 'Accepted').length} tone="warning" />
        <StatCard icon={Bookmark} label="Saved Internships" value={data.saved.length} />
      </div>

      <div className="grid" style={{ gridTemplateColumns: '2fr 1fr', gap: 24, marginBottom: 32 }}>
        <div className="card card-pad">
          <div className="flex-between" style={{ marginBottom: 14 }}>
            <h3 className="mb-0 flex gap-sm" style={{ alignItems: 'center' }}><Sparkles size={18} color="var(--color-primary-dark)" /> Recommended for you</h3>
            <Link to="/internships" className="text-sm" style={{ color: 'var(--color-primary-dark)', fontWeight: 600 }}>See all</Link>
          </div>
          {recommended.length === 0 ? (
            <EmptyState icon={Briefcase} title="Add skills to your profile" message="We'll recommend internships once you've added skills to your profile." action={<Link to="/student/profile" className="btn btn-outline btn-sm">Edit Profile</Link>} />
          ) : (
            <div className="flex-col gap-md">
              {recommended.map((i) => <InternshipCard key={i.id} internship={i} studentSkills={user.skills || []} />)}
            </div>
          )}
        </div>

        <div className="card card-pad">
          <h3 className="mb-0 flex gap-sm" style={{ alignItems: 'center', marginBottom: 14 }}><Clock size={18} color="var(--color-warning)" /> Deadline Reminders</h3>
          {reminders.length === 0 ? (
            <p className="text-sm text-soft">No urgent deadlines among your saved internships.</p>
          ) : (
            <div className="flex-col gap-sm">
              {reminders.map(({ internship, expired }) => (
                <Link
                  key={internship.id}
                  to={`/internships/${internship.id}`}
                  className="flex gap-sm"
                  style={{
                    alignItems: 'center', padding: 10, borderRadius: 10,
                    background: expired ? 'var(--color-danger-bg)' : 'var(--color-warning-bg)',
                  }}
                >
                  <AlertTriangle size={15} color={expired ? 'var(--color-danger)' : 'var(--color-warning)'} />
                  <div style={{ minWidth: 0 }}>
                    <p className="text-sm" style={{ margin: 0, fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{internship.title}</p>
                    <p className="text-sm" style={{ margin: 0 }}>{deadlineLabel(internship.deadline)} · {formatDate(internship.deadline)}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="card card-pad">
        <div className="flex-between" style={{ marginBottom: 14 }}>
          <h3 className="mb-0">Recently added internships</h3>
          <Link to="/internships" className="text-sm" style={{ color: 'var(--color-primary-dark)', fontWeight: 600 }}>Browse all</Link>
        </div>
        <div className="grid grid-3">
          {recent.map((i) => <InternshipCard key={i.id} internship={i} studentSkills={user.skills || []} />)}
        </div>
      </div>
    </div>
  );
}
