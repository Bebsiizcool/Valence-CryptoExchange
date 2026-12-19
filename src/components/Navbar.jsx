import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { LogOut, Menu, ShieldCheck, User, X } from 'lucide-react';
import { useValence } from '../context/ValenceContext';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/markets', label: 'Markets' },
  { to: '/trade', label: 'Trade' },
  { to: '/wallet', label: 'Wallet' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, signOutDemoUser, marketStatus } = useValence();
  const location = useLocation();

  return (
    <header className="sticky top-0 z-50 border-b border-[#C8103E]/20 bg-[#080508]/88 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Identity */}
        <Link to="/" className="group flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E52B50]/45 bg-gradient-to-br from-[#C8103E] to-[#570019] shadow-crimson transition-transform duration-200 group-hover:scale-105">
            <svg viewBox="0 0 24 24" className="h-5 w-5 text-[#F5F1F2]" fill="none">
              <path
                d="M4.5 5.5L12 19L19.5 5.5"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M9 5.5L12 11L15 5.5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.7"
              />
            </svg>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-display text-lg font-bold tracking-[0.16em] text-[#F5F1F2]">
              VALENCE
            </span>
            <span className="hidden rounded-full border border-[#C8103E]/35 bg-[#570019]/30 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#E52B50] sm:inline-block">
              HCI Demo
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary navigation">
          {NAV_LINKS.map((item) => {
            const isActive =
              item.to === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.to);

            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={`relative rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
                  isActive ? 'text-[#F5F1F2]' : 'text-[#A49AA0] hover:text-[#F5F1F2]'
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="valence-nav-indicator"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-x-3 -bottom-[1px] h-[2px] rounded-full bg-gradient-to-r from-[#C8103E] via-[#E52B50] to-[#C8103E]"
                  />
                )}
              </NavLink>
            );
          })}

          <NavLink
            to="/security"
            className={({ isActive }) =>
              `relative flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors ${
                isActive ? 'text-[#F5F1F2]' : 'text-[#A49AA0] hover:text-[#F5F1F2]'
              }`
            }
          >
            <ShieldCheck className="h-4 w-4 text-[#E52B50]" />
            <span>Security</span>
          </NavLink>
        </nav>

        {/* Right Actions */}
        <div className="hidden items-center gap-3 md:flex">
          <span
            title={
              marketStatus.isSampleFallback
                ? 'Offline reference sample data'
                : 'Connected to CoinGecko market data'
            }
            className="hidden items-center gap-1.5 rounded-full border border-[#C8103E]/20 bg-[#10070B] px-2.5 py-1 text-[11px] font-medium text-[#A49AA0] lg:inline-flex"
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                marketStatus.isSampleFallback ? 'bg-amber-400' : 'bg-[#16C784]'
              }`}
            />
            <span>{marketStatus.isSampleFallback ? 'Sample Feed' : 'CoinGecko'}</span>
          </span>

          {user ? (
            <div className="flex items-center gap-2">
              <Link
                to="/security"
                className="flex items-center gap-2 rounded-xl border border-[#C8103E]/30 bg-[#14090E] px-3 py-1.5 text-xs font-medium text-[#F5F1F2] transition-colors hover:border-[#E52B50]"
              >
                <User className="h-3.5 w-3.5 text-[#E52B50]" />
                <span className="max-w-[110px] truncate">{user.name}</span>
              </Link>
              <button
                type="button"
                onClick={signOutDemoUser}
                title="Sign out demo session"
                className="rounded-xl border border-[#C8103E]/25 p-2 text-[#A49AA0] transition-colors hover:border-[#E52B50]/60 hover:text-[#F5F1F2]"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <>
              <Link
                to="/signin"
                className="rounded-xl px-3.5 py-2 text-sm font-semibold text-[#F5F1F2] transition-colors hover:bg-[#570019]/25"
              >
                Sign In
              </Link>
              <Link to="/signup" className="valence-btn-primary py-2">
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          className="inline-flex items-center justify-center rounded-xl border border-[#C8103E]/30 bg-[#10070B] p-2 text-[#F5F1F2] md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden border-t border-[#C8103E]/20 bg-[#0D0609] md:hidden"
          >
            <div className="space-y-1 px-4 py-4">
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `block rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                      isActive
                        ? 'border border-[#C8103E]/40 bg-[#570019]/35 text-[#F5F1F2]'
                        : 'text-[#A49AA0] hover:bg-[#570019]/20 hover:text-[#F5F1F2]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}

              <NavLink
                to="/security"
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                    isActive
                      ? 'border border-[#C8103E]/40 bg-[#570019]/35 text-[#F5F1F2]'
                      : 'text-[#A49AA0] hover:bg-[#570019]/20 hover:text-[#F5F1F2]'
                  }`
                }
              >
                <ShieldCheck className="h-4 w-4 text-[#E52B50]" />
                <span>Security Settings</span>
              </NavLink>

              <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[#C8103E]/20 pt-4">
                {user ? (
                  <button
                    type="button"
                    onClick={() => {
                      signOutDemoUser();
                      setMobileOpen(false);
                    }}
                    className="valence-btn-secondary col-span-2"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Sign Out ({user.name})</span>
                  </button>
                ) : (
                  <>
                    <Link
                      to="/signin"
                      onClick={() => setMobileOpen(false)}
                      className="valence-btn-secondary"
                    >
                      Sign In
                    </Link>
                    <Link
                      to="/signup"
                      onClick={() => setMobileOpen(false)}
                      className="valence-btn-primary"
                    >
                      Get Started
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
