import { Pencil } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const links = [
  { to: '/practice', label: 'Практика', icon: <Pencil size={22} strokeWidth={1.8} aria-hidden="true" /> },
  { to: '/theory', label: 'Теорія', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" /><path d="M8 7h8M8 11h7" /></svg> },
  { to: '/glossary', label: 'Глосарій', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v18H6.5A2.5 2.5 0 0 1 4 18.5v-13Z" /><path d="M8 7h8M8 11h8M8 15h5" /></svg> },
  { to: '/profile', label: 'Профіль', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M5 21a7 7 0 0 1 14 0" /></svg> },
];

export default function MobileNav() {
  return (
    <nav className="mobile-nav fixed bottom-0 left-0 right-0 flex md:hidden" aria-label="Мобільна навігація">
      {links.map(({ to, label, icon }) => (
        <NavLink key={to} to={to} className={({ isActive }) => `mobile-nav-link${isActive ? ' mobile-nav-link--active' : ''}`}>
          {icon}
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}