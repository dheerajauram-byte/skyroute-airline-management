import { useState } from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle2 } from 'lucide-react';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setForm({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <span className="text-xs font-bold uppercase tracking-widest text-sky-600">Support &amp; Demo Desk</span>
        <h1 className="font-heading text-3xl font-extrabold text-[#0B1F3A] mt-1">Contact SkyRoute</h1>
        <p className="text-sm text-slate-500 mt-2">
          Reach out to our simulated operations desk for reservation inquiries or academic evaluation questions.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <MapPin className="w-5 h-5 text-sky-600 mb-2" />
            <h3 className="font-heading font-bold text-sm text-[#0B1F3A]">Operations Hub (Demo)</h3>
            <p className="text-xs text-slate-500 mt-1">Aero City Terminal Hub, Shamshabad, Hyderabad, Telangana 500409</p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <Phone className="w-5 h-5 text-sky-600 mb-2" />
            <h3 className="font-heading font-bold text-sm text-[#0B1F3A]">24x7 Passenger Desk</h3>
            <p className="text-xs text-slate-500 mt-1">+91-40-6600-1000</p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <Mail className="w-5 h-5 text-sky-600 mb-2" />
            <h3 className="font-heading font-bold text-sm text-[#0B1F3A]">Email Support</h3>
            <p className="text-xs text-slate-500 mt-1">support@skyroute.demo</p>
          </div>
        </div>

        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6">
          {submitted ? (
            <div className="py-12 text-center">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto mb-3" />
              <h3 className="font-heading text-xl font-bold text-[#0B1F3A]">Message Recorded</h3>
              <p className="text-sm text-slate-500 mt-1">Thank you for contacting SkyRoute Demo Support.</p>
              <button
                onClick={() => setSubmitted(false)}
                className="mt-5 px-4 py-2 rounded-xl bg-[#0B1F3A] text-white text-xs font-semibold cursor-pointer"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name</label>
                  <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:ring-2 focus:ring-sky-500" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Email</label>
                  <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:ring-2 focus:ring-sky-500" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Subject</label>
                <input required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:ring-2 focus:ring-sky-500" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Message</label>
                <textarea required rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:ring-2 focus:ring-sky-500" />
              </div>
              <button type="submit" className="px-6 py-2.5 rounded-xl bg-[#0B1F3A] hover:bg-[#132F54] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer">
                <Send className="w-4 h-4" /> Send Inquiry
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
