export default function Loader({ label = 'Loading…', fullPage = false }) {
  return (
    <div
      className="flex-center gap-sm"
      style={fullPage ? { minHeight: '60vh', flexDirection: 'column' } : { padding: '40px 0', flexDirection: 'column' }}
    >
      <div className="spinner" />
      <p className="text-sm" style={{ margin: '10px 0 0' }}>{label}</p>
    </div>
  );
}
