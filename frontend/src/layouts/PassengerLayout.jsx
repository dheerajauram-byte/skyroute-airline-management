import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Ticket,
  Plane,
  User,
  RotateCcw,
  Bell,
  LogOut,
  Search,
  Menu,
  X,
  CreditCard
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/passenger', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/search', label: 'Book a Flight', icon: Search },
  { to: '/passenger/bookings', label: 'My Bookings', icon: Plane },
  { to: '/passenger/tickets', label: 'My E-Tickets', icon: Ticket },
  { to: '/passenger/payments', label: 'Payment History', icon: CreditCard },
  { to: '/passenger/cancellations', label: 'Cancellations & Refunds', icon: RotateCcw },
  { to: '/passenger/notifications', label: 'Notifications', icon: Bell },
  { to: '/passenger/profile', label: 'My Profile', icon: User }
];

export default function PassengerLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#0B1F3A] text-white transform transition-transform duration-200 lg:static lg:translate-x-0 no-print flex flex-col ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
              <Plane className="w-4 h-4 text-amber-400 -rotate-12" />
            </div>
            <span className="font-heading font-extrabold tracking-tight text-white">
              SKY<span className="text-sky-400">ROUTE</span>
            </span>
          </Link>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-4 py-4 border-b border-white/10">
          <p className="text-xs uppercase tracking-wider text-sky-300 font-semibold">Passenger Portal</p>
          <p className="text-sm font-semibold text-white truncate mt-1">
            {user?.first_name} {user?.last_name}
          </p>
          <p className="text-xs text-slate-400 truncate">{user?.email}</p>
          {user?.frequent_flyer_no && (
            <span className="mt-2 inline-block text-[11px] font-mono-code bg-amber-500/15 text-amber-300 border border-amber-400/20 px-2 py-0.5 rounded">
              FFN: {user.frequent_flyer_no}
            </span>
          )}
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-sky-500/20 text-white border border-sky-400/30'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`
                }
              >
                <Icon className="w-4 h-4 text-sky-400 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-rose-300 hover:bg-rose-500/15 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between no-print">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="hidden lg:block text-sm text-slate-500">
            SkyRoute Passenger Self-Service &amp; Reservations
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/search"
              className="px-3.5 py-1.5 rounded-lg bg-[#0B1F3A] text-white text-xs font-semibold hover:bg-[#132F54]"
            >
              + New Booking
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
