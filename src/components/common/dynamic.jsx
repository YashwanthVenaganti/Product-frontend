/**
 * DynamicField — renders the correct input based on attribute.type
 * Types: text | number | select | multiselect
 */
export default function DynamicField({ attr, value, onChange, error }) {
  const handleMulti = (option) => {
    const current = Array.isArray(value) ? value : [];
    const next = current.includes(option)
      ? current.filter(v => v !== option)
      : [...current, option];
    onChange(next);
  };

  return (
    <div className={`form-group attr-field-${attr.type}`}>
      <label className="form-label">
        {attr.label}
        {attr.required && <span className="required">*</span>}
        {attr.unit && <span style={{ color: 'var(--muted2)', fontWeight: 400, marginLeft: 4 }}>({attr.unit})</span>}
      </label>

      {/* ── text ── */}
      {attr.type === 'text' && (
        <input
          className="form-input"
          type="text"
          value={value || ''}
          onChange={e => onChange(e.target.value)}
          placeholder={`Enter ${attr.label.toLowerCase()}`}
        />
      )}

      {/* ── number ── */}
      {attr.type === 'number' && (
        <input
          className="form-input"
          type="number"
          value={value || ''}
          onChange={e => onChange(e.target.value ? Number(e.target.value) : '')}
          placeholder={`Enter ${attr.label.toLowerCase()}`}
          style={{ fontFamily: 'DM Mono, monospace' }}
        />
      )}

      {/* ── select ── */}
      {attr.type === 'select' && (
        <select
          className="form-select"
          value={value || ''}
          onChange={e => onChange(e.target.value)}
        >
          <option value="">Select {attr.label}</option>
          {(attr.options || []).map(opt => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      )}

      {/* ── multiselect ── */}
      {attr.type === 'multiselect' && (
        <div className="checkbox-group">
          {(attr.options || []).map(opt => {
            const selected = Array.isArray(value) && value.includes(opt);
            return (
              <label key={opt} className={`checkbox-chip ${selected ? 'selected' : ''}`}>
                <input type="checkbox" checked={selected} onChange={() => handleMulti(opt)} />
                {opt}
              </label>
            );
          })}
        </div>
      )}

      {error && <div className="form-error">{error}</div>}
    </div>
  );
}