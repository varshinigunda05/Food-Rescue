
import { useState } from 'react';
import {
  Leaf,
  Menu,
  X,
  LogOut,
  Heart,
  UserRound,
  ArrowRight,
} from 'lucide-react';
import './Navbar.css';

export default function Navbar({ user, onLogin, onLogout, onDonate }) {
  const [menuOpen, setMenuOpen] = useState(false);

  function closeMenu() {
    setMenuOpen(false);
  }

  function handleDonate() {
    closeMenu();
    onDonate?.();
  }

  return (
    <header className="site-header">
      <nav className="site-navbar">
        <div className="navbar-inner">
          <a href="#" className="navbar-brand" onClick={closeMenu}>
            <span className="navbar-brand-icon">
              <Leaf size={23} />
            </span>
            <span>Food<span>Rescue</span></span>
          </a>

          <div className="navbar-links">
            <a href="#" className="navbar-link active">Home</a>
            <a href="#browse" className="navbar-link">Browse Food</a>
            <a href="#how-it-works" className="navbar-link">How It Works</a>
            <a href="#about" className="navbar-link">About</a>
          </div>

          <div className="navbar-actions">
            {user ? (
              <>
                <span className="navbar-user">
                  <span className="navbar-user-icon">
                    <UserRound size={15} />
                  </span>
                  {user.user_metadata?.full_name || user.email}
                </span>

                <button
                  type="button"
                  onClick={onLogout}
                  className="navbar-logout"
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onLogin}
                className="navbar-login"
              >
                Login / Sign Up
              </button>
            )}

            <button
              type="button"
              onClick={handleDonate}
              className="navbar-donate"
            >
              <Heart size={16} />
              Donate Food
              <ArrowRight size={15} />
            </button>
          </div>

          <button
            type="button"
            className="navbar-menu-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={25} /> : <Menu size={25} />}
          </button>
        </div>

        {menuOpen && (
          <div className="navbar-mobile-menu">
            <a href="#" onClick={closeMenu}>Home</a>
            <a href="#browse" onClick={closeMenu}>Browse Food</a>
            <a href="#how-it-works" onClick={closeMenu}>How It Works</a>
            <a href="#about" onClick={closeMenu}>About</a>

            {user ? (
              <>
                <div className="navbar-mobile-user">
                  <UserRound size={17} />
                  {user.user_metadata?.full_name || user.email}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    closeMenu();
                    onLogout?.();
                  }}
                  className="navbar-mobile-logout"
                >
                  <LogOut size={17} />
                  Logout
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  closeMenu();
                  onLogin?.();
                }}
                className="navbar-mobile-login"
              >
                Login / Sign Up
              </button>
            )}

            <button
              type="button"
              onClick={handleDonate}
              className="navbar-mobile-donate"
            >
              <Heart size={17} />
              Donate Food
            </button>
          </div>
        )}
      </nav>
    </header>
  );
}
