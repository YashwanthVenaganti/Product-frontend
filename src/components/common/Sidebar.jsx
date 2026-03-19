import { NavLink } from 'react-router-dom';

const Icon = ({ path }) => (
  <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={path} />
  </svg>
);

const navItems = [
  { label: 'Dashboard', to: '/', section: 'Overview', icon: '...' },
  { label: 'Products', to: '/products', section: null, icon: '...' },
  { label: 'Add Product', to: '/products/new', section: null, icon: '...' },
  { label: 'Categories', to: '/categories', section: 'Catalogue', icon: '...' },
  { label: 'Search', to: '/search', section: null, icon: '...' },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <h1>Productly</h1>
        <span>Admin Panel</span>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item, index) => {
          const prevSection = navItems[index - 1]?.section;
          const showSection =
            item.section && item.section !== prevSection;

          return (
            <div key={item.to}>
              {showSection && (
                <div className="nav-section">{item.section}</div>
              )}

              <NavLink
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `nav-item${isActive ? ' active' : ''}`
                }
              >
                <Icon path={item.icon} />
                {item.label}
              </NavLink>
            </div>
          );
        })}
      </nav>
    </aside>
  );
}