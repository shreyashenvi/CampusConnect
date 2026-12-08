import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2, FileText, BadgeCheck, Clock, PlusCircle,
} from 'lucide-react';
import StatCard from '../../components/dashboard/StatCard';
import VerificationBadge from '../../components/common/VerificationBadge';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import { useAuth } from '../../context/AuthContext';
import { listInternshipsByRecruiter } from '../../services/internshipService';
import { listApplicationsByRecruiter } from '../../services/applicationService';
import { formatDate } from '../../utils/dateUtils';

export default function RecruiterDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);

  useEffect(() => {
    (async () => {
      const [listings, applications] = await Promise.all([
        listInternshipsByRecruiter(user.id),
        listApplicationsByRecruiter(user.id),
      ]);
      setData({ listings, applications });
    })();
  }, [user.id]);

  if (!data) return <Loader fullPage label="Loading your dashboard…" />;

  const pending = data.listings.filter((l) => l.verificationStatus === 'pending').length;
  const verified = data.listings.filter((l) => l.verificationStatus === 'verified').length;
  const recentListings = [...data.listings].sort((a, b) => new Date(b.createdAt?.toDate ? b.createdAt.toDate() : b.createdAt) - new Date(a.createdAt?.toDate ? a.createdAt.toDate() : a.createdAt)).slice(0, 5);

  return (
    <div>
      <div className="flex-between" style={{ marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="mb-0">Welcome back, {user.fullName.split(' ')[0]}</h1>
          <p>{user.companyName}</p>
        </div>
        <Link to="/recruiter/listings/new" className="btn btn-primary">
          <PlusCircle size={16} /> Post Internship
        </Link>
      </div>

      <div className="grid grid-4" style={{ marginBottom: 32 }}>
        <StatCard icon={Building2} label="Total Listings" value={data.listings.length} />
        <StatCard icon={BadgeCheck} label="Verified Listings" value={verified} tone="sage" />
        <StatCard icon={Clock} label="Pending Verification" value={pending} tone="warning" />
        <StatCard icon={FileText} label="Applications Received" value={data.applications.length} />
      </div>

      <div className="card card-pad">
        <div className="flex-between" style={{ marginBottom: 16 }}>
          <h3 className="mb-0">Your recent listings</h3>
          <Link to="/recruiter/listings" className="text-sm" style={{ color: 'var(--color-primary-dark)', fontWeight: 600 }}>Manage all</Link>
        </div>

        {recentListings.length === 0 ? (
          <EmptyState
            icon={Building2}
            title="No listings yet"
            message="Post your first internship to start receiving applications."
            action={<Link to="/recruiter/listings/new" className="btn btn-primary btn-sm">Post Internship</Link>}
          />
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 560 }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                  {['Title', 'Deadline', 'Status', 'Applications'].map((h) => (
                    <th key={h} className="text-sm text-soft" style={{ textAlign: 'left', padding: '10px 12px', fontWeight: 700 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recentListings.map((l) => (
                  <tr key={l.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '12px' }}>
                      <Link to={`/internships/${l.id}`} style={{ fontWeight: 600 }}>{l.title}</Link>
                    </td>
                    <td className="text-sm" style={{ padding: '12px' }}>{formatDate(l.deadline)}</td>
                    <td style={{ padding: '12px' }}><VerificationBadge status={l.verificationStatus} /></td>
                    <td className="text-sm" style={{ padding: '12px' }}>
                      {data.applications.filter((a) => a.internshipId === l.id).length}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
