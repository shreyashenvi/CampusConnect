import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search, ShieldCheck, Bell, MessageSquare, FileCheck2, Sparkles,
  ArrowRight, Building2, Users, BadgeCheck, Target,
} from 'lucide-react';
import InternshipCard from '../components/internship/InternshipCard';
import Loader from '../components/common/Loader';
import { listAllInternships } from '../services/internshipService';
import { VERIFICATION_STATUSES } from '../utils/constants';

function HeroIllustration() {
  return (
    <svg viewBox="0 0 420 380" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: 'auto' }}>
      <circle cx="210" cy="190" r="170" fill="var(--color-secondary)" />
      <rect x="70" y="150" width="130" height="170" rx="16" fill="#fff" stroke="var(--color-border)" />
      <rect x="92" y="176" width="86" height="10" rx="5" fill="var(--color-secondary)" />
      <rect x="92" y="198" width="60" height="8" rx="4" fill="var(--color-border)" />
      <rect x="92" y="222" width="86" height="34" rx="8" fill="var(--color-sage)" opacity="0.25" />
      <rect x="92" y="268" width="86" height="28" rx="8" fill="var(--color-primary)" opacity="0.15" />
      <rect x="190" y="90" width="150" height="190" rx="18" fill="var(--color-primary)" />
      <rect x="212" y="118" width="106" height="12" rx="6" fill="#fff" opacity="0.9" />
      <rect x="212" y="144" width="70" height="9" rx="4.5" fill="#fff" opacity="0.6" />
      <circle cx="265" cy="205" r="34" fill="#fff" opacity="0.18" />
      <path d="M248 208l12 12 22-26" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="212" y="252" width="90" height="10" rx="5" fill="#fff" opacity="0.5" />
      <path d="M40 300 L110 250 L150 275 L220 190" stroke="var(--color-sage)" strokeWidth="5" strokeLinecap="round" fill="none" />
      <circle cx="220" cy="190" r="8" fill="var(--color-sage)" />
      <circle cx="60" cy="90" r="20" fill="var(--color-sage)" opacity="0.4" />
      <circle cx="350" cy="320" r="26" fill="var(--color-accent)" opacity="0.3" />
    </svg>
  );
}

const STEPS = [
  { icon: Users, title: 'Create your profile', text: 'Add your skills, interests and resume once — CampusConnect uses it everywhere.' },
  { icon: Search, title: 'Discover & filter', text: 'Search verified internships by domain, location, stipend, skills and more.' },
  { icon: FileCheck2, title: 'Apply with confidence', text: 'Apply in a click using your saved profile and track every application.' },
  { icon: Bell, title: 'Never miss a deadline', text: 'Get reminders before applications close, and chat directly with recruiters.' },
];

const BENEFITS = [
  { icon: Search, title: 'Centralized discovery', text: 'Stop checking five different sites — every relevant internship lives here.' },
  { icon: ShieldCheck, title: 'Verified listings', text: 'Admin-reviewed companies and listings so you can apply with trust.' },
  { icon: Bell, title: 'Deadline reminders', text: 'In-app reminders highlight internships closing within three days.' },
  { icon: MessageSquare, title: 'Direct communication', text: 'Message recruiters directly once you have applied — no more guesswork.' },
];

