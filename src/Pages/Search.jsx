import { useState, useEffect, useCallback, useRef, startTransition } from 'react';
import { Link } from 'react-router-dom';
import { getCategories, getSearchFilters, searchProducts, getSuggestions } from '../services/api';
import Pagination from '../components/common/Pagination';

const fmt = (n) => `₹${Number(n).toLocaleString('en-IN')}`;
const SORTS = [
    { key: 'newest', label: 'Newest' },
    { key: 'price_asc', label: 'Price ↑' },
    { key: 'price_desc', label: 'Price ↓' },
    { key: 'name_asc', label: 'A–Z' },
];

export default function Search() {
    const [categories, setCategories] = useState([]);
    const [catSlug, setCatSlug] = useState('');
    const [query, setQuery] = useState('');
    const [sortBy, setSortBy] = useState('newest');
    const [filters, setFilters] = useState({});
    const [priceRange, setPriceRange] = useState({ min: '', max: '' });

    const [filterMeta, setFilterMeta] = useState([]);
    const [facets, setFacets] = useState({});
    const [results, setResults] = useState([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [pages, setPages] = useState(1);
    const [loading, setLoading] = useState(false);
    const [suggestions, setSuggestions] = useState([]);
    const [showSug, setShowSug] = useState(false);
    const sugTimer = useRef(null);

    useEffect(() => { getCategories().then(r => setCategories(r.data)); }, []);

    // Load filter metadata when category changes
    useEffect(() => {
        startTransition(() => {
            setFilters({});
            setPriceRange({ min: '', max: '' });
            setFilterMeta([]);
            setFacets({});
        });

        if (!catSlug) return;

        getSearchFilters(catSlug).then(r => {
            setFilterMeta(r.data.filters || []);
        });
    }, [catSlug]);

    const doSearch = useCallback(() => {
        setLoading(true);
        const body = {
            categorySlug: catSlug || undefined,
            query, sortBy, page, limit: 12,
            filters: {
                ...filters,
                ...(priceRange.min || priceRange.max ? { price: { min: priceRange.min || undefined, max: priceRange.max || undefined } } : {}),
            },
        };
        searchProducts(body)
            .then(r => {
                setResults(r.data.results || []);
                setTotal(r.data.total);
                setPages(r.data.pages);
                setFacets(r.data.facets || {});
                if (r.data.availableFilters?.length) setFilterMeta(r.data.availableFilters);
            })
            .finally(() => setLoading(false));
    }, [catSlug, query, sortBy, filters, priceRange, page]);

    useEffect(() => {
        startTransition(() => {
            doSearch();
        });
    }, [doSearch]);

    // Autocomplete
    const handleQueryChange = (val) => {
        setQuery(val);
        clearTimeout(sugTimer.current);
        if (val.length < 2) { setSuggestions([]); return; }
        sugTimer.current = setTimeout(() => {
            getSuggestions(val, catSlug).then(r => {
                setSuggestions(r.data.suggestions || []);
                setShowSug(true);
            });
        }, 300);
    };

    const toggleFilter = (name, value) => {
        setFilters(f => {
            const current = Array.isArray(f[name]) ? f[name] : f[name] ? [f[name]] : [];
            const next = current.includes(value) ? current.filter(v => v !== value) : [...current, value];
            return { ...f, [name]: next.length ? next : undefined };
        });
        setPage(1);
    };

    const isChecked = (name, value) => {
        const f = filters[name];
        return Array.isArray(f) ? f.includes(value) : f === value;
    };

    const clearAll = () => { setFilters({}); setPriceRange({ min: '', max: '' }); setQuery(''); setPage(1); };

    const hasActiveFilters = Object.values(filters).some(v => v) || priceRange.min || priceRange.max || query;

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">Search</h1>
                    <p className="page-sub">Backend-driven search with dynamic filters</p>
                </div>
            </div>

            <div className="page-body">
                {/* Top search bar */}
                <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
                    <div className="search-bar" style={{ flex: 1, position: 'relative' }}>
                        <svg className="search-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" /></svg>
                        <input
                            className="form-input" style={{ paddingLeft: 38 }}
                            placeholder="Search products..."
                            value={query}
                            onChange={e => handleQueryChange(e.target.value)}
                            onFocus={() => suggestions.length && setShowSug(true)}
                            onBlur={() => setTimeout(() => setShowSug(false), 150)}
                        />
                        {showSug && suggestions.length > 0 && (
                            <div className="suggestions-drop">
                                {suggestions.map(s => (
                                    <div key={s.id} className="suggestion-item" onMouseDown={() => { setQuery(s.name); setShowSug(false); }}>
                                        <div>
                                            <div style={{ fontSize: '0.85rem' }}>{s.name}</div>
                                            <div style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>{s.category}</div>
                                        </div>
                                        <span className="suggestion-price">{fmt(s.price)}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <select className="form-select" style={{ width: 200 }} value={catSlug} onChange={e => { setCatSlug(e.target.value); setPage(1); }}>
                        <option value="">All Categories</option>
                        {categories.map(c => <option key={c.slug} value={c.slug}>{c.name}</option>)}
                    </select>

                    {hasActiveFilters && (
                        <button className="btn btn-ghost" onClick={clearAll}>Clear all</button>
                    )}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 24 }}>
                    {/* Filter panel — dynamically rendered from API */}
                    <div>
                        {filterMeta.length > 0 ? (
                            <div className="filter-panel">
                                <div style={{ fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: 16 }}>Filters</div>

                                {/* Price range */}
                                <div className="filter-section">
                                    <div className="filter-section-title">Price (₹)</div>
                                    <div className="range-inputs">
                                        <input className="form-input" type="number" placeholder="Min" value={priceRange.min} onChange={e => setPriceRange(p => ({ ...p, min: e.target.value }))} style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.8rem' }} />
                                        <span className="range-sep">—</span>
                                        <input className="form-input" type="number" placeholder="Max" value={priceRange.max} onChange={e => setPriceRange(p => ({ ...p, max: e.target.value }))} style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.8rem' }} />
                                    </div>
                                </div>

                                {/* Dynamic attribute filters */}
                                {filterMeta.filter(f => ['select', 'multiselect'].includes(f.type)).map(f => (
                                    <div key={f.name} className="filter-section">
                                        <div className="filter-section-title">{f.label}</div>
                                        {f.options.map(opt => {
                                            const count = facets[f.name]?.find(fc => fc.value === opt)?.count;
                                            const checked = isChecked(f.name, opt);
                                            return (
                                                <label key={opt} className={`filter-option ${checked ? 'checked' : ''}`}>
                                                    <input type="checkbox" checked={checked} onChange={() => { toggleFilter(f.name, opt); }} />
                                                    {opt}
                                                    {count !== undefined && <span className="filter-count">{count}</span>}
                                                </label>
                                            );
                                        })}
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="filter-panel" style={{ color: 'var(--muted2)', fontSize: '0.82rem', textAlign: 'center', padding: '30px 16px' }}>
                                Select a category to see dynamic filters
                            </div>
                        )}
                    </div>

                    {/* Results */}
                    <div>
                        <div className="sort-bar">
                            <span className="sort-label">{total} results</span>
                            <div style={{ marginLeft: 'auto', display: 'flex', gap: 6 }}>
                                {SORTS.map(s => (
                                    <button key={s.key} className={`sort-btn ${sortBy === s.key ? 'active' : ''}`} onClick={() => { setSortBy(s.key); setPage(1); }}>{s.label}</button>
                                ))}
                            </div>
                        </div>

                        {loading ? (
                            <div className="loading-center"><div className="spinner" /></div>
                        ) : results.length === 0 ? (
                            <div className="empty-state">
                                <div className="empty-icon">🔍</div>
                                <div className="empty-title">No results found</div>
                                <div className="empty-sub">Try adjusting your search or filters</div>
                            </div>
                        ) : (
                            <div className="product-grid">
                                {results.map(p => (
                                    <Link key={p._id} to={`/products/${p._id}`} className="product-card">
                                        <div className="product-img">
                                            {p.images?.[0]
                                                ? <img src={p.images[0]} alt={p.name} style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain' }} />
                                                : <span className="product-img-placeholder">📦</span>}
                                        </div>
                                        <div className="product-info">
                                            <div className="product-name">{p.name}</div>
                                            <div className="product-category">{p.category?.name}</div>
                                            <div className="product-price">{fmt(p.price)}</div>
                                            {p.attributes && (
                                                <div className="product-attrs">
                                                    {Object.entries(p.attributes).slice(0, 3).map(([k, v]) => (
                                                        <span key={k} className="attr-chip">{Array.isArray(v) ? v.join(', ') : v}</span>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        )}

                        <Pagination page={page} pages={pages} onChange={setPage} />
                    </div>
                </div>
            </div>
        </div>
    );
}