import { useEffect, useState, useRef } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Search, FileText, Bookmark, MessageSquare, Bell, User,
  Building2, PlusCircle, Users, ShieldAlert, GraduationCap, LogOut, Menu,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ROLES } from '../../utils/constants';
import { listNotificationsForUser, markNotificationRead } from '../../services/notificationService';
import { timeAgo } from '../../utils/dateUtils';

const NAV = {
  [ROLES.STUDENT]: [
    { to: '/student/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/internships', label: 'Explore Internships', icon: Search },
    { to: '/student/applications', label: 'My Applications', icon: FileText },
    { to: '/student/saved', label: 'Saved Internships', icon: Bookmark },
    { to: '/messages', label: 'Messages', icon: MessageSquare },
    { to: '/notifications', label: 'Notifications', icon: Bell },
    { to: '/student/profile', label: 'Profile', icon: User },
  ],
  [ROLES.RECRUITER]: [
    { to: '/recruiter/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/recruiter/listings', label: 'My Listings', icon: Building2 },
    { to: '/recruiter/listings/new', label: 'Post Internship', icon: PlusCircle },
    { to: '/recruiter/applications', label: 'Applications', icon: FileText },
    { to: '/messages', label: 'Messages', icon: MessageSquare },
    { to: '/notifications', label: 'Notifications', icon: Bell },
    { to: '/recruiter/profile', label: 'Company Profile', icon: User },
  ],
  [ROLES.ADMIN]: [
    { to: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/admin/internships', label: 'Internship Listings', icon: Building2 },
    { to: '/admin/users', label: 'Manage Users', icon: Users },
    { to: '/admin/applications', label: 'Applications', icon: FileText },
    { to: '/admin/reports', label: 'Reports', icon: ShieldAlert },
    { to: '/notifications', label: 'Notifications', icon: Bell },
  ],
};

function NotificationBell({ userId }) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const ref = useRef(null);
  const navigate = useNavigate();

  const load = async () => {
    const list = await listNotificationsForUser(userId);
    setItems(list.slice(0, 6));
  };

  useEffect(() => { load(); }, [userId]);

  useEffect(() => {
    const onClickOutside = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const unreadCount = items.filter((n) => !n.read).length;

  return (
    <div style={{ position: 'relative' }} ref={ref}>
      <button
        type="button"
        className="btn btn-ghost btn-icon"
        onClick={() => setOpen((o) => !o)}
        aria-label="Notifications"
        style={{ position: 'relative' }}
      >
        <Bell size={19} />
        {unreadCount > 0 && (
          <span style={{
            position: 'absolute', top: 4, right: 4, width: 8, height: 8, borderRadius: '50%',
            background: 'var(--color-danger)',
          }}
          />
        )}
      </button>
      {open && (
        <div className="card" style={{
          position: 'absolute', right: 0, top: 46, width: 320, zIndex: 50, padding: 10, maxHeight: 380, overflowY: 'auto',
        }}
        >
          <p className="text-sm" style={{ fontWeight: 700, padding: '6px 8px', margin: 0 }}>Notifications</p>
          {items.length === 0 && <p className="text-sm text-soft" style={{ padding: 8 }}>No notifications yet.</p>}
          {items.map((n) => (
            <button
              type="button"
              key={n.id}
              onClick={async () => {
                if (!n.read) await markNotificationRead(n.id);
                setOpen(false);
                navigate('/notifications');
              }}
              style={{
                display: 'block', width: '100%', textAlign: 'left', padding: '10px 8px', borderRadius: 10,
                background: n.read ? 'transparent' : 'var(--color-secondary)', border: 'none', cursor: 'pointer', marginBottom: 2,
              }}
            >
              <p className="text-sm" style={{ margin: 0, color: 'var(--color-text)' }}>{n.message}</p>
              <span className="text-sm text-soft">{timeAgo(n.timestamp)}</span>
            </button>
          ))}
          <NavLink to="/notifications" onClick={() => setOpen(false)} className="text-sm" style={{ display: 'block', padding: '8px', fontWeight: 600, color: 'var(--color-primary-dark)' }}>
            View all notifications
          </NavLink>
        </div>
      )}
    </div>
  );
}

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navItems = NAV[user?.role] || [];

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const displayName = user?.fullName || user?.companyName || 'User';
  const initials = displayName.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <aside className={`dash-sidebar${sidebarOpen ? ' open' : ''}`}>
        <div className="flex gap-sm" style={{ alignItems: 'center', padding: '22px 20px 26px' }}>
          <span style={{
            width: 34, height: 34, borderRadius: 10, background: 'var(--color-primary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
          >
            <GraduationCap size={18} color="#fff" />
          </span>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.1rem' }}>CampusConnect</span>
        </div>
        <nav className="flex-col gap-sm" style={{ padding: '0 12px' }}>
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => `dash-nav-link${isActive ? ' active' : ''}`}
            >
              <Icon size={17} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div style={{ marginTop: 'auto', padding: '16px 20px' }}>
          <button type="button" onClick={handleLogout} className="btn btn-ghost btn-block" style={{ justifyContent: 'flex-start' }}>
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>

      {sidebarOpen && <div className="dash-overlay" onClick={() => setSidebarOpen(false)} />}

      <div className="dash-main">
        <header className="dash-topbar">
          <button type="button" className="btn btn-ghost btn-icon dash-menu-btn" onClick={() => setSidebarOpen(true)} aria-label="Open menu">
            <Menu size={20} />
          </button>
          <span style={{ fontWeight: 700, textTransform: 'capitalize' }}>{user?.role} Dashboard</span>
          <div className="flex gap-md" style={{ alignItems: 'center', marginLeft: 'auto' }}>
            <NotificationBell userId={user?.id} />
            <div className="avatar" style={{ width: 36, height: 36, fontSize: '0.8rem' }}>{initials}</div>
          </div>
        </header>
        <main className="dash-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
