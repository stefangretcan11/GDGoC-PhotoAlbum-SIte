import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { LogIn, LogOut, ShieldAlert, Sun, Moon } from 'lucide-react';
import gdgLogo from '../assets/google-developers-svgrepo-com.svg';
import './Navbar.css';

export default function Navbar() {
  const { user, isAdmin, signInWithGoogle, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();

  if (location.pathname.startsWith('/album')) {
    return null;
  }

  return (
    <nav className="navbar">
      <div className="container navbar-container">
        {/* Brand */}
        <Link to="/" className="navbar-brand">
          <img src={gdgLogo} alt="GDGoC Logo" className="brand-logo-img" />
          <div className="brand-divider" />
          <div className="brand-text">
            <span className="brand-title">GDGoC UTCN</span>
            <span className="brand-subtitle">Photo Archive</span>
          </div>
        </Link>

        {/* Actions */}
        <div className="navbar-actions">
          <button onClick={toggleTheme} className="btn-theme-toggle" title="Toggle Theme" aria-label="Toggle Theme">
            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
          </button>
          {isAdmin ? (
            <>
              <Link to="/admin" className="btn-admin">
                <ShieldAlert size={16} />
                <span>Admin Dashboard</span>
              </Link>
              <button onClick={logout} className="btn-logout" title="Sign Out">
                <LogOut size={16} />
              </button>
              {user && <img src={user.photoURL} alt="Profile" className="user-avatar" />}
            </>
          ) : (
            <button onClick={signInWithGoogle} className="btn-primary" id="btn-google-login">
              <LogIn size={16} />
              Admin Login
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}
