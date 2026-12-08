export default function EmptyState({ icon: Icon, title, message, action }) {
  return (
    <div className="empty-state">
      {Icon && <Icon size={42} strokeWidth={1.4} />}
      <h3 style={{ marginBottom: 6 }}>{title}</h3>
      {message && <p style={{ maxWidth: 420, margin: '0 auto' }}>{message}</p>}
      {action && <div style={{ marginTop: 18 }}>{action}</div>}
    </div>
  );
}
