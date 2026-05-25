import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogIn, LogOut, ShieldAlert } from 'lucide-react';
import './Navbar.css';

export default function Navbar() {
  const { user, signInWithGoogle, logout } = useAuth();

  return (
    <nav className="navbar glass-panel">
      <div className="container navbar-container">
        <Link to="/" className="navbar-brand">
          <span className="text-gradient fw-bold">GDGoC</span>
          <span className="brand-subtitle">UTCN Archive</span>
        </Link>
        <div className="navbar-actions">
          {user ? (
            <>
              <Link to="/admin" className="btn-admin">
                <ShieldAlert size={18} />
                Admin Dashboard
              </Link>
              <button onClick={logout} className="btn-logout" title="Sign Out">
                <LogOut size={18} />
              </button>
              <img src={user.photoURL} alt="Profile" className="user-avatar" />
            </>
          ) : (
            <button onClick={signInWithGoogle} className="btn-primary">
              <LogIn size={18} />
              Admin Login
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}
