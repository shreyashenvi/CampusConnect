import { Link } from 'react-router-dom';
import { MapPin, Clock, Wallet, Briefcase } from 'lucide-react';
import VerificationBadge from '../common/VerificationBadge';
import SkillChips from '../common/SkillChips';
import { deadlineLabel, isDeadlineSoon, isDeadlineExpired, formatStipend } from '../../utils/dateUtils';

export default function InternshipCard({ internship, studentSkills = [], footer }) {
  const soon = isDeadlineSoon(internship.deadline);
  const expired = isDeadlineExpired(internship.deadline);
  const initials = internship.companyName.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();

  return (
    <div className="card card-pad internship-card">
      <div className="flex gap-md" style={{ alignItems: 'flex-start' }}>
        <div className="avatar">{initials}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="flex-between" style={{ alignItems: 'flex-start', gap: 8 }}>
            <div>
              <Link to={`/internships/${internship.id}`}>
                <h3 style={{ margin: '0 0 2px', fontSize: '1.08rem' }}>{internship.title}</h3>
              </Link>
              <p className="text-sm" style={{ margin: 0, fontWeight: 600, color: 'var(--color-text)' }}>{internship.companyName}</p>
            </div>
            <VerificationBadge status={internship.verificationStatus} />
          </div>

          <div className="flex gap-md text-sm text-soft" style={{ flexWrap: 'wrap', margin: '12px 0' }}>
            <span className="flex gap-sm" style={{ alignItems: 'center' }}><MapPin size={14} /> {internship.location} · {internship.workMode}</span>
            <span className="flex gap-sm" style={{ alignItems: 'center' }}><Wallet size={14} /> {formatStipend(internship.stipend)}</span>
            <span className="flex gap-sm" style={{ alignItems: 'center' }}><Clock size={14} /> {internship.duration}</span>
            <span className="flex gap-sm" style={{ alignItems: 'center' }}><Briefcase size={14} /> {internship.domain}</span>
          </div>

          <SkillChips skills={internship.skills} highlight={studentSkills} />

          <div className="flex-between" style={{ marginTop: 16, flexWrap: 'wrap', gap: 10 }}>
            <span
              className="text-sm"
              style={{ fontWeight: 600, color: expired ? 'var(--color-danger)' : soon ? 'var(--color-warning)' : 'var(--color-text-soft)' }}
            >
              {deadlineLabel(internship.deadline)}
            </span>
            {footer || (
              <Link to={`/internships/${internship.id}`} className="btn btn-outline btn-sm">View Details</Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
