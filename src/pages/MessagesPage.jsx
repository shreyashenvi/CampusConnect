import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MessageSquareOff } from 'lucide-react';
import ConversationList from '../components/chat/ConversationList';
import MessageThread from '../components/chat/MessageThread';
import Loader from '../components/common/Loader';
import EmptyState from '../components/common/EmptyState';
import { useAuth } from '../context/AuthContext';
import {
  listConversationsForUser, listMessagesForConversation, sendMessage,
} from '../services/messageService';
import { getUserById } from '../services/userService';
import { getInternshipById } from '../services/internshipService';
import { createNotification } from '../services/notificationService';

export default function MessagesPage() {
  const { user } = useAuth();
  const [params] = useSearchParams();
  const [conversations, setConversations] = useState(null);
  const [selectedId, setSelectedId] = useState(params.get('c') || null);
  const [messages, setMessages] = useState([]);

  const loadConversations = async () => {
    const raw = await listConversationsForUser(user.id);
    const enriched = await Promise.all(raw.map(async (c) => {
      const otherId = c.senderId === user.id ? c.receiverId : c.senderId;
      const [otherUser, internship] = await Promise.all([getUserById(otherId), getInternshipById(c.internshipId)]);
      return { ...c, otherUser, internship };
    }));
    setConversations(enriched);
    if (!selectedId && enriched.length) setSelectedId(enriched[0].conversationId);
  };

  useEffect(() => { loadConversations(); }, [user.id]);

  useEffect(() => {
    if (!selectedId) return;
    listMessagesForConversation(selectedId).then(setMessages);
  }, [selectedId]);

  if (conversations === null) return <Loader fullPage label="Loading messages…" />;

  const selected = conversations.find((c) => c.conversationId === selectedId);

  const handleSend = async (text) => {
    if (!selected) return;
    const otherId = selected.senderId === user.id ? selected.receiverId : selected.senderId;
    const msg = await sendMessage({
      conversationId: selectedId, internshipId: selected.internshipId, senderId: user.id, receiverId: otherId, text,
    });
    setMessages((prev) => [...prev, msg]);
    await createNotification({
      userId: otherId, type: 'message', message: `${user.fullName || user.companyName} sent you a new message.`, internshipId: selected.internshipId,
    });
    loadConversations();
  };

  return (
    <div>
      <h1 className="mb-0">Messages</h1>
      <p style={{ marginBottom: 22 }}>Conversations with {user.role === 'student' ? 'recruiters' : 'applicants'} about specific internships.</p>

      {conversations.length === 0 ? (
        <EmptyState
          icon={MessageSquareOff}
          title="No conversations yet"
          message={user.role === 'student'
            ? 'Once a recruiter messages you about an application, it will show up here.'
            : 'Once you message a candidate about an application, it will show up here.'}
        />
      ) : (
        <div className="card" style={{ display: 'grid', gridTemplateColumns: '300px 1fr', minHeight: 520, overflow: 'hidden' }}>
          <div style={{ borderRight: '1px solid var(--color-border)' }}>
            <ConversationList conversations={conversations} selectedId={selectedId} onSelect={setSelectedId} />
          </div>
          <div>
            {selected ? (
              <MessageThread
                messages={messages}
                currentUserId={user.id}
                otherUser={selected.otherUser}
                internshipTitle={selected.internship?.title}
                onSend={handleSend}
              />
            ) : (
              <div className="flex-center" style={{ height: '100%' }}>
                <p className="text-sm text-soft">Select a conversation to view messages.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
