import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  CloudSun,
  LayoutDashboard,
  CalendarDays,
  Heart,
  Info,
  Sun,
  Moon,
  Menu,
  X,
} from 'lucide-react';
import { useWeather } from '../context/WeatherContext';

export default function Navbar() {
  const { theme, toggleTheme, unit, toggleUnit, favorites } = useWeather();
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/forecast', label: '7-Day Forecast', icon: CalendarDays },
    { to: '/favorites', label: `Favorites (${favorites.length})`, icon: Heart },
    { to: '/about', label: 'About Us', icon: Info },
  ];

  return (
    <header className="navbar">
      <div className="container navbar-inner" style={{ position: 'relative' }}>
        <NavLink to="/" className="brand" onClick={() => setMenuOpen(false)}>
          <span className="brand-icon">
            <CloudSun size={22} />
          </span>
          <span>AetherWeather</span>
        </NavLink>

        <nav className={`nav-links ${menuOpen ? 'open' : ''}`} aria-label="Main Navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={() => setMenuOpen(false)}
              >
                <Icon size={17} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className="unit-toggle"
            onClick={toggleUnit}
            title="Switch temperature unit"
            aria-label="Toggle Celsius or Fahrenheit"
          >
            <span>°{unit}</span>
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle color theme"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <button
            type="button"
            className="icon-btn mobile-menu-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
          >
            {menuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>
    </header>
  );
}
