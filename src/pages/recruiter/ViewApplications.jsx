import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { FileText, ExternalLink, MessageSquare } from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { listApplicationsByRecruiter, updateApplicationStatus } from '../../services/applicationService';
import { listInternshipsByRecruiter } from '../../services/internshipService';
import { getUserById } from '../../services/userService';
import { sendMessage, buildConversationId } from '../../services/messageService';
import { createNotification } from '../../services/notificationService';
import { formatDate } from '../../utils/dateUtils';
import { APPLICATION_STATUSES } from '../../utils/constants';

export default function ViewApplications() {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [rows, setRows] = useState(null);
  const [messageTarget, setMessageTarget] = useState(null);
  const [messageText, setMessageText] = useState('');

  const listingFilter = params.get('listing') || '';

  const load = async () => {
    const [applications, listings] = await Promise.all([
      listApplicationsByRecruiter(user.id),
      listInternshipsByRecruiter(user.id),
    ]);
    const merged = await Promise.all(applications.map(async (a) => ({
      ...a,
      internship: listings.find((l) => l.id === a.internshipId),
      student: await getUserById(a.studentId),
    })));
    merged.sort((a, b) => new Date(b.appliedAt?.toDate ? b.appliedAt.toDate() : b.appliedAt) - new Date(a.appliedAt?.toDate ? a.appliedAt.toDate() : a.appliedAt));
    setRows(merged);
  };

  useEffect(() => { load(); }, [user.id]);

  if (!rows) return <Loader fullPage label="Loading applications…" />;

  const visible = listingFilter ? rows.filter((r) => r.internshipId === listingFilter) : rows;

  const handleStatusChange = async (id, status) => {
    await updateApplicationStatus(id, status);
    const row = rows.find((r) => r.id === id);
    if (row) {
      await createNotification({
        userId: row.studentId,
        type: 'status_update',
        message: `Your application for "${row.internship?.title}" was updated to "${status}".`,
        internshipId: row.internshipId,
      });
    }
    toast.success('Application status updated.');
    load();
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!messageText.trim()) return;
    const conversationId = buildConversationId(messageTarget.studentId, user.id, messageTarget.internshipId);
    await sendMessage({
      conversationId, internshipId: messageTarget.internshipId, senderId: user.id, receiverId: messageTarget.studentId, text: messageText,
    });
    await createNotification({
      userId: messageTarget.studentId, type: 'message', message: `${user.companyName} sent you a new message.`, internshipId: messageTarget.internshipId,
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
          <h1 className="mb-0">Applications</h1>
          <p>Review candidates and manage their application status.</p>
        </div>
        {listingFilter && (
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setParams({})}>Clear listing filter</button>
        )}
      </div>

      {visible.length === 0 ? (
        <EmptyState icon={FileText} title="No applications yet" message="Applications to your listings will appear here." />
      ) : (
        <div className="flex-col gap-md">
          {visible.map((row) => (
            <div key={row.id} className="card card-pad">
              <div className="flex-between" style={{ flexWrap: 'wrap', gap: 14, alignItems: 'flex-start' }}>
                <div style={{ flex: 1, minWidth: 220 }}>
                  <p style={{ margin: 0, fontWeight: 700 }}>{row.student?.fullName || 'Student'}</p>
                  <p className="text-sm text-soft" style={{ margin: '2px 0 8px' }}>
                    Applied to <strong>{row.internship?.title}</strong> · {formatDate(row.appliedAt)}
                  </p>
                  {row.student?.skills?.length > 0 && (
                    <p className="text-sm" style={{ margin: '0 0 8px' }}>
                      Skills: {row.student.skills.join(', ')}
                    </p>
                  )}
                  {row.coverLetter && <p className="text-sm" style={{ fontStyle: 'italic', margin: '0 0 8px' }}>&ldquo;{row.coverLetter}&rdquo;</p>}
                  <a href={row.resumeUrl} target="_blank" rel="noreferrer" className="text-sm flex gap-sm" style={{ color: 'var(--color-primary-dark)', fontWeight: 600, alignItems: 'center', width: 'fit-content' }}>
                    View Resume <ExternalLink size={13} />
                  </a>
                </div>
                <div className="flex-col gap-sm" style={{ alignItems: 'flex-end' }}>
                  <StatusBadge status={row.status} />
                  <select
                    className="select"
                    style={{ width: 170 }}
                    value={row.status}
                    onChange={(e) => handleStatusChange(row.id, e.target.value)}
                  >
                    {APPLICATION_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setMessageTarget(row)}>
                    <MessageSquare size={14} /> Message
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {messageTarget && (
        <Modal title={`Message ${messageTarget.student?.fullName || 'candidate'}`} onClose={() => setMessageTarget(null)}>
          <form onSubmit={handleSendMessage}>
            <textarea className="textarea" value={messageText} onChange={(e) => setMessageText(e.target.value)} placeholder="Write your message…" />
            <button type="submit" className="btn btn-primary btn-block" style={{ marginTop: 14 }}>Send Message</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
