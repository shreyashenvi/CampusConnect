import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, GraduationCap, LogOut, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ROLES } from '../../utils/constants';

const DASHBOARD_PATH = {
  [ROLES.STUDENT]: '/student/dashboard',
  [ROLES.RECRUITER]: '/recruiter/dashboard',
  [ROLES.ADMIN]: '/admin/dashboard',
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const links = [
    { to: '/', label: 'Home', end: true },
    { to: '/internships', label: 'Explore Internships' },
    { to: '/about', label: 'About' },
    { to: '/contact', label: 'Contact' },
  ];

  return (
    <header style={{
      position: 'sticky', top: 0, zIndex: 100, background: 'rgba(250, 247, 244, 0.92)',
      backdropFilter: 'blur(8px)', borderBottom: '1px solid var(--color-border)', height: 'var(--header-height)',
    }}
    >
      <div className="container flex-between" style={{ height: '100%' }}>
        <Link to="/" className="flex" style={{ alignItems: 'center', gap: 9 }}>
          <span style={{
            width: 38, height: 38, borderRadius: 11, background: 'var(--color-primary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff',
          }}
          >
            <GraduationCap size={21} />
          </span>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.3rem' }}>
            CampusConnect
          </span>
        </Link>

        <nav className="flex gap-lg" style={{ alignItems: 'center' }}>
          <div className="flex gap-lg nav-links">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                className={({ isActive }) => `text-sm${isActive ? ' nav-active' : ''}`}
                style={({ isActive }) => ({ fontWeight: 600, color: isActive ? 'var(--color-primary-dark)' : 'var(--color-text)' })}
              >
                {l.label}
              </NavLink>
            ))}
          </div>

          <div className="flex gap-sm" style={{ alignItems: 'center' }}>
            {user ? (
              <>
                <Link to={DASHBOARD_PATH[user.role] || '/'} className="btn btn-outline btn-sm">
                  <LayoutDashboard size={15} /> Dashboard
                </Link>
                <button type="button" onClick={handleLogout} className="btn btn-ghost btn-sm">
                  <LogOut size={15} /> Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost btn-sm">Login</Link>
                <Link to="/register" className="btn btn-primary btn-sm">Sign Up</Link>
              </>
            )}
          </div>
        </nav>

        <button
          type="button"
          className="btn btn-ghost btn-icon mobile-menu-btn"
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {open && (
        <div className="mobile-menu container flex-col gap-md">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} onClick={() => setOpen(false)} style={{ fontWeight: 600 }}>
              {l.label}
            </NavLink>
          ))}
          <hr className="divider" style={{ margin: '4px 0' }} />
          {user ? (
            <>
              <Link to={DASHBOARD_PATH[user.role] || '/'} onClick={() => setOpen(false)} className="btn btn-outline btn-block">Dashboard</Link>
              <button type="button" onClick={() => { setOpen(false); handleLogout(); }} className="btn btn-ghost btn-block">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={() => setOpen(false)} className="btn btn-ghost btn-block">Login</Link>
              <Link to="/register" onClick={() => setOpen(false)} className="btn btn-primary btn-block">Sign Up</Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}
