import React, { useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { X, ArrowRight, LogIn, User as UserIcon, LogOut } from 'lucide-react';
import { Button } from './Button';
import { useAuth } from '../context/AuthContext';

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobileMenu: React.FC<MobileMenuProps> = ({ isOpen, onClose }) => {
  const { firebaseUser, profile, logout } = useAuth();
  const navigate = useNavigate();

  // Prevent background scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleNavClick = (path: string) => {
    onClose();
    navigate(path);
  };

  const handleLogout = async () => {
    await logout();
    onClose();
    navigate('/');
  };

  const displayName = profile?.name || firebaseUser?.displayName || 'Warrior';

  return (
    <div className="fixed inset-0 z-50 md:hidden flex flex-col">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/80 backdrop-blur-md transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Menu Drawer */}
      <div className="relative w-full bg-[#070c18] border-b border-cyan-500/20 px-6 py-6 shadow-2xl flex flex-col max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-6 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-400/30 flex items-center justify-center text-cyan-300 font-extrabold text-sm shadow-[0_0_12px_rgba(34,211,238,0.3)]">
              ❄
            </div>
            <span className="font-extrabold tracking-wider text-white text-base">
              WINTER ARC
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors"
            aria-label="Close menu"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex flex-col gap-2 py-6 text-base font-medium">
          <NavLink
            to="/"
            onClick={onClose}
            className={({ isActive }) =>
              `px-4 py-3 rounded-xl transition-colors ${
                isActive
                  ? 'bg-cyan-500/15 text-cyan-300 font-semibold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-900/60'
              }`
            }
          >
            Home
          </NavLink>

          {firebaseUser && (
            <NavLink
              to="/dashboard"
              onClick={onClose}
              className={({ isActive }) =>
                `px-4 py-3 rounded-xl transition-colors ${
                  isActive
                    ? 'bg-cyan-500/15 text-cyan-300 font-semibold'
                    : 'text-slate-300 hover:text-white hover:bg-slate-900/60'
                }`
              }
            >
              Dashboard
            </NavLink>
          )}

          <NavLink
            to="/features"
            onClick={onClose}
            className={({ isActive }) =>
              `px-4 py-3 rounded-xl transition-colors ${
                isActive
                  ? 'bg-cyan-500/15 text-cyan-300 font-semibold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-900/60'
              }`
            }
          >
            Features
          </NavLink>

          <NavLink
            to="/about"
            onClick={onClose}
            className={({ isActive }) =>
              `px-4 py-3 rounded-xl transition-colors ${
                isActive
                  ? 'bg-cyan-500/15 text-cyan-300 font-semibold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-900/60'
              }`
            }
          >
            About
          </NavLink>

          {!firebaseUser ? (
            <NavLink
              to="/login"
              onClick={onClose}
              className={({ isActive }) =>
                `px-4 py-3 rounded-xl transition-colors flex items-center justify-between ${
                  isActive
                    ? 'bg-cyan-500/15 text-cyan-300 font-semibold'
                    : 'text-slate-300 hover:text-white hover:bg-slate-900/60'
                }`
              }
            >
              <span>Login</span>
              <LogIn className="w-4 h-4 text-cyan-400" />
            </NavLink>
          ) : (
            <div className="px-4 py-3 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between text-sm">
              <div className="flex items-center gap-2 text-cyan-300 font-medium">
                <UserIcon className="w-4 h-4" />
                <span>{displayName}</span>
              </div>
              <button
                onClick={handleLogout}
                className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1 font-semibold cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </div>
          )}
        </nav>

        {/* Bottom CTA in Drawer */}
        <div className="pt-4 border-t border-slate-800">
          {!firebaseUser ? (
            <Button
              variant="primary"
              size="lg"
              fullWidth
              onClick={() => handleNavClick('/register')}
              iconRight={<ArrowRight className="w-4 h-4" />}
            >
              START YOUR ARC
            </Button>
          ) : (
            <Button
              variant="primary"
              size="lg"
              fullWidth
              onClick={() => handleNavClick('/dashboard')}
              iconRight={<ArrowRight className="w-4 h-4" />}
            >
              ENTER DASHBOARD
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
