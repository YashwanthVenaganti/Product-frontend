import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getProducts, getCategories, deleteProduct } from '../services/api';
import Pagination from '../components/common/Pagination';
import { useToast } from '../context/useToast';

const fmt = (n) => `₹${Number(n).toLocaleString('en-IN')}`;

export default function ProductList() {
  const navigate = useNavigate();
  const toast = useToast();

  const [products, setProducts]     = useState([]);
  const [categories, setCategories] = useState([]);
  const [total, setTotal]           = useState(0);
  const [page, setPage]             = useState(1);
  const [pages, setPages]           = useState(1);
  const [loading, setLoading]       = useState(true);
  const [catFilter, setCatFilter]   = useState('');
  const [search, setSearch]         = useState('');
  const [deleting, setDeleting]     = useState(null);

  useEffect(() => { getCategories().then(r => setCategories(r.data)); }, []);

  const load = useCallback(() => {
    setLoading(true);
    const params = { page, limit: 12 };
    if (catFilter) params.category = catFilter;
    getProducts(params)
      .then(r => {
        let items = r.data.products || [];
        if (search.trim()) items = items.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));
        setProducts(items);
        setTotal(r.data.total);
        setPages(r.data.pages);
      })
      .finally(() => setLoading(false));
  }, [page, catFilter, search]);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    setDeleting(id);
    try {
      await deleteProduct(id);
      toast('Product deleted');
      load();
    } catch {
      toast('Failed to delete', 'error');
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Products</h1>
          <p className="page-sub">{total} products in catalogue</p>
        </div>
        <Link to="/products/new" className="btn btn-primary"><span>+</span> Add Product</Link>
      </div>

      <div className="page-body">
        {/* Filters bar */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 22, flexWrap: 'wrap' }}>
          <input
            className="form-input" style={{ maxWidth: 280 }}
            placeholder="Search products..."
            value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
          />
          <select className="form-select" style={{ maxWidth: 200 }} value={catFilter} onChange={e => { setCatFilter(e.target.value); setPage(1); }}>
            <option value="">All Categories</option>
            {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
          {(search || catFilter) && (
            <button className="btn btn-ghost" onClick={() => { setSearch(''); setCatFilter(''); setPage(1); }}>Clear</button>
          )}
        </div>

        <div className="card">
          <div className="table-wrap">
            {loading ? (
              <div className="loading-center"><div className="spinner" /></div>
            ) : products.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📦</div>
                <div className="empty-title">No products found</div>
                <div className="empty-sub">Try adjusting your filters or add a new product</div>
              </div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Attributes</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map(p => {
                    const attrEntries = p.attributes ? Object.entries(p.attributes).slice(0, 3) : [];
                    return (
                      <tr key={p._id}>
                        <td>
                          <div style={{ fontWeight: 500, fontSize: '0.88rem' }}>{p.name}</div>
                          <div style={{ fontSize: '0.72rem', color: 'var(--muted2)', fontFamily: 'DM Mono, monospace' }}>{p._id.slice(-8)}</div>
                        </td>
                        <td><span className="badge badge-gray">{p.category?.name || '—'}</span></td>
                        <td><span className="mono">{fmt(p.price)}</span></td>
                        <td>
                          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                            {attrEntries.map(([k, v]) => (
                              <span key={k} className="attr-chip">
                                {Array.isArray(v) ? v.join(', ') : v}
                              </span>
                            ))}
                            {p.attributes && Object.keys(p.attributes).length > 3 && (
                              <span className="attr-chip">+{Object.keys(p.attributes).length - 3}</span>
                            )}
                          </div>
                        </td>
                        <td><span className={`badge ${p.isActive ? 'badge-green' : 'badge-red'}`}>{p.isActive ? 'Active' : 'Inactive'}</span></td>
                        <td>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/products/${p._id}`)}>View</button>
                            <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/products/${p._id}/edit`)}>Edit</button>
                            <button className="btn btn-danger btn-sm" disabled={deleting === p._id} onClick={() => handleDelete(p._id, p.name)}>
                              {deleting === p._id ? '...' : 'Del'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <Pagination page={page} pages={pages} onChange={setPage} />
      </div>
    </div>
  );
}