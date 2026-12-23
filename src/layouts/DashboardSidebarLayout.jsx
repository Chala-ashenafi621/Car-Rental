import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { ArrowUpRight, LogOut, Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';
import BrandLogo from '../components/BrandLogo';

export default function DashboardSidebarLayout({ portalLabel, badgeColor, links }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const renderLinks = () => (
    <nav className="space-y-1 px-3">
      {links.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={() => setSidebarOpen(false)}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
              isActive
                ? 'bg-[#00C853] text-[#101114] font-bold shadow-[0_0_20px_rgba(0,200,83,0.28)]'
                : 'text-[#A6A6A6] hover:bg-white/5 hover:text-white'
            }`
          }
        >
          <Icon className="w-4 h-4 shrink-0" />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );

  const initials = String(user?.fullName || 'HD')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[#101114] text-white flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-[#1D2025] border-r border-white/10">
        <div className="h-20 px-5 flex flex-col justify-center border-b border-white/10">
          <Link to="/" className="block">
            <BrandLogo size="sm" />
          </Link>
          <span className={`mt-1.5 inline-block text-[10px] font-bold uppercase tracking-[0.2em] ${badgeColor}`}>
            {portalLabel}
          </span>
        </div>

        <div className="flex-1 overflow-y-auto py-5">{renderLinks()}</div>

        <div className="p-4 border-t border-white/10 space-y-3 bg-[#101114]/60">
          <div className="flex items-center gap-3 px-1">
            <div className="h-9 w-9 rounded-full bg-[#00C853]/20 border border-[#00C853]/40 flex items-center justify-center text-xs font-bold text-[#00E676] shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">{user?.fullName}</p>
              <p className="text-xs text-[#A6A6A6] truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#1D2025] px-3 py-2 text-sm font-medium text-[#A6A6A6] hover:bg-white/10 hover:text-white transition"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Mobile sidebar drawer */}
      <AnimatePresence>
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/75 backdrop-blur-sm"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.aside
              initial={{ x: -270 }}
              animate={{ x: 0 }}
              exit={{ x: -270 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-64 max-w-full bg-[#1D2025] border-r border-white/10 flex flex-col shadow-2xl"
            >
              <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
                <div>
                  <BrandLogo size="sm" />
                  <p className={`text-[10px] font-bold uppercase tracking-[0.2em] ${badgeColor}`}>
                    {portalLabel}
                  </p>
                </div>
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="p-1.5 rounded-lg text-[#A6A6A6] hover:text-white hover:bg-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto py-4">{renderLinks()}</div>
              <div className="p-4 border-t border-white/10 space-y-3">
                <div className="px-1">
                  <p className="text-sm font-semibold text-white truncate">{user?.fullName}</p>
                  <p className="text-xs text-[#A6A6A6] truncate">{user?.email}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#101114] px-3 py-2 text-sm font-medium text-[#A6A6A6]"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main content area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-[#1D2025]/90 backdrop-blur-xl border-b border-white/10 px-4 sm:px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-white/10 bg-[#101114] text-white"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden lg:flex items-center gap-2 text-xs text-[#A6A6A6]">
              <span className="h-2 w-2 rounded-full bg-[#00C853] animate-pulse" />
              <span>MelaDrive Operations Platform · Ethiopia (ETB)</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/vehicles"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#00C853]/35 bg-[#00C853]/10 px-3.5 py-1.5 text-xs font-semibold text-[#00E676] hover:bg-[#00C853]/20 transition"
            >
              Explore Cars
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              to="/"
              className="hidden sm:inline-flex rounded-full border border-white/10 bg-[#101114] px-3.5 py-1.5 text-xs font-medium text-[#A6A6A6] hover:text-white transition"
            >
              Public Site
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
