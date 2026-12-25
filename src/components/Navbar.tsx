import { Link, NavLink } from 'react-router-dom';
import logo from '../../assets/logo.svg';

const links = [
  { to: '/practice', label: 'Практика' },
  { to: '/theory', label: 'Теорія' },
  { to: '/glossary', label: 'Глосарій' },
  { to: '/profile', label: 'Профіль' },
];

export default function Navbar() {
  return (
    <header className="site-header">
      <div className="nav-shell">
        <Link to="/" className="brand" aria-label="MathAdd — головна">
          <img className="brand-icon" src={logo} alt="" />
          <span><span className="brand-math">Math</span><span className="brand-add">Add</span></span>
        </Link>

        <nav className="nav-links hidden md:flex" aria-label="Основна навігація">
          {links.map(({ to, label }) => (
            <NavLink key={to} to={to} className={({ isActive }) => `nav-link${isActive ? ' nav-link--active' : ''}`}>
              {label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
