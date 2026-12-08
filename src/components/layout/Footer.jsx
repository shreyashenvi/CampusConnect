import { Link } from 'react-router-dom';
import { GraduationCap, Mail, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer style={{ background: 'var(--color-text)', color: '#F1E8EA', padding: '56px 0 28px', marginTop: 80 }}>
      <div className="container">
        <div className="grid grid-4" style={{ marginBottom: 40 }}>
          <div>
            <div className="flex gap-sm" style={{ alignItems: 'center', marginBottom: 14 }}>
              <span style={{
                width: 34, height: 34, borderRadius: 10, background: 'var(--color-primary)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
              >
                <GraduationCap size={18} color="#fff" />
              </span>
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.15rem', color: '#fff' }}>
                CampusConnect
              </span>
            </div>
            <p style={{ color: '#D9C7CB', fontSize: '0.9rem' }}>
              Find the right internship. Take the next step in your career.
            </p>
          </div>

          <div>
            <h4 style={{ color: '#fff', fontSize: '1rem', marginBottom: 14 }}>Platform</h4>
            <ul className="flex-col gap-sm">
              <li><Link to="/internships" style={{ color: '#D9C7CB' }}>Explore Internships</Link></li>
              <li><Link to="/register" style={{ color: '#D9C7CB' }}>For Students</Link></li>
              <li><Link to="/register" style={{ color: '#D9C7CB' }}>For Companies</Link></li>
            </ul>
          </div>

          <div>
            <h4 style={{ color: '#fff', fontSize: '1rem', marginBottom: 14 }}>Company</h4>
            <ul className="flex-col gap-sm">
              <li><Link to="/about" style={{ color: '#D9C7CB' }}>About Us</Link></li>
              <li><Link to="/contact" style={{ color: '#D9C7CB' }}>Contact</Link></li>
            </ul>
          </div>

          <div>
            <h4 style={{ color: '#fff', fontSize: '1rem', marginBottom: 14 }}>Get in Touch</h4>
            <ul className="flex-col gap-sm">
              <li className="flex gap-sm" style={{ color: '#D9C7CB', alignItems: 'center' }}>
                <Mail size={15} /> hello@campusconnect.edu
              </li>
              <li className="flex gap-sm" style={{ color: '#D9C7CB', alignItems: 'center' }}>
                <MapPin size={15} /> Coimbatore, India
              </li>
            </ul>
          </div>
        </div>

        <div style={{ borderTop: '1px solid rgba(255,255,255,0.12)', paddingTop: 22 }}>
          <p className="text-sm" style={{ color: '#C9B4B9', margin: 0 }}>
            © {new Date().getFullYear()} CampusConnect. A student project in support of SDG 8 — Decent Work and Economic Growth.
          </p>
        </div>
      </div>
    </footer>
  );
}
