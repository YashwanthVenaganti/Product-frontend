import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getProductById, deleteProduct } from '../services/api';
import { useToast } from '../context/useToast';


const fmt = (n) => `₹${Number(n).toLocaleString('en-IN')}`;

export default function ProductDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const toast = useToast();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getProductById(id)
            .then(r => setProduct(r.data.data))
            .catch(() => toast('Product not found', 'error'))
            .finally(() => setLoading(false));
    }, [id, toast]); 

    const handleDelete = async () => {
        if (!window.confirm(`Delete "${product.name}"?`)) return;
        try {
            await deleteProduct(id);
            toast('Product deleted');
            navigate('/products');
        } catch {
            toast('Failed to delete', 'error');
        }
    };

    if (loading) return <div className="loading-center" style={{ marginTop: 80 }}><div className="spinner" /></div>;
    if (!product) return <div className="page-body"><div className="empty-state"><div className="empty-title">Product not found</div></div></div>;

    const attrs = product.attributes ? Object.entries(product.attributes) : [];
    const categoryAttrs = product.category?.attributes || [];

    const getLabel = (name) => categoryAttrs.find(a => a.name === name)?.label || name;

    return (
        <div>
            <div className="page-header">
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/products')}>← Products</button>
                        <span style={{ color: 'var(--muted2)' }}>/</span>
                        <span className="badge badge-gray">{product.category?.name}</span>
                    </div>
                    <h1 className="page-title">{product.name}</h1>
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                    <Link to={`/products/${id}/edit`} className="btn btn-ghost">Edit</Link>
                    <button className="btn btn-danger" onClick={handleDelete}>Delete</button>
                </div>
            </div>

            <div className="page-body">
                <div className="detail-layout">
                    {/* Left */}
                    <div>
                        <div className="detail-img">
                            {product.images?.[0]
                                ? <img src={product.images[0]} alt={product.name} style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain' }} />
                                : <span>🖼️</span>}
                        </div>

                        {product.description && (
                            <div className="detail-section">
                                <div className="detail-section-title">Description</div>
                                <p style={{ fontSize: '0.88rem', color: 'var(--muted)', lineHeight: 1.7 }}>{product.description}</p>
                            </div>
                        )}

                        {/* Dynamic specs */}
                        {attrs.length > 0 && (
                            <div className="detail-section">
                                <div className="detail-section-title">Specifications</div>
                                {attrs.map(([key, val]) => (
                                    <div className="spec-row" key={key}>
                                        <span className="spec-key">{getLabel(key)}</span>
                                        <span className="spec-val">{Array.isArray(val) ? val.join(', ') : String(val)}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Right */}
                    <div>
                        <div className="card" style={{ marginBottom: 16 }}>
                            <div className="card-body">
                                <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                                    <span className={`badge ${product.isActive ? 'badge-green' : 'badge-red'}`}>{product.isActive ? 'Active' : 'Inactive'}</span>
                                    <span className="badge badge-amber">{product.category?.name}</span>
                                </div>
                                <div className="detail-price">{fmt(product.price)}</div>
                                <div style={{ fontSize: '0.78rem', color: 'var(--muted2)', fontFamily: 'DM Mono, monospace' }}>ID: {product._id}</div>

                                <div className="divider" />

                                {/* Quick attrs */}
                                {attrs.slice(0, 4).map(([key, val]) => (
                                    <div key={key} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.83rem', marginBottom: 8 }}>
                                        <span style={{ color: 'var(--muted)' }}>{getLabel(key)}</span>
                                        <span style={{ fontFamily: 'DM Mono, monospace', color: 'var(--text)' }}>
                                            {Array.isArray(val) ? val.join(', ') : String(val)}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="card">
                            <div className="card-header"><span className="card-title">Category Schema</span></div>
                            <div className="card-body" style={{ padding: '12px 18px' }}>
                                {categoryAttrs.map(a => (
                                    <div key={a.name} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, fontSize: '0.78rem' }}>
                                        <span className="badge badge-gray" style={{ fontFamily: 'DM Mono, monospace' }}>{a.type}</span>
                                        <span style={{ color: 'var(--text)' }}>{a.label}</span>
                                        {a.required && <span style={{ color: 'var(--amber)', marginLeft: 'auto' }}>required</span>}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}