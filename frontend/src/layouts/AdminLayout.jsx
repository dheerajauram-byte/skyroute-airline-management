import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Building2,
  MapPin,
  Plane,
  Route,
  CalendarClock,
  Armchair,
  BookOpenCheck,
  CreditCard,
  RotateCcw,
  Tag,
  BarChart3,
  ScrollText,
  LogOut,
  Menu,
  X,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const adminNav = [
  { to: '/admin', label: 'Analytics Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/flights', label: 'Manage Flights', icon: CalendarClock },
  { to: '/admin/bookings', label: 'Manage Bookings', icon: BookOpenCheck },
  { to: '/admin/seats', label: 'Seat Configurations', icon: Armchair },
  { to: '/admin/passengers', label: 'Passengers', icon: Users },
  { to: '/admin/airlines', label: 'Airlines', icon: Building2 },
  { to: '/admin/airports', label: 'Airports', icon: MapPin },
  { to: '/admin/aircraft', label: 'Aircraft Fleet', icon: Plane },
  { to: '/admin/routes', label: 'Routes', icon: Route },
  { to: '/admin/payments', label: 'Payments', icon: CreditCard },
  { to: '/admin/cancellations', label: 'Cancellations & Policy', icon: RotateCcw },
  { to: '/admin/offers', label: 'Promotional Offers', icon: Tag },
  { to: '/admin/reports', label: 'DBMS Reports', icon: BarChart3 },
  { to: '/admin/logs', label: 'Activity Logs', icon: ScrollText }
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#071529] text-white transform transition-transform duration-200 lg:static lg:translate-x-0 flex flex-col no-print ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-400/15 border border-amber-400/30 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 text-amber-400" />
            </div>
            <div>
              <span className="font-heading font-extrabold text-sm tracking-tight text-white">
                SKY<span className="text-sky-400">ROUTE</span>
              </span>
              <span className="block text-[9px] uppercase tracking-widest text-amber-400 font-bold">
                Admin Operations
              </span>
            </div>
          </Link>
          <button onClick={() => setOpen(false)} className="lg:hidden text-slate-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          {adminNav.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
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
          <div className="px-3 py-2 text-xs text-slate-400 truncate">{user?.email}</div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold text-rose-300 hover:bg-rose-500/15 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between no-print">
          <button onClick={() => setOpen(true)} className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100">
            <Menu className="w-5 h-5" />
          </button>
          <div className="text-sm font-semibold text-[#0B1F3A]">
            SkyRoute Control Center &bull; MySQL Live Operations
          </div>
          <Link to="/" className="text-xs font-semibold text-sky-600 hover:underline">
            View Public Site
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
