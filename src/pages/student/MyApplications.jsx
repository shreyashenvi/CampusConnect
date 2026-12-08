import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FileText, ExternalLink, MessageSquare } from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { listApplicationsByStudent } from '../../services/applicationService';
import { listAllInternships } from '../../services/internshipService';
import { sendMessage, buildConversationId } from '../../services/messageService';
import { createNotification } from '../../services/notificationService';
import { formatDate } from '../../utils/dateUtils';
import { APPLICATION_STATUSES } from '../../utils/constants';

export default function MyApplications() {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [rows, setRows] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [messageTarget, setMessageTarget] = useState(null);
  const [messageText, setMessageText] = useState('');

  useEffect(() => {
    (async () => {
      const [applications, internships] = await Promise.all([
        listApplicationsByStudent(user.id),
        listAllInternships(),
      ]);
      const merged = applications
        .map((a) => ({ ...a, internship: internships.find((i) => i.id === a.internshipId) }))
        .sort((a, b) => new Date(b.appliedAt?.toDate ? b.appliedAt.toDate() : b.appliedAt) - new Date(a.appliedAt?.toDate ? a.appliedAt.toDate() : a.appliedAt));
      setRows(merged);
    })();
  }, [user.id]);

  if (!rows) return <Loader fullPage label="Loading your applications…" />;

  const visible = statusFilter ? rows.filter((r) => r.status === statusFilter) : rows;

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!messageText.trim() || !messageTarget?.internship) return;
    const conversationId = buildConversationId(user.id, messageTarget.internship.recruiterId, messageTarget.internshipId);
    await sendMessage({
      conversationId,
      internshipId: messageTarget.internshipId,
      senderId: user.id,
      receiverId: messageTarget.internship.recruiterId,
      text: messageText,
    });
    await createNotification({
      userId: messageTarget.internship.recruiterId,
      type: 'message',
      message: `${user.fullName} sent you a new message about "${messageTarget.internship.title}".`,
      internshipId: messageTarget.internshipId,
    });
    toast.success('Message sent.');
    setMessageTarget(null);
    setMessageText('');
    navigate(`/messages?c=${conversationId}`);
  };

  return (
    <div>
      <div className="flex-between" style={{ marginBottom: 22, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="mb-0">My Applications</h1>
          <p>Track the progress of every internship you&apos;ve applied to.</p>
        </div>
        <select className="select" style={{ width: 200 }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All Statuses</option>
          {APPLICATION_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No applications yet"
          message="Once you apply to internships, you'll be able to track their status here."
          action={<Link to="/internships" className="btn btn-primary btn-sm">Explore Internships</Link>}
        />
      ) : (
        <div className="card" style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 640 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                {['Internship', 'Company', 'Applied On', 'Status', ''].map((h) => (
                  <th key={h} className="text-sm text-soft" style={{ textAlign: 'left', padding: '14px 18px', fontWeight: 700 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map((row) => (
                <tr key={row.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <td style={{ padding: '14px 18px', fontWeight: 600 }}>{row.internship?.title || 'Listing removed'}</td>
                  <td style={{ padding: '14px 18px' }} className="text-sm">{row.internship?.companyName || '—'}</td>
                  <td style={{ padding: '14px 18px' }} className="text-sm">{formatDate(row.appliedAt)}</td>
                  <td style={{ padding: '14px 18px' }}><StatusBadge status={row.status} /></td>
                  <td style={{ padding: '14px 18px' }}>
                    <div className="flex gap-sm">
                      {row.internship && (
                        <Link to={`/internships/${row.internship.id}`} className="text-sm flex gap-sm" style={{ color: 'var(--color-primary-dark)', fontWeight: 600, alignItems: 'center' }}>
                          View <ExternalLink size={13} />
                        </Link>
                      )}
                      {row.internship && (
                        <button type="button" className="btn btn-ghost btn-icon" title="Message recruiter" onClick={() => setMessageTarget(row)}>
                          <MessageSquare size={15} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {messageTarget && (
        <Modal title={`Message ${messageTarget.internship?.companyName || 'recruiter'}`} onClose={() => setMessageTarget(null)}>
          <form onSubmit={handleSendMessage}>
            <textarea className="textarea" value={messageText} onChange={(e) => setMessageText(e.target.value)} placeholder="Write your message…" />
            <button type="submit" className="btn btn-primary btn-block" style={{ marginTop: 14 }}>Send Message</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
