import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getCategories, getCategoryAttrs, createProduct, updateProduct, getProductById } from '../services/api';

import { useToast } from '../context/useToast';
import DynamicField from '../components/common/dynamic';

export default function ProductForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const toast = useToast();

  const [categories, setCategories] = useState([]);
  const [attrs, setAttrs]           = useState([]);
  const [loading, setLoading]       = useState(false);
  const [attrLoading, setAttrLoading] = useState(false);
  const [errors, setErrors]         = useState({});

  const [form, setForm] = useState({
    name: '', category: '', price: '', description: '', images: '', isActive: true,
  });
  const [attrValues, setAttrValues] = useState({});

  // Load categories on mount
  useEffect(() => {
    getCategories().then(r => setCategories(r.data));
  }, []);

  // If editing, load product
  useEffect(() => {
    if (!isEdit) return;
    getProductById(id).then(r => {
      const p = r.data.data;
      setForm({
        name: p.name, category: p.category._id, price: p.price,
        description: p.description || '', images: (p.images || []).join(', '), isActive: p.isActive,
      });
      const av = {};
      if (p.attributes) p.attributes.forEach((v, k) => { av[k] = v; });
      setAttrValues(av);
      loadAttrsForCategory(p.category._id);
    });
  }, [id]);

  const loadAttrsForCategory = async (catId) => {
    const cat = categories.find(c => c._id === catId) || await getCategories().then(r => r.data.find(c => c._id === catId));
    if (!cat) return;
    setAttrLoading(true);
    getCategoryAttrs(cat.slug)
      .then(r => setAttrs(r.data.attributes || []))
      .finally(() => setAttrLoading(false));
  };

  const handleCategoryChange = (e) => {
    const catId = e.target.value;
    setForm(f => ({ ...f, category: catId }));
    setAttrValues({});
    setAttrs([]);
    if (catId) loadAttrsForCategory(catId);
  };

  const setAttr = (name, val) => {
    setAttrValues(v => ({ ...v, [name]: val }));
    setErrors(e => ({ ...e, [name]: null }));
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim())     errs.name     = 'Product name is required';
    if (!form.category)        errs.category = 'Select a category';
    if (!form.price || isNaN(form.price) || Number(form.price) <= 0) errs.price = 'Enter a valid price';
    attrs.forEach(a => {
      if (a.required) {
        const v = attrValues[a.name];
        if (!v || (Array.isArray(v) && v.length === 0)) errs[a.name] = `${a.label} is required`;
      }
    });
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const body = {
        name:        form.name.trim(),
        category:    form.category,
        price:       Number(form.price),
        description: form.description.trim(),
        images:      form.images ? form.images.split(',').map(s => s.trim()).filter(Boolean) : [],
        isActive:    form.isActive,
        attributes:  attrValues,
      };
      if (isEdit) {
        await updateProduct(id, body);
        toast('Product updated successfully');
      } else {
        await createProduct(body);
        toast('Product created successfully');
      }
      navigate('/products');
    } catch (err) {
      toast(err.response?.data?.error || 'Something went wrong', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{isEdit ? 'Edit Product' : 'Add Product'}</h1>
          <p className="page-sub">
            {form.category
              ? `${attrs.length} dynamic fields loaded for selected category`
              : 'Select a category to load dynamic attribute fields'}
          </p>
        </div>
        <button className="btn btn-ghost" onClick={() => navigate('/products')}>← Back</button>
      </div>

      <div className="page-body">
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24 }}>

            {/* Left — core fields */}
            <div>
              <div className="card" style={{ marginBottom: 20 }}>
                <div className="card-header"><span className="card-title">Basic Information</span></div>
                <div className="card-body">
                  <div className="form-group">
                    <label className="form-label">Product Name <span className="required">*</span></label>
                    <input className="form-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Samsung Galaxy S24" />
                    {errors.name && <div className="form-error">{errors.name}</div>}
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Category <span className="required">*</span></label>
                      <select className="form-select" value={form.category} onChange={handleCategoryChange}>
                        <option value="">Select category</option>
                        {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                      </select>
                      {errors.category && <div className="form-error">{errors.category}</div>}
                    </div>

                    <div className="form-group">
                      <label className="form-label">Price (₹) <span className="required">*</span></label>
                      <input className="form-input" type="number" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} placeholder="79999" style={{ fontFamily: 'DM Mono, monospace' }} />
                      {errors.price && <div className="form-error">{errors.price}</div>}
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Description</label>
                    <textarea className="form-textarea" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Product description..." />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Image URLs <span style={{ fontWeight: 400, color: 'var(--muted2)' }}>(comma separated)</span></label>
                    <input className="form-input" value={form.images} onChange={e => setForm(f => ({ ...f, images: e.target.value }))} placeholder="https://..." />
                  </div>
                </div>
              </div>

              {/* Dynamic attribute fields */}
              {form.category && (
                <div className="card">
                  <div className="card-header">
                    <span className="card-title">
                      Category Attributes
                      {attrs.length > 0 && <span className="badge badge-amber" style={{ marginLeft: 10 }}>{attrs.length} fields</span>}
                    </span>
                    {attrLoading && <div className="spinner" />}
                  </div>
                  <div className="card-body">
                    {attrLoading ? (
                      <div className="loading-center"><div className="spinner" /></div>
                    ) : attrs.length === 0 ? (
                      <div className="empty-state" style={{ padding: '30px 0' }}>
                        <div className="empty-sub">No attributes defined for this category</div>
                      </div>
                    ) : (
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 20px' }}>
                        {attrs.map(attr => (
                          <div key={attr.name} style={attr.type === 'multiselect' ? { gridColumn: '1 / -1' } : {}}>
                            <DynamicField
                              attr={attr}
                              value={attrValues[attr.name]}
                              onChange={val => setAttr(attr.name, val)}
                              error={errors[attr.name]}
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Right — status + submit */}
            <div>
              <div className="card" style={{ marginBottom: 16 }}>
                <div className="card-header"><span className="card-title">Publish</span></div>
                <div className="card-body">
                  <div className="form-group" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 0 }}>
                    <label className="form-label" style={{ margin: 0 }}>Status</label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                      <input type="checkbox" checked={form.isActive} onChange={e => setForm(f => ({ ...f, isActive: e.target.checked }))} style={{ accentColor: 'var(--amber)', width: 16, height: 16 }} />
                      <span style={{ fontSize: '0.85rem', color: form.isActive ? 'var(--green)' : 'var(--muted)' }}>
                        {form.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </label>
                  </div>

                  <div className="divider" />

                  <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={loading}>
                    {loading ? <div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> : null}
                    {isEdit ? 'Update Product' : 'Create Product'}
                  </button>
                  <button type="button" className="btn btn-ghost" style={{ width: '100%', justifyContent: 'center', marginTop: 8 }} onClick={() => navigate('/products')}>
                    Cancel
                  </button>
                </div>
              </div>

              {/* Attribute legend */}
              {attrs.length > 0 && (
                <div className="card">
                  <div className="card-header"><span className="card-title">Field Types</span></div>
                  <div className="card-body" style={{ padding: '14px 18px' }}>
                    {[['text', 'var(--blue)', 'Free text input'], ['number', 'var(--amber)', 'Numeric value'], ['select', 'var(--green)', 'Single choice'], ['multiselect', 'var(--muted)', 'Multiple choices']].map(([type, color, desc]) => (
                      <div key={type} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, fontSize: '0.78rem' }}>
                        <span style={{ width: 8, height: 8, borderRadius: 2, background: color, flexShrink: 0 }} />
                        <span style={{ color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600, minWidth: 80 }}>{type}</span>
                        <span style={{ color: 'var(--muted2)' }}>{desc}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}