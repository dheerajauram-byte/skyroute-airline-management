import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Plane, Menu, X, User, ShieldCheck, LogOut, LayoutDashboard, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
    setMobileOpen(false);
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-sky-600' : 'text-slate-600 hover:text-[#0B1F3A]'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200/80 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0B1F3A] to-[#1D4ED8] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
            <Plane className="w-5 h-5 text-amber-400 -rotate-12" />
          </div>
          <div>
            <span className="font-heading text-lg font-extrabold tracking-tight text-[#0B1F3A]">
              SKY<span className="text-sky-600">ROUTE</span>
            </span>
            <span className="hidden sm:block text-[10px] font-semibold uppercase tracking-widest text-slate-400 -mt-1">
              Airways &amp; Operations
            </span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-7">
          <NavLink to="/" className={navLinkClass}>Home</NavLink>
          <NavLink to="/search" className={navLinkClass}>Search Flights</NavLink>
          <NavLink to="/about" className={navLinkClass}>About</NavLink>
          <NavLink to="/contact" className={navLinkClass}>Contact</NavLink>
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <Link
            to="/search"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
          >
            <Search className="w-3.5 h-3.5" />
            Find Flights
          </Link>

          {!user ? (
            <>
              <Link
                to="/login"
                className="px-4 py-2 text-sm font-semibold text-[#0B1F3A] hover:bg-slate-100 rounded-lg transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-[#132F54] rounded-lg shadow-sm transition-colors"
              >
                Create Account
              </Link>
            </>
          ) : (
            <div className="flex items-center gap-2.5">
              <Link
                to={user.role === 'admin' ? '/admin' : '/passenger'}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-[#132F54] rounded-lg shadow-sm transition-colors"
              >
                {user.role === 'admin' ? <ShieldCheck className="w-4 h-4 text-amber-400" /> : <LayoutDashboard className="w-4 h-4 text-sky-400" />}
                {user.role === 'admin' ? 'Admin Console' : `${user.first_name || 'Passenger'} Portal`}
              </Link>
              <button
                onClick={handleLogout}
                title="Logout"
                className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3">
          <Link to="/" onClick={() => setMobileOpen(false)} className="block py-2 text-sm font-medium text-slate-700">Home</Link>
          <Link to="/search" onClick={() => setMobileOpen(false)} className="block py-2 text-sm font-medium text-slate-700">Search Flights</Link>
          <Link to="/about" onClick={() => setMobileOpen(false)} className="block py-2 text-sm font-medium text-slate-700">About</Link>
          <Link to="/contact" onClick={() => setMobileOpen(false)} className="block py-2 text-sm font-medium text-slate-700">Contact</Link>
          <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
            {!user ? (
              <>
                <Link to="/login" onClick={() => setMobileOpen(false)} className="w-full text-center py-2.5 rounded-lg border border-slate-300 text-sm font-semibold text-[#0B1F3A]">Sign In</Link>
                <Link to="/register" onClick={() => setMobileOpen(false)} className="w-full text-center py-2.5 rounded-lg bg-[#0B1F3A] text-sm font-semibold text-white">Create Account</Link>
              </>
            ) : (
              <>
                <Link to={user.role === 'admin' ? '/admin' : '/passenger'} onClick={() => setMobileOpen(false)} className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#0B1F3A] text-sm font-semibold text-white">
                  <User className="w-4 h-4" />
                  {user.role === 'admin' ? 'Admin Console' : 'Passenger Dashboard'}
                </Link>
                <button onClick={handleLogout} className="w-full py-2.5 rounded-lg border border-rose-200 text-rose-600 text-sm font-semibold">
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
