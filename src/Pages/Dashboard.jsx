import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getProducts, getCategories } from '../services/api';

export default function Dashboard() {
  const [stats, setStats] = useState({ products: 0, categories: 0, active: 0 });
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getProducts({ limit: 5 }), getCategories()])
      .then(([pRes, cRes]) => {
        const p = pRes.data;
        setStats({ products: p.total, categories: cRes.data.length, active: p.total });
        setRecent(p.products || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const fmt = (n) => `₹${Number(n).toLocaleString('en-IN')}`;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-sub">Overview of your product catalogue</p>
        </div>
        <Link to="/products/new" className="btn btn-primary">
          <span>+</span> Add Product
        </Link>
      </div>

      <div className="page-body">
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-value">{loading ? '—' : stats.products}</div>
            <div className="stat-label">Total Products</div>
          </div>
          <div className="stat-card">
            <div className="stat-value stat-accent">{loading ? '—' : stats.categories}</div>
            <div className="stat-label">Categories</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{loading ? '—' : stats.active}</div>
            <div className="stat-label">Active Listings</div>
          </div>
          <div className="stat-card">
            <div className="stat-value stat-accent">∞</div>
            <div className="stat-label">Dynamic Attributes</div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">Recent Products</span>
            <Link to="/products" className="btn btn-ghost btn-sm">View All</Link>
          </div>
          <div className="table-wrap">
            {loading ? (
              <div className="loading-center"><div className="spinner" /></div>
            ) : recent.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📦</div>
                <div className="empty-title">No products yet</div>
                <div className="empty-sub">Add your first product to get started</div>
              </div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Status</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map(p => (
                    <tr key={p._id}>
                      <td style={{ fontWeight: 500 }}>{p.name}</td>
                      <td><span className="badge badge-gray">{p.category?.name || '—'}</span></td>
                      <td><span className="mono">{fmt(p.price)}</span></td>
                      <td><span className={`badge ${p.isActive ? 'badge-green' : 'badge-red'}`}>{p.isActive ? 'Active' : 'Inactive'}</span></td>
                      <td><Link to={`/products/${p._id}`} className="btn btn-ghost btn-sm">View</Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}