export default function LandingPage() {
  const [featured, setFeatured] = useState(null);

  useEffect(() => {
    listAllInternships().then((all) => {
      setFeatured(
        all
          .filter((i) => i.verificationStatus === VERIFICATION_STATUSES.VERIFIED)
          .sort((a, b) => new Date(b.createdAt?.toDate ? b.createdAt.toDate() : b.createdAt) - new Date(a.createdAt?.toDate ? a.createdAt.toDate() : a.createdAt))
          .slice(0, 3),
      );
    });
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="section" style={{ paddingTop: 64 }}>
        <div className="container grid grid-2" style={{ alignItems: 'center', gap: 48 }}>
          <div>
            <span className="badge badge-sage" style={{ marginBottom: 18 }}>
              <Sparkles size={13} /> Built for engineering students
            </span>
            <h1>Find the right internship. Take the next step in your career.</h1>
            <p style={{ fontSize: '1.08rem', maxWidth: 480 }}>
              CampusConnect brings every verified internship opportunity into one place, so you spend less time
              searching scattered listings and more time preparing to apply.
            </p>
            <div className="flex gap-sm" style={{ marginTop: 28, flexWrap: 'wrap' }}>
              <Link to="/internships" className="btn btn-primary">
                <Search size={16} /> Search Internships
              </Link>
              <Link to="/register" className="btn btn-outline">
                Get Started <ArrowRight size={16} />
              </Link>
            </div>
          </div>
          <HeroIllustration />
        </div>
      </section>

      {/* Stats */}
      <section className="section-tight" style={{ background: 'var(--color-secondary)' }}>
        <div className="container grid grid-4 text-center">
          {[
            { value: '840+', label: 'Students across 12 sections' },
            { value: '12+', label: 'Active internship domains' },
            { value: '100%', label: 'Listings reviewed before going live' },
            { value: '24/7', label: 'Access to saved internships & reminders' },
          ].map((s) => (
            <div key={s.label}>
              <p style={{
                fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '2rem', margin: '0 0 4px', color: 'var(--color-primary-dark)',
              }}
              >
                {s.value}
              </p>
              <p className="text-sm" style={{ margin: 0 }}>{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured internships */}
      <section className="section">
        <div className="container">
          <div className="flex-between" style={{ marginBottom: 30, flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h2>Featured internships</h2>
              <p className="mb-0">A snapshot of verified opportunities open right now.</p>
            </div>
            <Link to="/internships" className="btn btn-outline btn-sm">View all</Link>
          </div>
          {featured === null ? (
            <Loader label="Loading featured internships…" />
          ) : (
            <div className="grid grid-3">
              {featured.map((i) => <InternshipCard key={i.id} internship={i} />)}
            </div>
          )}
        </div>
      </section>

      {/* How it works */}
      <section className="section-tight" style={{ background: 'var(--color-cream)', borderTop: '1px solid var(--color-border)', borderBottom: '1px solid var(--color-border)' }}>
        <div className="container">
          <h2 className="text-center">How CampusConnect works</h2>
          <p className="text-center" style={{ maxWidth: 520, margin: '0 auto 40px' }}>
            From profile to placement, every step happens in one connected workflow.
          </p>
          <div className="grid grid-4">
            {STEPS.map((s, idx) => (
              <div key={s.title} className="card card-pad">
                <div className="flex-between" style={{ marginBottom: 14 }}>
                  <div style={{
                    width: 42, height: 42, borderRadius: 12, background: 'var(--color-secondary)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-primary-dark)',
                  }}
                  >
                    <s.icon size={19} />
                  </div>
                  <span className="text-sm text-soft" style={{ fontWeight: 700 }}>{String(idx + 1).padStart(2, '0')}</span>
                </div>
                <h4>{s.title}</h4>
                <p className="text-sm mb-0">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="section">
        <div className="container">
          <h2 className="text-center">Why students choose CampusConnect</h2>
          <div className="grid grid-4" style={{ marginTop: 36 }}>
            {BENEFITS.map((b) => (
              <div key={b.title} className="flex-col" style={{ alignItems: 'flex-start' }}>
                <div style={{
                  width: 46, height: 46, borderRadius: 13, background: 'var(--color-secondary)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-primary-dark)', marginBottom: 14,
                }}
                >
                  <b.icon size={21} />
                </div>
                <h4>{b.title}</h4>
                <p className="text-sm">{b.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust & verification */}
      <section className="section-tight" style={{ background: 'var(--color-text)', color: '#F1E8EA' }}>
        <div className="container grid grid-2" style={{ alignItems: 'center', gap: 40 }}>
          <div>
            <span className="badge badge-sage" style={{ marginBottom: 16 }}>
              <BadgeCheck size={13} /> Verification system
            </span>
            <h2 style={{ color: '#fff' }}>Trust, built into every listing</h2>
            <p style={{ color: '#D9C7CB' }}>
              Every internship submitted by a recruiter goes through an administrator review before it earns a
              verified badge. Students can also report suspicious or misleading listings directly from the
              internship page.
            </p>
            <p className="text-sm" style={{ color: '#C9B4B9', fontStyle: 'italic' }}>
              A verification badge means the listing has passed the website&apos;s review process. Users should
              still exercise care before sharing personal information.
            </p>
          </div>
          <div className="grid" style={{ gap: 16 }}>
            <div className="card card-pad" style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)' }}>
              <div className="flex gap-sm" style={{ alignItems: 'center', marginBottom: 6 }}>
                <ShieldCheck size={18} color="var(--color-sage)" />
                <strong style={{ color: '#fff' }}>Company identity checked</strong>
              </div>
              <p className="text-sm" style={{ color: '#D9C7CB', margin: 0 }}>Every new recruiter account and listing is reviewed before publishing.</p>
            </div>
            <div className="card card-pad" style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)' }}>
              <div className="flex gap-sm" style={{ alignItems: 'center', marginBottom: 6 }}>
                <Target size={18} color="var(--color-sage)" />
                <strong style={{ color: '#fff' }}>Report anything suspicious</strong>
              </div>
              <p className="text-sm" style={{ color: '#D9C7CB', margin: 0 }}>Flag misleading or expired listings in one click — admins investigate every report.</p>
            </div>
          </div>
        </div>
      </section>

      {/* SDG 8 */}
      <section className="section">
        <div className="container grid grid-2" style={{ alignItems: 'center', gap: 48 }}>
          <div>
            <span className="badge badge-neutral" style={{ marginBottom: 16 }}>SDG 8 · Decent Work and Economic Growth</span>
            <h2>Supporting fair access to meaningful work</h2>
            <p>
              Across 840 engineering students in 12 sections, opportunities are often scattered and hard to verify.
              CampusConnect centralizes discovery, surfaces verified listings and gives every student equal visibility
              into real opportunities — in direct support of SDG 8&apos;s goal of inclusive, productive employment.
            </p>
          </div>
          <div className="card card-pad" style={{ background: 'var(--color-secondary)', border: 'none' }}>
            <div className="flex gap-md" style={{ alignItems: 'flex-start' }}>
              <Building2 size={28} color="var(--color-primary-dark)" />
              <div>
                <h4 style={{ marginBottom: 4 }}>One platform, three roles</h4>
                <p className="text-sm mb-0">
                  Students discover and apply, companies publish and manage listings, and administrators verify
                  every opportunity — all working from the same trusted source of truth.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section-tight">
        <div className="container card card-pad text-center" style={{ background: 'var(--color-primary)', border: 'none', padding: '56px 24px' }}>
          <h2 style={{ color: '#fff' }}>Ready to find your next internship?</h2>
          <p style={{ color: 'rgba(255,255,255,0.85)', maxWidth: 440, margin: '0 auto 24px' }}>
            Create your free student profile and start applying in minutes.
          </p>
          <Link to="/register" className="btn" style={{ background: '#fff', color: 'var(--color-primary-dark)' }}>
            Create your account <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </div>
  );
}
