import { useEffect, useState } from 'react';
import { Trash2, Plus } from 'lucide-react';
import { portfolioAPI } from '../services/api';
import { useWebSocket } from '../hooks/useWebSocket';

export default function Portfolio() {
  const { quotes } = useWebSocket();
  const [data, setData] = useState({ holdings: [], summary: {} });
  const [form, setForm] = useState({ symbol: '', quantity: '', avgCost: '' });
  const [busy, setBusy] = useState(false);

  const refresh = () => portfolioAPI.list().then(setData).catch(console.error);

  useEffect(() => {
    refresh();
  }, []);

  // Re-fetch summary when prices update (every 5s max to avoid spam)
  useEffect(() => {
    const id = setInterval(refresh, 5000);
    return () => clearInterval(id);
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await portfolioAPI.add({
        symbol: form.symbol,
        quantity: parseFloat(form.quantity),
        avgCost: parseFloat(form.avgCost),
      });
      setForm({ symbol: '', quantity: '', avgCost: '' });
      refresh();
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id) => {
    await portfolioAPI.remove(id);
    refresh();
  };

  const { holdings = [], summary = {} } = data;
  const totalPL = summary.totalPL ?? 0;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Portfolio</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-900 p-4 rounded-lg">
          <div className="text-sm text-slate-400">Total Value</div>
          <div className="text-2xl font-bold">${(summary.totalValue ?? 0).toFixed(2)}</div>
        </div>
        <div className="bg-slate-900 p-4 rounded-lg">
          <div className="text-sm text-slate-400">Cost Basis</div>
          <div className="text-2xl font-bold">${(summary.totalCost ?? 0).toFixed(2)}</div>
        </div>
        <div className="bg-slate-900 p-4 rounded-lg">
          <div className="text-sm text-slate-400">Unrealized P&amp;L</div>
          <div className={`text-2xl font-bold ${totalPL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            {totalPL >= 0 ? '+' : ''}${totalPL.toFixed(2)} ({(summary.totalPLPercent ?? 0).toFixed(2)}%)
          </div>
        </div>
      </div>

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
          <label className="block text-xs text-slate-400 mb-1">Quantity</label>
          <input
            required
            type="number"
            step="0.01"
            value={form.quantity}
            onChange={(e) => setForm({ ...form, quantity: e.target.value })}
            className="bg-slate-800 px-3 py-2 rounded w-32"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Avg Cost</label>
          <input
            required
            type="number"
            step="0.01"
            value={form.avgCost}
            onChange={(e) => setForm({ ...form, avgCost: e.target.value })}
            className="bg-slate-800 px-3 py-2 rounded w-32"
          />
        </div>
        <button
          disabled={busy}
          className="bg-indigo-600 hover:bg-indigo-500 px-4 py-2 rounded flex items-center gap-2 disabled:opacity-50"
        >
          <Plus size={16} /> Add / Update
        </button>
      </form>

      <div className="bg-slate-900 rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-800 text-slate-400">
            <tr>
              <th className="text-left p-3">Symbol</th>
              <th className="text-right p-3">Qty</th>
              <th className="text-right p-3">Avg Cost</th>
              <th className="text-right p-3">Live Price</th>
              <th className="text-right p-3">Market Value</th>
              <th className="text-right p-3">P&amp;L</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {holdings.map((h) => {
              const live = quotes[h.symbol]?.price ?? h.currentPrice;
              const mv = live ? live * h.quantity : null;
              const pl = mv != null ? mv - h.avgCost * h.quantity : null;
              return (
                <tr key={h.id} className="border-t border-slate-800">
                  <td className="p-3 font-mono">{h.symbol}</td>
                  <td className="p-3 text-right">{h.quantity}</td>
                  <td className="p-3 text-right">${h.avgCost.toFixed(2)}</td>
                  <td className="p-3 text-right">{live ? `$${live.toFixed(2)}` : '—'}</td>
                  <td className="p-3 text-right">{mv != null ? `$${mv.toFixed(2)}` : '—'}</td>
                  <td
                    className={`p-3 text-right ${
                      pl == null ? '' : pl >= 0 ? 'text-green-400' : 'text-red-400'
                    }`}
                  >
                    {pl != null ? `${pl >= 0 ? '+' : ''}$${pl.toFixed(2)}` : '—'}
                  </td>
                  <td className="p-3 text-right">
                    <button onClick={() => remove(h.id)} className="text-slate-500 hover:text-red-400">
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              );
            })}
            {holdings.length === 0 && (
              <tr>
                <td colSpan={7} className="p-6 text-center text-slate-500">
                  No holdings yet. Add your first one above.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
