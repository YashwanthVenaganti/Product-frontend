import { useState, useEffect } from 'react';
import { getCategories, createCategory } from '../services/api';
import { useToast } from '../context/useToast';


const ATTR_TYPES = ['text', 'number', 'select', 'multiselect'];

const blankAttr = () => ({ name: '', label: '', type: 'text', options: '', required: false, filterable: true, unit: '' });

export default function Categories() {
  const toast = useToast();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [showForm, setShowForm]     = useState(false);
  const [saving, setSaving]         = useState(false);

  const [form, setForm]   = useState({ name: '', slug: '' });
  const [attrs, setAttrs] = useState([blankAttr()]);

  useEffect(() => { load(); }, []);

  const load = () => {
    setLoading(true);
    getCategories().then(r => setCategories(r.data)).finally(() => setLoading(false));
  };

  const updateAttr = (i, field, val) => {
    setAttrs(a => a.map((item, idx) => idx === i ? { ...item, [field]: val } : item));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.slug.trim()) return toast('Name and slug are required', 'error');

    const attrData = attrs
      .filter(a => a.name.trim() && a.label.trim())
      .map(a => ({
        name:       a.name.trim(),
        label:      a.label.trim(),
        type:       a.type,
        required:   a.required,
        filterable: a.filterable,
        unit:       a.unit.trim() || undefined,
        options:    ['select', 'multiselect'].includes(a.type)
          ? a.options.split(',').map(s => s.trim()).filter(Boolean)
          : [],
      }));

    setSaving(true);
    try {
      await createCategory({ name: form.name, slug: form.slug, attributes: attrData });
      toast('Category created');
      setShowForm(false);
      setForm({ name: '', slug: '' });
      setAttrs([blankAttr()]);
      load();
    } catch (err) {
      toast(err.response?.data?.error || 'Failed to create', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Categories</h1>
          <p className="page-sub">Define categories and their dynamic attributes</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(s => !s)}>
          {showForm ? '✕ Cancel' : '+ New Category'}
        </button>
      </div>

      <div className="page-body">
        {/* Create form */}
        {showForm && (
          <div className="card" style={{ marginBottom: 24 }}>
            <div className="card-header"><span className="card-title">Create New Category</span></div>
            <div className="card-body">
              <form onSubmit={handleSubmit}>
                <div className="form-row" style={{ marginBottom: 20 }}>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Category Name <span className="required">*</span></label>
                    <input className="form-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') }))} placeholder="e.g. Mobile" />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Slug <span className="required">*</span></label>
                    <input className="form-input" value={form.slug} onChange={e => setForm(f => ({ ...f, slug: e.target.value }))} placeholder="e.g. mobile" style={{ fontFamily: 'DM Mono, monospace' }} />
                  </div>
                </div>

                <div style={{ marginBottom: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <label className="form-label" style={{ margin: 0 }}>Attributes</label>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => setAttrs(a => [...a, blankAttr()])}>+ Add Attribute</button>
                  </div>

                  {attrs.map((attr, i) => (
                    <div key={i} style={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: 16, marginBottom: 10 }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 120px', gap: 12, marginBottom: 10 }}>
                        <div>
                          <label className="form-label">Field name</label>
                          <input className="form-input" value={attr.name} onChange={e => updateAttr(i, 'name', e.target.value.toLowerCase().replace(/\s/g, '_'))} placeholder="e.g. ram" style={{ fontFamily: 'DM Mono, monospace' }} />
                        </div>
                        <div>
                          <label className="form-label">Label</label>
                          <input className="form-input" value={attr.label} onChange={e => updateAttr(i, 'label', e.target.value)} placeholder="e.g. RAM (GB)" />
                        </div>
                        <div>
                          <label className="form-label">Type</label>
                          <select className="form-select" value={attr.type} onChange={e => updateAttr(i, 'type', e.target.value)}>
                            {ATTR_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                          </select>
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto auto auto', gap: 12, alignItems: 'center' }}>
                        {['select', 'multiselect'].includes(attr.type) && (
                          <div>
                            <label className="form-label">Options <span style={{ fontWeight: 400 }}>(comma separated)</span></label>
                            <input className="form-input" value={attr.options} onChange={e => updateAttr(i, 'options', e.target.value)} placeholder="4GB, 8GB, 12GB" />
                          </div>
                        )}
                        {attr.type === 'number' && (
                          <div>
                            <label className="form-label">Unit</label>
                            <input className="form-input" value={attr.unit} onChange={e => updateAttr(i, 'unit', e.target.value)} placeholder="e.g. GB, mAh" />
                          </div>
                        )}
                        <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: '0.82rem', color: 'var(--muted)', whiteSpace: 'nowrap' }}>
                          <input type="checkbox" checked={attr.required} onChange={e => updateAttr(i, 'required', e.target.checked)} style={{ accentColor: 'var(--amber)' }} />
                          Required
                        </label>
                        <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: '0.82rem', color: 'var(--muted)', whiteSpace: 'nowrap' }}>
                          <input type="checkbox" checked={attr.filterable} onChange={e => updateAttr(i, 'filterable', e.target.checked)} style={{ accentColor: 'var(--amber)' }} />
                          Filterable
                        </label>
                        {attrs.length > 1 && (
                          <button type="button" className="btn btn-danger btn-sm" onClick={() => setAttrs(a => a.filter((_, idx) => idx !== i))}>✕</button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                  <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    {saving ? 'Creating...' : 'Create Category'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Category cards */}
        {loading ? (
          <div className="loading-center"><div className="spinner" /></div>
        ) : categories.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🗂️</div>
            <div className="empty-title">No categories yet</div>
            <div className="empty-sub">Create your first category to define dynamic product attributes</div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
            {categories.map(cat => (
              <div key={cat._id} className="card">
                <div className="card-header">
                  <div>
                    <span className="card-title">{cat.name}</span>
                    <span className="mono" style={{ marginLeft: 10, fontSize: '0.75rem' }}>/{cat.slug}</span>
                  </div>
                  <span className="badge badge-amber">{cat.attributes.length} attrs</span>
                </div>
                <div className="card-body" style={{ padding: '14px 18px' }}>
                  {cat.attributes.map(a => (
                    <div key={a.name} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                      <span className="badge badge-gray" style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.68rem' }}>{a.type}</span>
                      <span style={{ fontSize: '0.84rem', flex: 1 }}>{a.label}</span>
                      <div style={{ display: 'flex', gap: 4 }}>
                        {a.required   && <span className="badge badge-amber" style={{ fontSize: '0.65rem' }}>req</span>}
                        {a.filterable && <span className="badge badge-green" style={{ fontSize: '0.65rem' }}>filter</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}