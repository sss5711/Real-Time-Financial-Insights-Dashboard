import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';

const WS_URL = import.meta.env.VITE_WS_URL || 'http://localhost:4000';

export function useWebSocket() {
  const socketRef = useRef(null);
  const [quotes, setQuotes] = useState({});
  const [alerts, setAlerts] = useState([]);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('finsight_token');
    const socket = io(WS_URL, {
      auth: { token },
      transports: ['websocket'],
    });
    socketRef.current = socket;

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));

    socket.on('quotes:snapshot', (snapshot) => setQuotes(snapshot || {}));

    socket.on('quote:any', (q) => {
      setQuotes((prev) => ({ ...prev, [q.symbol]: q }));
    });

    socket.on('alert:triggered', (alert) => {
      setAlerts((prev) => [alert, ...prev]);
      // Browser notification if permitted
      if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        new Notification(`Alert: ${alert.symbol}`, {
          body: `${alert.symbol} ${alert.condition} $${alert.targetPrice} (now $${alert.currentPrice})`,
        });
      }
    });

    return () => socket.disconnect();
  }, []);

  return {
    socket: socketRef.current,
    quotes,
    alerts,
    connected,
    clearAlert: (id) => setAlerts((prev) => prev.filter((a) => a.alertId !== id)),
  };
}
