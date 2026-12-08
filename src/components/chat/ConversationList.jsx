import { timeAgo } from '../../utils/dateUtils';

export default function ConversationList({ conversations, selectedId, onSelect }) {
  if (!conversations.length) {
    return <p className="text-sm text-soft" style={{ padding: 20 }}>No conversations yet.</p>;
  }
  return (
    <div className="flex-col" style={{ overflowY: 'auto' }}>
      {conversations.map((c) => {
        const initials = (c.otherUser?.fullName || c.otherUser?.companyName || '?').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
        return (
          <button
            type="button"
            key={c.conversationId}
            onClick={() => onSelect(c.conversationId)}
            className="flex gap-sm"
            style={{
              alignItems: 'flex-start', padding: '14px 16px', border: 'none', textAlign: 'left', cursor: 'pointer',
              background: selectedId === c.conversationId ? 'var(--color-secondary)' : 'transparent',
              borderBottom: '1px solid var(--color-border)',
            }}
          >
            <div className="avatar" style={{ width: 38, height: 38, fontSize: '0.75rem' }}>{initials}</div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div className="flex-between">
                <p style={{ margin: 0, fontWeight: 700, fontSize: '0.9rem' }}>{c.otherUser?.fullName || c.otherUser?.companyName || 'Unknown user'}</p>
                <span className="text-sm text-soft" style={{ flexShrink: 0 }}>{timeAgo(c.timestamp)}</span>
              </div>
              <p className="text-sm text-soft" style={{ margin: '2px 0 0' }}>{c.internship?.title || 'Internship'}</p>
              <p className="text-sm" style={{
                margin: '4px 0 0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: 'var(--color-text-soft)',
              }}
              >
                {c.text}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
