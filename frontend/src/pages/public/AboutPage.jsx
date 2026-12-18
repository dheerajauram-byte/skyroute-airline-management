import { Database, ShieldCheck, Layers, Cpu } from 'lucide-react';
import terminalLounge from '../../assets/terminal-lounge.jpg';
import cabinInterior from '../../assets/cabin-interior.jpg';

export default function AboutPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-sky-600">About SkyRoute</span>
          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#0B1F3A] mt-2">
            Enterprise-Grade Relational Architecture for Aviation Operations
          </h1>
          <p className="text-slate-600 mt-4 leading-relaxed text-sm sm:text-base">
            SkyRoute is a complete Database Management Systems (DBMS) academic project engineered to demonstrate real-world airline reservation workflows backed by a 3NF-normalized MySQL 8.0 database, transactional stored procedures, auditing triggers, materialized summary views, and role-based REST APIs.
          </p>
        </div>
        <img src={terminalLounge} alt="SkyRoute Airport Lounge" className="rounded-2xl shadow-md border border-slate-200 h-72 w-full object-cover" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          { icon: Database, title: '20 Normalized Tables', desc: 'Strict 1NF, 2NF, and 3NF relational schema with foreign keys, CHECK constraints, and indexes.' },
          { icon: Layers, title: 'Views & Procedures', desc: 'Stored procedures handle search, transactional seat reservation, cancellation, and revenue.' },
          { icon: ShieldCheck, title: 'Concurrency Control', desc: 'Row-level locking (FOR UPDATE) and active lock unique keys prevent double seat booking.' },
          { icon: Cpu, title: 'Full-Stack React + Node', desc: 'Modern Vite + Tailwind UI paired with Express.js, JWT auth, and bcrypt hashing.' }
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="bg-white rounded-2xl border border-slate-200 p-5">
              <Icon className="w-6 h-6 text-sky-600 mb-3" />
              <h3 className="font-heading font-bold text-[#0B1F3A]">{card.title}</h3>
              <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">{card.desc}</p>
            </div>
          );
        })}
      </div>

      <div className="bg-[#0B1F3A] text-white rounded-2xl p-8 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
        <img src={cabinInterior} alt="SkyRoute Cabin" className="rounded-xl h-64 w-full object-cover" />
        <div>
          <h2 className="font-heading text-2xl font-bold">Simulated Academic Aviation Data</h2>
          <p className="text-slate-300 text-sm mt-3 leading-relaxed">
            All airlines, routes, aircraft, flight schedules, payments, and customer reviews presented in SkyRoute are clearly simulated for academic demonstration. No real card numbers, CVVs, or live GDS feeds are collected or stored.
          </p>
        </div>
      </div>
    </div>
  );
}
