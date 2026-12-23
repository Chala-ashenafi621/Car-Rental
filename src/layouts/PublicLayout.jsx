import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LogOut, Mail, MapPin, Menu, Phone, ShieldCheck, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';
import { roleHomePath } from '../utils/formatters';
import BrandLogo from '../components/BrandLogo';
import CompareBar from '../components/CompareBar';

const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/vehicles', label: 'Explore Cars' },
  { to: '/services', label: 'Services' },
  { to: '/about', label: 'About Us' },
  { to: '/contact', label: 'Contact' },
];

export default function PublicLayout() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    setMobileMenuOpen(false);
    navigate('/');
  };

  const navClass = ({ isActive }) =>
    `relative text-sm font-medium transition-colors py-1 ${
      isActive ? 'text-[#00C853]' : 'text-[#A6A6A6] hover:text-white'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-[#101114] text-white">
      <header className="sticky top-0 z-40 bg-[#101114]/90 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between gap-4">
          <Link to="/" onClick={() => setMobileMenuOpen(false)}>
            <BrandLogo />
          </Link>

          <nav className="hidden lg:flex items-center gap-7">
            {NAV_ITEMS.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={navClass}>
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-3">
            {isAuthenticated ? (
              <>
                <Link
                  to={roleHomePath(user.role)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#00C853]/15 border border-[#00C853]/40 px-4 py-2 text-sm font-semibold text-[#00E676] hover:bg-[#00C853]/25 transition"
                >
                  <ShieldCheck className="w-4 h-4" />
                  {user.role === 'ADMIN'
                    ? 'Admin Dashboard'
                    : user.role === 'STAFF'
                    ? 'Staff Dashboard'
                    : 'My Dashboard'}
                </Link>
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#1D2025] px-3.5 py-2 text-sm font-medium text-[#A6A6A6] hover:text-white transition"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-medium text-white hover:text-[#00C853] transition"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="rounded-full bg-[#00C853] px-5 py-2.5 text-sm font-bold text-[#101114] hover:bg-[#00E676] transition shadow-[0_0_24px_rgba(0,200,83,0.3)]"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="lg:hidden rounded-xl border border-white/15 bg-[#1D2025] p-2 text-white"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden overflow-hidden border-t border-white/10 bg-[#1D2025]"
            >
              <div className="px-4 py-4 space-y-1.5">
                {NAV_ITEMS.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `block rounded-xl px-4 py-2.5 text-sm font-medium ${
                        isActive ? 'bg-[#00C853]/15 text-[#00C853]' : 'text-[#A6A6A6] hover:bg-white/5 hover:text-white'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
                <div className="pt-3 border-t border-white/10 flex flex-col gap-2">
                  {isAuthenticated ? (
                    <>
                      <Link
                        to={roleHomePath(user.role)}
                        onClick={() => setMobileMenuOpen(false)}
                        className="w-full text-center rounded-xl bg-[#00C853] px-4 py-2.5 text-sm font-bold text-[#101114]"
                      >
                        Go to Dashboard
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="w-full rounded-xl border border-white/15 px-4 py-2.5 text-sm font-medium text-[#A6A6A6]"
                      >
                        Logout
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        to="/login"
                        onClick={() => setMobileMenuOpen(false)}
                        className="w-full text-center rounded-xl border border-white/15 px-4 py-2.5 text-sm font-medium text-white"
                      >
                        Login
                      </Link>
                      <Link
                        to="/register"
                        onClick={() => setMobileMenuOpen(false)}
                        className="w-full text-center rounded-xl bg-[#00C853] px-4 py-2.5 text-sm font-bold text-[#101114]"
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

      <main className="flex-1">
        <Outlet />
      </main>

      <CompareBar />

      <footer className="bg-[#0B0C0F] border-t border-white/10 mt-16">
        <div className="meladrive-divider" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <BrandLogo showTagline />
            <p className="text-sm text-[#A6A6A6] leading-relaxed">
              MelaDrive Car Rental connects local travelers, corporate teams, and international
              visitors with dependable sedans, 4x4 SUVs, and executive vehicles across Ethiopia.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#00C853] mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-sm text-[#A6A6A6]">
              <li><Link to="/" className="hover:text-white transition">Home</Link></li>
              <li><Link to="/vehicles" className="hover:text-white transition">Explore Cars</Link></li>
              <li><Link to="/compare" className="hover:text-white transition">Compare Vehicles</Link></li>
              <li><Link to="/services" className="hover:text-white transition">Rental Services</Link></li>
              <li><Link to="/about" className="hover:text-white transition">About MelaDrive</Link></li>
              <li><Link to="/contact" className="hover:text-white transition">Contact Us</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#00C853] mb-4">
              Ethiopian Hubs
            </h3>
            <ul className="space-y-3 text-sm text-[#A6A6A6]">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#00C853] mt-0.5 shrink-0" />
                <span>Bole International Airport &amp; Kazanchis, Addis Ababa</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#00C853] shrink-0" />
                <span>+251 11 662 0190 · 24/7 Support</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#00C853] shrink-0" />
                <span>hello@meladrive.et</span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#00C853] mb-4">
              Destinations
            </h3>
            <p className="text-sm text-[#A6A6A6] mb-4">
              Pickup and return services spanning Addis Ababa, Bishoftu, Hawassa, and Bahir Dar.
            </p>
            <div className="flex flex-wrap gap-2">
              {['Addis Ababa', 'Bishoftu', 'Hawassa', 'Bahir Dar'].map((city) => (
                <Link
                  key={city}
                  to={`/vehicles`}
                  className="rounded-lg border border-white/10 bg-[#1D2025] px-3 py-1.5 text-xs font-medium text-[#A6A6A6] hover:border-[#00C853]/50 hover:text-[#00C853] transition"
                >
                  {city}
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#A6A6A6]">
            <span>© {new Date().getFullYear()} MelaDrive Car Rental. All rights reserved.</span>
            <span>Your Journey, Our Drive. · Primary Currency: ETB</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
