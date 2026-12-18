import { useState, useEffect } from 'react';
import { adminApi } from '../../services/api';
import { formatDateTime } from '../../utils/formatters';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function ActivityLogsPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.getLogs().then((r) => setLogs(r.data.data || [])).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-[#0B1F3A]">System &amp; Trigger Activity Logs</h1>
        <p className="text-sm text-slate-500 mt-0.5">Immutable audit trail populated by Admin actions and MySQL database triggers.</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-left uppercase text-slate-500">
              <th className="py-3 px-4">Timestamp</th>
              <th className="py-3 px-4">Action</th>
              <th className="py-3 px-4">Entity</th>
              <th className="py-3 px-4">Actor</th>
              <th className="py-3 px-4">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {logs.map((l) => (
              <tr key={l.log_id}>
                <td className="py-3 px-4 text-slate-500 whitespace-nowrap">{formatDateTime(l.created_at)}</td>
                <td className="py-3 px-4 font-mono-code font-bold text-[#0B1F3A]">{l.action}</td>
                <td className="py-3 px-4">{l.entity_type} #{l.entity_id}</td>
                <td className="py-3 px-4">{l.actor_email || 'MySQL Trigger'}</td>
                <td className="py-3 px-4 font-mono-code text-[11px] text-slate-600 max-w-md truncate">
                  {typeof l.details === 'object' ? JSON.stringify(l.details) : String(l.details || '—')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
