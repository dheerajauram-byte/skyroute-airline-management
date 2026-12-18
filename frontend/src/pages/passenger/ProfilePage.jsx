import { useState, useEffect } from 'react';
import { User, Lock, CheckCircle2, AlertCircle } from 'lucide-react';
import { passengerApi, authApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function ProfilePage() {
  const { refreshUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const [pwForm, setPwForm] = useState({ current_password: '', new_password: '' });
  const [pwMsg, setPwMsg] = useState('');
  const [pwErr, setPwErr] = useState('');

  useEffect(() => {
    passengerApi
      .getProfile()
      .then((res) => {
        const d = res.data.data;
        setProfile({
          ...d,
          date_of_birth: d.date_of_birth ? String(d.date_of_birth).slice(0, 10) : ''
        });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const saveProfile = async (e) => {
    e.preventDefault();
    setMsg('');
    setErr('');
    try {
      await passengerApi.updateProfile(profile);
      await refreshUser();
      setMsg('Personal profile updated successfully.');
    } catch (error) {
      setErr(error.response?.data?.message || 'Failed to update profile.');
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setPwMsg('');
    setPwErr('');
    try {
      await authApi.changePassword(pwForm);
      setPwMsg('Password changed successfully.');
      setPwForm({ current_password: '', new_password: '' });
    } catch (error) {
      setPwErr(error.response?.data?.message || 'Unable to change password.');
    }
  };

  if (loading || !profile) return <LoadingSpinner label="Loading profile..." />;

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-[#0B1F3A]">My Profile &amp; Security</h1>
        <p className="text-sm text-slate-500 mt-0.5">Update traveler details and manage account password.</p>
      </div>

      <form onSubmit={saveProfile} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <h2 className="font-heading text-base font-bold text-[#0B1F3A] flex items-center gap-2">
          <User className="w-4 h-4 text-sky-600" /> Personal Information
        </h2>

        {msg && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2"><CheckCircle2 className="w-4 h-4" />{msg}</div>}
        {err && <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2"><AlertCircle className="w-4 h-4" />{err}</div>}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">First Name</label>
            <input required value={profile.first_name || ''} onChange={(e) => setProfile({ ...profile, first_name: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Last Name</label>
            <input required value={profile.last_name || ''} onChange={(e) => setProfile({ ...profile, last_name: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Email (Read-Only)</label>
            <input disabled value={profile.email || ''} className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-500" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Phone</label>
            <input required value={profile.phone || ''} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Date of Birth</label>
            <input type="date" value={profile.date_of_birth || ''} onChange={(e) => setProfile({ ...profile, date_of_birth: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Gender</label>
            <select value={profile.gender || 'Prefer not to say'} onChange={(e) => setProfile({ ...profile, gender: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
              <option value="Prefer not to say">Prefer not to say</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Passport Number</label>
            <input value={profile.passport_number || ''} onChange={(e) => setProfile({ ...profile, passport_number: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">City</label>
            <input value={profile.city || ''} onChange={(e) => setProfile({ ...profile, city: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-500 mb-1">Address</label>
            <input value={profile.address || ''} onChange={(e) => setProfile({ ...profile, address: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
        </div>

        <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#0B1F3A] text-white text-xs font-semibold hover:bg-[#132F54] cursor-pointer">
          Save Changes
        </button>
      </form>

      <form onSubmit={changePassword} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <h2 className="font-heading text-base font-bold text-[#0B1F3A] flex items-center gap-2">
          <Lock className="w-4 h-4 text-sky-600" /> Change Password
        </h2>
        {pwMsg && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">{pwMsg}</div>}
        {pwErr && <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">{pwErr}</div>}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Current Password</label>
            <input type="password" required value={pwForm.current_password} onChange={(e) => setPwForm({ ...pwForm, current_password: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">New Password (min 6 chars)</label>
            <input type="password" required minLength={6} value={pwForm.new_password} onChange={(e) => setPwForm({ ...pwForm, new_password: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
        </div>
        <button type="submit" className="px-5 py-2.5 rounded-xl border border-[#0B1F3A] text-[#0B1F3A] text-xs font-semibold hover:bg-slate-50 cursor-pointer">
          Update Password
        </button>
      </form>
    </div>
  );
}
