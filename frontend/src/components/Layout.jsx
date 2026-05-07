import { NavLink, Outlet } from 'react-router-dom';
import { LineChart, Briefcase, MessageSquare, Bell, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useWebSocket } from '../hooks/useWebSocket';

export default function Layout() {
  const { user, logout } = useAuth();
  const { connected, alerts } = useWebSocket();

  const navItems = [
    { to: '/', label: 'Dashboard', icon: LineChart, end: true },
    { to: '/portfolio', label: 'Portfolio', icon: Briefcase },
    { to: '/chat', label: 'AI Chat', icon: MessageSquare },
    { to: '/alerts', label: 'Alerts', icon: Bell, badge: alerts.length },
  ];

  return (
    <div className="min-h-screen flex">
      <aside className="w-60 bg-slate-900 border-r border-slate-800 p-4 flex flex-col">
        <div className="text-xl font-bold mb-6">FinSight</div>
        <nav className="flex-1 space-y-1">
          {navItems.map(({ to, label, icon: Icon, end, badge }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded text-sm ${
                  isActive ? 'bg-slate-800 text-white' : 'text-slate-300 hover:bg-slate-800'
                }`
              }
            >
              <Icon size={16} />
              <span className="flex-1">{label}</span>
              {badge > 0 && (
                <span className="bg-red-600 text-xs rounded-full px-2 py-0.5">{badge}</span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="mt-4 pt-4 border-t border-slate-800 text-xs text-slate-400">
          <div className="flex items-center gap-2 mb-2">
            <span
              className={`w-2 h-2 rounded-full ${connected ? 'bg-green-500' : 'bg-red-500'}`}
            />
            {connected ? 'Live' : 'Disconnected'}
          </div>
          <div className="truncate mb-2">{user?.email}</div>
          <button
            onClick={logout}
            className="flex items-center gap-2 text-slate-400 hover:text-white"
          >
            <LogOut size={14} /> Logout
          </button>
        </div>
      </aside>

      <main className="flex-1 p-6 overflow-y-auto">
        <Outlet />
        <footer className="mt-12 text-xs text-slate-500 border-t border-slate-800 pt-4">
          Educational use only — not financial advice.
        </footer>
      </main>
    </div>
  );
}
