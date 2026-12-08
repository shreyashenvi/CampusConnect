import { Target, Eye, Users, ShieldCheck } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="page container" style={{ maxWidth: 860 }}>
      <div className="text-center" style={{ marginBottom: 48 }}>
        <span className="badge badge-neutral">About CampusConnect</span>
        <h1 style={{ marginTop: 14 }}>One platform for every internship journey</h1>
        <p style={{ maxWidth: 560, margin: '0 auto' }}>
          CampusConnect is a student project built to solve a real problem engineering students face every
          placement season: opportunities scattered across too many sources, with no easy way to tell genuine
          listings from misleading ones.
        </p>
      </div>

      <div className="grid grid-2" style={{ marginBottom: 56 }}>
        <div className="card card-pad">
          <Target size={22} color="var(--color-primary-dark)" />
          <h3>The problem</h3>
          <p className="text-sm mb-0">
            Across 840 engineering students in 12 sections, internship listings are spread across different
            websites, making it time-consuming to check eligibility, skills, stipend and duration for every
            opportunity — and difficult to know which listings can be trusted.
          </p>
        </div>
        <div className="card card-pad">
          <Eye size={22} color="var(--color-primary-dark)" />
          <h3>Our approach</h3>
          <p className="text-sm mb-0">
            Every listing goes through administrator verification before it is marked verified. Students can
            search, filter, save and track applications from a single dashboard, with reminders before deadlines
            and direct messaging with recruiters once they&apos;ve applied.
          </p>
        </div>
      </div>

      <div className="text-center" style={{ marginBottom: 32 }}>
        <h2>Three roles, one trusted platform</h2>
      </div>
      <div className="grid grid-3" style={{ marginBottom: 56 }}>
        <div className="card card-pad">
          <Users size={20} color="var(--color-primary-dark)" />
          <h4>Students</h4>
          <p className="text-sm mb-0">Discover, filter, save and apply to internships, and track every application in one dashboard.</p>
        </div>
        <div className="card card-pad">
          <ShieldCheck size={20} color="var(--color-primary-dark)" />
          <h4>Companies</h4>
          <p className="text-sm mb-0">Publish listings, review applicants and manage the entire hiring pipeline for internships.</p>
        </div>
        <div className="card card-pad">
          <Target size={20} color="var(--color-primary-dark)" />
          <h4>Administrators</h4>
          <p className="text-sm mb-0">Verify companies and listings, investigate reports and keep the platform trustworthy.</p>
        </div>
      </div>

      <div className="card card-pad text-center" style={{ background: 'var(--color-secondary)', border: 'none' }}>
        <span className="badge badge-sage" style={{ marginBottom: 10 }}>SDG 8 — Decent Work and Economic Growth</span>
        <p className="mb-0" style={{ maxWidth: 560, margin: '0 auto' }}>
          CampusConnect contributes to SDG 8 by widening equal access to verified employment opportunities for
          engineering students, regardless of which section or classroom they happen to be in.
        </p>
      </div>
    </div>
  );
}
