import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell, BellOff, CheckCheck, AlertTriangle, MessageSquare, FileText, ShieldAlert,
} from 'lucide-react';
import Loader from '../components/common/Loader';
import EmptyState from '../components/common/EmptyState';
import { useAuth } from '../context/AuthContext';
import {
  listNotificationsForUser, markNotificationRead, markAllNotificationsRead, computeDeadlineReminders,
} from '../services/notificationService';
import { listSavedByStudent } from '../services/savedService';
import { listAllInternships } from '../services/internshipService';
import { timeAgo, deadlineLabel } from '../utils/dateUtils';
import { ROLES } from '../utils/constants';

const ICONS = {
  deadline_reminder: AlertTriangle,
  message: MessageSquare,
  status_update: FileText,
  new_application: FileText,
  verification_request: ShieldAlert,
};

export default function NotificationsPage() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState(null);
  const [reminders, setReminders] = useState([]);

  const load = async () => {
    const list = await listNotificationsForUser(user.id);
    setNotifications(list);
    if (user.role === ROLES.STUDENT && user.notificationPrefs?.enabled !== false) {
      const [saved, internships] = await Promise.all([listSavedByStudent(user.id), listAllInternships()]);
      const savedInternships = saved.map((s) => internships.find((i) => i.id === s.internshipId)).filter(Boolean);
      setReminders(computeDeadlineReminders(savedInternships, user.notificationPrefs?.thresholdDays || 3));
    }
  };

  useEffect(() => { load(); }, [user.id]);

  if (!notifications) return <Loader fullPage label="Loading notifications…" />;

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkAll = async () => {
    await markAllNotificationsRead(user.id);
    load();
  };

  return (
    <div style={{ maxWidth: 760 }}>
      <div className="flex-between" style={{ marginBottom: 22, flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h1 className="mb-0">Notifications</h1>
          <p>Stay on top of deadlines, messages and application updates.</p>
        </div>
        {unreadCount > 0 && (
          <button type="button" className="btn btn-outline btn-sm" onClick={handleMarkAll}>
            <CheckCheck size={15} /> Mark all as read
          </button>
        )}
      </div>

      {reminders.length > 0 && (
        <div className="card card-pad" style={{ marginBottom: 22 }}>
          <h3 className="flex gap-sm" style={{ alignItems: 'center' }}><AlertTriangle size={17} color="var(--color-warning)" /> Deadline Reminders</h3>
          <div className="flex-col gap-sm">
            {reminders.map(({ internship, expired }) => (
              <Link
                key={internship.id}
                to={`/internships/${internship.id}`}
                className="flex-between"
                style={{ padding: 12, borderRadius: 10, background: expired ? 'var(--color-danger-bg)' : 'var(--color-warning-bg)' }}
              >
                <span className="text-sm" style={{ fontWeight: 700 }}>{internship.title} · {internship.companyName}</span>
                <span className="text-sm" style={{ color: expired ? 'var(--color-danger)' : 'var(--color-warning)', fontWeight: 700 }}>
                  {deadlineLabel(internship.deadline)}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="card">
        {notifications.length === 0 ? (
          <EmptyState icon={BellOff} title="You're all caught up" message="New notifications will appear here." />
        ) : (
          notifications.map((n) => {
            const Icon = ICONS[n.type] || Bell;
            return (
              <button
                type="button"
                key={n.id}
                onClick={() => { if (!n.read) { markNotificationRead(n.id); load(); } }}
                className="flex gap-md"
                style={{
                  width: '100%', textAlign: 'left', padding: '16px 20px', border: 'none', cursor: 'pointer',
                  borderBottom: '1px solid var(--color-border)', background: n.read ? 'transparent' : 'var(--color-secondary)',
                  alignItems: 'flex-start',
                }}
              >
                <Icon size={17} color="var(--color-primary-dark)" style={{ marginTop: 2, flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0 }}>{n.message}</p>
                  <p className="text-sm text-soft" style={{ margin: '4px 0 0' }}>{timeAgo(n.timestamp)}</p>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
