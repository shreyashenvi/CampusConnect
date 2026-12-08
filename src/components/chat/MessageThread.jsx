import { useEffect, useRef, useState } from 'react';
import { Send } from 'lucide-react';
import { formatDateTime } from '../../utils/dateUtils';

export default function MessageThread({ messages, currentUserId, otherUser, internshipTitle, onSend }) {
  const [text, setText] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: 'end' });
  }, [messages.length]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    onSend(text);
    setText('');
  };

  return (
    <div className="flex-col" style={{ height: '100%' }}>
      <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--color-border)' }}>
        <p style={{ margin: 0, fontWeight: 700 }}>{otherUser?.fullName || otherUser?.companyName || 'Conversation'}</p>
        <p className="text-sm text-soft" style={{ margin: 0 }}>{internshipTitle}</p>
      </div>

      <div className="flex-col gap-sm" style={{ flex: 1, overflowY: 'auto', padding: 20 }}>
        {messages.map((m) => {
          const mine = m.senderId === currentUserId;
          return (
            <div key={m.id} style={{ display: 'flex', justifyContent: mine ? 'flex-end' : 'flex-start' }}>
              <div style={{
                maxWidth: '72%', padding: '10px 14px', borderRadius: mine ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                background: mine ? 'var(--color-primary)' : 'var(--color-secondary)',
                color: mine ? '#fff' : 'var(--color-text)',
              }}
              >
                <p style={{ margin: 0, fontSize: '0.92rem' }}>{m.text}</p>
                <p style={{
                  margin: '5px 0 0', fontSize: '0.7rem',
                  color: mine ? 'rgba(255,255,255,0.75)' : 'var(--color-text-soft)',
                }}
                >
                  {formatDateTime(m.timestamp)}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSend} className="flex gap-sm" style={{ padding: 16, borderTop: '1px solid var(--color-border)' }}>
        <input
          className="input"
          placeholder="Type a message…"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button type="submit" className="btn btn-primary btn-icon" aria-label="Send message">
          <Send size={17} />
        </button>
      </form>
    </div>
  );
}
