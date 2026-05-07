import { useState } from 'react';
import { Send } from 'lucide-react';
import { aiAPI } from '../services/api';

export default function Chat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);

  const ask = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const query = input.trim();
    setMessages((m) => [...m, { role: 'user', text: query }]);
    setInput('');
    setBusy(true);

    // Best-effort symbol extraction (uppercase 1-5 letter words)
    const symbols = (query.match(/\b[A-Z]{1,5}\b/g) || []).slice(0, 5);

    try {
      const { response } = await aiAPI.ask(query, symbols);
      setMessages((m) => [...m, { role: 'assistant', text: response }]);
    } catch (err) {
      setMessages((m) => [
        ...m,
        { role: 'assistant', text: `Error: ${err.response?.data?.error || err.message}` },
      ]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4 max-w-4xl">
      <h1 className="text-2xl font-bold">Ask FinSight</h1>
      <p className="text-sm text-slate-400">
        Ask about live prices, your portfolio, or market news. Mention tickers in CAPS (e.g.,
        "How is AAPL doing today?").
      </p>

      <div className="bg-slate-900 rounded-lg p-4 min-h-[400px] max-h-[60vh] overflow-y-auto space-y-4">
        {messages.length === 0 && (
          <p className="text-slate-500 text-sm">Try: "Should I be worried about TSLA today?"</p>
        )}
        {messages.map((m, i) => (
          <div
            key={i}
            className={`p-3 rounded-lg ${
              m.role === 'user' ? 'bg-indigo-900/40 ml-12' : 'bg-slate-800 mr-12'
            }`}
          >
            <div className="text-xs text-slate-400 mb-1">{m.role === 'user' ? 'You' : 'FinSight'}</div>
            <div className="whitespace-pre-wrap text-sm">{m.text}</div>
          </div>
        ))}
        {busy && (
          <div className="p-3 rounded-lg bg-slate-800 mr-12">
            <div className="text-xs text-slate-400 mb-1">FinSight</div>
            <div className="text-sm text-slate-500">Thinking…</div>
          </div>
        )}
      </div>

      <form onSubmit={ask} className="flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask anything about the market…"
          className="flex-1 bg-slate-800 px-4 py-3 rounded-lg outline-none"
          disabled={busy}
        />
        <button
          disabled={busy || !input.trim()}
          className="bg-indigo-600 hover:bg-indigo-500 px-4 py-3 rounded-lg disabled:opacity-50"
        >
          <Send size={16} />
        </button>
      </form>
    </div>
  );
}
