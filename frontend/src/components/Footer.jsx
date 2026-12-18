import { Link } from 'react-router-dom';
import { Plane, Mail, Phone, MapPin, Shield } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#0B1F3A] text-slate-300 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-1">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center">
                <Plane className="w-5 h-5 text-amber-400 -rotate-12" />
              </div>
              <span className="font-heading text-lg font-extrabold text-white">
                SKY<span className="text-sky-400">ROUTE</span>
              </span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Academic DBMS Airline Reservation &amp; Operations Platform powered by MySQL 8, Express.js, and React.
            </p>
            <div className="mt-4 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-500/10 border border-amber-400/20 text-amber-300 text-xs">
              <Shield className="w-3.5 h-3.5" />
              Simulated Academic Data
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Explore</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/" className="hover:text-sky-400 transition-colors">Home</Link></li>
              <li><Link to="/search" className="hover:text-sky-400 transition-colors">Flight Search</Link></li>
              <li><Link to="/about" className="hover:text-sky-400 transition-colors">About SkyRoute</Link></li>
              <li><Link to="/contact" className="hover:text-sky-400 transition-colors">Contact &amp; Support</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Portals</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/login" className="hover:text-sky-400 transition-colors">Passenger Sign In</Link></li>
              <li><Link to="/register" className="hover:text-sky-400 transition-colors">Register Passenger</Link></li>
              <li><Link to="/passenger/bookings" className="hover:text-sky-400 transition-colors">My Bookings &amp; Tickets</Link></li>
              <li><Link to="/admin" className="hover:text-sky-400 transition-colors">Admin Operations Console</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Headquarters (Demo)</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                <span>Aero City Terminal Hub, Shamshabad, Hyderabad 500409</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-sky-400 shrink-0" />
                <span>+91-40-6600-1000</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-sky-400 shrink-0" />
                <span>support@skyroute.demo</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>&copy; {new Date().getFullYear()} SkyRoute Airline Management System. DBMS Academic Project.</p>
          <p>All flight schedules, fares, and payment transactions are simulated for academic demonstration.</p>
        </div>
      </div>
    </footer>
  );
}
