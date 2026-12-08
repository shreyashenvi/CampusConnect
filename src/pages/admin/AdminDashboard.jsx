import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users, Building2, FileText, ShieldAlert, Clock, GraduationCap,
} from 'lucide-react';
import StatCard from '../../components/dashboard/StatCard';
import Loader from '../../components/common/Loader';
import { listAllUsers } from '../../services/userService';
import { listAllInternships } from '../../services/internshipService';
import { listAllApplications } from '../../services/applicationService';
import { listAllReports } from '../../services/reportService';
import { ROLES, VERIFICATION_STATUSES } from '../../utils/constants';

export default function AdminDashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    (async () => {
      const [users, internships, applications, reports] = await Promise.all([
        listAllUsers(), listAllInternships(), listAllApplications(), listAllReports(),
      ]);
      setData({ users, internships, applications, reports });
    })();
  }, []);

  if (!data) return <Loader fullPage label="Loading platform overview…" />;

  const students = data.users.filter((u) => u.role === ROLES.STUDENT).length;
  const recruiters = data.users.filter((u) => u.role === ROLES.RECRUITER).length;
  const pendingListings = data.internships.filter((i) => i.verificationStatus === VERIFICATION_STATUSES.PENDING).length;
  const openReports = data.reports.filter((r) => r.status === 'Open').length;

  return (
    <div>
      <h1 className="mb-0">Platform Overview</h1>
      <p style={{ marginBottom: 26 }}>A real-time snapshot of CampusConnect.</p>

      <div className="grid grid-3" style={{ marginBottom: 20 }}>
        <StatCard icon={GraduationCap} label="Registered Students" value={students} />
        <StatCard icon={Building2} label="Registered Recruiters" value={recruiters} tone="sage" />
        <StatCard icon={Users} label="Total Users" value={data.users.length} />
      </div>
      <div className="grid grid-3" style={{ marginBottom: 32 }}>
        <StatCard icon={FileText} label="Total Internship Listings" value={data.internships.length} />
        <StatCard icon={Clock} label="Pending Verification" value={pendingListings} tone="warning" />
        <StatCard icon={ShieldAlert} label="Open Reports" value={openReports} tone="danger" />
      </div>

      <div className="grid grid-2" style={{ gap: 20 }}>
        <div className="card card-pad">
          <h3>Needs your attention</h3>
          <p className="text-sm">
            {pendingListings} listing{pendingListings === 1 ? '' : 's'} awaiting verification and {openReports} open
            report{openReports === 1 ? '' : 's'}.
          </p>
          <div className="flex gap-sm" style={{ flexWrap: 'wrap' }}>
            <Link to="/admin/internships" className="btn btn-outline btn-sm">Review Listings</Link>
            <Link to="/admin/reports" className="btn btn-outline btn-sm">Review Reports</Link>
          </div>
        </div>
        <div className="card card-pad">
          <h3>Applications across the platform</h3>
          <p className="text-sm">{data.applications.length} total applications submitted so far.</p>
          <Link to="/admin/applications" className="btn btn-outline btn-sm">View Applications</Link>
        </div>
      </div>
    </div>
  );
}
