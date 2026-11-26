import React, { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { Menu, LogIn, LogOut, User as UserIcon } from 'lucide-react';
import { MobileMenu } from './MobileMenu';
import { useAuth } from '../context/AuthContext';
import { PWAInstallButton } from './common/PWAInstallButton';

export const Navbar: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { firebaseUser, profile, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const displayName = profile?.name || firebaseUser?.displayName || 'Warrior';

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-cyan-500/10 bg-[#050811]/85 backdrop-blur-md transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-4">
          {/* Zone 1: Single text element wordmark */}
          <Link
            to={firebaseUser ? '/dashboard' : '/'}
            className="flex items-center gap-2.5 text-lg sm:text-xl font-extrabold tracking-wider text-white hover:text-cyan-300 transition-colors shrink-0 group"
          >
            <div className="w-8 h-8 rounded-lg bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center text-cyan-300 font-extrabold text-sm shadow-[0_0_12px_rgba(34,211,238,0.25)] group-hover:shadow-[0_0_18px_rgba(34,211,238,0.4)] transition-all">
              ❄
            </div>
            <span className="font-extrabold tracking-wider text-white">
              WINTER ARC
            </span>
          </Link>

          {/* Zone 2: Clean text navigation links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
            <NavLink
              to="/"
              className={({ isActive }) =>
                `transition-colors hover:text-cyan-300 ${
                  isActive ? 'text-cyan-400 font-semibold' : 'text-slate-300'
                }`
              }
            >
              Home
            </NavLink>

            {firebaseUser && (
              <NavLink
                to="/dashboard"
                className={({ isActive }) =>
                  `transition-colors hover:text-cyan-300 ${
                    isActive ? 'text-cyan-400 font-semibold' : 'text-slate-300'
                  }`
                }
              >
                Dashboard
              </NavLink>
            )}

            <NavLink
              to="/features"
              className={({ isActive }) =>
                `transition-colors hover:text-cyan-300 ${
                  isActive ? 'text-cyan-400 font-semibold' : 'text-slate-300'
                }`
              }
            >
              Features
            </NavLink>

            <NavLink
              to="/about"
              className={({ isActive }) =>
                `transition-colors hover:text-cyan-300 ${
                  isActive ? 'text-cyan-400 font-semibold' : 'text-slate-300'
                }`
              }
            >
              About
            </NavLink>
          </nav>

          {/* Zone 3: Primary actions & Auth */}
          <div className="flex items-center gap-3">
            <PWAInstallButton variant="compact" />

            {!firebaseUser ? (
              <div className="hidden sm:flex items-center gap-3">
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors flex items-center gap-1.5"
                >
                  <LogIn className="w-4 h-4 text-cyan-400" />
                  <span>Login</span>
                </Link>

                <Link
                  to="/register"
                  className="px-4 py-2 text-xs sm:text-sm font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg shadow-[0_0_20px_-3px_rgba(34,211,238,0.4)] hover:shadow-[0_0_25px_-1px_rgba(34,211,238,0.6)] transition-all whitespace-nowrap active:scale-95"
                >
                  START YOUR ARC
                </Link>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-3">
                <Link
                  to="/dashboard"
                  className="px-3.5 py-1.5 rounded-lg bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 hover:bg-cyan-500/25 transition-all text-xs font-semibold font-mono-nums flex items-center gap-1.5"
                >
                  <span>DASHBOARD</span>
                </Link>

                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900/80 border border-slate-800 text-xs text-slate-300">
                  <UserIcon className="w-3.5 h-3.5 text-cyan-400" />
                  <span className="font-medium text-white">{displayName}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-900 rounded-lg transition-colors cursor-pointer"
                  title="Logout"
                  aria-label="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="md:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-900 border border-slate-800 transition-colors"
              aria-label="Open mobile menu"
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      <MobileMenu
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
      />
    </>
  );
};
