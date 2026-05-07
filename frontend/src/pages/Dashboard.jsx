import { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { useWebSocket } from '../hooks/useWebSocket';
import { marketAPI } from '../services/api';

function formatPrice(p) {
  return p == null ? '—' : `$${p.toFixed(2)}`;
}

function PriceCard({ symbol, snapshot, onClick, selected }) {
  const isUp = (snapshot?.change ?? 0) >= 0;
  return (
    <button
      onClick={onClick}
      className={`text-left p-4 rounded-lg border transition ${
        selected
          ? 'bg-slate-800 border-indigo-500'
          : 'bg-slate-900 border-slate-800 hover:border-slate-600'
      }`}
    >
      <div className="text-sm text-slate-400">{symbol}</div>
      <div className="text-xl font-bold mt-1">{formatPrice(snapshot?.price)}</div>
      <div className={`text-sm ${isUp ? 'text-green-400' : 'text-red-400'}`}>
        {snapshot?.change != null
          ? `${isUp ? '+' : ''}${snapshot.change.toFixed(2)} (${snapshot.changePercent?.toFixed(2)}%)`
          : '—'}
      </div>
    </button>
  );
}

export default function Dashboard() {
  const { quotes } = useWebSocket();
  const symbols = Object.keys(quotes).sort();
  const [selected, setSelected] = useState(null);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    if (!selected) return;
    marketAPI
      .candles(selected, 30)
      .then((data) => {
        if (data.s !== 'ok' || !data.t) return setHistory([]);
        const points = data.t.map((t, i) => ({
          date: new Date(t * 1000).toLocaleDateString(),
          close: data.c[i],
        }));
        setHistory(points);
      })
      .catch(() => setHistory([]));
  }, [selected]);

  useEffect(() => {
    if (!selected && symbols.length) setSelected(symbols[0]);
  }, [symbols, selected]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Live Market</h1>

      {symbols.length === 0 && (
        <div className="bg-slate-900 p-6 rounded-lg text-slate-400">
          Waiting for first market data tick… (poll every {15}s)
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {symbols.map((s) => (
          <PriceCard
            key={s}
            symbol={s}
            snapshot={quotes[s]}
            onClick={() => setSelected(s)}
            selected={selected === s}
          />
        ))}
      </div>

      {selected && (
        <div className="bg-slate-900 p-4 rounded-lg">
          <h2 className="text-lg font-semibold mb-4">{selected} — 30 day history</h2>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <LineChart data={history}>
                <XAxis dataKey="date" stroke="#64748b" />
                <YAxis stroke="#64748b" domain={['auto', 'auto']} />
                <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #334155' }} />
                <Line type="monotone" dataKey="close" stroke="#818cf8" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
