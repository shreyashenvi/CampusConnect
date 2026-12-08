export default function FormField({
  label, error, children, required = false, hint,
}) {
  return (
    <div className="field">
      {label && (
        <label className="label">
          {label}{required && ' *'}
        </label>
      )}
      {children}
      {hint && !error && <div className="text-sm text-soft" style={{ marginTop: 6 }}>{hint}</div>}
      {error && <div className="error-text">{error}</div>}
    </div>
  );
}
