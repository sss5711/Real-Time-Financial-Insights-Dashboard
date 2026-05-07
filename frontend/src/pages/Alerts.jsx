import { useEffect, useState } from 'react';
import { Trash2, Plus, BellRing } from 'lucide-react';
import { alertsAPI } from '../services/api';
import { useWebSocket } from '../hooks/useWebSocket';

export default function Alerts() {
  const { alerts: liveAlerts, clearAlert } = useWebSocket();
  const [alerts, setAlerts] = useState([]);
  const [form, setForm] = useState({ symbol: '', condition: 'above', targetPrice: '' });

  const refresh = () => alertsAPI.list().then(setAlerts).catch(console.error);

  useEffect(() => {
    refresh();
  }, []);

  // Refresh when a new live alert fires
  useEffect(() => {
    if (liveAlerts.length) refresh();
  }, [liveAlerts.length]);

  const submit = async (e) => {
    e.preventDefault();
    await alertsAPI.create({
      symbol: form.symbol,
      condition: form.condition,
      targetPrice: parseFloat(form.targetPrice),
    });
    setForm({ symbol: '', condition: 'above', targetPrice: '' });
    refresh();
  };

  const remove = async (id) => {
    await alertsAPI.remove(id);
    refresh();
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="text-2xl font-bold">Alerts</h1>

      {liveAlerts.length > 0 && (
        <div className="space-y-2">
          {liveAlerts.map((a) => (
            <div
              key={a.alertId}
              className="bg-amber-900/30 border border-amber-700 p-3 rounded-lg flex items-center gap-3"
            >
              <BellRing className="text-amber-400" size={18} />
              <div className="flex-1 text-sm">
                <strong>{a.symbol}</strong> went {a.condition} ${a.targetPrice} — currently $
                {a.currentPrice?.toFixed(2)}
              </div>
              <button onClick={() => clearAlert(a.alertId)} className="text-slate-400 hover:text-white text-xs">
                Dismiss
              </button>
            </div>
          ))}
        </div>
      )}

      <form onSubmit={submit} className="bg-slate-900 p-4 rounded-lg flex flex-wrap gap-3 items-end">
        <div>
          <label className="block text-xs text-slate-400 mb-1">Symbol</label>
          <input
            required
            value={form.symbol}
            onChange={(e) => setForm({ ...form, symbol: e.target.value.toUpperCase() })}
            className="bg-slate-800 px-3 py-2 rounded w-32"
            placeholder="AAPL"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Condition</label>
          <select
            value={form.condition}
            onChange={(e) => setForm({ ...form, condition: e.target.value })}
            className="bg-slate-800 px-3 py-2 rounded"
          >
            <option value="above">Goes above</option>
            <option value="below">Goes below</option>
          </select>
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Target Price</label>
          <input
            required
            type="number"
            step="0.01"
            value={form.targetPrice}
            onChange={(e) => setForm({ ...form, targetPrice: e.target.value })}
            className="bg-slate-800 px-3 py-2 rounded w-32"
          />
        </div>
        <button className="bg-indigo-600 hover:bg-indigo-500 px-4 py-2 rounded flex items-center gap-2">
          <Plus size={16} /> Create Alert
        </button>
      </form>

      <div className="bg-slate-900 rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-800 text-slate-400">
            <tr>
              <th className="text-left p-3">Symbol</th>
              <th className="text-left p-3">Condition</th>
              <th className="text-right p-3">Target</th>
              <th className="text-left p-3">Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {alerts.map((a) => (
              <tr key={a.id} className="border-t border-slate-800">
                <td className="p-3 font-mono">{a.symbol}</td>
                <td className="p-3 capitalize">{a.condition}</td>
                <td className="p-3 text-right">${a.targetPrice.toFixed(2)}</td>
                <td className="p-3">
                  {a.active ? (
                    <span className="text-green-400">Active</span>
                  ) : (
                    <span className="text-slate-500">Triggered</span>
                  )}
                </td>
                <td className="p-3 text-right">
                  <button onClick={() => remove(a.id)} className="text-slate-500 hover:text-red-400">
                    <Trash2 size={14} />
                  </button>
                </td>
              </tr>
            ))}
            {alerts.length === 0 && (
              <tr>
                <td colSpan={5} className="p-6 text-center text-slate-500">
                  No alerts yet. Create one above.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
